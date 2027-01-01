// Only convert an explicit, stand-alone worksheet reference. Keep sources,
// unrelated teaching links, and unrecognized formats as their original text.
const WORKSHEET = /^[\t ]*(?:ورقة[\t ]+(?:(?:ال)?تدريب|(?:ال)?رسم|(?:ال)?عمل|(?:ال)?شغل|المراجعة)(?:[\t ]+(?:أصلية|مجانية|المجانية|للدرس))?|(?:practice[\t ]+)?worksheet)(?:[\t ]*\(PDF\))?[\t ]*[:：][\t ]*(?:\r?\n[\t ]*)*(https:\/\/[^\s<>"']+)[\t ]*$/gmi;
const OWN_RELEASE = /^https:\/\/github\.com\/mohamed-mansour106\/bit-by-bit\/releases\/download\/[\w.-]+\/[\w.-]+\.pdf$/i;
const OWN_PAGES = /^https:\/\/mohamed-mansour106\.github\.io\/bit-by-bit\/worksheets\/[^\s]+\.pdf$/i;
export function isWorksheetUrl(value) {
  if (typeof value !== 'string' || (!OWN_RELEASE.test(value) && !OWN_PAGES.test(value))) return false;
  return new URL(value).href === value;
}
const FOLD_HEADING = /^[^\n]{2,40}$/;
const foldHeading = line => FOLD_HEADING.test(line) && !/[.؟!،:;…]$/.test(line) && !/^[•*-]/.test(line) && line.split(/\s+/).length <= 6;
function foldParagraphs(lines, esc, linkify) {
  let out = '', list = '';
  const flushList = () => { if (list) { out += `<ul class="fold-list">${list}</ul>`; list = ''; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^[•*-]\s*/.test(line)) { list += `<li>${linkify(line.replace(/^[•*-]\s*/, ''))}</li>`; continue; }
    flushList();
    out += `<p>${linkify(line)}</p>`;
  }
  flushList();
  return out;
}
export function lessonWorksheetBody(value, esc, lessonTitle) {
  const body = String(value ?? '');
  const sections = [];
  let current = { title: '', lines: [] };
  const ownTitle = String(lessonTitle ?? '').trim();
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (line && ownTitle && line === ownTitle) continue;
    if (line && foldHeading(line) && current.lines.length) {
      sections.push(current);
      current = { title: line, lines: [] };
      continue;
    }
    if (line && foldHeading(line) && !current.lines.length && !current.title) { current.title = line; continue; }
    current.lines.push(raw);
  }
  sections.push(current);
  const withLinks = text => {
    let end = 0, out = '';
    for (const match of text.matchAll(WORKSHEET)) {
      if (!isWorksheetUrl(match[1])) continue;
      out += esc(text.slice(end, match.index)) + `<button class="sec" style="min-height:44px;margin-block:3px" type="button" data-act="openworksheet" data-u="${esc(match[1])}">افتح ورقة الشغل</button>`;
      end = match.index + match[0].length;
    }
    return out + esc(text.slice(end));
  };
  const linkify = text => {
    let end = 0, out = '';
    for (const match of text.matchAll(WORKSHEET)) {
      if (!isWorksheetUrl(match[1])) continue;
      out += esc(text.slice(end, match.index)) + `<button class="sec" style="min-height:44px;margin-block:3px" type="button" data-act="openworksheet" data-u="${esc(match[1])}">افتح ورقة الشغل</button>`;
      end = match.index + match[0].length;
    }
    return out + esc(text.slice(end));
  };
  const folds = sections.filter(s => s.title);
  if (!folds.length) {
    const plain = foldParagraphs(body.split(/\r?\n/), esc, linkify);
    const long = body.trim().length > 600 || /^[•*-]\s/m.test(body);
    return long ? `<details class="lesson-fold" open><summary>شرح الدرس</summary><div class="fold-body">${plain}</div></details>` : plain;
  }
  const intro = sections[0] && !sections[0].title ? foldParagraphs(sections[0].lines, esc, linkify) : '';
  return intro + folds.map(s => `<details class="lesson-fold"><summary>${esc(s.title)}</summary><div class="fold-body">${foldParagraphs(s.lines, esc, linkify)}</div></details>`).join('');
}
