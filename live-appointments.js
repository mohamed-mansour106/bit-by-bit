import {liveScheduleApi} from './live-appointments-api.js?v=1';
const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],order=[6,0,1,2,3,4,5],zones={'Africa/Cairo':'بتوقيت القاهرة','Asia/Dubai':'بتوقيت دبي'};
const icon=(d,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const glyph={video:'M3 6h12v12H3z M15 10l6-3v10l-6-3', calendar:'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5M8 14h3m2 0h3m-8 3h3',time:'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M10 2h4',plus:'M12 5v14M5 12h14'};
const ownedId=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s);
const clean=s=>String(s??'').trim();
function allowedMeeting(v){try{const u=new URL(v);if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||u.search)return false;return u.hostname==='meet.google.com'&&/^\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(u.pathname)||u.hostname==='zoom.us'&&/^\/j\/\d{9,11}$/.test(u.pathname);}catch{return false;}}
function formatTime(s){const m=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(s);if(!m)return '';const hour=+m[1],arabic=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);return `${arabic(hour%12||12)}:${arabic(m[2])} ${hour<12?'صباحًا':'مساءً'}`;}
export function liveAppointments({F,db,S,auth,esc,go,render}){
 const api=liveScheduleApi(auth,db.app.options.projectId);
 const server=(...p)=>F.getDocFromServer(F.doc(db,...p)), current=u=>u&&S.user?.uid===u&&auth.currentUser?.uid===u&&!S.cached&&navigator.onLine;
 const safeOffline='<div class="card">عرض الحصص ودخولها محتاج اتصال بالنت.</div>';
 const nav=(v,label)=>`<button class="sec" type="button" data-act="nav" data-v="${v}">${label}</button>`;
 function show(form,text){const e=form.querySelector('[data-live-status]');if(e)e.textContent=text;}
 async function teacher(){const u=auth.currentUser?.uid;if(!current(u)||S.profile?.role!=='teacher')return null;const p=await server('users',u);return current(u)&&p.data()?.role==='teacher'?{u,name:clean(p.data().name).slice(0,60)||'مدرس'}:null;}
 async function owned(u){const q=F.query(F.collection(db,'courses'),F.where('teacherUid','==',u),F.limit(60));return (await F.getDocsFromServer(q)).docs.map(d=>({id:d.id,title:d.data().title,published:d.data().published===true}));}
 async function mayAttend(u){if(!current(u)||S.profile?.role!=='student')return false;const p=await server('users',u);return current(u)&&p.data()?.role==='student';}
 async function courseLists(u,ids){const rows=[];let unavailable=false;
  for(let i=0;i<ids.length;i+=4){if(!current(u))break;const chunk=await Promise.all(ids.slice(i,i+4).map(async cid=>{try{return await api.list(u,cid);}catch(e){if(e?.code!=='permission-denied')unavailable=true;return [];}}));rows.push(...chunk.flat());}
  return {rows,unavailable};
 }
 const weekdayText=r=>order.filter(d=>r.days.includes(d)).map(d=>days[d]).join('، ');
 function row(r){return `<article class="live-appointment" data-live-card><div class="live-appointment-text"><h2>${esc(r.title)}</h2><p class="live-teacher-label">مع ${esc(r.teacherName)}</p><p>${icon(glyph.calendar)}<span>${esc(weekdayText(r))}</span></p><p>${icon(glyph.time)}<span>${esc(formatTime(r.time))} <small>${esc(zones[r.zone])}</small></span></p><button class="live-join" type="button" data-act="liveScheduleJoin" data-id="${esc(r.id)}" data-course="${esc(r.course)}">${icon(glyph.video)} دخول الحصة</button></div><img class="live-mascot" src="live-lesson-boy.webp" width="250" height="375" alt="" decoding="async"></article>`;}
 async function student(){const u=auth.currentUser?.uid;if(!current(u))return safeOffline;
  if(!(await mayAttend(u)))return '<div class="card">الجدول للطلاب المشتركين. المدرس يقدر يدير مواعيده من لوحة التدريس.</div>';
  const q=F.query(F.collection(db,'enrollments'),F.where('uid','==',u),F.limit(60));const docs=(await F.getDocsFromServer(q)).docs;
  const ids=[...new Set(docs.map(d=>d.data().courseId).filter(ownedId))];const {rows,unavailable}=await courseLists(u,ids);
  if(!current(u)||S.view!=='appointments')return '';
  return `<main class="live-page"><div class="live-page-heading"><h1>مواعيد الحصص</h1><p>مواعيد الحصص المباشرة للكورسات اللي مشترك فيها.</p></div><div data-live-join-feedback class="live-notice" role="status" hidden></div>${rows.map(row).join('')||(unavailable?'<div class="card">مش قدرنا نحمّل المواعيد دلوقتي. جرّب تاني بعد شوية.</div>':'<div class="card">مفيش مواعيد مضافة للكورسات اللي مشترك فيها لسه.</div>')}${unavailable&&rows.length?'<p class="mut">في مواعيد ما اتحمّلتش. حاول تفتح الصفحة تاني.</p>':''}${ids.length>=60?'<p class="mut">الصفحة بتعرض مواعيد أول 60 كورس من اشتراكاتك.</p>':''}</main>`;}
 async function teacherView(params){const t=await teacher();if(!t)return '<div class="card">الصفحة دي للمدرس المعتمد وهو متصل بالنت.</div>';const all=await owned(t.u),list=all.filter(c=>c.published);
  const {rows:mine,unavailable}=await courseLists(t.u,all.map(c=>c.id));const r=params.course&&params.id?mine.find(entry=>entry.course===params.course&&entry.id===params.id&&list.some(c=>c.id===entry.course)):null;
  if(!current(t.u)||S.view!=='teacherappointments')return '';
 const selectedCourse=r?list.find(c=>c.id===r.course):null;
 const options=list.map(c=>`<option value="${esc(c.id)}" ${c.id===r?.course?'selected':''}>${esc(c.title)}</option>`).join('');
 return `<main class="live-page" data-live-editor><div class="live-page-heading"><h1>مواعيد حصصي</h1><p>ضيف حصة أسبوعية لكورس منشور. الطلاب المشتركين بيشوفوها على طول.</p></div>${unavailable?'<p class="mut">بعض المواعيد ما اتحمّلتش. جرّب تاني.</p>':''}${list.length?`<form class="card live-form" data-form="liveScheduleSave"><h2>${r?'تعديل موعد الحصة':'إضافة حصة لايف'}</h2><input type="hidden" name="id" value="${esc(r?.id||'')}"><input type="hidden" name="originalCourse" value="${esc(r?.course||'')}">${r?`<p class="live-fixed-course"><span>الكورس:</span> <bdi>${esc(selectedCourse?.title||'')}</bdi></p><input type="hidden" name="course" value="${esc(r.course)}">`:`<label>الكورس<select name="course" required><option value="">اختار الكورس</option>${options}</select></label>`}<label>اسم الحصة<input name="title" required maxlength="70" placeholder="مثال: مراجعة القواعد" value="${esc(r?.title||'')}"></label><fieldset><legend>أيام التكرار الأسبوعي</legend><div class="live-days">${order.map(d=>`<label class="chk"><input type="checkbox" name="days" value="${d}" ${r?.days.includes(d)?'checked':''}> ${days[d]}</label>`).join('')}</div></fieldset><div class="live-time-fields"><label>الساعة<input name="time" type="time" required value="${esc(r?.time||'')}"></label><div><label>التوقيت<select name="zone">${Object.entries(zones).map(([z,label])=>`<option value="${z}" ${r?.zone===z?'selected':''}>${label}</option>`).join('')}</select></label></div></div><label>لينك الحصة<input dir="ltr" name="meet" type="url" placeholder="https://meet.google.com/abc-defg-hij" autocomplete="off" maxlength="100" value="${esc(r?.meeting||'')}" required></label><p class="mut">استخدم لينك Google Meet أو Zoom مباشر من غير بيانات حساسة إضافية. إعدادات دخول غرفة الاجتماع بتفضل تحت سيطرتك.</p><p class="mut" role="status" data-live-status></p><button type="submit">${icon(glyph.plus)} ${r?'احفظ التعديل':'أضف الموعد'}</button>${r?'<button type="button" class="sec" data-act="liveScheduleCancel">إلغاء التعديل</button>':''}</form>`:'<div class="card">انشر كورس تملكه الأول علشان تضيف له مواعيد.</div>'}<h2>الحصص المضافة (${mine.length})</h2>${mine.map(r=>`<div class="card"><b>${esc(r.title)}</b><p class="mut">${esc(weekdayText(r))} · ${esc(formatTime(r.time))} ${esc(zones[r.zone])}</p><button class="sec" type="button" data-act="liveScheduleEdit" data-id="${esc(r.id)}" data-course="${esc(r.course)}" ${all.some(c=>c.id===r.course&&c.published)?'':'disabled'}>تعديل الموعد</button> <button class="sec" type="button" data-act="liveScheduleRemove" data-id="${esc(r.id)}" data-course="${esc(r.course)}">احذف الموعد</button></div>`).join('')}</main>`;}
 async function save(form){const t=await teacher();if(!t||!form.isConnected)return;const f=form.elements,course=clean(f.course.value),title=clean(f.title.value),meeting=clean(f.meet.value),zone=f.zone.value,time=f.time.value,selected=[...form.querySelectorAll('[name=days]:checked')].map(x=>Number(x.value)).filter(d=>order.includes(d)),id=clean(f.id.value);
 if(!title||title.length>70||!selected.length||!Object.hasOwn(zones,zone)||!formatTime(time)||!allowedMeeting(meeting))return show(form,'اختار يوم واحد على الأقل واكتب وقت ولينك صحيح لـ Google Meet أو Zoom.');
 if(!ownedId(course))return show(form,'اختار كورس منشور تملكه.');const c=(await server('courses',course)).data();if(!current(t.u)||!form.isConnected||c?.teacherUid!==t.u||c.published!==true)return show(form,'ينفع تضيف الحصة لكورس منشور تملكه بس.');
 if(id&&(!ownedId(id)||course!==clean(f.originalCourse.value)))return show(form,'الموعد ده مش متاح للتعديل.');
 if(!id&&(await api.list(t.u,course)).length>=30)return show(form,'وصلت لحد عرض المواعيد للكورس. احذف موعد قديم الأول.');
 try{await api.save(t.u,course,id,{title,meeting,zone,time,days:selected,teacherName:t.name});if(current(t.u)&&form.isConnected)go('teacherappointments',{},true);}catch(e){if(form.isConnected)show(form,e?.code==='permission-denied'?'الموعد ما اتحفظش. اتأكد إن الكورس منشور وإن عندك صلاحية تعدّله.':'الموعد ما اتحفظش. جرّب تاني بعد ما تتأكد من الاتصال.');}}
 async function remove(course,id){const t=await teacher();if(!t||S.view!=='teacherappointments'||!ownedId(course)||!ownedId(id))return;
  const r=await api.get(t.u,course,id);if(!r||!current(t.u)||S.view!=='teacherappointments'||!window.confirm('تحذف موعد الحصة دي؟'))return;
  if(current(t.u)&&S.view==='teacherappointments'){await api.remove(t.u,course,id);if(current(t.u)&&S.view==='teacherappointments')await render();}
 }
 async function join(course,id,el){const u=auth.currentUser?.uid,before=document.querySelector('[data-live-join-feedback]');if(!before||!current(u)||S.view!=='appointments'||!ownedId(course)||!ownedId(id))return;
  const tell=text=>{if(before.isConnected){before.textContent=text;before.hidden=false;}};
  el.disabled=true;try{const r=await api.get(u,course,id);
    if(!current(u)||S.view!=='appointments'||!before.isConnected)return;
    if(!r||!allowedMeeting(r.meeting))return tell('لينك الحصة مش متاح دلوقتي.');
    const a=document.createElement('a');a.href=r.meeting;a.rel='noreferrer noopener';a.referrerPolicy='no-referrer';a.textContent='افتح غرفة الحصة';a.click();
  }catch(e){tell(e?.code==='permission-denied'?'الحصة مش متاحة لحسابك دلوقتي.':'مقدرناش نفتح الحصة. اتأكد من الاتصال وجرّب تاني.');}finally{if(el.isConnected)el.disabled=false;}}
 return {student,teacherView,save,remove,join};
}
