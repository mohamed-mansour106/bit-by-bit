import * as F from './fb.js';
import { LOGO } from './logo.js';

const { auth, db } = F;
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LV = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };

const S = { user: null, profile: null, admin: false, view: 'auth', p: {}, msg: '', good: false, signingUp: false, authTab: 'login', filter: 'all' };

function errText(e) {
  const c = (e && e.code) || '';
  const m = {
    'auth/email-already-in-use': 'الإيميل ده مسجل قبل كده',
    'auth/invalid-email': 'الإيميل مش مظبوط',
    'auth/weak-password': 'الباسورد ضعيفة (6 حروف على الأقل)',
    'auth/invalid-credential': 'الإيميل أو الباسورد غلط',
    'auth/wrong-password': 'الإيميل أو الباسورد غلط',
    'auth/user-not-found': 'الإيميل أو الباسورد غلط',
    'auth/missing-password': 'اكتب الباسورد',
    'auth/popup-closed-by-user': 'قفلت نافذة جوجل قبل ما تكمل',
    'auth/cancelled-popup-request': 'قفلت نافذة جوجل قبل ما تكمل',
    'auth/popup-blocked': 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرب تاني',
    'auth/unauthorized-domain': 'دومين الموقع لسه مش مضاف في Authentication > Settings > Authorized domains',
    'auth/operation-not-allowed': 'تسجيل الدخول بالإيميل لسه مش مفعل في Firebase',
    'auth/configuration-not-found': 'Authentication لسه مش مفعل في Firebase',
    'auth/network-request-failed': 'مفيش اتصال بالنت',
    'auth/too-many-requests': 'محاولات كتير، جرب بعد شوية',
    'permission-denied': 'مفيش صلاحية. اتأكد إن قواعد Firestore اتنشرت',
    'failed-precondition': 'Firestore لسه مش متفعل أو محتاج إعداد',
    'unavailable': 'Firebase مش متاح دلوقتي، جرب تاني'
  };
  return m[c] || ('حصل خطأ: ' + (c || (e && e.message) || ''));
}

function say(text, good) { S.msg = text; S.good = !!good; }
function go(view, p) { S.view = view; S.p = p || {}; S.msg = ''; render(); }

function ytId(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:') return null;
    const h = x.hostname.replace(/^www\./, '');
    let id = null;
    if (h === 'youtu.be') id = x.pathname.slice(1);
    else if (h === 'youtube.com' || h === 'm.youtube.com' || h === 'youtube-nocookie.com') {
      if (x.pathname === '/watch') id = x.searchParams.get('v');
      else { const m = x.pathname.match(/^\/(embed|shorts|live)\/([\w-]{6,})/); if (m) id = m[2]; }
    }
    return id && /^[\w-]{6,}$/.test(id) ? id : null;
  } catch (e) { return null; }
}
function safeUrl(u) { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch (e) { return null; } }

