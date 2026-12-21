const DB='bbb-lesson-library-v1', STORE='lessons', MAX=12, MAX_VIDEO=24*1024*1024, TTL=7*86400000;
const VALID=/^[\w-]{1,128}$/;
const LOCAL_VIDEOS=Object.freeze({
  'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/maple-step-library-videos/1-Maple-Step-Library-E01-The-Two-Blue-Books.mp4': './maple-step-e01-a7280e21.mp4'
});
function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'key'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function tx(mode,run){const db=await database();return new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let req;try{req=run(s);}catch(e){db.close();reject(e);return;}t.oncomplete=()=>{db.close();resolve(req?.result);};t.onabort=t.onerror=()=>{db.close();reject(t.error);};});}
const get=k=>tx('readonly',s=>s.get(k)), all=()=>tx('readonly',s=>s.getAll());
const remove=k=>tx('readwrite',s=>s.delete(k));
const save=r=>tx('readwrite',s=>s.put(r));
const key=(uid,cid,lid)=>JSON.stringify([uid,cid,lid]);
const copy=(s,max)=>typeof s==='string'?s.slice(0,max):'';
export function localLessons({uid,esc}){
  let generation=0, playbackUrl=null;
  const active=()=>typeof uid()==='string' && uid().length>0;
  const pending=new Map();
  const release=()=>{if(playbackUrl)URL.revokeObjectURL(playbackUrl);playbackUrl=null;};
  async function list(){
    if(!active())return[];const u=uid(),g=generation;
    const records=await all();if(uid()!==u||generation!==g)return[];
    const cutoff=Date.now()-TTL;
    await Promise.all(records.filter(r=>r.uid===u&&r.at<cutoff).map(r=>remove(r.key)));
    return uid()===u&&generation===g?records.filter(r=>r.uid===u&&r.at>=cutoff).sort((a,b)=>b.at-a.at):[];
  }
  async function lookup(cid,lid){
    if(!active()||!VALID.test(cid)||!VALID.test(lid))return null;
    const u=uid(),g=generation;const r=await get(key(u,cid,lid));
    return uid()===u&&g===generation&&r?.uid===u&&r.at>=Date.now()-TTL?r:null;
  }
  async function snapshot({cid,lid,courseTitle,lessonTitle,body,dialogue,questions,source}){
    if(!active()||!VALID.test(cid)||!VALID.test(lid))return;
    const u=uid(),g=generation,k=key(u,cid,lid),old=await get(k);if(uid()!==u||g!==generation)return;
    const r={key:k,uid:u,cid,lid,at:Date.now(),courseTitle:copy(courseTitle,100),lessonTitle:copy(lessonTitle,100),body:copy(body,8000),dialogue:copy(dialogue,3000),questions:questions.slice(0,10).map(q=>({q:copy(q.q,1000),opts:q.opts.slice(0,8).map(o=>copy(o.t,500))})),source:copy(source,4000),blob:old?.source===source?old.blob:undefined};
    await save(r);const records=await list();if(uid()!==u||g!==generation)return;
    for(const extra of records.slice(MAX))await remove(extra.key);
  }
  function mirror(source){return Object.hasOwn(LOCAL_VIDEOS,source)?LOCAL_VIDEOS[source]:null;}
  async function download(cid,lid){
    const u=uid(),g=generation,r=await lookup(cid,lid);if(!r||!mirror(r.source)||r.blob||uid()!==u||g!==generation)return r?.blob?'saved':'unavailable';
    if(pending.has(r.key))return pending.get(r.key).promise;
    const controller=new AbortController(), entry={controller};
    entry.promise=(async()=>{
      const timer=setTimeout(()=>controller.abort(),90000);
      try{
        const res=await fetch(mirror(r.source)+'?offline=1',{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});
        const total=Number(res.headers.get('content-length'));
        if(!res.ok||res.status!==200||!/^video\/mp4(?:;|$)/i.test(res.headers.get('content-type')||'')||!total||total>MAX_VIDEO)return 'unavailable';
        const blob=await res.blob();if(blob.size!==total||uid()!==u||g!==generation)return 'unavailable';
        const latest=await lookup(cid,lid);if(!latest||latest.source!==r.source||uid()!==u||g!==generation)return 'unavailable';
        await save({...latest,blob});return 'saved';
      }catch(e){return e?.name==='QuotaExceededError'?'full':'unavailable';}
      finally{clearTimeout(timer);pending.delete(r.key);}
    })();pending.set(r.key,entry);return entry.promise;
  }
  async function erase(cid,lid){if(active()){const k=key(uid(),cid,lid);pending.get(k)?.controller.abort();await remove(k);}}
  async function clear(user){
    generation++;release();for(const x of pending.values())x.controller.abort();pending.clear();if(!user)return;
    const records=await all();for(const r of records)if(r.uid===user)await remove(r.key);
  }
  async function shelf(){
    const rows=await list();
    return `<h2>دروسي أوفلاين</h2><div class="card body">الدروس اللي فتحتها أونلاين بتتخزن للحساب ده على الجهاز لمدة ٧ أيام. لو الفيديو اتحفظ، تقدر تشغّله من غير نت. تقدر تراجع أسئلة الدرس من غير نت. التصحيح وتسجيل التقدم محتاجين النت.</div>${rows.map(r=>`<div class="card"><b dir="auto">${esc(r.lessonTitle)}</b><div class="mut" dir="auto">${esc(r.courseTitle)}</div><div class="mut">${r.blob?'النص والفيديو محفوظين':'النص محفوظ بس'}</div><div class="row" style="margin-top:8px"><button data-act="offlineOpen" data-id="${esc(r.cid)}" data-lid="${esc(r.lid)}">افتح الدرس</button><button class="sec" data-act="offlineDelete" data-id="${esc(r.cid)}" data-lid="${esc(r.lid)}">امسح النسخة</button></div></div>`).join('')||'<div class="card mut">مفيش دروس محفوظة. افتح درس وإنت متصل بالنت الأول.</div>'}`;
  }
  function player(r){
    release();if(r.blob){playbackUrl=URL.createObjectURL(r.blob);return `<div class="vid"><video controls playsinline preload="metadata" src="${esc(playbackUrl)}" style="position:absolute;inset:0;width:100%;height:100%;background:#000"></video></div>`;}
    return '<div class="card mut">الفيديو مش محفوظ على الجهاز. الشرح متاح، والفيديو هيشتغل مع النت.</div>';
  }
  async function page(cid,lid,dlg){
    const r=await lookup(cid,lid);if(!r)return '<div class="card">الدرس ده مش محفوظ. افتحه وأنت متصل بالنت الأول.</div>';
    return `<div role="status" class="card" style="border-color:#ba8c38"><b>أوفلاين: بتقرأ نسخة محفوظة</b><div class="mut">هنحدّث الدرس لما الاتصال بالسيرفر يرجع.</div></div><div class="mut" dir="auto">${esc(r.courseTitle)}</div><h2 dir="auto">${esc(r.lessonTitle)}</h2>${player(r)}${dlg(r.dialogue)}<div class="card body">${esc(r.body)}</div>${r.questions.length?`<div class="card"><h3>أسئلة للمراجعة</h3><div class="mut">اختار إجاباتك للمراجعة. التصحيح وتسجيل النتيجة محتاجين نت. اختياراتك مش بتتحفظ.</div>${r.questions.map((q,i)=>`<fieldset class="qq" dir="auto" style="min-width:0;margin:8px 0;padding:8px;border:1px solid var(--line);border-radius:8px"><legend dir="auto">${i+1}. ${esc(q.q)}</legend>${q.opts.map((o,j)=>`<label class="opt" style="display:flex;gap:8px;align-items:center"><input type="radio" name="offline-review-${i}" value="${j}"> <bdi>${esc(o)}</bdi></label>`).join('')}</fieldset>`).join('')}</div>`:''}<button class="sec back-nav" data-act="nav" data-v="offline">كل الدروس المحفوظة</button>`;
  }
  return {lookup,list,download,erase,clear,snapshot,shelf,page,release,mirror};
}
