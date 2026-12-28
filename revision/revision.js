// Bit by Bit revision practice: static, no account, nothing leaves the browser.
const appUrl = 'https://mohamed-mansour106.github.io/bit-by-bit/';
const key = id => 'bbb-rev-v2-' + id;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };


const HERO = '<svg viewBox="0 0 200 110" role="img" aria-label="دفتر وقلم وعلامة صح"><defs><linearGradient id="revg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ee0c0"/><stop offset="1" stop-color="#3aa0ff"/></linearGradient></defs>' +
  '<rect x="42" y="16" width="118" height="78" rx="10" fill="#151f33" stroke="#26334d"/>' +
  '<rect x="56" y="30" width="90" height="7" rx="3.5" fill="#26334d"/>' +
  '<rect x="56" y="46" width="66" height="7" rx="3.5" fill="#26334d"/>' +
  '<rect x="56" y="62" width="80" height="7" rx="3.5" fill="#26334d"/>' +
  '<path class="draw" d="M112 84 l9 9 l22 -26" fill="none" stroke="url(#revg)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path class="float" d="M30 26 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5z" fill="#7ee0c0" opacity=".9"/>' +
  '<circle class="float f2" cx="176" cy="24" r="4" fill="#ffd166"/>' +
  '<circle class="float f3" cx="28" cy="80" r="3" fill="#7ee0c0" opacity=".7"/>' +
  '<circle class="float f2" cx="172" cy="88" r="2.5" fill="#3aa0ff" opacity=".8"/></svg>';

const TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13 l5 5 l11 -13" fill="none" stroke="#2fbf8f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function hero() { const d = el('div', 'hero'); d.innerHTML = HERO; return d; }

const band = pct => pct >= 80 ? { t: 'جاهز', c: 'ok' } : pct >= 60 ? { t: 'قريب', c: '' } : { t: 'محتاج مراجعة', c: 'bad' };

