// Home search: one compact row (search trigger + bell). Tapping either opens a popup sheet:
// the search sheet holds the field at the top and live results under it; the bell sheet holds
// the new-lesson list. Nothing search- or notification-related sits on the page itself.
// The index is one static file, data/search-index.json, fetched once and cached on the device.
// Rebuild it after each publishing batch (scripts/build-search-index.mjs).

import { unreadCount, notifListHtml } from './home-notifications.js?v=2';

const KEY = 'bbb-search-index-v2';
const TTL = 6 * 60 * 60 * 1000;
const MAX = 40;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Arabic-aware folding: drop tashkeel/tatweel, unify alef/ya/hamza/ta-marbuta, lowercase Latin.
const norm = s => String(s ?? '').toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
  .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
  .replace(/\u0649/g, '\u064A')
  .replace(/\u0624/g, '\u0648')
  .replace(/\u0626/g, '\u064A')
  .replace(/\u0629/g, '\u0647')
  .replace(/\s+/g, ' ')
  .trim();

let rows = null;
let inflight = null;
let token = 0;

const flatten = data => {
  const out = [];
  for (const c of data?.courses || []) {
    if (!c || typeof c.id !== 'string' || !Array.isArray(c.l)) continue;
    const cn = norm(c.t);
    for (const l of c.l) {
      if (!Array.isArray(l) || typeof l[0] !== 'string') continue;
      const unit = Number(l[2]) || 0;
      out.push({
        c: c.id, ct: c.t || '', gl: c.gl || '',
        l: l[0], lt: l[1] || '', u: unit, ut: l[3] || '', n: Number(l[4]) || 0,
        cn, ln: norm(l[1]),
      });
    }
  }
  return out;
};

async function load() {
  if (rows) return rows;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && saved.v === 2 && saved.data && Date.now() - (saved.at || 0) < TTL) {
        rows = flatten(saved.data);
        if (rows.length) return rows;
      }
    }
  } catch (e) { /* a full or blocked storage just means no cache */ }
  if (!inflight) {
    inflight = fetch('data/search-index.json', { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error('index ' + r.status))))
      .then(data => {
        rows = flatten(data);
        try { localStorage.setItem(KEY, JSON.stringify({ v: 2, at: Date.now(), data })); } catch (e) { /* ignore */ }
        return rows;
      })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

function match(list, q) {
  const terms = norm(q).split(' ').filter(Boolean);
  if (!terms.length) return [];
  const hits = [];
  for (const r of list) {
    const hay = r.ln + ' ' + r.cn;
    let ok = true;
    for (const t of terms) if (!hay.includes(t)) { ok = false; break; }
    if (!ok) continue;
    let score = 0;
    if (r.ln.startsWith(terms[0])) score += 4;
    else if (r.ln.includes(' ' + terms[0])) score += 3;
    else if (r.ln.includes(terms[0])) score += 2;
    if (r.cn.includes(terms[0])) score += 1;
    hits.push([score, r]);
  }
  hits.sort((a, b) => b[0] - a[0]);
  return hits.slice(0, MAX).map(x => x[1]);
}

// Highlight only when the raw query sits verbatim in the raw title; folded matches stay unmarked.
function mark(text, q) {
  const t = String(q || '').trim();
  if (!t) return esc(text);
  const s = String(text);
  const i = s.toLowerCase().indexOf(t.toLowerCase());
  if (i < 0) return esc(text);
  return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + t.length)) + '</mark>' + esc(s.slice(i + t.length));
}

function meta(r) {
  const bits = [];
  if (r.gl) bits.push(r.gl);
  if (r.u) bits.push(r.ut ? `الوحدة ${r.u}: ${r.ut}` : `الوحدة ${r.u}`);
  if (r.n) bits.push(`درس ${r.n}`);
  return bits.join(' · ');
}

const searchIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.6-3.6"></path></svg>';
const bellIcon = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path></svg>';

export function homeTopRow(uid) {
  const n = unreadCount(uid);
  return `<section class="bbb-hrow" aria-label="بحث وإشعارات">
    <button type="button" class="bbb-hsearch" data-act="gsopen" aria-haspopup="dialog">${searchIcon}<span>ابحث عن درس أو كورس…</span></button>
    <button type="button" class="bbb-hbell" data-act="notifopen" aria-label="الإشعارات" aria-haspopup="dialog">${bellIcon}${n ? `<i class="bbb-hbell-badge">${n}</i>` : ''}</button>
  </section>
  <div class="bbb-sheet" id="gs-sheet" hidden>
    <div class="bbb-sheet-panel" role="dialog" aria-modal="true" aria-label="بحث">
      <div class="bbb-sheet-field">${searchIcon}<input id="gs" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="ابحث عن درس أو كورس…" aria-label="ابحث عن درس أو كورس" aria-controls="gs-results"><button type="button" class="bbb-sheet-x" data-act="gsclose" aria-label="قفل البحث">&#215;</button></div>
      <div id="gs-results" class="bbb-sheet-body" aria-live="polite"></div>
    </div>
  </div>
  <div class="bbb-sheet" id="notif-sheet" hidden>
    <div class="bbb-sheet-panel" role="dialog" aria-modal="true" aria-label="الإشعارات">
      <div class="bbb-sheet-head"><b>الإشعارات</b><button type="button" class="bbb-sheet-x" data-act="gsclose" aria-label="قفل الإشعارات">&#215;</button></div>
      <div class="bbb-sheet-body">${notifListHtml(uid)}</div>
    </div>
  </div>`;
}

export function sheetClose() {
  for (const id of ['gs-sheet', 'notif-sheet']) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  }
  document.documentElement.classList.remove('bbb-sheet-open');
}

export function sheetOpen(kind) {
  sheetClose();
  const el = document.getElementById(kind === 'notif' ? 'notif-sheet' : 'gs-sheet');
  if (!el) return;
  el.hidden = false;
  document.documentElement.classList.add('bbb-sheet-open');
  if (kind !== 'notif') {
    const input = document.getElementById('gs');
    if (input) {
      if (!rows) void load().catch(() => {});
      setTimeout(() => input.focus(), 30);
    }
  }
}

export async function homeSearchInput(input) {
  const box = document.getElementById('gs-results');
  if (!box) return;
  const q = input.value;
  if (norm(q).length < 2) {
    token++;
    box.innerHTML = '<div class="bbb-sheet-empty">اكتب كلمتين وابحث في كل دروس المنصة.</div>';
    return;
  }
  const mine = ++token;
  if (!rows) box.innerHTML = '<div class="bbb-sheet-empty">بيدوّر…</div>';
  let list;
  try {
    list = await load();
  } catch (e) {
    if (mine !== token) return;
    box.innerHTML = '<div class="bbb-sheet-empty">البحث مش متاح دلوقتي. جرّب تاني بعد شوية.</div>';
    return;
  }
  if (mine !== token) return;
  const hits = match(list, q);
  box.innerHTML = hits.length
    ? `<div class="bbb-sheet-count">${hits.length} نتيجة</div>` + hits.map(r =>
        `<button type="button" class="bbb-sheet-row" data-act="gsearch" data-id="${esc(r.c)}" data-lid="${esc(r.l)}"><span class="bbb-sheet-txt"><b dir="auto">${mark(r.lt, q)}</b><small dir="auto">${esc(meta(r))}</small><em dir="auto">${esc(r.ct)}</em></span></button>`).join('')
    : `<div class="bbb-sheet-empty">مفيش نتايج لـ «${esc(q.trim())}». جرّب كلمة تانية.</div>`;
}
