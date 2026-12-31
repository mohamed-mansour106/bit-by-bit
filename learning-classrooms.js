import {studentPicker} from './classroom-student-picker.js?v=1';
import {classroomMembership} from './classroom-membership.js?v=join-1';
import {classroomGrade,classroomGradeOptions} from './classroom-school-grades.js?v=2';
import {classroomContent} from './classroom-content.js?v=digest-1';
const roomId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{12,40}$/.test(x);
const uid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
export function learningClassrooms({F,db,auth,S,esc,go,render,offline,schoolAllowed,wallTime}){
 const session=()=>!S.cached&&S.user?.uid===auth.currentUser?.uid?S.user?.uid:null;
 const online=()=>!offline()&&navigator.onLine;
 const store=classroomMembership({F,db,session,online});
 const role=()=>S.profile?.role==='teacher'?'teacher':S.profile?.role==='student'?'student':null;
 const stay=(u,p)=>u&&u===session()&&S.view==='classrooms'&&S.p===p&&online();
 const P=t=>`<p class="card mut" role="status">${esc(t)}</p>`;
 const head=(title,sub='')=>`<section class="card"><h1>${esc(title)}</h1>${sub?`<p class="mut">${esc(sub)}</p>`:''}</section>`;
 const homeBtn='<button type="button" class="sec" data-act="classroomsBack">← كل الفصول</button>';
 const creates=new Map();
 const gradeLine=(info,status)=>[classroomGrade(info.schoolGrade)||'الصف الدراسي غير محدد',status].filter(Boolean).join(' · ');
 const info=(form,text)=>{const out=form.querySelector('output');if(out)out.textContent=text;};
 const gradeForm=details=>`<details class="card bbb-class-grade-edit"><summary>تحديد الصف الدراسي</summary><form data-form="updateClassroomGrade"><label for="classroom-edit-school-grade">الصف الدراسي</label><select id="classroom-edit-school-grade" name="schoolGrade" required>${classroomGradeOptions(details.schoolGrade)}</select><p><button type="submit">حفظ الصف</button></p><output aria-live="polite"></output></form></details>`;
 const content=classroomContent({F,db,esc,S,session,online,role,stay,store,go,render,schoolAllowed,wallTime});
 const showError=(e)=>['permission-denied','invalid-argument'].includes(e?.code)?'الطلب مش متاح للحساب ده. راجع إن الطالب لسه مسجّل في كورس منشور عندك.':'حصلت مشكلة. اتأكد من الاتصال وحاول تاني.';
 async function view(){
  const u=session(),p=S.p,r=role();if(!u||!r||!online())return P('الفصول الخاصة محتاجة اتصال وحساب طالب أو مدرس.');
  try{
   if(p.part==='create'&&r==='teacher')return homeBtn+head('إنشاء فصل دراسي','اختار اسم الفصل والصف الدراسي. بعد الحفظ تقدر تضيف طلاب من كورساتك المنشورة.')+`<form class="card" data-form="makeClassroom"><label for="classroom-title">اسم الفصل</label><input id="classroom-title" name="title" required minlength="2" maxlength="72" autocomplete="off"><label for="classroom-school-grade">الصف الدراسي</label><select id="classroom-school-grade" name="schoolGrade" required>${classroomGradeOptions()}</select><p><button type="submit">إنشاء الفصل</button></p><output aria-live="polite"></output></form>`;
   if(roomId(p.id)){
    const needsRoster=!p.tool||(['exams','digest'].includes(p.tool)&&roomId(p.exam));
    const details=await store.get(p.id,r,needsRoster);if(!stay(u,p))return '';
    if(r==='student')return homeBtn+head(details.title,gradeLine(details,'فصل خاص. المدرس ضافك للفصل.'))+await content.view(details,r,p,[]);
    if(!details.open)return homeBtn+head(details.title,gradeLine(details,'الفصل مغلق.'))+gradeForm(details);
    if(p.tool&&!needsRoster){const page=await content.view(details,r,p,new Map());return stay(u,p)?homeBtn+head(details.title,gradeLine(details))+page:'';}
    const choices=await store.eligible();if(!stay(u,p))return '';
    const added=new Set(details.members.map(m=>m.uid)),options=choices.options.filter(x=>!added.has(x.uid));
    const names=new Map(choices.options.map(x=>[x.uid,x.name]));
    const extra=await content.view(details,r,p,names);if(!stay(u,p))return '';
    const requests=p.tool?[]:await store.joinRequests(p.id).catch(()=>[]);if(!stay(u,p))return '';
    const reqBlock=`<section class="card" data-join-requests><h2>طلبات الانضمام</h2>${requests.length?`<ul>${requests.map(q=>`<li class="row"><span>${esc(q.name||'طالب')}</span><span class="row" style="gap:6px"><button type="button" class="sm" data-act="classroomApproveRequest" data-id="${esc(q.uid)}">موافق</button><button type="button" class="del sm" data-act="classroomDenyRequest" data-id="${esc(q.uid)}">رفض</button></span></li>`).join('')}</ul>`:'<p class="mut">مفيش طلبات انضمام جديدة.</p>'}</section>`;
    if(p.tool)return homeBtn+head(details.title,gradeLine(details))+extra;
    return homeBtn+head(details.title,gradeLine(details,'الفصل ظاهر للطلاب اللي ضفتهم بس.'))+gradeForm(details)+reqBlock+extra+`<section class="card"><h2>طلاب الفصل</h2>${details.members.length?`<ul>${details.members.map(m=>`<li class="row"><span>${esc(names.get(m.uid)||'طالب مسجل في الفصل')}</span><button type="button" class="del sm" data-act="classroomRemoveMember" data-id="${esc(m.uid)}" data-name="${esc(names.get(m.uid)||'الطالب')}">إزالة</button></li>`).join('')}</ul>`:'<p class="mut">لسه مفيش طلاب اتضافوا.</p>'}${details.members.length===50?'<p class="mut">بنعرض أول ٥٠ طالب.</p>':''}</section>`+(options.length&&details.members.length<50?`<form class="card" data-form="addClassroomMember">${studentPicker(options,esc)}<p><button type="submit" disabled>إضافة الطالب</button></p><output aria-live="polite"></output></form>`:P(details.members.length>=50?'القائمة وصلت ٥٠ طالب.':'مفيش طلاب تانيين متاحين للإضافة من القائمة دي.'))+(choices.mayBePartial?P('القائمة بتعرض أول ١٠٠ تسجيل لكورساتك.'):'' );
   }
   const all=await store.list(r);if(!stay(u,p))return '';
   return head('فصولي الدراسية',r==='teacher'?'اعمل فصل خاص واختار طلاب من كورساتك.':'هنا بتلاقي الفصول اللي المدرسين ضافوك فيها.')+(r==='teacher'?'<p><button type="button" data-act="classroomsCreate">إنشاء فصل</button></p>':'<p><button type="button" class="sec" data-act="nav" data-v="classhistory">درجاتي السابقة</button></p>')+(all.length?`<div class="bbb-grade-list">${all.map(x=>`<button class="bbb-grade-row" type="button" data-act="classroomsOpen" data-id="${esc(x.id)}"><span><strong>${esc(x.title)}</strong><small>${esc(gradeLine(x,x.open?'فصل خاص':'فصل مغلق'))}</small></span></button>`).join('')}</div>`:P('لسه مفيش فصول.'));
  }catch(e){return stay(u,p)?homeBtn+P(showError(e)):'';}
 }
 async function submit(f,mode){
  const r=role(),u=session(),p=S.p;if(r!=='teacher'||!stay(u,p)||!f.isConnected)return;
  const fields=new FormData(f);
  if(mode==='create'){
   if(p.part!=='create')return;
   const title=String(fields.get('title')||'').trim(),grade=String(fields.get('schoolGrade')||'');
   if(!classroomGrade(grade)||title.length<2||title.length>72){info(f,'اكتب اسم الفصل واختار الصف الدراسي.');return;}
   if(creates.has(u)){info(f,'الحفظ لسه ما اتأكدش. استنى أو راجع «كل الفصول»، وماتنشئش الفصل تاني دلوقتي.');return;}
   const button=f.querySelector('[type=submit]');button.disabled=true;info(f,'جاري الحفظ…');
   let canRetry=true;
   const operation=store.create(title,grade);creates.set(u,operation);
   const timer=setTimeout(()=>{if(stay(u,p)&&f.isConnected)info(f,'الحفظ بياخد وقت. تقدر تراجع «كل الفصول»، وماتنشئش الفصل تاني قبل ما تتأكد.');},8500);
   try{const x=await operation;if(stay(u,p)&&f.isConnected)go('classrooms',{id:x.id},true);}
   catch(e){if(stay(u,p)&&f.isConnected){
    if(e?.code==='classroom-unconfirmed'){canRetry=false;f.dataset.roomCreateUnconfirmed='1';info(f,'ما قدرناش نتأكد إن الفصل اتحفظ. راجع «كل الفصول» قبل ما تحاول تاني.');return;}
    info(f,e?.code==='permission-denied'?'الفصل ما اتحفظش. تأكد إنك مسجّل كمدرس وإن التطبيق محدث.':'الفصل ما اتحفظش. اتأكد من الاتصال وحاول تاني.');
   }}finally{clearTimeout(timer);creates.delete(u);if(f.isConnected&&canRetry)button.disabled=false;}
   return;
  }
  if(mode==='grade'){
   const grade=String(fields.get('schoolGrade')||'');
   if(!roomId(p.id)||p.tool||!classroomGrade(grade)){info(f,'اختار الصف الدراسي.');return;}
   info(f,'جاري حفظ الصف…');
   try{await store.setGrade(p.id,grade);if(stay(u,p)&&f.isConnected)await render();}
   catch(e){if(stay(u,p)&&f.isConnected)info(f,e?.code==='permission-denied'?'تعديل الصف مش متاح للحساب ده دلوقتي.':'مقدرناش نتأكد إن الصف اتحفظ. راجع الصف الظاهر في الفصل.');}
   return;
  }
  const [s,c]=(String(fields.get('student')||'')).split('~');if(!roomId(p.id)||!uid(s)||!uid(c))return;info(f,'جاري الحفظ…');
  try{await store.add(p.id,s,c);if(stay(u,p))await render();}catch(e){if(stay(u,p)&&f.isConnected)info(f,showError(e));}
 }
 async function removeMember(d,el){
  const u=session(),p=S.p;if(role()!=='teacher'||!stay(u,p)||!roomId(p.id)||!uid(d.id)||el.disabled)return;
  if(!confirm(`تشيل ${d.name} من الفصل؟ هيفضل يشوف درجاته السابقة بس.`))return;
  el.disabled=true;try{
   await store.remove(p.id,d.id);if(!stay(u,p))return;await render();
  }finally{if(el.isConnected)el.disabled=false;}
 }
 return {view,submit,removeMember,content};
}
