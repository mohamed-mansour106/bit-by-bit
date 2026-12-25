# Private Tutoring Booking

A request → approval → claim → proposal → confirmation workflow for private
lessons, enforced entirely by Firestore Security Rules (`firestore.rules`).
The design goal is guardian privacy: teachers only ever see a sanitised
copy of a request, and the meeting link reaches the student only after the
admin confirms the lesson.

## Architecture

Five collections, all sharing the same document id (the request id) except
the notification outbox:

| Collection | Purpose | Who can read |
|---|---|---|
| `tutorRequestsPrivate/{id}` | Original student request incl. guardian name/email/phone and notes | Owner student, admin. **Teachers never.** |
| `tutorRequestsPublic/{id}` | Sanitised copy published by the admin on approval (no guardian fields, no notes) | Admin, owner student, teachers (only while `available`, or the assigned teacher) |
| `tutorProposals/{id}` | Assigned teacher's proposed time + meeting link | Admin, that teacher. **Not the student.** |
| `tutorConfirmations/{id}` | Admin-created confirmation copying the proposal; first doc exposing the meeting link to the student | Admin, owner student, assigned teacher |
| `tutorNotifications/{id}` | Email outbox (see below) | Admin only |

Key enforcement ideas in the rules:

- **Exact field sets.** Every create must contain exactly the schema fields
  (`keys().size()` + `keys().hasOnly(...)`), so guardian data cannot be
  smuggled into the public copy and no extra flags can be attached.
- **Cross-document matching.** The public copy must copy
  `studentUid/studentName/grade/subject/lessonType/preferredDays/preferredTime`
  from the private doc; the confirmation must copy
  `teacherUid/teacherName/lessonAt/meetingLink` from the proposal and
  `studentUid` from the public doc. The admin cannot accidentally (or a
  compromised client deliberately) publish different data than was requested
  or proposed.
- **Diff-restricted updates.** Every update is limited with
  `diff().affectedKeys().hasOnly([...])` to the fields that transition may
  change, so identity fields are immutable after creation.
- **Server timestamps.** `createdAt`/`updatedAt`/`claimedAt`/`completedAt`
  must equal `request.time` — clients must write `serverTimestamp()`.
- **No deletes** on any tutoring collection; lifecycle ends in
  `cancelled`/`rejected`/`completed` instead.

### Roles

Roles reuse the existing model — no new role system:

- **Admin**: the uid in `settings/app.adminUid` (existing `isAdmin()`).
- **Teacher**: `users/{uid}.role == 'teacher'` (existing `isTeacher()`).
- **Student**: `users/{uid}.role == 'student'`.

Role management note: users can only self-register as `student` and cannot
change their own `role` (existing `users` rules). Promoting someone to
teacher is an admin action — the admin updates `users/{uid}.role` to
`'teacher'` (the existing rules allow admin updates to user docs), e.g.
from an admin screen or the Firebase console. There is exactly one admin
(the `adminUid` in `settings/app`); changing the admin means editing that
document in the Firebase console, as the rules intentionally allow no
client update to it.

## Collections / schema

### `tutorRequestsPrivate/{id}`

Created by a signed-in student (`uid == auth.uid`, `status == 'pending'`).

| Field | Type / constraint |
|---|---|
| `uid` | string, == creator's uid |
| `studentName`, `grade`, `guardianName` | string, 1–100 chars |
| `guardianEmail` | string, ≤150, email-shaped |
| `guardianPhone` | string, 1–30 chars |
| `subject` | one of `english, arabic, math, science, physics, chemistry, biology, history, geography, french, german, other` |
| `lessonType` | `online` or `in_person` |
| `preferredDays` | list of 1–7 weekday names (`Saturday`…`Friday`, as submitted by the form) |
| `preferredTime` | string, 1–300 chars (free text, e.g. "evenings after 6pm") |
| `notes` | string, 0–1000 chars |
| `status` | `pending` at create; then admin-driven (see workflow) |
| `createdAt`, `updatedAt` | `serverTimestamp()` |

Updates: admin may change only `status` + `updatedAt`
(`pending/available/claimed/proposed/confirmed/completed/cancelled/rejected`);
the owner student may only cancel from
`pending/available/claimed/proposed`.

### `tutorRequestsPublic/{id}` (same id as private)

Created by the admin only, `status == 'available'`,
`teacherUid/teacherName/claimedAt/completedAt == null`, identity fields
copied from the private doc (rules verify equality).

Fields: `studentUid, studentName, grade, subject, lessonType,
preferredDays, preferredTime, status, teacherUid, teacherName, createdAt,
updatedAt, claimedAt, completedAt`.

Updates (all diff-restricted):

- Teacher **claims**: `available → claimed`, sets own
  `teacherUid/teacherName/claimedAt`.
- Assigned teacher **proposes**: `claimed/proposed → proposed` (status only; also covers revising a proposal).
- Assigned teacher **completes**: `confirmed → completed`, sets
  `completedAt`.
