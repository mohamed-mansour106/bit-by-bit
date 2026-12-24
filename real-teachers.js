// The directory reads a deliberately separate, name-only collection.
export const teacherDirectoryName=name=>typeof name==='string'&&name===name.trim()&&name.length>=2&&name.length<=60&&!/[@0-9٠-٩۰-۹<>\r\n]/u.test(name)?name:'';
export function realTeachers({F,db,auth,S,esc,offline,go,render,say}){
 const col=F.collection(db,'bbbTeacherDirectory'), ref=id=>F.doc(col,id);
 const session=()=>!offline()&&!S.cached&&S.user?.uid===auth.currentUser?.uid?S.user?.uid:null;
 const valid=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
 const unavailable=()=>({tiles:'',note:'<p class="hint">مش قادرين نحمّل بعض المدرّسين دلوقتي. جرّب لما تكون متصل بالنت.</p>'});
 const tile=s=>`<a class="tile" href="?teacher=${esc(s.id)}" data-teacher-card="account" aria-label="افتح صفحة ${esc(s.data().name)}"><div class="tile-art"><span class="bbb-real-teacher-initial" aria-hidden="true">${esc(Array.from(s.data().name)[0]||'')}</span></div><div class="tile-copy"><strong><bdi>${esc(s.data().name)}</bdi></strong><span>مدرّس معتمد</span></div><span class="chev" aria-hidden="true">‹</span></a>`;
 async function directory(){
  const u=session(),p=S.p; if(!u)return unavailable();
  const cur=()=>session()===u&&S.p===p&&S.view==='faculty';
  const cursor=valid(p.after)?[F.startAfter(p.after)]:[];
  try{
   const [list,own]=await Promise.all([F.getDocsFromServer(F.query(col,F.orderBy(F.documentId()),...cursor,F.limit(30))),S.profile?.role==='teacher'?F.getDocFromServer(ref(u)):null]);
   if(!cur())return null;
   const ownName=teacherDirectoryName(S.profile?.name);
   const publish=own&&ownName?`<div class="card"><p class="mut">${own.exists()?'حسابك ظاهر للطلاب في دليل المدرّسين.':'اعرض اسمك الظاهر للطلاب في الدليل. بريدك وتفاصيل حسابك مش هيظهروا.'}</p><button type="button" class="sec" data-act="teacherDirectoryToggle" data-v="${own.exists()?'hide':'show'}">${own.exists()?'إخفاء اسمي من الدليل':'إظهار اسمي في الدليل'}</button></div>`:own?'<p class="hint">الاسم الظاهر لازم يكون اسم من غير أرقام أو بيانات تواصل.</p>':'';
   const entries=list.docs.filter(s=>valid(s.id)&&teacherDirectoryName(s.data()?.name));
   const paging=`${p.after?'<button type="button" class="sec" data-act="teacherDirectoryPage">الأول</button>':''}${list.size===30?`<button type="button" class="sec" data-act="teacherDirectoryPage" data-id="${esc(list.docs.at(-1).id)}">المزيد من المدرّسين</button>`:''}`;
   return {controls:publish,tiles:entries.map(tile).join(''),paging};
  }catch(e){return cur()?unavailable():'';}
 }
 async function toggle(mode){
  const u=session();if(!u||S.view!=='faculty'||S.p.staff||S.profile?.role!=='teacher'||!['hide','show'].includes(mode))return;
  if(mode==='hide'){await F.deleteDoc(ref(u));}else{
   const profile=(await F.getDocFromServer(F.doc(db,'users',u))).data();const name=teacherDirectoryName(profile?.name);
   if(session()!==u||!name||name===profile?.email||profile?.role!=='teacher')throw new Error('راجع الاسم الظاهر وحاول تاني.');
   await F.setDoc(ref(u),{name});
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
  if(!approved)b.delete(ref(id));else if(prof.directoryConsent===true&&name&&name!==prof.email)b.set(ref(id),{name});
  await b.commit();if(session()!==u)return;
  say(approved?'اتفعل كمدرس':'اتشال من المدرسين',true);await render();
 }
 return {directory,toggle,page,setTeacherRole};
}
