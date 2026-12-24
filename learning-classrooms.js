import {classroomMembership} from './classroom-membership.js';
import {classroomContent} from './classroom-content.js';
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
 const info=(form,text)=>{const out=form.querySelector('output');if(out)out.textContent=text;};
 const content=classroomContent({F,db,esc,S,session,online,role,stay,store,go,render,schoolAllowed,wallTime});
 const showError=(e)=>['permission-denied','invalid-argument'].includes(e?.code)?'الطلب مش متاح للحساب ده. راجع إن الطالب لسه مسجّل في كورس منشور عندك.':'حصلت مشكلة. اتأكد من الاتصال وحاول تاني.';
 async function view(){
  const u=session(),p=S.p,r=role();if(!u||!r||!online())return P('الفصول الخاصة محتاجة اتصال وحساب طالب أو مدرس.');
  try{
   if(p.part==='create'&&r==='teacher')return homeBtn+head('إنشاء فصل دراسي','اختار اسم للفصل، وبعد الحفظ اختار طلاب من كورساتك المنشورة.')+`<form class="card" data-form="makeClassroom"><label for="classroom-title">اسم الفصل</label><input id="classroom-title" name="title" required minlength="2" maxlength="72" autocomplete="off"><p><button type="submit">إنشاء الفصل</button></p><output aria-live="polite"></output></form>`;
   if(roomId(p.id)){
    const needsRoster=!p.tool||p.tool==='exams'&&roomId(p.exam);
    const details=await store.get(p.id,r,needsRoster);if(!stay(u,p))return '';
    if(r==='student')return homeBtn+head(details.title,'فصل خاص. المدرس ضافك للفصل.')+await content.view(details,r,p,[]);
    if(!details.open)return homeBtn+head(details.title,'الفصل مغلق.');
    if(p.tool&&!needsRoster){const page=await content.view(details,r,p,new Map());return stay(u,p)?homeBtn+head(details.title)+page:'';}
    const choices=await store.eligible();if(!stay(u,p))return '';
    const added=new Set(details.members.map(m=>m.uid)),options=choices.options.filter(x=>!added.has(x.uid));
    const names=new Map(choices.options.map(x=>[x.uid,x.name]));
    const extra=await content.view(details,r,p,names);if(!stay(u,p))return '';
    if(p.tool)return homeBtn+head(details.title)+extra;
    return homeBtn+head(details.title,'الفصل ظاهر للطلاب اللي ضفتهم بس.')+extra+`<section class="card"><h2>طلاب الفصل</h2>${details.members.length?`<ul>${details.members.map(m=>`<li class="row"><span>${esc(names.get(m.uid)||'طالب مسجل في الفصل')}</span><button type="button" class="del sm" data-act="classroomRemoveMember" data-id="${esc(m.uid)}" data-name="${esc(names.get(m.uid)||'الطالب')}">إزالة</button></li>`).join('')}</ul>`:'<p class="mut">لسه مفيش طلاب اتضافوا.</p>'}${details.members.length===50?'<p class="mut">بنعرض أول ٥٠ طالب.</p>':''}</section>`+(options.length&&details.members.length<50?`<form class="card" data-form="addClassroomMember"><label for="classroom-student">طالب من كورساتك</label><select id="classroom-student" name="student" required dir="rtl"><option value="">اختار طالب</option>${options.map(x=>`<option value="${esc(x.uid+'~'+x.course)}">${esc(x.name)} · ${esc(x.courseTitle)}</option>`).join('')}</select><p><button type="submit">إضافة الطالب</button></p><output aria-live="polite"></output></form>`:P(details.members.length>=50?'القائمة وصلت ٥٠ طالب.':'مفيش طلاب تانيين متاحين للإضافة من القائمة دي.'))+(choices.mayBePartial?P('القائمة بتعرض أول ١٠٠ تسجيل لكورساتك.'):'' );
   }
   const all=await store.list(r);if(!stay(u,p))return '';
   return head('فصولي الدراسية',r==='teacher'?'اعمل فصل خاص واختار طلاب من كورساتك.':'هنا بتلاقي الفصول اللي المدرسين ضافوك فيها.')+(r==='teacher'?'<p><button type="button" data-act="classroomsCreate">إنشاء فصل</button></p>':'<p><button type="button" class="sec" data-act="nav" data-v="classhistory">درجاتي السابقة</button></p>')+(all.length?`<div class="bbb-grade-list">${all.map(x=>`<button class="bbb-grade-row" type="button" data-act="classroomsOpen" data-id="${esc(x.id)}"><span><strong>${esc(x.title)}</strong><small>${x.open?'فصل خاص':'فصل مغلق'}</small></span></button>`).join('')}</div>`:P('لسه مفيش فصول.'));
  }catch(e){return stay(u,p)?homeBtn+P(showError(e)):'';}
 }
 async function submit(f,mode){
  const r=role(),u=session(),p=S.p;if(r!=='teacher'||!stay(u,p)||!f.isConnected)return;
  const fields=new FormData(f);info(f,'جاري الحفظ…');
  try{if(mode==='create'){if(p.part!=='create')return;const x=await store.create(String(fields.get('title')||''));if(stay(u,p))go('classrooms',{id:x.id},true);}
  else{const [s,c]=(String(fields.get('student')||'')).split('~');if(!roomId(p.id)||!uid(s)||!uid(c))return;await store.add(p.id,s,c);if(stay(u,p))await render();}}
  catch(e){if(stay(u,p)&&f.isConnected)info(f,showError(e));}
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
