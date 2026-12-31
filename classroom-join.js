// Student side of a classroom join request: ask, cancel, and read your own state.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{12,40}$/.test(x);
const key=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const bad=msg=>new Error(msg||'راجع البيانات وحاول تاني.');
export function classroomJoin({F,db,session,online,profile}){
 const actor=()=>{const u=session();if(!key(u)||!online())throw new Error('افتح حسابك واتصل بالنت.');return u;};
 const check=u=>{if(actor()!==u)throw new Error('الحساب اتغير. افتح الصفحة من جديد.');};
 const request=(r,s)=>F.doc(db,'bbbClassrooms',r,'bbbJoinRequests',s);
 async function ask(r){
  const u=actor();if(!id(r))throw bad('الفصل مش متاح.');
  const raw=typeof profile==='function'?profile():null;
  const name=typeof raw?.name==='string'?raw.name.trim().slice(0,60):'';
  if(!name)throw new Error('اكمل اسمك في حسابك الأول عشان المدرس يعرفك.');
  await F.setDoc(request(r,u),{studentUid:u,roomId:r,name,at:F.serverTimestamp()});
  check(u);
  const back=await F.getDocFromServer(request(r,u));check(u);
  if(!back.exists())throw new Error('الطلب ما اتأكدش. جرّب تاني.');
  return true;
 }
 async function cancel(r){
  const u=actor();if(!id(r))throw bad('الفصل مش متاح.');
  await F.deleteDoc(request(r,u));check(u);
  const back=await F.getDocFromServer(request(r,u));check(u);
  if(back.exists())throw new Error('الطلب ما اتشالش. جرّب تاني.');
  return true;
 }
 return Object.freeze({ask,cancel});
}