// ---- grading -------------------------------------------------------------
const norm = s => String(s == null ? '' : s).toLowerCase()
  .replace(/[\u2018\u2019\u02bc`]/g, "'")
  .replace(/[\u2013\u2014]/g, '-')
  .replace(/\s+/g, ' ').trim()
  .replace(/[.?!،,;]+$/, '')
  .replace(/\s+([.,!?;])/g, '$1');
const one = (typed, accepts) => Array.isArray(accepts) && accepts.some(a => norm(a) === norm(typed));
const isAuto = q => !!q && q.t !== 'open';
const LETTERS = 'abcd';

const answerText = q => {
  if (!q) return '';
  if (q.t === 'mcq') return q.choices[q.ai];
  if (q.t === 'matching') return q.key.map((k, i) => (i + 1) + '-' + LETTERS[k]).join(', ');
  if (q.t === 'order') return (q.accepts || [])[0] || '';
  if (q.parts) return q.parts.map(p => p[0]).join(' / ');
  return (q.accepts || []).join(' / ');
};

function correct(q, ans) {
  if (!q || ans == null) return false;
  if (q.t === 'mcq') return ans === q.ai;
  if (q.t === 'text' || q.t === 'bank') return typeof ans === 'string' && ans.trim() !== '' && one(ans, q.accepts);
  if (q.t === 'fill_two' || q.t === 'cloze') {
    const v = Array.isArray(ans) ? ans : [];
    if (q.parts.every((p, i) => one(v[i] || '', p))) return true;
    if (q.t === 'fill_two') {
      const joined = v.join(' ');
      const target = q.parts.map(p => p[0]);
      return one(joined, [target.join(' ')]) || norm(joined) === norm(target.join(''));
    }
    return false;
  }
  if (q.t === 'matching') { const v = Array.isArray(ans) ? ans : []; return q.key.every((k, i) => v[i] === k); }
  if (q.t === 'order') {
    const v = Array.isArray(ans) ? ans : [];
    if (v.length !== (q.words || []).length) return false;
    const built = v.map(x => q.words[x]).join(' ').replace(/,/g, '');
    return (q.accepts || []).some(a => norm(String(a).replace(/,/g, '')) === norm(built));
  }
  return false;
}

function touched(q, ans) {
  if (ans == null) return false;
  if (q.t === 'mcq') return typeof ans === 'number';
  if (q.t === 'matching') return Array.isArray(ans) && ans.length === q.left.length && ans.every(x => typeof x === 'number');
  if (q.t === 'order') return Array.isArray(ans) && ans.length > 0;
  if (q.t === 'fill_two' || q.t === 'cloze') return Array.isArray(ans) && ans.some(x => String(x == null ? '' : x).trim() !== '');
  return String(ans).trim() !== '';
}

const GAP = /\s*_{2,}\s*/;

function dragChip(node, payload, dropSelector, onDrop) {
  node.addEventListener('pointerdown', ev => {
    if (node.disabled || ev.button > 0) return;
    const startX = ev.clientX, startY = ev.clientY;
    let ghost = null, moved = false;
    const move = e => {
      if (!moved && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) < 8) return;
      if (!moved) {
        moved = true;
        const r = node.getBoundingClientRect();
        ghost = node.cloneNode(true);
        ghost.classList.add('dragghost');
        ghost.style.width = r.width + 'px';
        ghost.style.height = r.height + 'px';
        document.body.append(ghost);
      }
      ghost.style.left = (e.clientX - 20) + 'px';
      ghost.style.top = (e.clientY - 24) + 'px';
      document.querySelectorAll(dropSelector + '.dropover').forEach(n => n.classList.remove('dropover'));
      const t = document.elementFromPoint(e.clientX, e.clientY);
      const zone = t && t.closest(dropSelector);
      if (zone) zone.classList.add('dropover');
    };
    const end = e => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', end);
      document.removeEventListener('pointercancel', end);
      if (ghost) ghost.remove();
      document.querySelectorAll(dropSelector + '.dropover').forEach(n => n.classList.remove('dropover'));
      if (!moved) return;
      const t = document.elementFromPoint(e.clientX, e.clientY);
      const zone = t && t.closest(dropSelector);
      if (zone) onDrop(zone, payload);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
  });
}

export function boot(data) {
  const root = document.querySelector('[data-rev]');
  if (!root) return;
  const id = (data.grade || 'grade') + (data.mode === 'exam' ? '-exam' : '');
  const qs = data.questions || [];
  const total = qs.length;
  const exam = data.mode === 'exam';
  const autoTotal = qs.filter(isAuto).length;
  const writingTotal = total - autoTotal;
  let submitted = false;
  let state = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(key(id)) || 'null');
      if (raw && Array.isArray(raw.answers) && raw.answers.length <= total) { raw.checked = raw.checked || {}; return raw; }
    } catch {}
    return { answers: [], index: 0, checked: {} };
  }
  function save() { try { localStorage.setItem(key(id), JSON.stringify(state)); } catch {} }
  function reset() { state = { answers: [], index: 0, checked: {} }; submitted = false; try { localStorage.removeItem(key(id)); } catch {} render(); }
  function goTo(i) { state.index = i; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  function render() {
    root.replaceChildren();
    root.append(header());
    if (state.index >= total) { if (exam && !submitted) { root.append(submitCard()); return; } root.append(result()); return; }
    root.append(questionCard(qs[state.index], state.index));
    // English questions inside an RTL page: let each line pick its own base direction
    // so a sentence keeps its full stop at the end instead of moving it to the front.
    root.querySelectorAll('.q,.chip,.mrow b,.fb,.wbox').forEach(n => { if (!n.dir) n.dir = 'auto'; });
  }

  function header() {
    const h = el('div');
    const bar = el('div', 'progress'); const fill = el('i');
    fill.style.width = Math.round((Math.min(state.index, total) / total) * 100) + '%';
    bar.append(fill);
    const meta = el('div', 'meta');
    meta.append(el('span', null, 'سؤال ' + Math.min(state.index + 1, total) + ' من ' + total));
    meta.append(el('span', null, data.title || ''));
    h.append(bar, meta);
    return h;
  }

  function nav(i, label) {
    const row = el('div', 'row');
    if (i > 0) {
      const prev = el('button', 'btn', 'السؤال اللي قبله'); prev.type = 'button';
      prev.addEventListener('click', () => goTo(i - 1));
      row.append(prev);
    }
    const next = el('button', 'btn primary', label || (i + 1 >= total ? (exam ? 'راجع وأسلّم' : 'شوف النتيجة') : 'السؤال اللي بعده'));
    next.type = 'button';
    next.addEventListener('click', () => goTo(i + 1));
    row.append(next);
    return row;
  }

  // question text with inline inputs where the sentence has blanks
  function sentence(q, values, onChange, disabled) {
    const p = el('p', 'q');
    const parts = String(q.q).split(GAP);
    const boxes = [];
    parts.forEach((txt, k) => {
      if (txt) p.append(document.createTextNode(txt));
      if (k < parts.length - 1) {
        const inp = el('input', 'gap');
        inp.type = 'text'; inp.dir = 'ltr'; inp.autocomplete = 'off'; inp.spellcheck = false;
        inp.setAttribute('aria-label', 'الفراغ ' + (k + 1));
        inp.value = values[k] == null ? '' : values[k];
        if (disabled) inp.disabled = true;
        inp.addEventListener('input', () => onChange(k, inp.value));
        p.append(inp);
        boxes.push(inp);
      }
    });
    return { node: p, boxes };
  }

  function wordBox(q) {
    if (!Array.isArray(q.wordBox) || !q.wordBox.length) return null;
    const w = el('div', 'wbox');
    w.append(el('span', 'small', 'الكلمات:'));
    q.wordBox.forEach(t => w.append(el('span', 'word', t)));
    return w;
  }

  function questionCard(q, i) {
    const card = el('section', 'panel');
    const ans = state.answers[i];
    const checked = !exam && !!state.checked[i];
    const disabled = checked;

    if (q.audio) {
      const box = el('div', 'audiobox');
      box.append(el('p', 'small', 'اسمع التسجيل الأول، وبعدها جاوب.'));
      const a = document.createElement('audio');
      a.controls = true; a.preload = 'none'; a.src = q.audio;
      a.setAttribute('playsinline', '');
      a.setAttribute('aria-label', 'التسجيل الصوتي');
      a.style.width = '100%';
      a.addEventListener('error', () => { if (!box.querySelector('.audionote')) box.append(el('p', 'small audionote', 'التسجيل مش شغال دلوقتي. جرّب تحدّث الصفحة، ولو لسه مش شغال كمّل الأسئلة من غير الصوت.')); });
      box.append(a);
      card.append(box);
    }
    if (q.passage) card.append(el('p', 'passage', q.passage));

    if (q.t === 'open') return writingCard(q, i, card);
    if (q.rule) card.append(el('p', 'eyebrow', q.rule));

    if (q.t === 'mcq') {
      card.append(el('p', 'q', q.q));
      const box = el('div', 'choices');
      q.choices.forEach((text, ci) => {
        const b = el('button', 'choice', text);
        b.type = 'button';
        if (checked) {
          b.disabled = true;
          if (ci === q.ai) b.classList.add('right');
          else if (ci === ans) b.classList.add('wrong');
        } else {
          if (ci === ans) b.classList.add('picked');
          b.addEventListener('click', () => { state.answers[i] = ci; if (!exam) state.checked[i] = true; save(); render(); });
        }
        box.append(b);
      });
      card.append(box);
    } else if (q.t === 'text') {
      card.append(el('p', 'q', q.q));
      const inp = el('input', 'write one');
      inp.type = 'text'; inp.dir = 'ltr'; inp.autocomplete = 'off'; inp.spellcheck = false;
      inp.placeholder = 'اكتب إجابتك بالإنجليزي';
      inp.setAttribute('aria-label', 'إجابتك');
      inp.value = typeof ans === 'string' ? ans : '';
      inp.disabled = disabled;
      inp.addEventListener('input', () => { state.answers[i] = inp.value; save(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !exam && !checked) { state.checked[i] = true; save(); render(); } });
      card.append(inp);
    } else if (q.t === 'bank') {
      const parts = String(q.q).split(GAP);
      const p = el('p', 'q');
      p.append(document.createTextNode(parts[0] || ''));
      const slot = el('button', 'gapbank' + (typeof ans === 'string' && ans ? '' : ' empty'), typeof ans === 'string' && ans ? ans : 'اختار كلمة');
      slot.type = 'button';
      slot.disabled = disabled;
      slot.setAttribute('aria-label', 'الفراغ');
      slot.addEventListener('click', () => { state.answers[i] = ''; save(); render(); });
      p.append(slot);
      if (parts.length > 1) p.append(document.createTextNode(parts.slice(1).join(' ______ ')));
      card.append(p);
      const box = el('div', 'chips');
      box.setAttribute('role', 'group');
      (q.chips || []).forEach(c => {
        const b = el('button', 'chip' + (typeof ans === 'string' && norm(ans) === norm(c) ? ' on' : ''), c);
        b.type = 'button';
        b.disabled = disabled;
        b.addEventListener('click', () => { state.answers[i] = c; save(); render(); });
        box.append(b);
      });
      card.append(box);
    } else if (q.t === 'order') {
      const chosen = Array.isArray(ans) ? ans.slice() : [];
      const tray = el('div', 'tray' + (chosen.length ? '' : ' empty'));
      tray.setAttribute('data-drop', 'tray');
      tray.append(el('span', null, chosen.length ? chosen.map(x => q.words[x]).join(' ') : 'رتّب الكلمات هنا'));
      card.append(tray);
      const pool = el('div', 'chips');
      q.words.forEach((w, wi) => {
        const used = chosen.includes(wi);
        const b = el('button', 'chip' + (used ? ' used' : ''), w);
        b.type = 'button';
        b.disabled = disabled || used;
        b.addEventListener('click', () => {
          const next = (Array.isArray(state.answers[i]) ? state.answers[i].slice() : []);
          if (!next.includes(wi)) { next.push(wi); state.answers[i] = next; save(); render(); }
        });
        if (!b.disabled) dragChip(b, wi, '[data-drop="tray"]', (zone, payload) => {
          const next = (Array.isArray(state.answers[i]) ? state.answers[i].slice() : []);
          if (typeof payload === 'number' && !next.includes(payload)) { next.push(payload); state.answers[i] = next; save(); render(); }
        });
        pool.append(b);
      });
      card.append(pool);
      if (chosen.length && !disabled) {
        const undo = el('div', 'row');
        const back = el('button', 'btn', 'امسح آخر كلمة'); back.type = 'button';
        back.addEventListener('click', () => { const next = (Array.isArray(state.answers[i]) ? state.answers[i].slice() : []); next.pop(); state.answers[i] = next; save(); render(); });
        const clear = el('button', 'btn', 'ابدأ من جديد'); clear.type = 'button';
        clear.addEventListener('click', () => { state.answers[i] = []; save(); render(); });
        undo.append(back, clear);
        card.append(undo);
      }
    } else if (q.t === 'fill_two' || q.t === 'cloze') {
      const values = Array.isArray(ans) ? ans.slice() : [];
      const s = sentence(q, values, (k, v) => {
        const next = (Array.isArray(state.answers[i]) ? state.answers[i].slice() : []);
        next[k] = v; state.answers[i] = next; save();
      }, disabled);
      card.append(s.node);
      const wb = wordBox(q); if (wb) card.append(wb);
    } else if (q.t === 'matching') {
      card.append(el('p', 'q', q.q));
      const values = Array.isArray(ans) ? ans.slice() : [];
      const list = el('div', 'match');
      q.left.forEach((word, li) => {
        const row = el('label', 'mrow');
        row.setAttribute('data-row', String(li));
        row.append(el('b', null, (li + 1) + '. ' + word));
        const sel = el('select', 'msel');
        sel.setAttribute('aria-label', 'معنى ' + word);
        const none = el('option', null, 'اختار'); none.value = '';
        sel.append(none);
        q.right.forEach((opt, oi) => { const o = el('option', null, opt); o.value = String(oi); sel.append(o); });
        if (typeof values[li] === 'number') sel.value = String(values[li]);
        sel.dir = sel.value === '' ? 'rtl' : 'ltr';
        sel.disabled = disabled;
        sel.addEventListener('change', () => {
          sel.dir = sel.value === '' ? 'rtl' : 'ltr';
          const next = (Array.isArray(state.answers[i]) ? state.answers[i].slice() : []);
          next[li] = sel.value === '' ? null : Number(sel.value);
          state.answers[i] = next; save();
        });
        row.append(sel);
        list.append(row);
      });
      card.append(list);
      const optbox = el('div', 'chips');
      q.right.forEach((opt, oi) => {
        const b = el('button', 'chip opt', opt);
        b.type = 'button';
        b.disabled = disabled;
        if (!disabled) dragChip(b, oi, '.mrow', (zone, payload) => {
          const li = Number(zone.getAttribute('data-row'));
          const next = (Array.isArray(state.answers[i]) ? state.answers[i].slice() : []);
          next[li] = payload; state.answers[i] = next; save(); render();
        });
        optbox.append(b);
      });
      card.append(optbox);
    }

    if (exam) {
      card.append(nav(i));
      return card;
    }

    if (q.t !== 'mcq' && !checked) {
      const row = el('div', 'row');
      const check = el('button', 'btn primary', 'صحّح إجابتي'); check.type = 'button';
      check.addEventListener('click', () => {
        if (!touched(q, state.answers[i])) { check.textContent = 'اكتب إجابتك الأول'; return; }
        state.checked[i] = true; save(); render();
      });
      row.append(check);
      if (i > 0) { const prev = el('button', 'btn', 'السؤال اللي قبله'); prev.type = 'button'; prev.addEventListener('click', () => goTo(i - 1)); row.append(prev); }
      card.append(row);
      return card;
    }

    const ok = correct(q, state.answers[i]);
    const fb = el('div', 'fb ' + (ok ? 'ok' : 'bad'));
    const t = el('b'); if (ok) t.innerHTML = TICK; t.append(document.createTextNode(ok ? 'إجابة صح' : 'إجابة غلط'));
    fb.append(t);
    if (!ok) fb.append(el('p', null, 'الإجابة الصح: ' + answerText(q)));
    if (q.why) fb.append(el('p', 'small', q.why));
    card.append(fb);
    card.append(nav(i));
    return card;
  }

  function writingCard(q, i, card) {
    const ta = el('textarea', 'write');
    ta.dir = 'auto'; ta.rows = 4; ta.placeholder = 'اكتب إجابتك هنا';
    ta.value = typeof state.answers[i] === 'string' ? state.answers[i] : '';
    ta.addEventListener('input', () => { state.answers[i] = ta.value; save(); });
    card.append(el('p', 'q', q.q));
    card.append(ta);
    if (submitted || !exam) {
      const det = el('details', 'model');
      det.append(el('summary', null, 'شوف الإجابة النموذجية'));
      if (q.model) det.append(el('p', null, q.model));
      card.append(det);
      card.append(el('p', 'small', 'السؤال ده مش بيتصحح أوتوماتيك، بيتقيّم بنفسك من الإجابة النموذجية.'));
    }
    card.append(nav(i, i + 1 >= total ? (exam ? 'راجع وأسلّم' : 'شوف النتيجة') : null));
    return card;
  }

  function submitCard() {
    const wrap = el('section', 'panel');
    const answeredCount = qs.filter((q, i) => touched(q, state.answers[i])).length;
    wrap.append(el('h2', null, 'خلصت الأسئلة'));
    wrap.append(el('p', null, 'جاوبت ' + answeredCount + ' من ' + total + '. بعد التسليم تقدر تشوف غلطك، ومش هتقدر تغيّر إجاباتك في المحاولة دي.'));
    const row = el('div', 'row');
    const back = el('button', 'btn', 'أرجع أعدّل'); back.type = 'button';
    back.addEventListener('click', () => goTo(0));
    const sub = el('button', 'btn primary', 'سلّم الامتحان'); sub.type = 'button';
    sub.addEventListener('click', () => { submitted = true; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    row.append(back, sub);
    wrap.append(row);
    return wrap;
  }

  function readiness(score) {
    const pct = autoTotal ? Math.round((score / autoTotal) * 100) : 0;
    const b = band(pct);
    const box = el('section', 'panel');
    box.append(el('p', 'eyebrow', 'جاهزيتك'));
    const ring = el('div', 'ringwrap');
    const col = b.c === 'ok' ? '#2fbf8f' : b.c === 'bad' ? '#ff6b6b' : '#7ee0c0';
    ring.innerHTML = '<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="52" fill="none" stroke="#0f1a2c" stroke-width="12"/>' +
      '<circle class="ring-fill" cx="60" cy="60" r="52" fill="none" stroke="' + col + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="326.7" transform="rotate(-90 60 60)"/></svg>' +
      '<span class="pct" style="color:' + col + '">' + pct + '٪</span>';
    box.append(ring);
    requestAnimationFrame(() => { const c = ring.querySelector('.ring-fill'); if (c) c.style.strokeDashoffset = String(326.7 * (1 - pct / 100)); });
    const line = el('p', null, b.t + ' — ' + score + ' من ' + autoTotal + ' سؤال موضوعي');
    if (b.c === 'ok') line.style.color = 'var(--ok)';
    if (b.c === 'bad') line.style.color = 'var(--bad)';
    box.append(line);
    box.append(el('p', 'small', 'الجاهزية محسوبة على ' + autoTotal + ' سؤال موضوعي' + (writingTotal ? '، من غير ' + writingTotal + ' سؤال مقالي بيتقيّم بنفسك' : '') + '. ده تقدير من الامتحان ده لوحده، مش نتيجة مضمونة في امتحان المدرسة.'));
    return box;
  }

  function result() {
    const score = qs.reduce((n, q, i) => n + (isAuto(q) && correct(q, state.answers[i]) ? 1 : 0), 0);
    const wrap = el('section', 'panel');
    wrap.append(el('p', 'eyebrow', 'نتيجتك'));
    wrap.append(el('p', 'score', score + ' من ' + autoTotal));
    const missed = qs.map((q, i) => ({ q, i })).filter(x => isAuto(x.q) && !correct(x.q, state.answers[x.i]));
    const written = qs.map((q, i) => ({ q, i })).filter(x => !isAuto(x.q));
    if (exam) wrap.insertBefore(readiness(score), wrap.children[2] || null);
    if (!missed.length) {
      wrap.append(el('p', null, 'كل الإجابات صح. جرّب الصف اللي بعده أو افتح درس جديد في التطبيق.'));
    } else {
      wrap.append(el('p', null, 'فيه ' + missed.length + ' سؤال محتاج مراجعة. شوف غلطك فين، وبعدها ابدأ من الدرس المناسب:'));
      const list = el('div');
      missed.forEach(({ q }) => {
        const m = el('div', 'miss');
        m.append(el('p', 'q', q.q));
        m.append(el('p', 'small', 'الإجابة الصح: ' + answerText(q) + (q.why ? ' — ' + q.why : '')));
        if (q.lesson && q.lesson.url) {
          const a = el('a', 'lesson'); a.href = q.lesson.url;
          a.append(el('b', null, q.lesson.title || 'افتح الدرس'));
          m.append(a);
        }
        list.append(m);
      });
      wrap.append(list);
      const lessons = [];
      missed.forEach(({ q }) => { if (q.lesson && q.lesson.url && !lessons.some(l => l.url === q.lesson.url)) lessons.push(q.lesson); });
      if (lessons.length) {
        const s = el('section', 'panel');
        s.append(el('h2', null, 'ابدأ من هنا'));
        s.append(el('p', 'small', 'الدروس دي بتغطي اللي غلطت فيه:'));
        lessons.slice(0, 3).forEach(l => { const a = el('a', 'lesson'); a.href = l.url; a.append(el('b', null, l.title)); s.append(a); });
        wrap.append(s);
      }
    }
    if (written.length) {
      const w = el('section', 'panel');
      w.append(el('h2', null, 'الأسئلة المقالية'));
      w.append(el('p', 'small', 'دي مش بتتصحح أوتوماتيك. راجع إجابتك مع النموذج:'));
      written.forEach(({ q, i }) => {
        const m = el('div', 'miss');
        m.append(el('p', 'q', q.q));
        const ans = typeof state.answers[i] === 'string' ? state.answers[i].trim() : '';
        m.append(el('p', 'small', ans ? 'إجابتك: ' + ans : 'مكتبتش إجابة.'));
        if (q.model) m.append(el('p', 'small', 'الإجابة النموذجية: ' + q.model));
        if (q.lesson && q.lesson.url) {
          const a = el('a', 'lesson'); a.href = q.lesson.url;
          a.append(el('b', null, q.lesson.title || 'افتح الدرس'));
          m.append(a);
        }
        w.append(m);
      });
      wrap.append(w);
    }
    const row = el('div', 'row');
    const again = el('button', 'btn', 'جرّب تاني'); again.type = 'button'; again.addEventListener('click', reset);
    const app = el('a', 'btn primary'); app.href = data.courseUrl || appUrl; app.textContent = 'افتح كورس الصف في التطبيق';
    row.append(again, app);
    wrap.append(row);
    wrap.append(el('p', 'small', 'إجاباتك محفوظة على الجهاز ده بس، مش بتتبعت لأي حد.'));
    return wrap;
  }

  const title = document.querySelector('main h1');
  if (title) title.insertAdjacentElement('afterend', hero());
  else root.parentNode.insertBefore(hero(), root);
  render();
}
