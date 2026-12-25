// Role-aware service cards. UI only: dashboards and Firestore rules enforce permissions.
const followUp = ['follow-up','هل تبحث عن متابع؟','التفاصيل لاحقًا.'];
const help = ['help','هل تبحث عن حل لمشكلة؟','خطوات لحل المشاكل الشائعة من غير ما تبعت طلب.',undefined,'افتح مركز المساعدة'];
const oneOff = ['online-session','احجزلي حصة اونلاين','حصة واحدة أونلاين مع مدرس، بدل المتابعة مع مدرس مخصص. متاح للمعاينة فقط.'];
function tutorCard(role, from){
  if(role==='admin')return ['tutor-admin','إدارة طلبات الحصص الخصوصية','راجع طلبات الطلاب، وافق عليها وانشرها للمدرسين، وأكّد الحصص بعد اقتراح الموعد.',`services/tutor-booking.html?from=${from}`,'افتح لوحة الإدارة'];
  if(role==='teacher')return ['tutor-teacher','طلبات حصص خصوصية متاحة','شوف طلبات الحصص الخصوصية المعتمدة، اقبل الطلب المناسب واقترح الموعد ورابط الحصة.',`services/tutor-booking.html?from=${from}`,'افتح لوحة المدرس'];
  if(role==='student')return ['tutor','هل تبحث عن مدرس مخصص؟','اطلب حصة خصوصية للمادة والوقت اللي يناسبوك، وتابع حالة طلبك لحد تأكيد الحصة.',`services/tutor.html?from=${from}`,'اطلب وتابع طلباتي'];
  return ['tutor','هل تبحث عن مدرس مخصص؟','سجّل دخولك كطالب عشان تطلب حصة خصوصية للمادة والوقت اللي يناسبوك وتتابع طلبك.',`services/tutor.html?from=${from}`,'تفاصيل الخدمة'];
}
export function servicesCards(place, role){
  const standalone=location.pathname.includes('/learn/'),from=place==='teach'?'teacher':standalone?(place==='home'?'learn-home':'learn-student'):(place==='home'?'classic-home':'classic-student');
  const effectiveRole=role==='admin'||role==='teacher'||role==='student'?role:(place==='teach'?'teacher':place==='mine'?'student':null);
  const tutor=tutorCard(effectiveRole,from);
  const items=place==='teach'?[tutor,help]:place==='home'||place==='mine'?(effectiveRole==='admin'||effectiveRole==='teacher'?[tutor,followUp,help]:[tutor,oneOff,followUp,help]):[];
  if(!items.length)return '';
  return `<section data-bbb-services data-bbb-role="${effectiveRole||'guest'}" aria-labelledby="bbb-services-title"><h2 id="bbb-services-title">خدمات أخرى</h2><p class="mut">خدمات الحصص الخصوصية وخدمات تانية من Bit by Bit.</p>${items.map(([id,title,text,href,cta])=>`<article class="card" data-bbb-service="${id}" style="padding:0"><a href="${href||`services/${id}.html?from=${from}`}" style="padding:13px 14px;display:grid;grid-template-columns:minmax(0,1fr) 28px;gap:10px;align-items:center;color:inherit;text-decoration:none;min-height:60px"><div><h3 style="margin:0 0 6px;font-size:1rem">${title}</h3><p class="mut" style="margin:0">${text}</p><span style="display:inline-block;margin-top:7px;color:#a7c3ff;font-size:.81rem">${cta||'تفاصيل الخدمة'}</span></div><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#a7c3ff" stroke-width="1.9" aria-hidden="true" focusable="false"><path d="m15 6-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></a></article>`).join('')}</section>`;
}
