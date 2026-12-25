// Firestore Security Rules tests for the private tutoring booking flow.
//
// Run via the Firestore emulator (see tests/README-tutor-booking.md):
//   npx firebase emulators:exec --only firestore --project demo-bit-by-bit \
//     "node --test tests/tutor-booking.rules.test.mjs"
//
// `firebase emulators:exec` sets FIRESTORE_EMULATOR_HOST; when running the
// test file directly against an already-running emulator, set that env var
// yourself (default below: 127.0.0.1:8080).

import { readFileSync } from 'node:fs';
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');

const [emuHost, emuPort] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');

let testEnv;

const ADMIN = 'admin1';
const STUDENT = 'student1';
const OTHER_STUDENT = 'student2';
const TEACHER = 'teacher1';
const OTHER_TEACHER = 'teacher2';

const MEETING_LINK = 'https://us02web.zoom.us/j/123456789';
const LESSON_AT = Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000);

const asAdmin = () => testEnv.authenticatedContext(ADMIN).firestore();
const asStudent = () => testEnv.authenticatedContext(STUDENT).firestore();
const asOtherStudent = () => testEnv.authenticatedContext(OTHER_STUDENT).firestore();
const asTeacher = () => testEnv.authenticatedContext(TEACHER).firestore();
const asOtherTeacher = () => testEnv.authenticatedContext(OTHER_TEACHER).firestore();
const asAnon = () => testEnv.unauthenticatedContext().firestore();

