import {automaticAvatar,presetAvatar,profileAvatarChoices} from './profile-avatars-3d.js?v=1';
// The directory reads approved names and preset IDs, never another person's account document.
const labels=Object.freeze({english:'اللغة الإنجليزية',arabic:'اللغة العربية',math:'الرياضيات',arithmetic:'الحساب',science:'العلوم',scienceEn:'Science',mathEn:'Math',social:'الدراسات الاجتماعية',religion:'التربية الدينية',discover:'اكتشف',computing:'الحاسب والتكنولوجيا',technology:'التكنولوجيا',integrated:'العلوم المتكاملة',physics:'الفيزياء',chemistry:'الكيمياء',biology:'الأحياء',history:'التاريخ',geography:'الجغرافيا',philosophy:'الفلسفة',french:'اللغة الفرنسية',german:'اللغة الألمانية'});
export function directorySubjects(courses){
 const keys=new Set(courses.filter(c=>c?.published===true&&Object.hasOwn(labels,c.subject)).map(c=>c.subject));
 const subjects=Object.entries(labels).filter(([id])=>keys.has(id)).map(([,name])=>name);
 return subjects.slice(0,2).join(' · ')+(subjects.length>2?' +'+(subjects.length-2):'');
}
const selectedAvatar=profile=>profileAvatarChoices.includes(profile?.profileAvatar)?profile.profileAvatar:'';
const publicRecord=(name,profile)=>{const avatar=selectedAvatar(profile);return avatar?{name,avatar}:{name};};
export const teacherDirectoryName=name=>typeof name==='string'&&name===name.trim()&&name.length>=2&&name.length<=60&&!/[@0-9٠-٩۰-۹<>\r\n]/u.test(name)?name:'';
export function realTeachers({F,db,auth,S,esc,offline,go,render,say}){
 const col=F.collection(db,'bbbTeacherDirectory'), ref=id=>F.doc(col,id);
 const session=()=>!offline()&&!S.cached&&S.user?.uid===auth.currentUser?.uid?S.user?.uid:null;
 const valid=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
 const unavailable=()=>({tiles:'',note:'<p class="hint">مش قادرين نحمّل بعض المدرّسين دلوقتي. جرّب لما تكون متصل بالنت.</p>'});
 const syncs=new Map();
 async function syncOwnProfile(){
  const u=session();if(!u||S.profile?.role!=='teacher')return false;
  if(syncs.has(u))return syncs.get(u);
  const item=ref(u),person=F.doc(db,'users',u);
  const pending=F.runTransaction(db,async tx=>{
   // Read the current listing in the same transaction so a simultaneous hide stays hidden.
   const listing=await tx.get(item);if(!listing.exists()||session()!==u)return false;
   const profile=(await tx.get(person)).data(),name=teacherDirectoryName(profile?.name);
   if(session()!==u||profile?.role!=='teacher'||!name||name===profile.email)return false;
   const next=publicRecord(name,profile),before=listing.data();
   if(next.name!==before.name||next.avatar!==before.avatar)tx.set(item,next);
   return true;
  }).catch(()=>false).finally(()=>{if(syncs.get(u)===pending)syncs.delete(u);});
  syncs.set(u,pending);return pending;
 }
 async function courseSubjects(entries){
  if(!entries.length)return new Map();
  const ids=entries.map(s=>s.id),courses=F.collection(db,'courses');
  const rows=await F.getDocsFromServer(F.query(courses,F.where('published','==',true),F.where('teacherUid','in',ids),F.limit(120)));
  const grouped=new Map(ids.map(id=>[id,[]]));
  for(const row of rows.docs){const c=row.data();grouped.get(c.teacherUid)?.push(c);}
  if(rows.size===120){
   const omitted=ids.filter(id=>!grouped.get(id).length);
   await Promise.allSettled(omitted.map(async id=>{
    const res=await F.getDocsFromServer(F.query(courses,F.where('published','==',true),F.where('teacherUid','==',id),F.limit(8)));
    grouped.set(id,res.docs.map(r=>r.data()));
   }));
  }
  return new Map([...grouped].map(([id,records])=>[id,directorySubjects(records)]));
 }
 const tile=(s,subject)=>`<a class="tile" href="?teacher=${esc(s.id)}" data-teacher-card="account" aria-label="افتح صفحة ${esc(s.data().name)}"><div class="tile-art">${presetAvatar(s.data().avatar)||automaticAvatar(s.id)}</div><div class="tile-copy"><strong><bdi>${esc(s.data().name)}</bdi></strong>${subject?`<span data-directory-subject><bdi>${esc(subject)}</bdi></span>`:''}<small>مدرّس معتمد</small></div><span class="chev" aria-hidden="true">‹</span></a>`;
 async function directory(){
  const u=session(),p=S.p; if(!u)return unavailable();
  const cur=()=>session()===u&&S.p===p&&S.view==='faculty';
  const cursor=valid(p.after)?[F.startAfter(p.after)]:[];
  try{
   if(S.profile?.role==='teacher')await syncOwnProfile();
   if(!cur())return null;
   const [list,own]=await Promise.all([F.getDocsFromServer(F.query(col,F.orderBy(F.documentId()),...cursor,F.limit(30))),S.profile?.role==='teacher'?F.getDocFromServer(ref(u)):null]);
   if(!cur())return null;
   const ownName=teacherDirectoryName(S.profile?.name);
   const publish=own&&ownName?`<div class="card"><p class="mut">${own.exists()?'حسابك ظاهر للطلاب في دليل المدرّسين.':'اسمك وصورتك الرمزية ومواد كورساتك المنشورة هيظهروا للطلاب في الدليل. بريدك وباقي تفاصيل حسابك مش هتظهر.'}</p><button type="button" class="sec" data-act="teacherDirectoryToggle" data-v="${own.exists()?'hide':'show'}">${own.exists()?'إخفاء اسمي من الدليل':'إظهار اسمي في الدليل'}</button></div>`:own?'<p class="hint">الاسم الظاهر لازم يكون اسم من غير أرقام أو بيانات تواصل.</p>':'';
   const hiddenListings=new Set(['c1bxsfOdqbWrGGSHCWA0ZmU0DjD3']);
   const entries=list.docs.filter(s=>valid(s.id)&&!hiddenListings.has(s.id)&&teacherDirectoryName(s.data()?.name));
   const subjects=await courseSubjects(entries).catch(()=>new Map());
   if(!cur())return null;
   const paging=`${p.after?'<button type="button" class="sec" data-act="teacherDirectoryPage">الأول</button>':''}${list.size===30?`<button type="button" class="sec" data-act="teacherDirectoryPage" data-id="${esc(list.docs.at(-1).id)}">المزيد من المدرّسين</button>`:''}`;
   return {controls:publish,tiles:entries.map(s=>tile(s,subjects.get(s.id))).join(''),paging};
  }catch(e){return cur()?unavailable():'';}
 }
 async function toggle(mode){
  const u=session();if(!u||S.view!=='faculty'||S.p.staff||S.profile?.role!=='teacher'||!['hide','show'].includes(mode))return;
  if(mode==='hide'){await F.deleteDoc(ref(u));}else{
   const profile=(await F.getDocFromServer(F.doc(db,'users',u))).data();const name=teacherDirectoryName(profile?.name);
   if(session()!==u||!name||name===profile?.email||profile?.role!=='teacher')throw new Error('راجع الاسم الظاهر وحاول تاني.');
   await F.setDoc(ref(u),publicRecord(name,profile));
  }
  const checked=await F.getDocFromServer(ref(u));if(session()!==u)return;
  if(checked.exists()!==(mode==='show'))throw new Error('لسه ما اتأكدناش إن التغيير اتحفظ.');
  say(checked.exists()?'اسمك بقى ظاهر في دليل المدرّسين.':'اسمك اتخفى من الدليل.',true);await render();
 }
 function page(id){if(S.view==='faculty'&&!S.p.staff&&session()&&(!id||valid(id)))go('faculty',id?{after:id}:{});}
 async function setTeacherRole(id,approved){
  const u=session();if(!u||!S.admin||S.view!=='admin'||!valid(id))return;
  const settings=await F.getDocFromServer(F.doc(db,'settings','app'));
  if(session()!==u||S.view!=='admin'||settings.data()?.adminUid!==u)return;
  const user=F.doc(db,'users',id),prof=(await F.getDocFromServer(user)).data();
  if(!prof||session()!==u||S.view!=='admin')return;
  const b=F.writeBatch(db);b.update(user,{role:approved?'teacher':'student'});
  const name=teacherDirectoryName(prof.name);
  if(!approved)b.delete(ref(id));else if(prof.directoryConsent===true&&name&&name!==prof.email)b.set(ref(id),publicRecord(name,prof));
  await b.commit();if(session()!==u)return;
  say(approved?'اتفعل كمدرس':'اتشال من المدرسين',true);await render();
 }
 return {directory,toggle,page,setTeacherRole,syncOwnProfile};
}
