// Only convert an explicit, stand-alone worksheet reference. Keep sources,
// unrelated teaching links, and unrecognized formats as their original text.
const WORKSHEET = /^[\t ]*(?:ورقة[\t ]+(?:(?:ال)?تدريب|(?:ال)?رسم|(?:ال)?عمل|(?:ال)?شغل|المراجعة)(?:[\t ]+(?:أصلية|مجانية|المجانية|للدرس))?|(?:practice[\t ]+)?worksheet)(?:[\t ]*\(PDF\))?[\t ]*[:：][\t ]*(?:\r?\n[\t ]*)?(https:\/\/[^\s<>"']+)[\t ]*$/gmi;
const OWN_RELEASE = /^https:\/\/github\.com\/mohamed-mansour106\/bit-by-bit\/releases\/download\/[\w.-]+\/[\w.-]+\.pdf$/i;
export function isWorksheetUrl(value) {
  if (typeof value !== 'string' || !OWN_RELEASE.test(value)) return false;
  return new URL(value).href === value;
}
export function lessonWorksheetBody(value, esc) {
  const body = String(value ?? '');
  let end = 0, out = '';
  for (const match of body.matchAll(WORKSHEET)) {
    if (!isWorksheetUrl(match[1])) continue;
    out += esc(body.slice(end, match.index)) + `<button class="sec" style="min-height:44px;margin-block:3px" type="button" data-act="openworksheet" data-u="${esc(match[1])}">افتح ورقة الشغل</button>`;
    end = match.index + match[0].length;
  }
  return out + esc(body.slice(end));
}
