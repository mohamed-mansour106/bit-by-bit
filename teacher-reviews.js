// Students rate a teacher once (1-5 stars, optional comment) and can edit their own rating.
const key=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const bad=msg=>new Error(msg||'راجع البيانات وحاول تاني.');
const clean=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,300);
export function teacherReviews({F,db,session,online,profile}){
 const actor=()=>{const u=session();if(!key(u)||!online())throw new Error('افتح حسابك واتصل بالنت.');return u;};
 const check=u=>{if(actor()!==u)throw new Error('الحساب اتغير. افتح الصفحة من جديد.');};
 const col=tid=>F.collection(db,'bbbTeacherReviews',tid,'reviews');
 const mine=(tid,s)=>F.doc(db,'bbbTeacherReviews',tid,'reviews',s);
 async function load(tid){
  const u=actor();if(!key(tid))throw bad('المدرس مش متاح.');
  const snap=await F.getDocsFromServer(F.query(col(tid),F.orderBy('at','desc'),F.limit(50)));check(u);
  const rows=snap.docs.map(d=>{const x=d.data()||{};const stars=Number(x.stars);return {uid:d.id,stars:stars>=1&&stars<=5?stars:0,text:clean(x.text),name:firstWord(x.name),at:x.at||null};}).filter(r=>r.stars);
  const own=rows.find(r=>r.uid===u)||null;
  const sum=rows.reduce((a,r)=>a+r.stars,0);
  return {rows,own,count:rows.length,avg:rows.length?Math.round((sum/rows.length)*10)/10:0,limited:snap.size===50};
 }
 async function save(tid,stars,text){
  const u=actor();const n=Number(stars);
  if(!key(tid))throw bad('المدرس مش متاح.');
  if(!(n>=1&&n<=5))throw bad('اختار من 1 لـ 5 نجوم.');
  const raw=typeof profile==='function'?profile():null;
  const name=typeof raw?.name==='string'?raw.name.trim().slice(0,60):'';
  await F.setDoc(mine(tid,u),{studentUid:u,teacherUid:tid,stars:n,text:clean(text),name,at:F.serverTimestamp()},{merge:true});
  check(u);
  const back=await F.getDocFromServer(mine(tid,u));check(u);
  if(Number(back.data()?.stars)!==n)throw new Error('التقييم ما اتأكدش. جرّب تاني.');
  return true;
 }
 return Object.freeze({load,save});
}
const firstWord=v=>{const s=String(v||'').trim();return s?s.split(/\s+/)[0].slice(0,24):'';};
