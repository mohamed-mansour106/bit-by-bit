// One plan on this browser, visible only to the exact Firebase-authenticated student.
export const KEY='bbb_study_plan_v1';const age=7*24*60*60*1000,max=240000;
const uidOK=x=>typeof x==='string'&&/^[\w-]{1,128}$/.test(x);
const read=storage=>{try{const s=storage.getItem(KEY);return s&&s.length<max?JSON.parse(s):null;}catch{return null;}};
export function clearStudy(storage,uid){try{if(uidOK(uid)&&read(storage)?.uid===uid)storage.removeItem(KEY);}catch{}}
export function studyStore({storage,who,now=Date.now}){
 let owner=null,ticket=0,memory=null,last=null,ephemeral=false;
 const record=()=>ephemeral?memory:read(storage)||memory;
 const write=data=>{const s=JSON.stringify(data);if(s.length>=max)throw new Error('الخطة كبيرة قوي على الحفظ. جرّب تختار كورسات أقل.');memory=data;try{storage.setItem(KEY,s);ephemeral=false;return true;}catch{ephemeral=true;return false;}};
 function leave(uid=owner){owner=null;ticket++;memory=null;last=null;ephemeral=false;if(uidOK(uid))clearStudy(storage,uid);}
 function retire(){owner=null;ticket++;memory=null;last=null;ephemeral=false;}
 function begin(uid){const old=record();retire();if(uidOK(uid)&&who()===uid&&old?.uid&&old.uid!==uid)clearStudy(storage,old.uid);return ticket;}
 function verified(uid,role,admin,mark){
  if(mark!==ticket||uid!==who()||!uidOK(uid))return null;
  if(role!=='student'||admin!==false){leave(uid);return null;}
  const x=record();const same=x?.v===1&&x.uid===uid;owner=uid;const fresh={v:1,uid,verified:now(),rev:same?x.rev:0,value:same?x.value:null};const ok=write(fresh);last=fresh.rev;return {value:fresh.value,stored:ok};
 }
 const usable=x=>uidOK(who())&&x?.v===1&&x.uid===who()&&Number.isSafeInteger(x.verified)&&x.verified<=now()&&x.verified>=now()-age;
 function offline(uid){const x=record();if(uid!==who()||!usable(x))return null;owner=uid;last=x.rev;return {value:x.value,stored:!!read(storage)};}
 function save(value){const x=record();if(owner!==who()||!usable(x))throw new Error('اتأكد إنك فاتح حساب الطالب اللي الخطة اتحفظت عليه.');if(last!==x.rev)throw new Error('الخطة اتعدلت من صفحة تانية. افتح التقويم من جديد قبل الحفظ.');const y={...x,rev:x.rev+1,value};const ok=write(y);last=y.rev;return ok;}
 return {begin,verified,offline,save,leave,retire,current:(uid,mark)=>uidOK(uid)&&uid===who()&&mark===ticket,mayShow:()=>owner===who()&&usable(record())};
}
