// Platform stats popup for the admin view. Numbers are read from the live data
// every time the popup opens; nothing is cached or hard-coded.
const DIALOG_ID = 'bbb-platform-stats';
let wired = false;

const row = (label, value, na) => `<div class="bbb-stats-row"><span>${label}</span><b class="${na ? 'na' : ''}">${value}</b></div>`;
const group = title => `<div class="bbb-stats-group">${title}</div>`;

async function countCourses(F, db) {
  const snap = await F.getDocs(F.query(F.collection(db, 'courses'), F.where('published', '==', true)));
  const out = { courses: snap.size, lessons: 0, quizzes: 0, questions: 0, videos: 0, worksheets: 0 };
  for (const c of snap.docs) {
    let ls;
    try { ls = await F.getDocs(F.collection(db, 'courses', c.id, 'lessons')); } catch (e) { continue; }
    out.lessons += ls.size;
    ls.forEach(l => {
      const d = l.data();
      const q = String(d.quizText || '').trim();
      if (q) { out.quizzes++; out.questions += q.split(/\r?\n\s*\r?\n/).filter(b => b.trim()).length; }
      if (String(d.videoUrl || '').trim()) out.videos++;
      if (/releases\/download\/[\w.-]+\/[\w.-]+\.pdf/.test(String(d.body || ''))) out.worksheets++;
    });
  }
  return out;
}

async function countLibrary() {
  const out = { summaries: 0, ministry: 0, external: 0, series: 0, episodes: 0 };
  try {
    const { HOSTED } = await import('./hosted-data.js');
    const list = Array.isArray(HOSTED) ? HOSTED : [];
    const ours = list.filter(h => String(h.u || '').includes('/releases/download/'));
    out.summaries = new Set(ours.map(h => h.u)).size;
    out.ministry = list.length - ours.length;
  } catch (e) { /* keep zeros */ }
  try {
    const { EXTERNAL_BOOKS } = await import('./external-books.js');
    out.external = (EXTERNAL_BOOKS || []).length;
  } catch (e) { /* keep zero */ }
  try {
    const { SERIES } = await import('./series.js');
    out.series = (SERIES || []).length;
    out.episodes = (SERIES || []).reduce((n, s) => n + (s.episodes || []).length, 0);
  } catch (e) { /* keep zeros */ }
  return out;
}

async function countPeople(F, db) {
  const out = { teachers: null, users: null };
  try {
    let all = 0, last = null;
    for (let i = 0; i < 20; i++) {
      const q = last
        ? F.query(F.collection(db, 'bbbTeacherDirectory'), F.limit(30), F.startAfter(last))
        : F.query(F.collection(db, 'bbbTeacherDirectory'), F.limit(30));
      const snap = await F.getDocs(q);
      all += snap.size;
      if (snap.size < 30) break;
      last = snap.docs[snap.docs.length - 1];
    }
    out.teachers = all;
  } catch (e) { /* stays null */ }
  try {
    const snap = await F.getDocsFromServer(F.collection(db, 'users'));
    out.users = snap.size;
  } catch (e) { /* admin-only; stays null */ }
  return out;
}

function buildDialog(esc) {
  const d = document.createElement('dialog');
  d.id = DIALOG_ID;
  d.className = 'bbb-stats-dialog';
  d.setAttribute('aria-labelledby', 'bbb-stats-title');
  d.innerHTML = `<div class="bbb-stats-head"><h2 id="bbb-stats-title">إحصائيات المنصة</h2><button type="button" class="bbb-stats-close" data-act="close-platform-stats" aria-label="اقفل الإحصائيات">✕</button></div><div class="bbb-stats-body" data-stats-body><p class="bbb-stats-loading">بنجهّز الأرقام من البيانات الحالية…</p></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest?.('[data-act=close-platform-stats]')) d.close();
  });
  return d;
}

async function fill(dialog, { F, db }) {
  const body = dialog.querySelector('[data-stats-body]');
  const [content, library, people] = await Promise.all([countCourses(F, db), countLibrary(), countPeople(F, db)]);
  const num = n => Number(n || 0).toLocaleString('en-US');
  body.innerHTML =
    group('المحتوى') +
    row('كورسات منشورة', num(content.courses)) +
    row('دروس', num(content.lessons)) +
    row('دروس فيها كويز', num(content.quizzes)) +
    row('أسئلة الكويزات', num(content.questions)) +
    row('دروس فيها فيديو', num(content.videos)) +
    row('أوراق عمل مربوطة', num(content.worksheets)) +
    group('المكتبة') +
    row('ملخصات مستضافة', num(library.summaries)) +
    row('كتب الوزارة', num(library.ministry)) +
    row('كتب خارجية', num(library.external)) +
    row('مسلسلات', num(library.series)) +
    row('حلقات', num(library.episodes)) +
    group('الناس') +
    row('مدرسين في الدليل', people.teachers === null ? 'مش متاح' : num(people.teachers), people.teachers === null) +
    row('مستخدمين مسجلين', people.users === null ? 'مش متاح' : num(people.users), people.users === null) +
    `<p class="bbb-stats-note">الأرقام بتتحسب لحظة فتح النافذة من البيانات الحية، مش محفوظة عندنا.</p>`;
}

export function initStatsPopup({ F, db }) {
  if (wired) return;
  wired = true;
  document.addEventListener('click', async e => {
    const btn = e.target.closest?.('[data-act=open-platform-stats]');
    if (!btn) return;
    e.preventDefault();
    const existing = document.getElementById(DIALOG_ID);
    const dialog = existing || buildDialog();
    if (!dialog.open) dialog.showModal();
    const body = dialog.querySelector('[data-stats-body]');
    body.innerHTML = '<p class="bbb-stats-loading">بنجهّز الأرقام من البيانات الحالية…</p>';
    try { await fill(dialog, { F, db }); }
    catch (err) { body.innerHTML = '<p class="bbb-stats-loading">مش قدرنا نقرا الأرقام دلوقتي. جرّب تفتحها تاني.</p>'; }
  });
}

export const statsButton = () => '<button type="button" class="ok" data-act="open-platform-stats">إحصائيات المنصة</button>';