function privateData(overrides = {}) {
  return {
    uid: STUDENT,
    studentName: 'Ahmed Ali',
    grade: 'Grade 6',
    guardianName: 'Mona Ali',
    guardianEmail: 'mona@example.com',
    guardianPhone: '+201012345678',
    subject: 'math',
    lessonType: 'online',
    preferredDays: ['Monday', 'Wednesday'],
    preferredTime: 'Evenings after 6pm',
    notes: 'Needs help with fractions.',
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

// Sanitised copy the admin publishes on approval: no guardian fields, no notes.
function publicData(overrides = {}) {
  const p = privateData();
  return {
    studentUid: p.uid,
    studentName: p.studentName,
    grade: p.grade,
    subject: p.subject,
    lessonType: p.lessonType,
    preferredDays: p.preferredDays,
    preferredTime: p.preferredTime,
    status: 'available',
    teacherUid: null,
    teacherName: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    claimedAt: null,
    completedAt: null,
    ...overrides,
  };
}

function proposalData(overrides = {}) {
  return {
    requestId: 'req1',
    teacherUid: TEACHER,
    teacherName: 'Ms Sara',
    proposedAt: LESSON_AT,
    meetingLink: MEETING_LINK,
    status: 'proposed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

function confirmationData(overrides = {}) {
  return {
    requestId: 'req1',
    studentUid: STUDENT,
    teacherUid: TEACHER,
    teacherName: 'Ms Sara',
    lessonAt: LESSON_AT,
    meetingLink: MEETING_LINK,
    status: 'confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

// Workflow helpers (each step is the write the real client would make).

async function studentCreatesRequest(id = 'req1') {
  await assertSucceeds(setDoc(doc(asStudent(), 'tutorRequestsPrivate', id), privateData()));
}

async function adminApproves(id = 'req1') {
  const db = asAdmin();
  await assertSucceeds(setDoc(doc(db, 'tutorRequestsPublic', id), publicData()));
  await assertSucceeds(updateDoc(doc(db, 'tutorRequestsPrivate', id), {
    status: 'available',
    updatedAt: serverTimestamp(),
  }));
}

async function teacherClaims(id = 'req1') {
  await assertSucceeds(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', id), {
    status: 'claimed',
    teacherUid: TEACHER,
    teacherName: 'Ms Sara',
    claimedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
}

async function teacherProposes(id = 'req1') {
  await assertSucceeds(setDoc(doc(asTeacher(), 'tutorProposals', id), proposalData()));
  await assertSucceeds(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', id), {
    status: 'proposed',
    updatedAt: serverTimestamp(),
  }));
}

async function adminConfirms(id = 'req1') {
  const db = asAdmin();
  await assertSucceeds(setDoc(doc(db, 'tutorConfirmations', id), confirmationData()));
  await assertSucceeds(updateDoc(doc(db, 'tutorProposals', id), {
    status: 'confirmed',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(db, 'tutorRequestsPublic', id), {
    status: 'confirmed',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(db, 'tutorRequestsPrivate', id), {
    status: 'confirmed',
    updatedAt: serverTimestamp(),
  }));
}

async function seed() {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'settings', 'app'), { adminUid: ADMIN });
    await setDoc(doc(db, 'users', STUDENT), { name: 'Ahmed', email: 'a@example.com', role: 'student' });
    await setDoc(doc(db, 'users', OTHER_STUDENT), { name: 'Laila', email: 'l@example.com', role: 'student' });
    await setDoc(doc(db, 'users', TEACHER), { name: 'Sara', email: 's@example.com', role: 'teacher' });
    await setDoc(doc(db, 'users', OTHER_TEACHER), { name: 'Omar', email: 'o@example.com', role: 'teacher' });
    await setDoc(doc(db, 'courses', 'course1'), { title: 'English', published: true, teacherUid: TEACHER });
    await setDoc(doc(db, 'courses', 'course2'), { title: 'Draft', published: false, teacherUid: TEACHER });
  });
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-bit-by-bit',
    firestore: { rules, host: emuHost, port: Number(emuPort) },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await seed();
});

after(async () => {
  await testEnv.cleanup();
});

// 1) Student creates a private request.
test('student creates a private tutor request', async () => {
  await studentCreatesRequest();
  const snap = await assertSucceeds(getDoc(doc(asStudent(), 'tutorRequestsPrivate', 'req1')));
  assert.equal(snap.data().status, 'pending');
  assert.equal(snap.data().guardianEmail, 'mona@example.com');
});

test('create validation: bad subject, extra field, wrong uid, teacher creator all fail', async () => {
  await assertFails(setDoc(doc(asStudent(), 'tutorRequestsPrivate', 'bad1'),
    privateData({ subject: 'alchemy' })));
  await assertFails(setDoc(doc(asStudent(), 'tutorRequestsPrivate', 'bad2'),
    privateData({ isAdmin: true })));
  await assertFails(setDoc(doc(asStudent(), 'tutorRequestsPrivate', 'bad3'),
    privateData({ uid: OTHER_STUDENT })));
  await assertFails(setDoc(doc(asTeacher(), 'tutorRequestsPrivate', 'bad4'),
    privateData({ uid: TEACHER })));
  await assertFails(setDoc(doc(asAnon(), 'tutorRequestsPrivate', 'bad5'), privateData()));
});

// 2) Another student cannot read the private request.
test('other student cannot read or list the private request', async () => {
  await studentCreatesRequest();
  await assertFails(getDoc(doc(asOtherStudent(), 'tutorRequestsPrivate', 'req1')));
  await assertFails(getDocs(query(
    collection(asOtherStudent(), 'tutorRequestsPrivate'),
    where('uid', '==', STUDENT),
  )));
});

// 3) Teacher can never read the private request / guardian details.
test('teacher cannot read private request or guardian details', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  // Even the assigned teacher gets no access to the private doc.
  await assertFails(getDoc(doc(asTeacher(), 'tutorRequestsPrivate', 'req1')));
  await assertFails(getDocs(collection(asTeacher(), 'tutorRequestsPrivate')));
  // The public copy the teacher can read contains no guardian data.
  const snap = await assertSucceeds(getDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1')));
  assert.equal(snap.data().guardianEmail, undefined);
  assert.equal(snap.data().guardianPhone, undefined);
  assert.equal(snap.data().notes, undefined);
});

// 4) Admin approves: creates the public copy and updates the private status.
test('admin approves by creating public copy and updating private status', async () => {
  await studentCreatesRequest();
  await adminApproves();
  const pub = await assertSucceeds(getDoc(doc(asAdmin(), 'tutorRequestsPublic', 'req1')));
  assert.equal(pub.data().status, 'available');
  assert.equal(pub.data().teacherUid, null);
  const priv = await assertSucceeds(getDoc(doc(asAdmin(), 'tutorRequestsPrivate', 'req1')));
  assert.equal(priv.data().status, 'available');
});

test('admin approval rejects a public copy that does not match the private doc', async () => {
  await studentCreatesRequest();
  await assertFails(setDoc(doc(asAdmin(), 'tutorRequestsPublic', 'req1'),
    publicData({ studentName: 'Someone Else' })));
  await assertFails(setDoc(doc(asAdmin(), 'tutorRequestsPublic', 'req1'),
    publicData({ guardianEmail: 'mona@example.com' })));
});

// 5) Public request invisible to teachers before approval, visible after.
test('public request is invisible to teachers before approval, visible after', async () => {
  await studentCreatesRequest();
  // No public doc exists yet, and the pending private doc is unreadable.
  await assertFails(getDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1')));
  await assertFails(getDoc(doc(asTeacher(), 'tutorRequestsPrivate', 'req1')));

  await adminApproves();
  const snap = await assertSucceeds(getDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1')));
  assert.equal(snap.data().status, 'available');
  const listed = await assertSucceeds(getDocs(query(
    collection(asTeacher(), 'tutorRequestsPublic'),
    where('status', '==', 'available'),
  )));
  assert.equal(listed.size, 1);
});

// 6) Two teachers claim: only the first wins.
//    NOTE: the client must claim inside a Firestore transaction (read the
//    doc, check status == 'available', then update) so concurrent claims
//    are serialised; rules then reject the loser's write because the
//    status is no longer 'available', as simulated sequentially here.
test('second teacher claim fails after the first teacher claims', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  await assertFails(updateDoc(doc(asOtherTeacher(), 'tutorRequestsPublic', 'req1'), {
    status: 'claimed',
    teacherUid: OTHER_TEACHER,
    teacherName: 'Mr Omar',
    claimedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
  // The losing teacher also loses read access once it is claimed.
  await assertFails(getDoc(doc(asOtherTeacher(), 'tutorRequestsPublic', 'req1')));
});

// 7) Assigned teacher proposes a time + meeting link.
test('assigned teacher proposes a lesson time and meeting link', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  await teacherProposes();
  const snap = await assertSucceeds(getDoc(doc(asTeacher(), 'tutorProposals', 'req1')));
  assert.equal(snap.data().meetingLink, MEETING_LINK);

  // Non-Zoom/Meet links and past times are rejected on revision.
  await assertFails(updateDoc(doc(asTeacher(), 'tutorProposals', 'req1'), {
    meetingLink: 'https://evil.example.com/zoom.us',
    updatedAt: serverTimestamp(),
  }));
  await assertFails(updateDoc(doc(asTeacher(), 'tutorProposals', 'req1'), {
    proposedAt: Timestamp.fromMillis(Date.now() - 60_000),
    updatedAt: serverTimestamp(),
  }));
});

test('unassigned teacher cannot propose', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  await assertFails(setDoc(doc(asOtherTeacher(), 'tutorProposals', 'req1'),
    proposalData({ teacherUid: OTHER_TEACHER, teacherName: 'Mr Omar' })));
});

// 8) Admin confirms: creates the confirmation (and the notification outbox row).
test('admin confirms and queues a guardian notification', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  await teacherProposes();
  await adminConfirms();

  await assertSucceeds(setDoc(doc(asAdmin(), 'tutorNotifications', 'req1'), {
    type: 'guardian_lesson_confirmed',
    requestId: 'req1',
    guardianEmail: 'mona@example.com',
    studentName: 'Ahmed Ali',
    teacherName: 'Ms Sara',
    lessonAt: LESSON_AT,
    meetingLink: MEETING_LINK,
    status: 'pending_send',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));

  // A confirmation with no matching proposal/public request is rejected.
  await assertFails(setDoc(doc(asAdmin(), 'tutorConfirmations', 'req-other'),
    confirmationData({ requestId: 'req-other', meetingLink: 'https://meet.google.com/abc-defg-hij' })));
});

// 9) Student reads the confirmation/link only after confirmation, and
//    can never read the proposal.
test('student sees meeting link only after confirmation, never the proposal', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  await teacherProposes();

  await assertFails(getDoc(doc(asStudent(), 'tutorProposals', 'req1')));
  await assertFails(getDoc(doc(asStudent(), 'tutorConfirmations', 'req1')));

  await adminConfirms();
  const snap = await assertSucceeds(getDoc(doc(asStudent(), 'tutorConfirmations', 'req1')));
  assert.equal(snap.data().meetingLink, MEETING_LINK);
  await assertFails(getDoc(doc(asOtherStudent(), 'tutorConfirmations', 'req1')));
  await assertFails(getDoc(doc(asStudent(), 'tutorProposals', 'req1')));
});

// 10) Normal users cannot perform admin actions.
test('student and teacher cannot do admin actions', async () => {
  await studentCreatesRequest();
  // Approve (create public copy)
  await assertFails(setDoc(doc(asStudent(), 'tutorRequestsPublic', 'req1'), publicData()));
  await assertFails(setDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), publicData()));
  // List users
  await assertFails(getDocs(collection(asStudent(), 'users')));
  await assertFails(getDocs(collection(asTeacher(), 'users')));

  await adminApproves();
  await teacherClaims();
  await teacherProposes();
  // Confirm
  await assertFails(setDoc(doc(asStudent(), 'tutorConfirmations', 'req1'), confirmationData()));
  await assertFails(setDoc(doc(asTeacher(), 'tutorConfirmations', 'req1'), confirmationData()));
  // Notification outbox is admin-only.
  await assertFails(getDoc(doc(asStudent(), 'tutorNotifications', 'req1')));
  await assertFails(getDoc(doc(asTeacher(), 'tutorNotifications', 'req1')));
});

// 11) Teacher cannot modify forbidden fields or escalate roles.
test('teacher cannot modify forbidden fields or escalate any role', async () => {
  await studentCreatesRequest();
  await adminApproves();

  // Claim while also rewriting identity fields.
  await assertFails(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), {
    status: 'claimed',
    teacherUid: TEACHER,
    teacherName: 'Ms Sara',
    claimedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    studentName: 'Forged Name',
  }));
  // Claim on behalf of someone else.
  await assertFails(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), {
    status: 'claimed',
    teacherUid: OTHER_TEACHER,
    teacherName: 'Mr Omar',
    claimedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));

  await teacherClaims();
  // Rewrite identity / guardian-adjacent fields after claiming.
  await assertFails(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), {
    subject: 'english',
    updatedAt: serverTimestamp(),
  }));
  // Skip straight to confirmed/completed.
  await assertFails(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), {
    status: 'confirmed',
    updatedAt: serverTimestamp(),
  }));

  // Role escalation via users doc (student -> teacher, teacher -> admin).
  await assertFails(updateDoc(doc(asStudent(), 'users', STUDENT), { role: 'teacher' }));
  await assertFails(updateDoc(doc(asTeacher(), 'users', TEACHER), { role: 'admin' }));

  // Nobody deletes tutoring docs.
  await assertFails(deleteDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1')));
  await assertFails(deleteDoc(doc(asAdmin(), 'tutorRequestsPrivate', 'req1')));
});

