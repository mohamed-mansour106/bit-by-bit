// Private candidate. This path runs authenticated online transactions only. The Firestore rules, not this module, decide the permitted grade.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{12,40}$/.test(x);
const uid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const answer=x=>Number.isInteger(x)&&x>=0&&x<=2;
export class ClassroomGradeError extends Error{constructor(code){super(code);this.code=code;}}
export function classroomGradeClient({F,db,session,online}){
 const live=new Map();
 const error=code=>new ClassroomGradeError(code);
 const who=()=>{const x=session();if(!uid(x))throw error('signin');if(!online())throw error('offline');return x;};
 const guarded=actor=>{if(who()!==actor)throw error('session_changed');};
 const loc=(room,quiz,student)=>{if(!id(room)||!id(quiz)||!uid(student))throw error('invalid');const v=['bbbClassrooms',room,'exams',quiz];return{exam:F.doc(db,...v),sub:F.doc(db,...v,'submissions',student),receipt:F.doc(db,...v,'receipts',student),result:F.doc(db,...v,'results',student),history:F.doc(db,'bbbClassroomGradeHistory',student,'results',room+'~'+quiz)};};
 const fieldTotal=exam=>{const n=exam.data()?.questions?.prompts?.length;if(!Number.isInteger(n)||n<2||n>6)throw error('quiz_unavailable');return n;};
 const publicGrade=snap=>{const row=snap.data();if(!row||!Number.isInteger(row.score)||!Number.isInteger(row.total)||row.total<2||row.total>6||row.score<0||row.score>row.total)throw error('invalid_result');return{score:row.score,total:row.total};};
 async function lock(room,quiz,picks){
  const actor=who(), {exam,sub,receipt}=loc(room,quiz,actor);
  if(!Array.isArray(picks)||picks.length<2||picks.length>6||!picks.every(answer))throw error('invalid_picks');
  const draft=[...picks];
  const fresh=await F.getDocFromServer(exam);guarded(actor);if(!fresh.exists())throw error('quiz_unavailable');
  return F.runTransaction(db,async tx=>{
   guarded(actor);const [settings,old]=await Promise.all([tx.get(exam),tx.get(sub)]);guarded(actor);
   if(!settings.exists())throw error('quiz_unavailable');const n=fieldTotal(settings);if(old.exists())return {locked:true,alreadyLocked:true};
   if(draft.length!==n)throw error('invalid_picks');
   const stamp=F.serverTimestamp();tx.set(sub,{picks:draft,at:stamp});tx.set(receipt,{at:stamp});return{locked:true,alreadyLocked:false};
  },{maxAttempts:2});
 }
 async function calculate(actor,room,quiz,student){
  const {exam,receipt,result,history}=loc(room,quiz,student);
  const saved=await F.getDocFromServer(result);guarded(actor);if(saved.exists())return publicGrade(saved);
  const [details,rs]=await Promise.all([F.getDocFromServer(exam),F.getDocFromServer(receipt)]);guarded(actor);
  if(!details.exists())throw error('quiz_unavailable');if(!rs.exists())throw error('not_submitted');
  const total=fieldTotal(details),submitted=rs.data()?.at,examTitle=details.data()?.title;if(!submitted||typeof submitted.toMillis!=='function')throw error('invalid_receipt');
  for(let score=0;score<=total;score++){
   guarded(actor);
   try{
    await F.runTransaction(db,async tx=>{
     guarded(actor);tx.set(result,{score,total,submitted});
     tx.set(history,{roomId:room,examId:quiz,examTitle,score,total,submitted});
    },{maxAttempts:1});
    guarded(actor);const confirmed=await F.getDocFromServer(result);guarded(actor);
    if(confirmed.exists())return publicGrade(confirmed);
    throw error('pending');
   }catch(e){
    guarded(actor);
    if(e.code==='permission-denied')continue;
    if(e.code==='aborted'||e.code==='already-exists'){const winner=await F.getDocFromServer(result);guarded(actor);if(winner.exists())return publicGrade(winner);throw error('pending');}
    throw e;
   }
  }
  const existing=await F.getDocFromServer(result);guarded(actor);
  if(existing.exists())return publicGrade(existing);
  throw error('pending');
 }
 function resume(room,quiz,student){
  const actor=who(),target=student||actor;loc(room,quiz,target);
  const k=`${actor}/${room}/${quiz}/${target}`;if(live.has(k))return live.get(k);
  const p=calculate(actor,room,quiz,target).finally(()=>{live.delete(k);});live.set(k,p);return p;
 }
 return Object.freeze({lock,resume});
}
