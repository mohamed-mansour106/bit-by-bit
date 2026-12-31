// Student portfolio: everything about the student in one page, printable to PDF.
const CSS = `<style id="bbb-port-css">
.bbb-port .p-hero{display:flex;align-items:center;gap:12px}
.bbb-port .p-hero b{font-size:18px;display:block}
.bbb-port .p-hero .mut{font-size:12.5px}
.bbb-port .p-face{width:54px;height:54px;border-radius:50%;overflow:hidden;flex:none;background:#1b2a4d;display:grid;place-items:center}
.bbb-port .p-face svg,.bbb-port .p-face img{width:100%;height:100%;display:block}
.bbb-port .p-nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
.bbb-port .p-num{background:#0e1730;border:1px solid var(--line);border-radius:12px;padding:9px 10px}
.bbb-port .p-num b{display:block;font-size:19px;line-height:1.3}
.bbb-port .p-num span{color:var(--mut);font-size:12px}
.bbb-port h3{font-size:15.5px;margin:0 0 8px}
.bbb-port .p-course{border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0;background:#0e1730}
.bbb-port .p-line{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0;border-top:1px solid rgba(36,50,87,.7)}
.bbb-port .p-line:first-of-type{border-top:0}
.bbb-port .p-line span{color:var(--mut);flex:none}
.bbb-port .p-essay{border-inline-start:3px solid #0f766e;padding:6px 10px;margin:7px 0;background:#0e1730;border-radius:8px;font-size:13px;line-height:1.75}
.bbb-port .p-essay b{display:block;font-size:12.5px;color:#7fe3d0;margin-bottom:3px}
.bbb-port .p-essay .ok-line{color:#8fe3a0}
.bbb-port .p-essay .bad-line{color:#ffb4a8}
.bbb-port .p-cert{display:flex;gap:9px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:7px 0;background:#0e1730;font-size:13px}
.bbb-port .p-empty{color:var(--mut);font-size:13px;margin:6px 0}
@page{margin:12mm}
@media print{
 .bbb-port{color:#111;background:#fff}
 .bbb-port .card,.bbb-port .p-num,.bbb-port .p-course,.bbb-port .p-essay,.bbb-port .p-cert{background:#fff!important;border:1px solid #cfd6e2!important;box-shadow:none!important}
 .bbb-port .p-course,.bbb-port .p-essay,.bbb-port .p-cert,.bbb-port .p-num{break-inside:avoid;page-break-inside:avoid}
 .bbb-port section.card{margin:8px 0!important;padding:10px!important}
 .bbb-port .p-nums{grid-template-columns:repeat(3,minmax(0,1fr))!important}
 .bbb-port .p-num b,.bbb-port h2,.bbb-port h3,.bbb-port b{color:#111!important}
 .bbb-port .mut,.bbb-port .p-num span,.bbb-port .p-line span{color:#4a5568!important}
 .bbb-port .p-essay b{color:#0f5c53!important}
 .bbb-port .ok-line{color:#1a7f37!important}
 .bbb-port .bad-line{color:#b42318!important}
 .bbb-port .tag{background:#eef2f7!important;color:#334155!important;border:1px solid #cfd6e2!important}
 .bbb-port .bar{background:#e6eaf1!important}
 .bbb-port .bar i{background:#0f766e!important}
 .bbb-port .p-printhead{display:block!important;text-align:center;margin-bottom:10px}
 .bbb-port .p-foot{display:block!important;margin-top:14px;font-size:11px;color:#667085;text-align:center}
}
.bbb-port .p-printhead,.bbb-port .p-foot{display:none}
</style>`;

const num = v => Number.isFinite(v) ? v : 0;
const pct = (a, b) => b > 0 ? Math.round(100 * num(a) / b) : 0;
const clip = (s, n) => typeof s === 'string' ? s.slice(0, n) : '';
const arDate = ts => { try { return new Date(ts).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return ''; } };

function faceHtml(S) {
  const p = S.profile || {};
  const name = clip(typeof p.name === 'string' ? p.name : '', 60);
  const initial = name ? name.trim().charAt(0) : '؟';
  return `<div class="p-face" aria-hidden="true"><b style="font-size:22px">${initial}</b></div>`;
}

