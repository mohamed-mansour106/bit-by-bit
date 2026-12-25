// Informational only. No request, matching, contact or payment action is enabled.
const tutor = ['tutor','هل تبحث عن مدرس مخصص؟','خدمة للبحث عن مدرس للمادة والوقت اللي يناسبوك.'];
const oneOff = ['online-session','احجزلي حصة اونلاين','حصة واحدة أونلاين مع مدرس، بدل المتابعة مع مدرس مخصص. متاح للمعاينة فقط.'];
const followUp = ['follow-up','هل تبحث عن متابع؟','التفاصيل لاحقًا.'];
const help = ['help','هل تبحث عن حل لمشكلة؟','خدمة لطلب المساعدة من إدارة Bit by Bit.'];
export function servicesCards(place){
  const items=place==='teach'?[help]:place==='home'||place==='mine'?[tutor,oneOff,followUp,help]:[];
  if(!items.length)return '';
  const standalone=location.pathname.includes('/learn/'),from=place==='teach'?'teacher':standalone?(place==='home'?'learn-home':'learn-student'):(place==='home'?'classic-home':'classic-student');
  return `<section data-bbb-services aria-labelledby="bbb-services-title"><h2 id="bbb-services-title">خدمات أخرى</h2><p class="mut">الخدمات دي لسه ما اتفتحتش للطلبات.</p>${items.map(([id,title,text])=>`<article class="card" data-bbb-service="${id}" style="padding:0"><a href="services/${id}.html?from=${from}" style="padding:13px 14px;display:grid;grid-template-columns:minmax(0,1fr) 28px;gap:10px;align-items:center;color:inherit;text-decoration:none;min-height:60px"><div><h3 style="margin:0 0 6px;font-size:1rem">${title}</h3><p class="mut" style="margin:0">${text}</p><span style="display:inline-block;margin-top:7px;color:#a7c3ff;font-size:.81rem">تفاصيل الخدمة</span></div><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#a7c3ff" stroke-width="1.9" aria-hidden="true" focusable="false"><path d="m15 6-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></a></article>`).join('')}</section>`;
}
