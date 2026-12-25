const cards=Object.freeze([
 {course:'S40qFWJuDlNPjVme2gEJ',lesson:'EUxA9sLj69TS0gsa8gUi',stage:'prep',label:'تانية إعدادي · إنجليزي',title:'الزحمة والمواصلات',file:'review-card-amal-roby-e03.png',width:780,height:1688,alt:'الزحمة والمواصلات: كلمات الدرس والسبب والنتيجة وسؤال تدريب.'}
]);
const byLesson=new Map(cards.map(x=>[`${x.course}/${x.lesson}`,x]));
const stages=[['foundation','تأسيس'],['primary','ابتدائي'],['prep','إعدادي'],['secondary','ثانوي'],['skills','مهارات']];
const asset=card=>new URL(card.file,import.meta.url).href;
const mobileAction='display:inline-flex;align-items:center;min-height:44px;padding-inline:8px;margin-block:2px;';
const actions=(card,esc)=>`<div class="row" style="flex-wrap:wrap;gap:6px;margin-block:4px 9px"><a class="sec" style="${mobileAction}" href="${esc(asset(card))}" target="_blank" rel="noopener noreferrer" aria-label="افتح ${esc(card.title)} بالحجم الكامل (صفحة جديدة)">افتح بحجم كبير</a><a class="sec" style="${mobileAction}" href="${esc(asset(card))}" download="${esc(card.file)}" aria-label="حمّل كارت ${esc(card.title)}">تحميل الصورة</a></div>`;
export function reviewCard(course,lesson,esc){
 const card=byLesson.get(`${course}/${lesson}`);
 if(!card)return '';
 return `<details class="card" data-lesson-review-card><summary style="cursor:pointer;min-height:44px;padding-block:8px;font-weight:700">ملخص الدرس</summary>${actions(card,esc)}<a href="${esc(asset(card))}" target="_blank" rel="noopener noreferrer" aria-label="ملخص ${esc(card.title)} بالحجم الكامل (صفحة جديدة)" style="display:block;margin-inline:auto;max-width:420px"><img src="${esc(asset(card))}" alt="${esc(card.alt)}" loading="lazy" decoding="async" width="${card.width}" height="${card.height}" style="display:block;width:100%;height:auto;border-radius:12px"></a></details>`;
}
export function reviewGallery(esc,stage=null,offline=false){
 const scoped=stage?cards.filter(x=>x.stage===stage):cards;
 if(!scoped.length)return '';
 const heading='<h2 id="bbb-review-card-heading" style="margin-block:0 4px">كروت المراجعة</h2>';
 if(offline)return `<section class="card" aria-labelledby="bbb-review-card-heading" data-review-gallery>${heading}<p class="mut">فتح الكروت وتحميلها محتاج إنترنت.</p></section>`;
 const groups=stages.map(([key,name])=>{const xs=scoped.filter(x=>x.stage===key);if(!xs.length)return '';
  const group=xs.map(card=>`<article style="padding-block:9px;border-block-start:1px solid rgba(128,145,164,.28)"><b>${esc(card.title)}</b><div class="mut">${esc(card.label)}</div>${actions(card,esc)}</article>`).join('');
  return `<details ${scoped.length<=6?'open':''}><summary style="cursor:pointer;min-height:44px;padding-block:8px">${esc(name)} · <span dir="ltr">${xs.length}</span></summary>${group}</details>`;
 }).join('');
 return `<section class="card" aria-labelledby="bbb-review-card-heading" data-review-gallery>${heading}<p class="mut" style="margin-block:0 6px">ملخصات قصيرة للكلمات والأفكار المهمة، تقدر تفتحها أو تحمّلها.</p>${groups}</section>`;
}