// Owner cancellation paths.
test('owner student can cancel before confirmation', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await assertSucceeds(updateDoc(doc(asStudent(), 'tutorRequestsPublic', 'req1'), {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(asStudent(), 'tutorRequestsPrivate', 'req1'), {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  }));
  // ...but cannot cancel by editing anything else.
  await assertFails(updateDoc(doc(asStudent(), 'tutorRequestsPrivate', 'req1'), {
    status: 'pending',
    updatedAt: serverTimestamp(),
  }));
});

// 12) Existing collections still work.
test('existing collections: student signup and published course read', async () => {
  const newStudent = testEnv.authenticatedContext('newstudent').firestore();
  await assertSucceeds(setDoc(doc(newStudent, 'users', 'newstudent'), {
    name: 'New',
    email: 'new@example.com',
    role: 'student',
  }));
  const wannabeTeacher = testEnv.authenticatedContext('wannabe').firestore();
  await assertFails(setDoc(doc(wannabeTeacher, 'users', 'wannabe'), {
    name: 'Wannabe',
    email: 'w@example.com',
    role: 'teacher',
  }));

  const published = await assertSucceeds(getDoc(doc(asStudent(), 'courses', 'course1')));
  assert.equal(published.data().published, true);
  await assertFails(getDoc(doc(asStudent(), 'courses', 'course2')));
  await assertSucceeds(getDoc(doc(asTeacher(), 'courses', 'course2')));
});