/* ---------- data ---------- */
const colSnap = async (q) => (await F.getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
async function loadProfile() {
  const u = S.user;
  const ref = F.doc(db, 'users', u.uid);
  let snap = await F.getDoc(ref);
  if (!snap.exists()) {
    const data = { name: u.displayName || u.email, email: u.email, role: 'student', wantsTeacher: false };
    await F.setDoc(ref, data);
    S.profile = data;
  } else S.profile = snap.data();
  const a = await F.getDoc(F.doc(db, 'settings', 'app'));
  S.admin = a.exists() && a.data().adminUid === u.uid;
}
const isTeacher = () => S.profile && S.profile.role === 'teacher';
const lessonsOf = async cid => (await colSnap(F.collection(db, 'courses', cid, 'lessons'))).sort((a, b) => (a.order || 0) - (b.order || 0));
const eid = cid => S.user.uid + '_' + cid;

/* ---------- views ---------- */
function header() {
  return `<header><img src="${LOGO}" alt="Bit by Bit"><div><b>Bit by Bit</b><span>${S.user ? esc(S.profile ? S.profile.name : '') : 'كورسات إنجليزي'}</span></div></header>`;
}
function msgBox() { return S.msg ? `<div class="msg ${S.good ? 'good' : ''}">${esc(S.msg)}</div>` : ''; }
function nav() {
  if (!S.user) return '';
  const t = (v, l) => `<button data-act="nav" data-v="${v}" class="${S.view === v ? 'on' : ''}">${l}</button>`;
  return `<nav>${t('home', 'الكورسات')}${t('mine', 'كورساتي')}${isTeacher() ? t('teach', 'تدريس') : ''}${S.admin ? t('admin', 'إدارة') : ''}<button data-act="logout">خروج</button></nav>`;
}

function vAuth() {
  const su = S.authTab === 'signup';
  return `<div class="card"><div class="row"><button class="${su ? 'sec' : ''}" data-act="tab" data-v="login">دخول</button><button class="${su ? '' : 'sec'}" data-act="tab" data-v="signup">حساب جديد</button></div>
  <form data-form="${su ? 'signup' : 'login'}" style="margin-top:10px">
    ${su ? '<label>الاسم</label><input name="name" required maxlength="60" autocomplete="name">' : ''}
    <label>الإيميل</label><input name="email" type="email" required autocomplete="email" dir="ltr">
    <label>الباسورد</label><input name="password" type="password" required minlength="6" autocomplete="${su ? 'new-password' : 'current-password'}" dir="ltr">
    ${su ? '<label class="chk"><input type="checkbox" name="teacher"> أنا مدرس (الحساب بيتفعل بعد موافقة الإدارة)</label><p class="mut">الدراسة مجانية للطلاب.</p>' : ''}
    <button type="submit" style="width:100%">${su ? 'إنشاء الحساب' : 'دخول'}</button>
  </form>
  <div class="mut" style="text-align:center;margin:12px 0 8px">أو</div>
  <button class="sec" style="width:100%" data-act="google">${su ? 'التسجيل' : 'الدخول'} بحساب جوجل</button></div>`;
}

async function vHome() {
  const all = await colSnap(F.query(F.collection(db, 'courses'), F.where('published', '==', true)));
  const list = all.filter(c => S.filter === 'all' || c.level === S.filter);
  const chip = (v, l) => `<button class="${S.filter === v ? 'on' : ''}" data-act="filter" data-v="${v}">${l}</button>`;
  return `<h2>الكورسات</h2><div class="chips">${chip('all', 'الكل')}${chip('beginner', 'مبتدئ')}${chip('intermediate', 'متوسط')}${chip('advanced', 'متقدم')}</div>` +
    (list.length ? list.map(c => `<div class="card click" data-act="course" data-id="${esc(c.id)}"><b>${esc(c.title)}</b><span class="tag">${LV[c.level] || ''}</span><div class="mut">${esc(c.description)}</div><div class="mut">المدرس: ${esc(c.teacherName)}</div></div>`).join('')
      : '<div class="card mut">لسه مفيش كورسات منشورة.</div>');
}

async function vCourse() {
  const cid = S.p.id;
  const cs = await F.getDoc(F.doc(db, 'courses', cid));
  if (!cs.exists()) return '<div class="card">الكورس مش موجود.</div>';
  const c = { id: cid, ...cs.data() };
  const lessons = await lessonsOf(cid);
  const en = (await F.getDoc(F.doc(db, 'enrollments', eid(cid)))).exists();
  const pr = await F.getDoc(F.doc(db, 'progress', eid(cid)));
  const done = pr.exists() ? (pr.data().done || []) : [];
  const owner = c.teacherUid === S.user.uid;
  const pct = lessons.length ? Math.round(100 * done.filter(d => lessons.some(l => l.id === d)).length / lessons.length) : 0;
  return `<div class="card"><h2 style="margin-top:0">${esc(c.title)}<span class="tag">${LV[c.level] || ''}</span></h2>
    <div class="body">${esc(c.description)}</div><div class="mut">المدرس: ${esc(c.teacherName)}${c.published ? '' : ' (مسودة، مش ظاهر للطلاب)'}</div>
    ${en ? `<div class="bar"><i style="width:${pct}%"></i></div><div class="mut">خلصت ${done.length} من ${lessons.length} (${pct}%)</div>` :
      `<button class="ok" data-act="enroll" data-id="${esc(cid)}" style="margin-top:8px">اشترك مجاناً</button>`}</div>
    <h3>الدروس</h3>` +
    (lessons.length ? lessons.map((l, i) => `<div class="card click lesson" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}"><span>${i + 1}. ${esc(l.title)}</span><span>${done.includes(l.id) ? '✔' : ''}</span></div>`).join('')
      : '<div class="card mut">لسه مفيش دروس.</div>') +
    (owner ? `<button class="sec" data-act="editcourse" data-id="${esc(cid)}">تعديل الكورس</button>` : '') +
    `<button class="sec" data-act="nav" data-v="home" style="margin-top:8px">رجوع</button>`;
}

async function vLesson() {
  const { id: cid, lid } = S.p;
  const cs = await F.getDoc(F.doc(db, 'courses', cid));
  const c = { id: cid, ...cs.data() };
  const lessons = await lessonsOf(cid);
  const i = lessons.findIndex(l => l.id === lid);
  const l = lessons[i];
  if (!l) return '<div class="card">الدرس مش موجود.</div>';
  const pr = await F.getDoc(F.doc(db, 'progress', eid(cid)));
  const done = pr.exists() ? (pr.data().done || []) : [];
  const isDone = done.includes(lid);
  const yid = ytId(l.videoUrl || ''); const link = !yid && l.videoUrl ? safeUrl(l.videoUrl) : null;
  const vid = yid ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${yid}" allowfullscreen loading="lazy"></iframe></div>` : (link ? `<p><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">رابط الفيديو</a></p>` : '');
  const enrolled = (await F.getDoc(F.doc(db, 'enrollments', eid(cid)))).exists();
  return `<div class="mut">${esc(c.title)} - درس ${i + 1} من ${lessons.length}</div><h2 style="margin-top:4px">${esc(l.title)}</h2>${vid}<div class="card body">${esc(l.body)}</div>
    ${enrolled ? `<button class="${isDone ? 'sec' : 'ok'}" data-act="toggledone" data-id="${esc(cid)}" data-lid="${esc(lid)}">${isDone ? 'لغي علامة الخلص' : 'خلصت الدرس'}</button>` : '<div class="mut">اشترك في الكورس علشان تتابع تقدمك.</div>'}
    <div class="row" style="margin-top:10px">${i > 0 ? `<button class="sec" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(lessons[i - 1].id)}">السابق</button>` : ''}${i < lessons.length - 1 ? `<button class="sec" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(lessons[i + 1].id)}">التالي</button>` : ''}<button class="sec" data-act="course" data-id="${esc(cid)}">الكورس</button></div>`;
}

async function vMine() {
  const ens = await colSnap(F.query(F.collection(db, 'enrollments'), F.where('uid', '==', S.user.uid)));
  if (!ens.length) return '<h2>كورساتي</h2><div class="card mut">لسه ما اشتركتش في كورس. من تاب "الكورسات" اختار كورس واشترك مجاناً.</div>';
  const rows = [];
  for (const e of ens) {
    const cs = await F.getDoc(F.doc(db, 'courses', e.courseId));
    if (!cs.exists()) continue;
    const c = cs.data();
    const ls = await lessonsOf(e.courseId);
    const pr = await F.getDoc(F.doc(db, 'progress', eid(e.courseId)));
    const done = (pr.exists() ? (pr.data().done || []) : []).filter(d => ls.some(l => l.id === d)).length;
    const pct = ls.length ? Math.round(100 * done / ls.length) : 0;
    rows.push(`<div class="card click" data-act="course" data-id="${esc(e.courseId)}"><b>${esc(c.title)}</b><div class="bar"><i style="width:${pct}%"></i></div><div class="mut">${done} من ${ls.length} (${pct}%)</div></div>`);
  }
  return '<h2>كورساتي</h2>' + (rows.join('') || '<div class="card mut">الكورسات اللي اشتركت فيها مش متاحة دلوقتي.</div>');
}

async function vTeach() {
  const mine = await colSnap(F.query(F.collection(db, 'courses'), F.where('teacherUid', '==', S.user.uid)));
  return `<h2>كورساتي كمدرس</h2>` + mine.map(c => `<div class="card click" data-act="editcourse" data-id="${esc(c.id)}"><b>${esc(c.title)}</b><span class="tag">${LV[c.level] || ''}</span><span class="tag">${c.published ? 'منشور' : 'مسودة'}</span></div>`).join('') +
    `<div class="card"><h3>كورس جديد</h3><form data-form="newcourse"><label>العنوان</label><input name="title" required maxlength="80"><label>الوصف</label><textarea name="description" required maxlength="1000"></textarea><label>المستوى</label><select name="level"><option value="beginner">مبتدئ</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option></select><button type="submit">إنشاء (مسودة)</button></form></div>`;
}

async function vEdit() {
  const cid = S.p.id;
  const cs = await F.getDoc(F.doc(db, 'courses', cid));
  if (!cs.exists()) return '<div class="card">الكورس مش موجود.</div>';
  const c = cs.data();
  const ls = await lessonsOf(cid);
  const sel = v => c.level === v ? 'selected' : '';
  return `<h2>تعديل الكورس</h2><div class="card"><form data-form="savecourse" data-id="${esc(cid)}"><label>العنوان</label><input name="title" required maxlength="80" value="${esc(c.title)}"><label>الوصف</label><textarea name="description" required maxlength="1000">${esc(c.description)}</textarea>
    <label>المستوى</label><select name="level"><option value="beginner" ${sel('beginner')}>مبتدئ</option><option value="intermediate" ${sel('intermediate')}>متوسط</option><option value="advanced" ${sel('advanced')}>متقدم</option></select>
    <label class="chk"><input type="checkbox" name="published" ${c.published ? 'checked' : ''}> منشور للطلاب</label><div class="row" style="margin-top:8px"><button type="submit">حفظ</button><button type="button" class="del" data-act="delcourse" data-id="${esc(cid)}">مسح الكورس</button></div></form></div>
    <h3>الدروس</h3>` + ls.map(l => `<div class="card lesson"><span>${l.order}. ${esc(l.title)}</span><span class="row"><button class="sec sm" data-act="editlesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">تعديل</button><button class="del sm" data-act="dellesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">مسح</button></span></div>`).join('') +
    lessonForm(cid, null, ls.length + 1) + `<button class="sec" data-act="course" data-id="${esc(cid)}" style="margin-top:8px">شوف الكورس</button>`;
}
function lessonForm(cid, l, nextOrder) {
  return `<div class="card"><h3>${l ? 'تعديل الدرس' : 'درس جديد'}</h3><form data-form="savelesson" data-id="${esc(cid)}" data-lid="${l ? esc(l.id) : ''}"><label>العنوان</label><input name="title" required maxlength="100" value="${l ? esc(l.title) : ''}"><label>الشرح (نص)</label><textarea name="body" maxlength="8000">${l ? esc(l.body) : ''}</textarea><label>لينك الفيديو (يوتيوب Unlisted، اختياري)</label><input name="videoUrl" dir="ltr" value="${l ? esc(l.videoUrl || '') : ''}" placeholder="https://youtu.be/..."><label>الترتيب</label><input name="order" type="number" min="1" required value="${l ? l.order : nextOrder}"><button type="submit">${l ? 'حفظ الدرس' : 'إضافة الدرس'}</button></form></div>`;
}
async function vEditLesson() {
  const { id: cid, lid } = S.p;
  const ls = await lessonsOf(cid);
  const l = ls.find(x => x.id === lid);
  return '<h2>تعديل الدرس</h2>' + (l ? lessonForm(cid, l) : '<div class="card">الدرس مش موجود.</div>') + `<button class="sec" data-act="editcourse" data-id="${esc(cid)}">رجوع للكورس</button>`;
}

async function vAdmin() {
  const users = await colSnap(F.collection(db, 'users'));
  const req = users.filter(u => u.wantsTeacher && u.role !== 'teacher');
  const teachers = users.filter(u => u.role === 'teacher');
  return `<h2>الإدارة</h2><h3>طلبات مدرسين</h3>` + (req.length ? req.map(u => `<div class="card lesson"><span>${esc(u.name)}<div class="mut" dir="ltr">${esc(u.email)}</div></span><button class="ok sm" data-act="approve" data-id="${esc(u.id)}">فعّل كمدرس</button></div>`).join('') : '<div class="card mut">مفيش طلبات.</div>') +
    `<h3>المدرسين</h3>` + (teachers.length ? teachers.map(u => `<div class="card lesson"><span>${esc(u.name)}<div class="mut" dir="ltr">${esc(u.email)}</div></span><button class="del sm" data-act="revoke" data-id="${esc(u.id)}">شيل</button></div>`).join('') : '<div class="card mut">لسه مفيش مدرسين.</div>') +
    `<p class="mut">عدد المستخدمين: ${users.length}</p>`;
}

const VIEWS = { home: vHome, course: vCourse, lesson: vLesson, mine: vMine, teach: vTeach, editcourse: vEdit, editlesson: vEditLesson, admin: vAdmin };

async function render() {
  let body;
  try {
    if (!S.user || S.view === 'auth') body = vAuth();
    else if ((S.view === 'teach' || S.view === 'editcourse' || S.view === 'editlesson') && !isTeacher()) body = '<div class="card">القسم ده للمدرسين بس.</div>';
    else if (S.view === 'admin' && !S.admin) body = '<div class="card">القسم ده للإدارة بس.</div>';
    else body = await VIEWS[S.view]();
  } catch (e) { console.error(e); S.msg = errText(e); S.good = false; body = ''; }
  $app.innerHTML = header() + msgBox() + body + nav();
  window.scrollTo(0, 0);
}

/* ---------- actions ---------- */
const ACT = {
  nav: d => go(d.v),
  google: async () => {
    const wantsTeacher = !!(document.querySelector('[name=teacher]') || {}).checked;
    S.signingUp = true;
    try {
      const cred = await F.signInWithPopup(auth, F.googleProvider);
      S.user = cred.user;
      const ref = F.doc(db, 'users', cred.user.uid);
      const snap = await F.getDoc(ref);
      if (!snap.exists()) {
        try { await F.setDoc(F.doc(db, 'settings', 'app'), { adminUid: cred.user.uid }); } catch (e) { /* admin already exists */ }
        await F.setDoc(ref, { name: cred.user.displayName || cred.user.email, email: cred.user.email, role: 'student', wantsTeacher });
      }
      await loadProfile();
      S.signingUp = false;
      go('home');
    } finally { S.signingUp = false; }
  },
  tab: d => { S.authTab = d.v; S.msg = ''; render(); },
  filter: d => { S.filter = d.v; render(); },
  course: d => go('course', { id: d.id }),
  editcourse: d => go('editcourse', { id: d.id }),
  editlesson: d => go('editlesson', { id: d.id, lid: d.lid }),
  async lesson(d) {
    const en = (await F.getDoc(F.doc(db, 'enrollments', eid(d.id)))).exists();
    const cs = await F.getDoc(F.doc(db, 'courses', d.id));
    if (!en && !(cs.exists() && cs.data().teacherUid === S.user.uid)) { say('اشترك في الكورس الأول (مجاناً)'); return render(); }
    go('lesson', { id: d.id, lid: d.lid });
  },
  async enroll(d) {
    const cs = await F.getDoc(F.doc(db, 'courses', d.id));
    await F.setDoc(F.doc(db, 'enrollments', eid(d.id)), { uid: S.user.uid, courseId: d.id, courseTitle: cs.data().title });
    say('اشتركت في الكورس', true); render();
  },
  async toggledone(d) {
    const ref = F.doc(db, 'progress', eid(d.id));
    const pr = await F.getDoc(ref);
    let done = pr.exists() ? (pr.data().done || []) : [];
    done = done.includes(d.lid) ? done.filter(x => x !== d.lid) : done.concat(d.lid);
    await F.setDoc(ref, { uid: S.user.uid, courseId: d.id, done });
    render();
  },
  async delcourse(d) {
    if (!confirm('تمسح الكورس وكل دروسه؟')) return;
    for (const l of await lessonsOf(d.id)) await F.deleteDoc(F.doc(db, 'courses', d.id, 'lessons', l.id));
    await F.deleteDoc(F.doc(db, 'courses', d.id));
    say('الكورس اتمسح', true); go('teach');
  },
  async dellesson(d) {
    if (!confirm('تمسح الدرس؟')) return;
    await F.deleteDoc(F.doc(db, 'courses', d.id, 'lessons', d.lid));
    go('editcourse', { id: d.id });
  },
  async approve(d) { await F.updateDoc(F.doc(db, 'users', d.id), { role: 'teacher' }); say('اتفعل كمدرس', true); render(); },
  async revoke(d) { await F.updateDoc(F.doc(db, 'users', d.id), { role: 'student' }); say('اتشال من المدرسين', true); render(); },
  async logout() { await F.signOut(auth); }
};

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACT[el.dataset.act]) return;
  try { await ACT[el.dataset.act](el.dataset); } catch (er) { console.error(er); say(errText(er)); render(); }
});

const FORMS = {
  async login(f) {
    await F.signInWithEmailAndPassword(auth, f.elements.email.value.trim(), f.elements.password.value);
  },
  async signup(f) {
    const name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
    S.signingUp = true;
    try {
      const cred = await F.createUserWithEmailAndPassword(auth, email, f.elements.password.value);
      await F.updateProfile(cred.user, { displayName: name });
      S.user = cred.user;
      try { await F.setDoc(F.doc(db, 'settings', 'app'), { adminUid: cred.user.uid }); } catch (e) { /* admin already exists */ }
      await F.setDoc(F.doc(db, 'users', cred.user.uid), { name, email, role: 'student', wantsTeacher: f.elements.teacher.checked });
      await loadProfile();
      S.signingUp = false;
      say(f.elements.teacher.checked ? 'الحساب اتعمل. طلب المدرس مستني موافقة الإدارة.' : 'الحساب اتعمل', true);
      go('home'); S.msg = 'الحساب اتعمل'; S.good = true; render();
    } finally { S.signingUp = false; }
  },
  async newcourse(f) {
    const ref = await F.addDoc(F.collection(db, 'courses'), { title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), level: f.elements.level.value, teacherUid: S.user.uid, teacherName: S.profile.name, published: false, createdAt: F.serverTimestamp() });
    go('editcourse', { id: ref.id });
  },
  async savecourse(f) {
    await F.updateDoc(F.doc(db, 'courses', f.dataset.id), { title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), level: f.elements.level.value, published: f.elements.published.checked });
    say('اتحفظ', true); render();
  },
  async savelesson(f) {
    const cid = f.dataset.id, lid = f.dataset.lid;
    const data = { title: f.elements.title.value.trim(), body: f.elements.body.value, videoUrl: f.elements.videoUrl.value.trim(), order: Number(f.elements.order.value) || 1 };
    if (data.videoUrl && !safeUrl(data.videoUrl)) { say('لينك الفيديو لازم يبدأ بـ https'); return render(); }
    if (lid) await F.updateDoc(F.doc(db, 'courses', cid, 'lessons', lid), data);
    else await F.addDoc(F.collection(db, 'courses', cid, 'lessons'), data);
    say('اتحفظ', true); go('editcourse', { id: cid }); S.msg = 'اتحفظ'; S.good = true; render();
  }
};
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
  try { await FORMS[f.dataset.form](f); } catch (er) { console.error(er); say(errText(er)); await render(); }
  if (btn) btn.disabled = false;
});

F.onAuthStateChanged(auth, async u => {
  if (S.signingUp) return;
  S.user = u;
  if (u) {
    try { await loadProfile(); if (S.view === 'auth') S.view = 'home'; }
    catch (e) { console.error(e); S.msg = errText(e); S.good = false; }
  } else { S.profile = null; S.admin = false; S.view = 'auth'; }
  render();
});
render();
