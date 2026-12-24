import {classroomDigest} from './classroom-digest.js?v=1';
import {classroomGradeClient} from './classroom-grade-client.js';
const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const ZONES={'Africa/Cairo':'مصر (القاهرة)','Asia/Dubai':'الإمارات (دبي)'};
const roomId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{12,40}$/.test(x);
const uid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const clean=x=>String(x??'').trim();
const meeting=x=>/^https:\/\/(?:meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}|zoom\.us\/j\/[0-9]{9,11})$/.test(x);
const time=x=>/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(x);
const title=x=>clean(x).length>=2&&clean(x).length<=72;
const invalid=()=>new Error('راجع البيانات المطلوبة وحاول تاني.');
const status=(f,msg)=>{const e=f.querySelector('output');if(e)e.textContent=msg;};
const err=e=>e.code==='permission-denied'?'الطلب مش متاح للحساب ده، أو الوقت خلص.':e.code==='pending'?'إجاباتك اتحفظت. افتح الاختبار تاني عشان تظهر درجتك.':e.code?'الحفظ ما اتأكدش. اتأكد من النت وحاول تاني.':e.message;
export function classroomContent({F,db,esc,S,session,online,role,stay,store,go,render,schoolAllowed,wallTime}){
 const grade=classroomGradeClient({F,db,session,online});
 const col=(r,...path)=>F.collection(db,'bbbClassrooms',r,...path), path=(r,...x)=>F.doc(db,'bbbClassrooms',r,...x);
 const rows=async(r,b,n)=> (await F.getDocsFromServer(F.query(col(r,b),F.limit(n)))).docs;
 const date=d=>d?.toDate?new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Cairo'}).format(d.toDate()):'';
 const tool=(mode,label,extra='')=>`<button class="sec" type="button" data-act="classroomTool" data-mode="${mode}" ${extra}>${label}</button>`;
 const wrap=(t,html)=>`<section class="card"><h2>${t}</h2>${html}</section>`;
 const note=text=>`<p class="mut" role="status">${esc(text)}</p>`;
 const button=label=>`<p><button type="submit">${label}</button></p><output role="status"></output>`;
 const ret=tool('home','← رجوع للفصل');
 const submitForm=(mode,fields)=>`<form class="card" data-form="classroomContent" data-mode="${mode}">${fields}</form>`;
 const selectZone=`<select name="zone">${Object.entries(ZONES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>`;
 const label=(txt,field)=>`<label>${txt}${field}</label>`;
 const sessionForm=()=>submitForm('schedule',label('عنوان الحصة','<input name="title" required minlength="2" maxlength="72">')+label('اليوم',`<select name="day">${DAYS.map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select>`)+label('الوقت','<input type="time" name="time" required>')+label('التوقيت',selectZone)+label('رابط Google Meet أو Zoom','<input type="url" name="meeting" dir="ltr" required>')+button('إضافة موعد'));
 async function schedule(p,r){
  const docs=await rows(p.id,'classSessions',20);
  const cards=docs.map(s=>{const a=s.data();return `<article class="card"><h3>${esc(a.title)}</h3><p>${esc(DAYS[a.day]||'')} · ${esc(a.time)} · ${esc(ZONES[a.zone]||'')}</p>${tool('join','دخول الحصة',`data-item="${esc(s.id)}"`)} ${r==='teacher'?tool('deleteSession','حذف الموعد',`data-item="${esc(s.id)}"`):''}<output aria-live="polite"></output></article>`;});
  return ret+wrap('الحصص الأسبوعية',cards.join('')||note('لسه مفيش حصص.'))+(r==='teacher'&&docs.length<20?sessionForm():'');
 }
 async function courses(p,r){
  const links=await rows(p.id,'classCourses',30);
  const cards=(await Promise.all(links.map(async s=>{try{
   const d=(await F.getDocFromServer(F.doc(db,'courses',s.id))).data();
   if(d?.published!==true||!schoolAllowed(d))return null;
   return `<article class="card"><h3><bdi>${esc(d.title)}</bdi></h3><a href="?course=${esc(s.id)}">افتح الكورس ←</a> ${r==='teacher'?tool('unlink','شيل الكورس من الفصل',`data-item="${esc(s.id)}"`):''}</article>`;
  }catch(e){if(e.code==='permission-denied')return null;throw e;}}))).filter(Boolean);
  let add=''; if(r==='teacher'&&links.length<30){
   const avail=await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('published','==',true),F.limit(60)));
   const shared=new Set(links.map(x=>x.id));
   const opts=avail.docs.filter(s=>!shared.has(s.id)).map(s=>`<option value="${esc(s.id)}">${esc(s.data()?.title||'كورس')}</option>`);
   if(opts.length)add=submitForm('courses',label('اختار كورس منشور',`<select name="course" required><option value="">اختار كورس</option>${opts.join('')}</select>`)+(avail.size===60?note('بنعرض أول ٦٠ كورس منشور.'): '')+button('شارك الكورس مع الفصل'));
  }
  return ret+wrap('كورسات الفصل',cards.join('')||note('لسه مفيش كورسات متاحة لحسابك من الفصل.'))+add;
 }
 const examForm=()=>submitForm('examCreate',label('عنوان الاختبار','<input name="title" required minlength="2" maxlength="72">')+label('الموعد النهائي (اختياري)','<input type="datetime-local" name="due">')+label('توقيت الموعد النهائي',selectZone)+note('اكتب من سؤالين إلى ٦. لكل سؤال ٣ اختيارات وإجابة واحدة صح. ممكن تسيب آخر الأسئلة فاضية.')+Array.from({length:6},(_,i)=>`<fieldset><legend>سؤال ${i+1}</legend>${label('السؤال',`<input name="q${i}" maxlength="200" ${i<2?'required':''}>`)}${['أ','ب','ج'].map((a,j)=>label('اختيار '+a,`<input maxlength="100" name="o${i}${j}" ${i<2?'required':''}>`)).join('')}${label('الإجابة الصحيحة',`<select name="a${i}" ${i<2?'required':''}><option value="">اختار</option><option value="0">أ</option><option value="1">ب</option><option value="2">ج</option></select>`)}</fieldset>`).join('')+button('نشر الاختبار للفصل'));
 async function exams(p,r,names){
  if(!roomId(p.exam)){
   const docs=await rows(p.id,'exams',30);
   return ret+wrap('اختبارات الفصل',docs.map(s=>{const x=s.data();return `<article class="card"><b>${esc(x.title)}</b><p class="mut">${x.due?`آخر موعد: ${esc(date(x.due))} (القاهرة)`:'من غير موعد نهائي'}</p>${tool('exam','افتح الاختبار',`data-item="${esc(s.id)}"`)}</article>`;}).join('')||note('لسه مفيش اختبارات.'))+(r==='teacher'&&docs.length<30?examForm():'');
  }
  const u=session(),x=(await F.getDocFromServer(path(p.id,'exams',p.exam))).data();if(!x||!stay(u,p))return ret+note('الاختبار مش متاح.');
  const back=tool('exams','← كل الاختبارات');
  if(r==='teacher'){
   const [receipts,res]=await Promise.all(['receipts','results'].map(c=>F.getDocsFromServer(F.query(col(p.id,'exams',p.exam,c),F.limit(50)))));
   const grades=new Map(res.docs.map(d=>[d.id,d.data()]));
   const completed=receipts.docs.map(d=>{const g=grades.get(d.id),label=names.get(d.id)||'طالب سبق له التسليم';return `<li>${esc(label)}: ${g?`${esc(g.score)} من ${esc(g.total)}`:'سلّم، الدرجة لسه ما اتحفظتش'} ${g||!names.has(d.id)?'':tool('finishGrade','احفظ الدرجة',`data-item="${esc(d.id)}"`)}</li>`;});
   return back+wrap(esc(x.title),'<p class="mut">النتائج الفردية هنا للمدرّس بس. بنعرض أول ٥٠ تسليم.</p>'+(completed.length?`<ul>${completed.join('')}</ul>`:note('لسه محدش سلّم.')));
  }
  const saved=(await F.getDocFromServer(path(p.id,'exams',p.exam,'results',u))).data();
  if(saved)return back+wrap(esc(x.title),note(`درجتك: ${saved.score} من ${saved.total}`));
  const receipt=(await F.getDocFromServer(path(p.id,'exams',p.exam,'receipts',u))).exists();
  if(receipt)return back+wrap(esc(x.title),note('إجاباتك اتحفظت، وممكن تعرض الدرجة.')+tool('finishGrade','اعرض درجتي'));
  if(x.due?.toMillis?.()<=Date.now())return back+wrap(esc(x.title),note('وقت تسليم الاختبار خلص.'));
  const q=x.questions;
  const questions=q.prompts.map((prompt,i)=>`<fieldset><legend>${esc(prompt)}</legend>${[q.a[i],q.b[i],q.c[i]].map((choice,j)=>`<label class="chk"><input type="radio" name="pick${i}" value="${j}" required> ${esc(choice)}</label>`).join('')}</fieldset>`);
  return back+wrap(esc(x.title),note('بعد التسليم، الإجابات ما بتتغيرش.')+submitForm('examSubmit',questions.join('')+button('سلّم الإجابات')));
 }
 async function digest(room,p,names){
  const u=session();if(role()!=='teacher'||!stay(u,p)||!room.open)return '';
  const [slots,examDocs]=await Promise.all([rows(room.id,'classSessions',20),rows(room.id,'exams',30)]);
  if(role()!=='teacher'||!stay(u,p))return '';
  const exams=examDocs.map(doc=>{const {title,due}=doc.data();return {id:doc.id,title,due};});
  const selected=exams.some(x=>x.id===p.exam)?p.exam:'';
  let receiptIds=[];
  if(selected){
   try{const snap=await F.getDocsFromServer(F.query(col(room.id,'exams',selected,'receipts'),F.limit(50)));receiptIds=snap.docs.map(doc=>doc.id);}
   catch(_){receiptIds=null;}
  }
  if(role()!=='teacher'||!stay(u,p))return '';
  const roster=(room.members||[]).map(x=>({uid:x.uid,name:names.get(x.uid)}));
  return classroomDigest({esc,tool,sessions:slots.map(doc=>{const {title,zone,day,time}=doc.data();return {title,zone,day,time};}),exams,selected,roster,receiptIds,date,days:DAYS,zones:ZONES});
 }
 async function view(room,r,p,names){
  if(p.tool==='digest')return r==='teacher'?digest(room,p,names):ret+note('الملخص ده لصاحب الفصل بس.');
  if(p.tool==='schedule')return schedule(p,r);
  if(p.tool==='courses')return courses(p,r);
  if(p.tool==='exams')return exams(p,r,names);
  return wrap('داخل الفصل',`<div class="row">${tool('schedule','الحصص')}${tool('courses','الكورسات')}${tool('exams','الاختبارات')}${r==='teacher'?tool('digest','ملخص فصلي'):''}</div>`);
 }
 async function action(d,el){
  const u=session(),p=S.p,r=role();if(!u||!roomId(p.id)||!stay(u,p)||el.disabled)return;
  if(d.mode==='digest'&&r==='teacher'){go('classrooms',{id:p.id,tool:'digest'},true);return;}
  if(d.mode==='home'||['schedule','courses','exams'].includes(d.mode)){go('classrooms',{id:p.id,...(d.mode==='home'?{}:{tool:d.mode})},true);return;}
  if(d.mode==='exam'&&p.tool==='exams'&&roomId(d.item)){go('classrooms',{id:p.id,tool:'exams',exam:d.item},true);return;}
  el.disabled=true;
  try{
   if(d.mode==='join'&&p.tool==='schedule'&&roomId(d.item)){
    const x=(await F.getDocFromServer(path(p.id,'classSessions',d.item))).data();if(!stay(u,p)||!x||!meeting(x.meeting))return;
    const out=el.closest('article')?.querySelector('output');if(out){const a=document.createElement('a');a.href=x.meeting;a.target='_blank';a.rel='noopener noreferrer';a.textContent='افتح رابط الحصة';out.replaceChildren(a);a.focus();}return;
   }
   if(d.mode==='deleteSession'&&p.tool==='schedule'&&r==='teacher'&&roomId(d.item)){
    if(!confirm('تحذف موعد الحصة من الفصل؟'))return;
    await F.deleteDoc(path(p.id,'classSessions',d.item));
   }else if(d.mode==='unlink'&&p.tool==='courses'&&r==='teacher'&&uid(d.item)){
    if(!confirm('تشيل رابط الكورس من الفصل؟ الكورس نفسه مش هيتمسح.'))return;
    await F.deleteDoc(path(p.id,'classCourses',d.item));
   }else if(d.mode==='finishGrade'&&p.tool==='exams'&&roomId(p.exam)){
    if(r==='teacher'&&!uid(d.item))return;
    await grade.resume(p.id,p.exam,r==='teacher'?d.item:undefined);
   }else return;
   if(stay(u,p))await render();
  }finally{if(el.isConnected)el.disabled=false;}
 }
 async function submit(f){
  const u=session(),p=S.p,r=role(),mode=f.dataset.mode; if(!u||!stay(u,p)||!roomId(p.id)||!f.isConnected)return;
  const v=new FormData(f);
  if(mode==='digestExam'){const exam=String(v.get('exam')||'');if(r==='teacher'&&p.tool==='digest'&&roomId(exam))go('classrooms',{id:p.id,tool:'digest',exam},true);return;}
  status(f,'جاري الحفظ…');
  try{
   if(mode==='schedule'&&r==='teacher'&&p.tool==='schedule'){
    const data={title:clean(v.get('title')),day:Number(v.get('day')),time:clean(v.get('time')),zone:clean(v.get('zone')),meeting:clean(v.get('meeting')),at:F.serverTimestamp()};
    if(!title(data.title)||!DAYS[data.day]||!time(data.time)||!Object.hasOwn(ZONES,data.zone)||!meeting(data.meeting))throw invalid();
    await F.addDoc(col(p.id,'classSessions'),data);
   }else if(mode==='courses'&&r==='teacher'&&p.tool==='courses'){
    const courseId=clean(v.get('course'));if(!uid(courseId))throw invalid();
    await F.setDoc(path(p.id,'classCourses',courseId),{courseId,at:F.serverTimestamp()});
   }else if(mode==='examCreate'&&r==='teacher'&&p.tool==='exams'&&!p.exam){
    const x=clean(v.get('title')),zone=clean(v.get('zone')),when=clean(v.get('due')),questions={prompts:[],a:[],b:[],c:[]},answers=[];
    if(!title(x)||!Object.hasOwn(ZONES,zone))throw invalid();let due=null;
    if(when){const [d,t]=when.split('T'),ms=wallTime(d,t,zone);if(!ms||ms<=Date.now()||ms>Date.now()+59*864e5)throw new Error('اختار موعد نهائي مستقبلي خلال ٥٩ يوم.');due=new Date(ms);}
    for(let i=0;i<6;i++){const prompt=clean(v.get('q'+i)),opts=[0,1,2].map(j=>clean(v.get('o'+i+j))),a=clean(v.get('a'+i));if(!prompt&&!a&&opts.every(x=>!x))continue;if(!prompt||prompt.length>200||opts.some(x=>!x||x.length>100)||!['0','1','2'].includes(a))throw invalid();questions.prompts.push(prompt);[questions.a,questions.b,questions.c].forEach((list,j)=>list.push(opts[j]));answers.push(Number(a));}
    if(answers.length<2)throw invalid();
    const ex=F.doc(col(p.id,'exams')),b=F.writeBatch(db),at=F.serverTimestamp();
    b.set(ex,{title:x,questions,due,at});b.set(path(p.id,'keys',ex.id),{answers,due,at});await b.commit();
   }else if(mode==='examSubmit'&&r==='student'&&p.tool==='exams'&&roomId(p.exam)){
    const picks=Array.from(v).filter(([n])=>/^pick[0-5]$/.test(n)).sort().map(([,x])=>Number(x));
    if(!confirm('تسلّم الإجابات؟ مش هتقدر تغيّرها بعد الحفظ.')){status(f,'');return;}
    await grade.lock(p.id,p.exam,picks);if(!stay(u,p))return;await grade.resume(p.id,p.exam);
   }else return;
   if(stay(u,p))await render();
  }catch(e){if(f.isConnected&&stay(u,p))status(f,err(e));}
 }
 return {view,action,submit};
}
