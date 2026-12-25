import { esc, unitOf, gameOf, starsFor, loadStore, todayStr, starStr } from './games.js?v=learning-pilot-3';
export function vGame(S) {
  const g = S.g;
  if (!g) return '<div class="card">اختار لعبة من تاب الألعاب.</div>';
  const u = unitOf(g.uk), gm = gameOf(g.id);
  const head = `<div class="mut">${esc(u.grade)} - وحدة ${u.unit}: ${esc(u.title)} ${g.daily ? ' - ◎ تحدي اليوم' : ''}</div><h2 style="margin:4px 0 10px">${gm.icon} ${esc(gm.ar)}</h2>`;
  if (g.phase === 'end') {
    const n = starsFor(g);
    const st = loadStore(S);
    return head + `<div class="card" style="text-align:center">
      <div style="font-size:44px">${n >= 3 ? '★' : n === 2 ? '!' : '+'}</div>
      <h3>${n >= 3 ? 'ممتاز!' : n === 2 ? 'كويس جدًا!' : 'محاولة حلوة!'}</h3>
      <div style="font-size:26px">${starStr(n)}</div>
      ${n < 3 ? '<div class="mut">العب تاني عشان تاخد 3 نجوم.</div>' : ''}
      ${g.daily && st.daily.date === todayStr() && st.daily.done ? '<div class="msg good">◎ خلصت تحدي اليوم!</div>' : ''}
      <div class="row" style="justify-content:center;margin-top:12px">
        <button data-act="gact" data-a="again">العب تاني</button>
        <button class="sec back-nav" data-act="gact" data-a="back">رجوع للألعاب</button>
      </div></div>`;
  }
  if (g.id === 'match') return head + vMatch(g);
  if (g.id === 'listen') return head + vListen(g);
  if (g.id === 'sentence') return head + vSentence(g);
  if (g.id === 'race') return head + vRace(g);
  if (g.id === 'scramble') return head + vScramble(g);
  if (g.id === 'read') return head + vRead(g, u);
  return head + '<div class="card">اللعبة مش معروفة.</div>';
}

function vMatch(g) {
  const cards = g.deck.map((c, i) => {
    const isOpen = g.open.includes(i) || g.matched.includes(i);
    const matched=g.matched.includes(i), cls = matched ? 'gflip done' : isOpen ? 'gflip on' : 'gflip';
    const label = `بطاقة ${i+1} من ${g.deck.length}: ${matched?'اتطابقت، ':''}${isOpen?c.t:'مقفولة'}`;
    return `<button type="button" class="${cls}" data-act="gact" data-a="flip" data-i="${i}" aria-label="${esc(label)}" ${matched ? 'disabled' : ''}>${isOpen ? `<span dir="${c.en ? 'ltr' : 'rtl'}">${esc(c.t)}</span>` : '<span aria-hidden="true">؟</span>'}</button>`;
  }).join('');
  return `<div class="card mut" role="status" aria-live="polite" aria-atomic="true">عدد المحاولات: ${g.moves} - طابق ${g.matched.length / 2} من ${g.deck.length / 2}</div><div class="gmatch ${g.deck.length === 8 ? 'compact' : ''}">${cards}</div>`;
}

function vListen(g) {
  const r = g.rounds[g.round];
  const opts = r.opts.map((w, i) => `<button class="sec gopt" data-act="gact" data-a="listenpick" data-i="${i}" ${g.locked ? 'disabled' : ''} style="${g.locked ? (w === r.w ? 'background:#10301f' : '') : ''}">${esc(w.ar)}</button>`).join('');
  return `<div class="card" style="text-align:center">
    <div class="mut">سؤال ${g.round + 1} من ${g.rounds.length} - صح: ${g.score}</div>
    <p>اسمع الكلمة واختار معناها:</p>
    <button data-act="gact" data-a="speak" style="font-size:18px">♪ اسمع ${g.spoken ? 'تاني' : ''}</button>
    <div class="gopts">${opts}</div></div>`;
}

