import {classroomGrade} from './classroom-school-grades.js?v=2';
// Private prototype. Every read is server-only; Firestore rules decide access.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{12,40}$/.test(x);
const key=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const countText=x=>typeof x==='string'&&x.trim().length>=2&&x.trim().length<=72;
const invalid=()=>new Error('راجع البيانات وحاول تاني.');
export function classroomMembership({F,db,session,online}){
 const actor=()=>{const u=session();if(!key(u)||!online())throw new Error('افتح حسابك واتصل بالنت.');return u;};
 const check=u=>{if(actor()!==u)throw new Error('الحساب اتغير. افتح الفصول من جديد.');};
 const room=idValue=>{if(!id(idValue))throw invalid();return F.doc(db,'bbbClassrooms',idValue);};
 const member=(r,u)=>{if(!id(r)||!key(u))throw invalid();return F.doc(db,'bbbClassrooms',r,'bbbClassMembers',u);};
 const index=(r,u)=>{if(!id(r)||!key(u))throw invalid();return F.doc(db,'bbbClassroomIndex',u,'rooms',r);};
 const joinReq=(r,s)=>{if(!id(r)||!key(s))throw invalid();return F.doc(db,'bbbClassrooms',r,'bbbJoinRequests',s);};
 const rows=async(u,c,...filters)=>{const q=await F.getDocsFromServer(F.query(c,...filters));check(u);return q.docs;};
 const roomData=s=>({id:s.id,title:s.data()?.title||'',open:s.data()?.open===true,schoolGrade:classroomGrade(s.data()?.schoolGrade)?s.data().schoolGrade:null});
 async function list(role){
  const u=actor();if(role!=='teacher'&&role!=='student')throw invalid();
  if(role==='teacher')return (await rows(u,F.collection(db,'bbbClassrooms'),F.where('owner','==',u),F.limit(30))).map(roomData);
  const ids=await rows(u,F.collection(db,'bbbClassroomIndex',u,'rooms'),F.limit(30));
  const rooms=[];for(const pointer of ids){try{const s=await F.getDocFromServer(room(pointer.id));check(u);if(s.exists())rooms.push(roomData(s));}catch(e){check(u);if(e.code!=='permission-denied')throw e;}}
  return rooms;
 }
 async function get(r,role,includeMembers=true){
  const u=actor(), ref=room(r), s=await F.getDocFromServer(ref);check(u);if(!s.exists())throw new Error('الفصل مش متاح لحسابك.');
  if(role!=='teacher')return roomData(s);
  if(s.data()?.owner!==u)throw new Error('الفصل مش متاح لحسابك.');
  if(!includeMembers)return {...roomData(s),members:[]};
  const m=await rows(u,F.collection(db,'bbbClassrooms',r,'bbbClassMembers'),F.limit(50));
  return {...roomData(s),members:m.map(x=>({uid:x.id,course:x.data()?.anchorCourse}))};
 }
 async function eligible(){
  const u=actor();
  const [cs,es]=await Promise.all([rows(u,F.collection(db,'courses'),F.where('teacherUid','==',u),F.limit(100)),rows(u,F.collection(db,'enrollments'),F.where('teacherUid','==',u),F.limit(100))]);
  const courses=new Map(cs.filter(x=>x.data()?.published===true).map(x=>[x.id,x.data()?.title]));
  const roster=new Map(); for(const e of es){const d=e.data();if(!key(d.uid)||d.uid===u||!courses.has(d.courseId)||e.id!==d.uid+'_'+d.courseId)continue;
   if(!roster.has(d.uid))roster.set(d.uid,[]);roster.get(d.uid).push({uid:d.uid,course:d.courseId,courseTitle:courses.get(d.courseId),name:String(d.studentName||'طالب').slice(0,80)});}
  return {options:Array.from(roster.values()).flat(),mayBePartial:cs.length===100||es.length===100};
 }
 async function create(title,schoolGrade){
  const u=actor();if(!countText(title)||!classroomGrade(schoolGrade))throw invalid();const ref=F.doc(F.collection(db,'bbbClassrooms'));
  const payload={owner:u,title:title.trim(),schoolGrade,created:F.serverTimestamp(),open:true};
  // Use an online transaction so a create is never left in the offline write queue.
  // Firebase retries use the same room ID. The view keeps one active create per owner.
  try{await F.runTransaction(db,tx=>{check(u);tx.set(ref,payload);},{maxAttempts:2});}
  catch(e){check(u);if(!['unavailable','deadline-exceeded','aborted','unknown'].includes(e?.code))throw e;
   const result=await F.getDocFromServer(ref).catch(()=>null);check(u);
   if(result?.exists()&&result.data()?.owner===u&&result.data()?.schoolGrade===schoolGrade)return roomData(result);
   if(!result){const uncertain=new Error('Room creation could not be confirmed.');uncertain.code='classroom-unconfirmed';throw uncertain;}
   throw e;
  }
  check(u);return {id:ref.id,title:payload.title,schoolGrade,open:true};
 }
 async function setGrade(r,schoolGrade){
  const u=actor(),ref=room(r);if(!classroomGrade(schoolGrade))throw invalid();
  await F.runTransaction(db,async tx=>{const prior=await tx.get(ref);check(u);if(!prior.exists()||prior.data()?.owner!==u)throw invalid();if(prior.data().schoolGrade!==schoolGrade)tx.update(ref,{schoolGrade});},{maxAttempts:2});
  const persisted=await F.getDocFromServer(ref);check(u);if(persisted.data()?.owner!==u||persisted.data()?.schoolGrade!==schoolGrade)throw new Error('الصف ما اتأكدش.');return roomData(persisted);
 }
 async function add(r,s,c){
  const u=actor();if(!key(c)||s===u)throw invalid();const m=member(r,s),p=index(r,s);const b=F.writeBatch(db);
  b.set(m,{studentUid:s,roomId:r,anchorCourse:c,at:F.serverTimestamp()});b.set(p,{roomId:r,at:F.serverTimestamp()});check(u);await b.commit();check(u);
  const persisted=await F.getDocFromServer(m);check(u);if(persisted.data()?.anchorCourse!==c)throw new Error('لسه ما تأكدناش من إضافة الطالب.');return true;
 }
 async function remove(r,s){
  const u=actor(),m=member(r,s),p=index(r,s),b=F.writeBatch(db);b.delete(m);b.delete(p);check(u);await b.commit();check(u);
  const persisted=await F.getDocFromServer(m);check(u);if(persisted.exists())throw new Error('لسه ما تأكدناش من خروج الطالب.');return true;
 }
 async function joinRequests(r){
  const u=actor();if(!id(r))throw invalid();
  const rows_=await rows(u,F.collection(db,'bbbClassrooms',r,'bbbJoinRequests'),F.limit(50));
  return rows_.filter(x=>key(x.id)).map(x=>({uid:x.id,at:x.data()?.at||null,name:String(x.data()?.name||'').slice(0,60)}));
 }
 async function approveRequest(r,s){
  const u=actor();if(!id(r)||!key(s))throw invalid();
  const m=member(r,s),p=index(r,s);
  const b=F.writeBatch(db);
  b.set(m,{studentUid:s,roomId:r,anchorCourse:'',at:F.serverTimestamp()});
  b.set(p,{roomId:r,at:F.serverTimestamp()});
  check(u);await b.commit();check(u);
  const persisted=await F.getDocFromServer(m);check(u);
  if(!persisted.exists())throw new Error('لسه ما تأكدناش من إضافة الطالب.');
  await F.deleteDoc(joinReq(r,s)).catch(()=>{});
  return true;
 }
 async function denyRequest(r,s){
  const u=actor();if(!id(r)||!key(s))throw invalid();
  await F.deleteDoc(joinReq(r,s));check(u);
  const back=await F.getDocFromServer(joinReq(r,s));check(u);
  if(back.exists())throw new Error('الطلب ما اتشالش.');
  return true;
 }
 return Object.freeze({list,get,eligible,create,setGrade,add,remove,joinRequests,approveRequest,denyRequest});
}
