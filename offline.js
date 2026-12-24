const DB='bbb-lesson-library-v1', STORE='lessons', MAX=12, MAX_VIDEO=24*1024*1024, TTL=7*86400000;
const VALID=/^[\w-]{1,128}$/;
const LOCAL_VIDEOS=Object.freeze({
  'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/maple-step-library-videos/1-Maple-Step-Library-E01-The-Two-Blue-Books.mp4': { path: './maple-step-e01-a7280e21.mp4', bytes: 5830057, label: '٦ ميجا' },
  'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/p8t1u1.mp4': { path: './genalpha-u1-0e45f3b2.mp4', bytes: 2010363, label: '٢ ميجا' },
  'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/maple-step-library-videos/Maple-Step-Library-E02-The-Missing-Star-Bookmark.mp4': { path:'./maple-step-e02-df60f89e.mp4', bytes:5149283, label:'٥ ميجا',sha:'df60f89ee87c6b00b0e6efd108f196620fb209852e1e7228984637ca87e44186' }
});
function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'key'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function tx(mode,run){const db=await database();return new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode),s=t.objectStore(STORE);let req;try{req=run(s);}catch(e){db.close();reject(e);return;}t.oncomplete=()=>{db.close();resolve(req?.result);};t.onabort=t.onerror=()=>{db.close();reject(t.error);};});}
const get=k=>tx('readonly',s=>s.get(k)), all=()=>tx('readonly',s=>s.getAll());
const remove=k=>tx('readwrite',s=>s.delete(k));
const save=r=>tx('readwrite',s=>s.put(r));
const key=(uid,cid,lid)=>JSON.stringify([uid,cid,lid]);
const copy=(s,max)=>typeof s==='string'?s.slice(0,max):'';
export function localLessons({uid,esc,fallback=async()=>null}){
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
  async function download(cid,lid,allow=async()=>false){
    const u=uid(),g=generation,r=await lookup(cid,lid),asset=r&&mirror(r.source);if(!asset||r.blob||uid()!==u||g!==generation)return r?.blob?'saved':'unavailable';
    if(pending.has(r.key))return pending.get(r.key).promise;
    const controller=new AbortController(), entry={controller};
    entry.promise=(async()=>{
      const timer=setTimeout(()=>controller.abort(),90000);
      try{
        if((asset.sha&&!await allow(r.source))||controller.signal.aborted||uid()!==u||g!==generation)return 'denied';
        const res=await fetch(asset.path+'?offline=1',{signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});
        const total=Number(res.headers.get('content-length'));
        if(!res.ok||res.status!==200||!/^video\/mp4(?:;|$)/i.test(res.headers.get('content-type')||'')||total!==asset.bytes||total>MAX_VIDEO)return 'unavailable';
        const blob=await res.arrayBuffer();if(blob.byteLength!==total||uid()!==u||g!==generation)return 'unavailable';
        if(asset.sha){
          const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',blob)),x=>x.toString(16).padStart(2,'0')).join('');
          if(digest!==asset.sha)return 'unavailable';
        }
        if((asset.sha&&!await allow(r.source))||controller.signal.aborted||uid()!==u||g!==generation)return 'denied';
        const latest=await lookup(cid,lid);if(controller.signal.aborted||!latest||latest.source!==r.source||uid()!==u||g!==generation)return 'unavailable';
        await save({...latest,blob});return 'saved';
      }catch(e){return e?.name==='QuotaExceededError'?'full':'unavailable';}
      finally{clearTimeout(timer);pending.delete(r.key);}
    })();pending.set(r.key,entry);return entry.promise;
  }
  async function erase(cid,lid){if(active()){const k=key(uid(),cid,lid);pending.get(k)?.controller.abort();await remove(k);}}
  async function dropVideo(cid,lid){
    if(!active())return false;
    const u=uid(),g=generation;pending.get(key(u,cid,lid))?.controller.abort();
    const r=await lookup(cid,lid);if(!r||!mirror(r.source)?.sha||uid()!==u||g!==generation)return false;
    const {blob,...text}=r;release();await save(text);return true;
  }
  async function clear(user){
    generation++;release();for(const x of pending.values())x.controller.abort();pending.clear();if(!user)return;
    const records=await all();for(const r of records)if(r.uid===user)await remove(r.key);
  }
  async function shelf(courses=[]){const m=await import('./learning-offline-shelf.js?v=3');return m.shelfView((await list()).map(r=>({...r,canDrop:!!mirror(r.source)?.sha})),esc,courses);}
  function player(r){
    release();if(r.blob){playbackUrl=URL.createObjectURL(r.blob instanceof Blob?r.blob:new Blob([r.blob],{type:'video/mp4'}));return `<div class="vid"><video controls playsinline preload="metadata" src="${esc(playbackUrl)}" style="position:absolute;inset:0;width:100%;height:100%;background:#000"></video></div>`;}
    return '<div class="card mut">الفيديو مش محفوظ على الجهاز. الشرح متاح، والفيديو هيشتغل مع النت.</div>';
  }
  async function savedContent(cid,lid){
    const u=uid(),g=generation,[direct,copy]=await Promise.all([lookup(cid,lid),fallback(cid,lid)]);
    if(!u||u!==uid()||g!==generation)return null;
    return copy&&(!direct||copy.at>direct.at)?{...copy,blob:copy.source===direct?.source?direct.blob:undefined}:direct;
  }
  async function page(cid,lid,dlg){const m=await import('./learning-offline-lesson.js?v=2');return m.savedLessonView(await savedContent(cid,lid),{esc,player,dlg});}
  async function review(cid,lid){const m=await import('./learning-offline-lesson.js?v=2');return m.offlineQuizView(await savedContent(cid,lid),esc);}
  return {lookup,list,download,dropVideo,erase,clear,snapshot,shelf,page,review,release,mirror};
}