function vSentence(g) {
  const r = g.rounds[g.round];
  const pool = r.pool.filter(p => !r.built.includes(p.i)).map(p => `<button class="sec gtile" data-act="gact" data-a="sbadd" data-i="${p.i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`).join('');
  const built = r.built.map(i => { const p = r.pool.find(x => x.i === i); return `<button class="gtile on" data-act="gact" data-a="sbrem" data-i="${i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`; }).join('');
  const fb = r.done === true ? '<div class="msg good">صح! ✓</div>' : r.done === 'wrong' ? '<div class="msg">لأ، جرب تاني. الترتيب مش مظبوط.</div>' : '';
  return `<div class="card">
    <div class="mut">جملة ${g.round + 1} من ${g.rounds.length}</div>
    <p>رتب الجملة: <b>${esc(r.s.ar)}</b></p>
    <div class="gbuilt" dir="ltr">${built || '<span class="mut">دوس على الكلمات بالترتيب…</span>'}</div>
    <div class="gtiles" dir="ltr">${pool}</div>
    ${fb}
    ${r.done === true ? '<button data-act="gact" data-a="sbnext">' + (g.round + 1 < g.rounds.length ? 'الجملة اللي بعدها' : 'النتيجة') + '</button>' : '<button data-act="gact" data-a="sbcheck" ' + (r.built.length === r.s.w.length ? '' : 'disabled') + '>تأكد</button>'}</div>`;
}

function vRace(g) {
  const r = g.rounds[g.round];
  const opts = r.o.map((t, i) => `<button class="sec gopt" data-act="gact" data-a="qpick" data-i="${i}" ${g.locked ? 'disabled' : ''} dir="auto">${esc(t)}</button>`).join('');
  return `<div class="card">
    <div class="mut">سؤال ${g.round + 1} من ${g.rounds.length} - صح: ${g.correct}</div>
    <div class="gtimer"><i style="animation-duration:10s"></i></div>
    <p dir="auto"><b>${esc(r.q)}</b></p>
    <div class="gopts">${opts}</div></div>`;
}

function vScramble(g) {
  const r = g.rounds[g.round];
  const target = r.w.en.length;
  const pool = r.pool.filter(p => !r.built.includes(p.i)).map(p => `<button class="sec gtile" data-act="gact" data-a="scadd" data-i="${p.i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`).join('');
  const built = r.built.map(i => { const p = r.pool.find(x => x.i === i); return `<button class="gtile on" data-act="gact" data-a="screm" data-i="${i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`; }).join('');
  const fb = r.done === true ? '<div class="msg good">صح! الكلمة هي <b dir="ltr">' + esc(r.w.en) + '</b> ✓</div>' : r.done === 'wrong' ? '<div class="msg">لأ، الحروف مش مظبوطة. جرب تاني.</div>' : '';
  return `<div class="card">
    <div class="mut">كلمة ${g.round + 1} من ${g.rounds.length}</div>
    <p>إيه الكلمة اللي معناها: <b>${esc(r.w.ar)}</b>؟</p>
    <div class="gbuilt" dir="ltr" style="letter-spacing:2px">${built || '<span class="mut">رتب الحروف…</span>'}</div>
    <div class="gtiles" dir="ltr">${pool}</div>
    ${fb}
    ${r.done === true ? '<button data-act="gact" data-a="scnext">' + (g.round + 1 < g.rounds.length ? 'الكلمة اللي بعدها' : 'النتيجة') + '</button>' : `<button data-act="gact" data-a="speak2" class="sec">♪ اسمعها</button> <button data-act="gact" data-a="sccheck" ${r.built.length === target ? '' : 'disabled'}>تأكد</button>`}</div>`;
}

function vRead(g, u) {
  const rd = u.reading;
  if (g.qi >= g.questions.length) return '';
  const q = g.questions[g.qi];
  const opts = q.o.map((t, i) => `<button class="sec gopt" data-act="gact" data-a="rpick" data-i="${i}" ${g.locked ? 'disabled' : ''} style="${g.locked ? (i === q.a ? 'background:#10301f' : (g.picks[g.qi] === i ? 'background:#3a1d1d' : '')) : ''}" dir="auto">${esc(t)}</button>`).join('');
  return `<div class="card">
    <h3 dir="ltr" style="text-align:left">${esc(rd.title)}</h3>
    <p dir="ltr" style="text-align:left" class="body">${esc(rd.text)}</p></div>
    <div class="card">
    <div class="mut">سؤال ${g.qi + 1} من ${g.questions.length}</div>
    <p dir="auto"><b>${esc(q.q)}</b></p>
    <div class="gopts">${opts}</div>
    ${g.locked ? `<button data-act="gact" data-a="rnext">${g.qi + 1 < g.questions.length ? 'السؤال اللي بعده' : 'النتيجة'}</button>` : ''}</div>`;
}