// Concurrent atomic claim: both teachers run the same transaction the
// client uses; exactly one must win.
test('concurrent transaction claims: exactly one teacher wins', async () => {
  await studentCreatesRequest();
  await adminApproves();
  const claim = (db, uid, name) => runTransaction(db, async (tx) => {
    const ref = doc(db, 'tutorRequestsPublic', 'req1');
    const snap = await tx.get(ref);
    if (!snap.exists() || snap.data().status !== 'available') {
      throw new Error('taken');
    }
    tx.update(ref, {
      status: 'claimed',
      teacherUid: uid,
      teacherName: name,
      claimedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  const results = await Promise.allSettled([
    claim(asTeacher(), TEACHER, 'Ms Sara'),
    claim(asOtherTeacher(), OTHER_TEACHER, 'Mr Omar'),
  ]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.filter((r) => r.status === 'rejected').length, 1);
});

// Teacher revises a proposal, admin rejects it, teacher re-proposes.
test('teacher can revise and re-propose after admin rejection', async () => {
  await studentCreatesRequest();
  await adminApproves();
  await teacherClaims();
  await teacherProposes();

  // Revise while proposed (public status update proposed -> proposed).
  await assertSucceeds(updateDoc(doc(asTeacher(), 'tutorProposals', 'req1'), {
    proposedAt: Timestamp.fromMillis(Date.now() + 48 * 60 * 60 * 1000),
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    status: 'proposed',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), {
    status: 'proposed',
    updatedAt: serverTimestamp(),
  }));

  // Admin rejects; request returns to claimed.
  await assertSucceeds(updateDoc(doc(asAdmin(), 'tutorProposals', 'req1'), {
    status: 'rejected',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(asAdmin(), 'tutorRequestsPublic', 'req1'), {
    status: 'claimed',
    updatedAt: serverTimestamp(),
  }));

  // Teacher re-proposes: proposal status returns to proposed.
  await assertSucceeds(updateDoc(doc(asTeacher(), 'tutorProposals', 'req1'), {
    proposedAt: Timestamp.fromMillis(Date.now() + 72 * 60 * 60 * 1000),
    meetingLink: MEETING_LINK,
    status: 'proposed',
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(asTeacher(), 'tutorRequestsPublic', 'req1'), {
    status: 'proposed',
    updatedAt: serverTimestamp(),
  }));
});