// Small card that sits on the «أنا طالب» page.
export function portfolioCard({ S, esc }) {
  if (!S.user?.uid || S.cached || S.profile?.role !== 'student') return '';
  return `<section class="card bbb-port-card noprint" data-portfolio-entry>
    <h3 style="margin:0 0 6px">بورتفوليو الطالب</h3>
    <p class="mut" style="margin:0 0 10px">كل حاجة عن مستواك في مكان واحد: الدروس اللي خلصتها، درجات الاختبارات، إجاباتك المقالية وتصحيحها، إحصائيات المذاكرة، والشهادات. وتقدر تصدّره PDF مرتب باسمك.</p>
    <button type="button" class="ok" data-act="nav" data-v="portfolio">افتح البورتفوليو</button>
  </section>`;
}

export async function vPortfolio({ S, F, db, auth, esc, parseQuiz }) {
  const uid = S.user?.uid, params = S.p;
  const current = () => !!uid && !S.cached && S.user?.uid === uid && auth.currentUser?.uid === uid && S.view === 'portfolio' && S.p === params;
  const offlineMsg = '<div class="card mut">البورتفوليو محتاج اتصال بالنت عشان يجمع بياناتك.</div><button class="sec back-nav" data-act="nav" data-v="mine">رجوع</button>';
  if (S.cached) return offlineMsg;
  if (!S.profile || S.profile.role !== 'student') return `<div class="card mut">البورتفوليو ده بيظهر لحساب الطالب.</div><button class="sec back-nav" data-act="nav" data-v="mine">رجوع</button>`;
  if (!current()) return '';

  let ens = [];
  try {
    const snap = await F.getDocsFromServer(F.query(F.collection(db, 'enrollments'), F.where('uid', '==', uid)));
    ens = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (e) {
    if (e.code === 'permission-denied' || e.code === 'unauthenticated') return '<div class="card mut">مش مسموح نقرا بياناتك دلوقتي.</div>';
    return offlineMsg;
  }
  if (!current()) return '';

  const loaded = [], courseRows = [];
  let lessonsDone = 0, lessonsTotal = 0, quizzesTaken = 0, quizScore = 0, quizTotal = 0, coursesFinished = 0;
  const essayBlocks = [], certs = [];

  const rows = ens.slice(0, 20);
  for (let i = 0; i < rows.length; i += 4) {
    if (!current()) return '';
    const group = await Promise.all(rows.slice(i, i + 4).map(async en => {
      const cid = en.courseId;
      if (typeof cid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(cid)) return null;
      try {
        const [cs, lsSnap, pr] = await Promise.all([
          F.getDocFromServer(F.doc(db, 'courses', cid)),
          F.getDocsFromServer(F.collection(db, 'courses', cid, 'lessons')),
          F.getDocFromServer(F.doc(db, 'progress', uid + '_' + cid))
        ]);
        if (!cs.exists()) return null;
        const c = cs.data();
        const lessons = lsSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        const p = pr.exists() ? pr.data() : {};
        const done = Array.isArray(p.done) ? p.done.filter(id => lessons.some(l => l.id === id)) : [];
        const quizzes = p.quizzes && typeof p.quizzes === 'object' ? p.quizzes : {};
        return { cid, c, lessons, done, quizzes };
      } catch { return null; }
    }));
    if (!current()) return '';
    for (const it of group) if (it) loaded.push(it);
  }

  for (const { cid, c, lessons, done, quizzes } of loaded) {
    lessonsDone += done.length; lessonsTotal += lessons.length;
    if (lessons.length && done.length === lessons.length) { coursesFinished += 1; certs.push({ cid, title: clip(String(c.title || ''), 120), teacher: clip(String(c.teacherName || ''), 80) }); }
    const lines = [];
    for (const l of lessons) {
      const q = quizzes[l.id];
      const isDone = done.includes(l.id);
      if (q && Number.isFinite(Number(q.total)) && Number(q.total) > 0) {
        quizzesTaken += 1; quizScore += num(Number(q.score)); quizTotal += num(Number(q.total));
      }
      if (isDone || q) lines.push(`<div class="p-line"><bdi dir="auto">${esc(clip(String(l.title || ''), 90))}</bdi><span>${q && Number(q.total) > 0 ? `${num(Number(q.score))}/${num(Number(q.total))}` : (isDone ? 'خلصته' : '')}</span></div>`);
      // essays
      if (q && Array.isArray(q.essays) && q.essays.length && essayBlocks.length < 24) {
        let quiz = [];
        try { quiz = parseQuiz(String(l.quizText || '')); } catch { quiz = []; }
        for (const e of q.essays.slice(0, 3)) {
          const qi = num(Number(e.qi));
          const qText = quiz[qi] ? clip(String(quiz[qi].q || ''), 160) : '';
          essayBlocks.push(`<div class="p-essay"><b>${esc(clip(String(l.title || ''), 60))} — سؤال ${qi + 1}${qText ? ': ' + esc(qText) : ''}</b>
            <div><span class="mut">إجابتك:</span> <bdi dir="auto">${esc(clip(String(e.answer || ''), 500))}</bdi></div>
            ${e.score != null ? `<div class="${e.ok ? 'ok-line' : 'bad-line'}">التصحيح: ${esc(String(num(Number(e.score))))} من 10${e.verdict ? ' — ' + esc(clip(String(e.verdict), 160)) : ''}</div>` : (e.error ? '<div class="mut">التصحيح الآلي مش متاح للسؤال ده دلوقتي.</div>' : '')}
            ${e.corrected ? `<div><span class="mut">الصيغة الأفضل:</span> <bdi dir="auto">${esc(clip(String(e.corrected), 400))}</bdi></div>` : ''}
            ${e.tip ? `<div class="mut">${esc(clip(String(e.tip), 200))}</div>` : ''}</div>`);
        }
      }
    }
    courseRows.push({ cid, title: clip(String(c.title || ''), 120), pc: pct(done.length, lessons.length), done: done.length, total: lessons.length, lines: lines.join('') || '<div class="p-empty">لسه ما بدأتش دروس الكورس ده.</div>' });
  }

  // Focus-mode minutes written by the focus tool: focusStats/{uid}/days/{YYYY-MM-DD}
  let focus = null;
  try {
    const fs_ = await F.getDocsFromServer(F.collection(db, 'focusStats', uid, 'days'));
    if (!current()) return '';
    const days = fs_.docs.map(d => ({ day: d.id, ...d.data() }))
      .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d.day) && Number(d.minutes) > 0)
      .map(d => ({ day: d.day, minutes: Math.min(720, Math.max(0, Math.round(Number(d.minutes) || 0))), sessions: Math.max(0, Math.round(Number(d.sessions) || 0)) }));
    if (days.length) {
      const cutoff = n => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - n + 1); return t; };
      const sum = (from) => days.filter(d => new Date(d.day + 'T00:00:00') >= from).reduce((a, d) => a + d.minutes, 0);
      const active = days.filter(d => new Date(d.day + 'T00:00:00') >= cutoff(30));
      const best = days.slice().sort((a, b) => b.minutes - a.minutes)[0];
      focus = { d7: sum(cutoff(7)), d30: sum(cutoff(30)), activeDays: active.length, sessions: active.reduce((a, d) => a + d.sessions, 0), best };
    }
  } catch { focus = null; }

  const streak = (() => {
    const p = S.profile || {};
    const t = new Date(); const today = t.toISOString().slice(0, 10);
    const y = new Date(t.getTime() - 86400000).toISOString().slice(0, 10);
    return (p.lastDay === today || p.lastDay === y) ? num(Number(p.streak)) : 0;
  })();
  const avg = quizTotal ? Math.round(100 * quizScore / quizTotal) : 0;
  const name = clip(typeof S.profile.name === 'string' ? S.profile.name : '', 60) || 'طالب';
  const schoolMap = { gov: 'حكومي', private: 'خاص', international: 'انترناشيونال' };
  const school = Object.hasOwn(schoolMap, S.profile.schoolType) ? schoolMap[S.profile.schoolType] : '';
  const printed = arDate(Date.now());

  const coursesHtml = courseRows.length ? courseRows.map(c => `<div class="p-course"><div class="p-line" style="border:0;padding-top:0"><bdi dir="auto"><b>${esc(c.title)}</b></bdi><span>${c.pc}%</span></div><div class="bar"><i style="width:${c.pc}%"></i></div><div class="mut" style="font-size:12.5px">خلّصت ${c.done} من ${c.total} درس</div>${c.lines}</div>`).join('') : '<p class="p-empty">لسه ما اشتركتش في كورسات.</p>';

  return `${CSS}<div class="bbb-port" dir="rtl" lang="ar">
  <div class="p-printhead"><b style="font-size:16px">Bit by Bit — بورتفوليو الطالب</b><div style="font-size:12px">${esc(name)}${school ? ' — ' + school : ''} — ${printed}</div></div>
  <section class="card">
    <div class="p-hero">${faceHtml(S)}<div><b>${esc(name)}</b><div class="mut">بورتفوليو الطالب${school ? ' — مدرسة ' + school : ''}</div></div></div>
    <div class="p-nums">
      <div class="p-num"><b>${lessonsDone}/${lessonsTotal || 0}</b><span>دروس مكتملة</span></div>
      <div class="p-num"><b>${coursesFinished}</b><span>كورسات خلّصتها</span></div>
      <div class="p-num"><b>${quizzesTaken ? avg + '%' : '—'}</b><span>متوسط الاختبارات${quizzesTaken ? ' (' + quizzesTaken + ' اختبار)' : ''}</span></div>
      <div class="p-num"><b>${essayBlocks.length}</b><span>إجابات مقالية مصححة</span></div>
      <div class="p-num"><b>${streak}</b><span>يوم متتابع في المذاكرة</span></div>
      <div class="p-num"><b>${certs.length}</b><span>شهادات إتمام</span></div>
    </div>
  </section>
  <section class="card"><h3>الدروس المكتملة ودرجات الاختبارات</h3>${coursesHtml}</section>
  <section class="card"><h3>إجاباتي المقالية وتصحيحها</h3>${essayBlocks.join('') || '<p class="p-empty">لسه ما جاوبتش أسئلة مقالية.</p>'}</section>
  <section class="card"><h3>إحصائيات المذاكرة</h3>
    <div class="p-line"><b>أيام المذاكرة المتتابعة</b><span>${streak} يوم</span></div>
    <div class="p-line"><b>دروس خلّصتها</b><span>${lessonsDone}</span></div>
    <div class="p-line"><b>اختبارات حلّيتها</b><span>${quizzesTaken}</span></div>
    <div class="p-line"><b>متوسط الدرجات</b><span>${quizzesTaken ? avg + '%' : '—'}</span></div>
    ${focus ? `<div class="p-line"><b>دقايق التركيز (آخر ٧ أيام)</b><span>${focus.d7} دقيقة</span></div>
    <div class="p-line"><b>دقايق التركيز (آخر ٣٠ يوم)</b><span>${focus.d30} دقيقة</span></div>
    <div class="p-line"><b>جلسات تركيز في ٣٠ يوم</b><span>${focus.sessions}</span></div>
    <div class="p-line"><b>أفضل يوم تركيز</b><span>${focus.best.minutes} دقيقة — ${arDate(focus.best.day)}</span></div>` : ''}
  </section>
  <section class="card"><h3>الشهادات</h3>${certs.length ? certs.map(c => `<div class="p-cert"><span class="tag" style="margin:0">شهادة</span><div><bdi dir="auto"><b>${esc(c.title)}</b></bdi><div class="mut">${c.teacher ? 'المدرّس: ' + esc(c.teacher) : 'شهادة إتمام'}</div></div></div>`).join('') : '<p class="p-empty">الشهادة بتظهر لما تخلّص كل دروس الكورس.</p>'}</section>
  <div class="row noprint" style="margin-top:12px">
    <button class="ok" data-act="print">تصدير بورتفوليو الطالب (PDF)</button>
    <button class="sec back-nav" data-act="nav" data-v="mine">رجوع</button>
  </div>
  <p class="mut noprint">هتفتح شاشة الطباعة: اختار «حفظ كـ PDF» عشان تحتفظ بنسخة أو تبعتاها.</p>
  <div class="p-foot">اتولّد من منصة Bit by Bit — ${printed}</div>
</div>`;
}
