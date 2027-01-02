// "My repeated mistakes": collects the mistakes returned from essay-question grading across the student's courses
// and sorts them by how often they repeat. Every attempt already saves them in progress, so this page only reads.
export async function mistakesView({S,F,db,esc,eid,colSnap}) {
  const uid = S.user?.uid;
  if (!uid) return '<div class="card mut">سجّل دخول الأول عشان تشوف أخطاءك.</div>';
  let ens = [];
  try {
    ens = await colSnap(F.query(F.collection(db, 'enrollments'), F.where('uid', '==', uid)));
  } catch (e) {
    return '<div class="card mut">مش قادرين نجيب كورساتك دلوقتي، جرّب تاني بعد شوية.</div>';
  }
  const items = [];
  let essays = 0, corrected = 0, tries = 0;
  for (const e of ens.slice(0, 20)) {
    const cid = e.courseId;
    if (typeof cid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(cid)) continue;
    let title = '';
    try { const cs = await F.getDoc(F.doc(db, 'courses', cid)); if (cs.exists()) title = String(cs.data().title || ''); } catch (err) { /* keep going */ }
    let pr;
    try { pr = await F.getDoc(F.doc(db, 'progress', eid(cid))); } catch (err) { continue; }
    if (!pr.exists()) continue;
    const quizzes = pr.data().quizzes || {};
    for (const lid of Object.keys(quizzes)) {
      const q = quizzes[lid];
      if (!q) continue;
      tries += Number(q.tries || 1);
      const list = Array.isArray(q.essays) ? q.essays : [];
      for (const a of list) {
        essays += 1;
        if (a && a.score != null) corrected += 1;
        const ms = Array.isArray(a && a.mistakes) ? a.mistakes : [];
        for (const m of ms) {
          const wrong = typeof m === 'string' ? m : (m && (m.wrong || m.fix) || '');
          const right = typeof m === 'string' ? '' : (m && m.right || '');
          const why = typeof m === 'string' ? '' : (m && (m.why || m.note) || '');
          if (!wrong && !right) continue;
          items.push({ title, wrong, right, why, at: Number(q.at || 0) });
        }
      }
    }
  }
  const by = new Map();
  for (const it of items) {
    const k = String(it.right || it.wrong).toLowerCase().trim();
    if (!k) continue;
    const cur = by.get(k);
    if (cur) {
      cur.n += 1;
      if (!cur.why && it.why) cur.why = it.why;
      if (it.at > cur.at) cur.at = it.at;
    } else by.set(k, { ...it, n: 1 });
  }
  const list = [...by.values()].sort((a, b) => (b.n - a.n) || (b.at - a.at)).slice(0, 40);
  const head = `<div class="card"><h2 style="margin:0 0 6px">أخطائي المتكررة</h2>
    <div class="mut">${corrected
      ? `اتصحح لك ${corrected} إجابة مكتوبة${list.length === 1 ? '، ولقينا خطأ واحد متكرر' : list.length ? `، ولقينا ${list.length} أخطاء متكررة` : ' ومن غير أخطاء مسجلة لحد دلوقتي'}`
      : 'لسه مفيش إجابات مكتوبة اتصححت. الأخطاء بتظهر هنا بعد ما تحل سؤال مقالي في اختبار درس.'}</div>
    ${tries ? `<div class="mut" style="margin-top:4px">عدد المحاولات: ${tries}</div>` : ''}</div>`;
  if (!list.length) {
    return head + `<div class="card mut">${essays
      ? 'الإجابات اللي اتصححت لحد دلوقتي مفيش فيها أخطاء تتكرر. كمّل وارجع هنا بعد الاختبارات الجاية.'
      : 'افتح أي درس فيه سؤال مقالي، اكتب إجابتك، وبعد التصحيح هتلاقي أخطاءك هنا متجمعة.'}</div>
      <button class="sec back-nav" data-act="learningParent">رجوع</button>`;
  }
  const rows = list.map(it => `<div class="card" style="margin:8px 0;padding:10px 12px">
    <div dir="ltr" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-start">
      <span style="text-decoration:line-through;opacity:.7;color:#f0a3a3">${esc(it.wrong || '—')}</span>
      ${it.right ? `<span style="font-weight:700;color:#8de0b0">→ ${esc(it.right)}</span>` : ''}
      ${it.n > 1 ? `<span class="tag" style="margin:0">${it.n === 2 ? 'اتكررت مرتين' : `اتكررت ${it.n} مرات`}</span>` : ''}
    </div>
    ${it.why ? `<div class="mut" style="font-size:12.5px;margin-top:5px" dir="auto">${esc(it.why)}</div>` : ''}
    ${it.title ? `<div class="mut" style="font-size:11.5px;margin-top:5px" dir="auto">${esc(it.title)}</div>` : ''}
  </div>`).join('');
  return head + rows + '<button class="sec back-nav" data-act="learningParent">رجوع</button>';
}
