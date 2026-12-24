// Informational only. No request, matching, contact or payment action is enabled.
const tutor = ['tutor','هل تبحث عن مدرس مخصص؟','خدمة للبحث عن مدرس للمادة والوقت اللي يناسبوك.'];
const followUp = ['follow-up','هل تبحث عن متابع؟','التفاصيل لاحقًا.'];
const help = ['help','هل تبحث عن حل لمشكلة؟','خدمة لطلب المساعدة من إدارة Bit by Bit.'];
export function servicesCards(place){
  const items=place==='teach'?[help]:place==='home'||place==='mine'?[tutor,followUp,help]:[];
  if(!items.length)return '';
  return `<section data-bbb-services aria-labelledby="bbb-services-title"><h2 id="bbb-services-title">خدمات أخرى</h2><p class="mut">الخدمات دي لسه ما اتفتحتش للطلبات.</p>${items.map(([id,title,text])=>`<article class="card" data-bbb-service="${id}"><h3 style="margin:0 0 6px;font-size:1rem">${title}</h3><p class="mut" style="margin:0">${text}</p></article>`).join('')}</section>`;
}