- Owner student **cancels**: `available/claimed/proposed → cancelled`.
- Admin: any of `available/claimed/proposed/confirmed/completed/cancelled/rejected`
  (status/`updatedAt`, plus `completedAt` only when completing).

### `tutorProposals/{id}` (id == request id)

Created by the assigned teacher while the public request is
`claimed`/`proposed`. Fields: `requestId (== id), teacherUid (== auth.uid),
teacherName, proposedAt, meetingLink, status ('proposed'), createdAt,
updatedAt`.

- `proposedAt` must be a future timestamp.
- `meetingLink` must be an `https://` Zoom URL (`zoom.us` or a subdomain,
  e.g. `us02web.zoom.us`) or `https://meet.google.com/...`.
- The teacher may revise `proposedAt`/`meetingLink` while `proposed`;
  the admin may set `status` to `confirmed`/`rejected`.

### `tutorConfirmations/{id}` (id == request id)

Created by the admin only, `status == 'confirmed'`, copying the proposal
(`teacherUid, teacherName, lessonAt == proposedAt, meetingLink`) and
`studentUid` from the public request. Fields: `requestId, studentUid,
teacherUid, teacherName, lessonAt, meetingLink, status, createdAt,
updatedAt`.

Updates: assigned teacher or admin `confirmed → completed`; admin
`confirmed → cancelled` (status + `updatedAt` only).

### `tutorNotifications/{id}`

Admin-only outbox. Fields: `type ('guardian_lesson_confirmed'), requestId,
guardianEmail, studentName, teacherName, lessonAt, meetingLink,
status ('pending_send' at create), createdAt, updatedAt`. Admin may later
move `status` to `sent`/`failed`/`cancelled`.

## Workflow

1. **Student requests.** Student submits the form →
   `tutorRequestsPrivate/{id}` with `status: 'pending'`. Teachers see
   nothing.
2. **Admin approves.** Admin reads the private request, creates
   `tutorRequestsPublic/{id}` (sanitised copy, `status: 'available'`) and
   updates the private doc's status to `available`. (Or sets private to
   `rejected`/`cancelled`.) A batched write keeps the two in sync.
3. **Teacher claims.** Teachers list `tutorRequestsPublic` where
   `status == 'available'` and claim one. **The claim must run in a
   Firestore transaction** (read, verify still `available`, update to
   `claimed` with own uid/name): the rules reject a claim on a
   non-`available` doc, and the transaction serialises simultaneous claims
   so exactly one teacher wins. The private doc is not touched by the
   teacher (they cannot access it); student/admin views derive the live
   status from the public doc once it exists.
4. **Teacher proposes.** Assigned teacher creates `tutorProposals/{id}`
   with a future `proposedAt` and a Zoom/Meet `meetingLink`, then updates
   the public request to `proposed`. The student still cannot see the link.
   The teacher may revise time/link while the proposal is `proposed`.
5. **Admin confirms.** Admin reviews the proposal, creates
   `tutorConfirmations/{id}` copying it, sets the proposal to `confirmed`,
   the public + private requests to `confirmed`, and queues a
   `tutorNotifications` row (`pending_send`) for the guardian email.
6. **Lesson happens.** Student and teacher read the confirmation (with the
   meeting link). Afterwards the assigned teacher (or admin) marks the
   public request and confirmation `completed` (admin mirrors `completed`
   on the private doc).
7. **Cancellation.** The student can cancel the private/public request any
   time before confirmation; the admin can cancel/reject at any stage,
   including cancelling a confirmation.

## Notification outbox (future email integration)

`tutorNotifications` is an **outbox only** — creating a row does not send
any email, and nothing in the current system claims to send one. When email
is integrated, a trusted backend (e.g. a Cloud Function triggered on
`tutorNotifications` creation, or a scheduled sender using the Admin SDK)
should:

1. Read rows with `status == 'pending_send'`.
2. Send the guardian email (lesson time, teacher, meeting link) via the
   chosen provider.
3. Update the row to `sent` (or `failed` with retry) — the rules allow the
   admin to change only `status` + `updatedAt`, and a backend using the
   Admin SDK bypasses rules anyway.

Until that exists, the admin can read pending rows and contact guardians
manually, then mark them `sent`/`cancelled`.

## Deploying the rules

Option A — Firebase console:

1. Open the Firebase console → your project → **Firestore Database** →
   **Rules** tab.
2. Paste the full contents of `firestore.rules` (it includes the existing
   collections' rules unchanged — do not paste only the tutoring section).
3. Click **Publish**.

Option B — Firebase CLI (from the repo root, with `firebase.json` pointing
`firestore.rules` at `firestore.rules`):

```bash
npx firebase deploy --only firestore:rules
```

Deploying rules does not create any collections; they appear on first write.

## Tests

Rules tests live in `tests/tutor-booking.rules.test.mjs`; see
`tests/README-tutor-booking.md` for setup. Short version (needs Node 18+,
a JDK for the emulator, and the dev dependencies listed there):

```bash
npx firebase emulators:exec --only firestore --project demo-bit-by-bit \
  "node --test tests/tutor-booking.rules.test.mjs"
```
