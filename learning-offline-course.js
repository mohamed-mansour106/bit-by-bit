const DB='bbb-offline-courses-v1', STORE='courses', LIMIT=4, LESSON_LIMIT=60, MAX_BYTES=1024*1024, TTL=7*86400000;
const idOK=v=>typeof v==='string'&&/^[\w-]{1,128}$/.test(v);
const key=(uid,cid)=>JSON.stringify([uid,cid]);
const trim=(s,n)=>typeof s==='string'?s.slice(0,n):'';
function db(){return new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'key'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function tx(mode,fn){const d=await db();return new Promise((ok,no)=>{const t=d.transaction(STORE,mode);let val;t.oncomplete=()=>{d.close();ok(val);};t.onerror=t.onabort=()=>{d.close();no(t.error);};fn(t.objectStore(STORE),v=>{val=v;});});}
const request=(mode,fn)=>tx(mode,(s,out)=>{const r=fn(s);r.onsuccess=()=>out(r.result);});
export function localCourses({uid}){
  const fresh=r=>!!r&&r.at<=Date.now()&&r.at>Date.now()-TTL;
  async function list(){const u=uid();if(!u)return[];const rows=await request('readonly',s=>s.getAll());return u===uid()?rows.filter(r=>r.uid===u&&fresh(r)).sort((a,b)=>b.at-a.at):[];}
  async function read(cid){const u=uid();if(!u||!idOK(cid))return null;const r=await request('readonly',s=>s.get(key(u,cid)));return u===uid()&&r?.uid===u&&fresh(r)?r:null;}
  async function deleteCopy(cid,u=uid()){if(!u||!idOK(cid)||u!==uid())return;await request('readwrite',s=>s.delete(key(u,cid)));}
  async function clear(u){if(!u)return;await tx('readwrite',s=>{const r=s.getAll();r.onsuccess=()=>{for(const x of r.result)if(x.uid===u)s.delete(x.key);};});}
  async function save(cid,course,lessons,current,{existing=false}={}){
    const u=uid();if(!u||!idOK(cid)||!current())return 'unavailable';if(!lessons.length)return 'empty';if(lessons.length>LESSON_LIMIT)return 'limit';
    const k=key(u,cid),at=Date.now(),courseTitle=trim(course.title,120);
    const record={key:k,uid:u,cid,at,courseTitle,description:trim(course.description,3000),lessons:lessons.map(l=>({lid:l.id,lessonTitle:trim(l.title,120),body:trim(l.body,8000),dialogue:trim(l.dialogue,3000),source:trim(l.videoUrl,4000),questions:l.questions.slice(0,10).map(q=>({q:trim(q.q,1000),opts:q.opts.slice(0,8).map(o=>trim(o.t,500))}))}))};
    if(record.lessons.some(l=>!idOK(l.lid))||new TextEncoder().encode(JSON.stringify(record)).length>MAX_BYTES)return 'limit';
    try{return await tx('readwrite',(s,out)=>{const all=s.getAll();all.onsuccess=()=>{
      if(u!==uid()||!current())return out('unavailable');const own=all.result.filter(r=>r.uid===u);const present=own.some(r=>r.key===k&&fresh(r));
      if(existing&&!present)return out('unavailable');
      if(!present&&own.filter(fresh).length>=LIMIT)return out('full');
      for(const r of own)if(!fresh(r))s.delete(r.key);
      s.put(record);out('saved');
    };});}catch(e){return e?.name==='QuotaExceededError'?'full':'unavailable';}
  }
  async function lesson(cid,lid){const r=await read(cid), l=r?.lessons.find(x=>x.lid===lid);return l?{...l,cid,at:r.at,courseTitle:r.courseTitle,fromCourse:true}:null;}
  return {list,read,save,clear,deleteCopy,lesson};
}
export function offlineCourseView(r,esc){
  const back='<button type="button" class="sec back-nav" data-act="nav" data-v="offline">النسخ المحفوظة على الجهاز</button>';
  if(!r)return `<div class="card" role="status">الكورس ده مش محفوظ. افتحه بالنت واحفظ نسخة من صفحته الأول.</div>${back}`;
  return `<div class="card" data-offline-course><h2 dir="auto">${esc(r.courseTitle)}</h2><p class="body">${esc(r.description)}</p><p class="mut">نسخة محفوظة من آخر اتصال. الشرح وأسئلة المراجعة متاحين. حفظ الفيديو لوحده، والتصحيح وتسجيل التقدم محتاجين نت.</p></div><h3>الدروس المحفوظة (${r.lessons.length})</h3>${r.lessons.map((l,i)=>`<div class="card"><b dir="auto">${i+1}. ${esc(l.lessonTitle)}</b><div class="row" style="margin-top:8px"><button type="button" data-act="offlineOpen" data-id="${esc(r.cid)}" data-lid="${esc(l.lid)}">افتح الدرس</button>${l.questions.length?`<button type="button" class="sec" data-act="offlineReview" data-id="${esc(r.cid)}" data-lid="${esc(l.lid)}">راجع أسئلة الدرس</button>`:''}</div></div>`).join('')}${back}`;
}
