// A private course outline. It uses only the lessons and completion IDs already on the course page.
const nf = new Intl.NumberFormat('ar-EG');
const idOk = x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(x);
const tidy = x => typeof x === 'string' ? x.trim() : '';
const art = {
  files: '<path d="M11 19h9l4 4h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2V21a2 2 0 0 1 2-2Z"/><path d="M14 15h14l5 5M15 30h11m-11 4h7"/><path d="M34 10v7m-3.5-3.5h7"/>',
  shield: '<path d="M24 10c4 4 7 5 13 6v9c0 8-5 12-13 16-8-4-13-8-13-16v-9c6-1 9-2 13-6Z"/><path d="m18 25 4 4 8-9M39 12h5m-2.5-2.5v5"/>',
  book: '<path d="M24 16c-4-4-10-5-15-4v22c6-1 11 0 15 4 4-4 9-5 15-4V12c-5-1-11 0-15 4Zm0 1v20m-11-18c3 0 5 0 7 2m-7 3c3 0 5 0 7 2m8-5c2-2 4-2 7-2m-7 7c2-2 4-2 7-2"/>',
  science: '<path d="M18 10h12m-10 0v11l-9 14a3 3 0 0 0 3 4h20a3 3 0 0 0 3-4l-9-14V10M15 30h18m-10 3h.1m5 2h.1M35 15h6m-3-3v6"/>',
  numbers: '<rect x="11" y="11" width="26" height="28" rx="4"/><path d="M17 17h14M16 26h5m-2.5-2.5v5m7.5-2.5H31M17 34l4-4m-4 0 4 4m5-3h5m-5 4h5"/>',
  flag: '<path d="M14 39V10m23 2c-7-4-12 4-23 1v15c11 3 16-5 23-1l-5-8 5-7ZM9 39h10"/>',
  map: '<path d="m9 16 10-5 10 5 10-5v23l-10 5-10-5-10 5V16Zm10-5v23m10-18v23"/><path d="M14 22h.1m10 6h.1m10-6h.1" stroke-width="4"/>',
};
const tones = ['mint', 'violet', 'gold', 'blue'];
function unitIcon(title, unit) {
  if (/أمان|امن|أمن|حماية|خصوصي|سلامة|security|safe/i.test(title)) return ['shield','violet'];
  if (/ملف|تقني|تكنولوج|رقمي|حاسوب|file|comput/i.test(title)) return ['files','mint'];
  if (/حساب|هندس|قياس|الأعداد|رياضيات|math|number/i.test(title)) return ['numbers','blue'];
  if (/علوم|الطاق|المادّة|الكيمياء|science|energy/i.test(title)) return ['science','gold'];
  if (/قراءة|كلمات|الحروف|نصوص|قصة|reading|words/i.test(title)) return ['book','violet'];
  if (/جغراف|الخريطة|الاتجاه|الأماكن|places|maps/i.test(title)) return ['map','mint'];
  const i = Math.max(0, unit-1)%4;
  return [['book','flag','map','numbers'][i], tones[i]];
}
const icon = (name, cls='') => `<svg class="${cls}" aria-hidden="true" focusable="false" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${art[name]}</svg>`;
const bar = (done,total, label) => `<span class="map-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="inline-size:${Math.round(100*done/total)}%"></i></span>`;
const chevron = '<svg class="map-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="m4 6 4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const styles = `<style>
.bbb-unit-map{margin:16px 0;color:var(--tx);--mmint:#82e9c8;--mmuted:#b5c4e2}.bbb-unit-map details{margin:0;min-width:0}.bbb-unit-map summary{cursor:pointer;list-style:none}.bbb-unit-map summary::-webkit-details-marker{display:none}.bbb-unit-map .map-panel{border:1px solid #415982;border-radius:17px;background:#111d33;overflow:hidden}.bbb-unit-map .map-hero{display:grid;grid-template-columns:45px minmax(0,1fr) 15px;gap:10px;align-items:center;padding:13px 12px;background:linear-gradient(125deg,#122b3a,#223455 68%,#302751);color:#f6faff}.bbb-unit-map .map-hero-illustration,.bbb-unit-map .map-illustration{display:grid;place-items:center;flex:none;inline-size:44px;block-size:44px;border-radius:12px;color:#a3f1db;background:radial-gradient(circle at 25% 25%,#438c83,#224e59);border:1px solid #609b9b}.bbb-unit-map .map-hero-illustration svg,.bbb-unit-map .map-illustration svg{inline-size:31px;block-size:31px}.bbb-unit-map .map-heading{display:block;font-weight:850;line-height:1.4;font-size:17px}.bbb-unit-map .map-help{display:block;color:#d4e0f3;font-size:11px;line-height:1.65}.bbb-unit-map .map-chevron{inline-size:15px;block-size:15px;color:var(--mmuted);flex:none}.bbb-unit-map details[open]>summary>.map-chevron{transform:rotate(180deg)}.bbb-unit-map .map-main{padding:12px}.bbb-unit-map .map-progress-text{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--mmuted);margin-bottom:5px;gap:6px}.bbb-unit-map .map-progress-text b{color:#e6f9f4;font-size:12px;font-weight:750;white-space:nowrap}.bbb-unit-map .map-track{display:block;border-radius:12px;background:#2b4060;height:7px;overflow:hidden}.bbb-unit-map .map-track i{display:block;block-size:100%;border-radius:inherit;background:linear-gradient(90deg,#62c4ad,#a9efd7)}.bbb-unit-map .map-task{min-height:49px;width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:11px 0 12px;padding:7px 9px;color:#07271f;background:#85e5c6;border:1px solid #85e5c6;border-radius:10px;text-align:start;font:inherit;cursor:pointer}.bbb-unit-map .map-task-text{flex:1;min-width:0;line-height:1.4}.bbb-unit-map .map-task small{display:block;font-size:10px;font-weight:800}.bbb-unit-map .map-task bdi{font-size:13px;font-weight:700;overflow-wrap:anywhere}.bbb-unit-map .map-task-icon{display:grid;place-items:center;flex:none;width:29px;height:29px;border-radius:8px;background:#b9f5df;color:#174639}.bbb-unit-map .map-task-icon svg{width:23px;height:23px}.bbb-unit-map .map-group{background:#18253e;border:1px solid #344a70;border-radius:12px;margin-top:7px}.bbb-unit-map .map-unit{display:grid;grid-template-columns:40px minmax(0,1fr) 15px;align-items:center;gap:9px;padding:8px}.bbb-unit-map .map-illustration{inline-size:39px;block-size:40px;border-radius:10px}.bbb-unit-map .map-illustration svg{inline-size:27px;block-size:27px}.bbb-unit-map .map-illustration[data-tone=violet]{color:#eed8ff;background:radial-gradient(circle at 25% 25%,#7050a3,#452f67);border-color:#9676bd}.bbb-unit-map .map-illustration[data-tone=gold]{color:#ffe5a6;background:radial-gradient(circle at 25% 25%,#866939,#514125);border-color:#b89255}.bbb-unit-map .map-illustration[data-tone=blue]{color:#c0e7ff;background:radial-gradient(circle at 25% 25%,#3d749b,#244460);border-color:#6699c3}.bbb-unit-map .map-unit-label{display:block;color:#bccbe7;font-size:10px;line-height:1.3}.bbb-unit-map .map-unit-title{display:block;font-weight:800;font-size:13px;line-height:1.4;overflow-wrap:anywhere}.bbb-unit-map .map-unit-progress{display:grid;grid-template-columns:1fr auto;align-items:center;gap:7px;color:#c4d2ea;font-size:10px;white-space:nowrap;margin-top:4px}.bbb-unit-map .map-unit-progress .map-track{height:4px}.bbb-unit-map .map-steps{list-style:none;margin:0;padding:0 8px 8px}.bbb-unit-map .map-step{padding:3px 0 3px 4px;border-inline-start:2px solid #425c81;margin-inline-start:8px}.bbb-unit-map .map-button{min-height:44px;color:var(--tx);border:1px solid #40567b;background:#1b2b48;width:100%;text-align:start;border-radius:8px;font:inherit;font-size:13px;padding:6px 8px;cursor:pointer;display:flex;justify-content:space-between;gap:7px;align-items:center}.bbb-unit-map .map-step bdi{overflow-wrap:anywhere}.bbb-unit-map .map-status{flex:none;font-size:10px;color:#c3d4ee;padding:2px 5px;border-radius:5px;background:#263a5a}.bbb-unit-map [data-map-state=done] .map-status,.bbb-unit-map [data-map-state=next] .map-status{color:#c2f8e5;background:#26493f}.bbb-unit-map [data-map-state=next] .map-button{border-color:#5bbfa8;background:#1c3b40}.bbb-unit-map summary:focus-visible,.bbb-unit-map button:focus-visible{outline:2px solid #b4f4e7;outline-offset:-2px}
</style>`;
export function unitMap({courseId,lessons,done,esc}) {
  if (!idOk(courseId) || !Array.isArray(lessons) || !lessons.length || !lessons.some(l=>Number.isSafeInteger(l?.unit)&&l.unit>0)) return '';
  const seen = new Set(), learned = new Set(Array.isArray(done)?done:[]), groups = new Map();
  for (const lesson of lessons) {
    if (!idOk(lesson?.id) || !tidy(lesson?.title) || seen.has(lesson.id)) continue;
    seen.add(lesson.id);
    const n = Number.isSafeInteger(lesson.unit) && lesson.unit>0 ? lesson.unit : 0;
    if (!groups.has(n)) groups.set(n,{unit:n,title:'',lessons:[]});
    const group=groups.get(n);
    group.lessons.push(lesson);
    if (!group.title) group.title=tidy(lesson.unitTitle);
  }
  if (!groups.size) return '';
  const rows=[...groups.values()], all=rows.flatMap(g=>g.lessons);
  const next=all.find(l=>!learned.has(l.id));
  const open=next?rows.find(g=>g.lessons.includes(next)):rows[0];
  const count=items=>items.filter(l=>learned.has(l.id)).length;
  const render=l=>{
    const state=learned.has(l.id)?'done':l===next?'next':'later';
    const label={done:'✓ خلصت',next:'الدرس الجاي',later:'لسه'}[state];
    return `<li class="map-step" data-map-state="${state}"><button type="button" class="map-button" data-act="lesson" data-id="${esc(courseId)}" data-lid="${esc(l.id)}"><bdi>${esc(l.title)}</bdi><span class="map-status">${label}</span></button></li>`;
  };
  const outline=rows.map(g=>{
    const [picture,tone]=unitIcon(g.title,g.unit), number=g.unit?`الوحدة ${nf.format(g.unit)}`:'دروس تانية', completed=count(g.lessons);
    return `<details class="map-group" ${g===open?'open':''}><summary class="map-unit"><span class="map-illustration" data-tone="${tone}">${icon(picture)}</span><span><span class="map-unit-label">${number}</span>${g.title?`<bdi class="map-unit-title">${esc(g.title)}</bdi>`:''}<span class="map-unit-progress">${bar(completed,g.lessons.length,'الدروس اللي خلصت في الوحدة')}<span>${nf.format(completed)} من ${nf.format(g.lessons.length)}</span></span></span>${chevron}</summary><ol class="map-steps">${g.lessons.map(render).join('')}</ol></details>`;
  }).join('');
  const task=next?`<button class="map-task" type="button" data-act="lesson" data-id="${esc(courseId)}" data-lid="${esc(next.id)}"><span class="map-task-icon">${icon('flag')}</span><span class="map-task-text"><small>اقتراح الأسبوع</small><bdi>${esc(next.title)}</bdi></span><span aria-hidden="true">←</span></button>`:'';
  return `${styles}<section class="bbb-unit-map" aria-labelledby="bbb-unit-map-title"><details class="map-panel"><summary class="map-hero" id="bbb-unit-map-title"><span class="map-hero-illustration">${icon('map')}</span><span><span class="map-heading">رحلتي في المادة</span><span class="map-help">شوف الوحدات وخطوتك الجاية</span></span>${chevron}</summary><div class="map-main"><div class="map-progress-text"><span>الدروس اللي خلصت</span><b>${nf.format(count(all))} من ${nf.format(all.length)}</b></div>${bar(count(all),all.length,'الدروس اللي خلصت في الكورس')}${task}${outline}</div></details></section>`;
}
