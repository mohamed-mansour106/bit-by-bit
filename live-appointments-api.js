// The live schedule never goes through the persistent offline database or app caches.
// The signed-in user's Firebase ID token is checked by the project's Firestore rules.
const idOK=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
const field=v=>typeof v==='number'?{integerValue:String(v)}:Array.isArray(v)?{arrayValue:{values:v.map(field)}}:{stringValue:String(v)};
function plain(doc){
  if(!doc||typeof doc.name!=='string')return null;
  const f=doc.fields||{},at=doc.name.split('/'),id=at.at(-1),course=at.at(-3);
  if(!idOK(id)||!idOK(course))return null;
  const str=k=>typeof f[k]?.stringValue==='string'?f[k].stringValue:'';
  return {id,course,title:str('title'),teacherName:str('teacherName'),time:str('time'),zone:str('zone'),meeting:str('meeting'),days:(f.days?.arrayValue?.values||[]).map(x=>Number(x.integerValue)).filter(n=>Number.isInteger(n)&&n>=0&&n<=6)};
}
export function liveScheduleApi(auth,project){
  if(typeof project!=='string'||!/^[a-z][a-z0-9-]{4,62}$/.test(project))throw new Error('Invalid live schedule configuration');
  const local=location.hostname==='127.0.0.1'&&project==='demo-bbb-home-qa';
  const origin=local?'http://127.0.0.1:8122':'https://firestore.googleapis.com';
  const db=`projects/${project}/databases/(default)`;
  const parent=c=>{if(!idOK(c))throw new Error('Invalid course');return `${db}/documents/courses/${c}`;};
  const record=(c,s)=>{if(!idOK(s))throw new Error('Invalid session');return `${parent(c)}/liveAppointments/${s}`;};
  async function requested(uid,path,body,allowMissing=false){
    const user=auth.currentUser;
    if(!uid||user?.uid!==uid||!navigator.onLine)throw Object.assign(new Error('Online session required'),{code:'unavailable'});
    const token=await user.getIdToken();
    if(auth.currentUser?.uid!==uid||!navigator.onLine)throw Object.assign(new Error('Account changed'),{code:'unavailable'});
    const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),10000);
    try{
      const response=await fetch(`${origin}/v1/${path}`,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:ctl.signal});
      if(auth.currentUser?.uid!==uid||!navigator.onLine)throw Object.assign(new Error('Account changed'),{code:'unavailable'});
      if(response.status===404&&allowMissing)return null;
      if(!response.ok){const code=response.status===401||response.status===403?'permission-denied':response.status===409?'already-exists':'unavailable';throw Object.assign(new Error('Live schedule request failed'),{code});}
      return await response.json();
    }finally{clearTimeout(timeout);}
  }
  async function list(uid,course){
    const data=await requested(uid,`${parent(course)}:runQuery`,{structuredQuery:{from:[{collectionId:'liveAppointments'}],orderBy:[{field:{fieldPath:'createdAt'},direction:'DESCENDING'}],limit:30}});
    return Array.isArray(data)?data.map(x=>plain(x.document)).filter(x=>x&&x.course===course):[];
  }
  async function get(uid,course,id){const r=plain(await requested(uid,record(course,id),null,true));return r?.course===course&&r.id===id?r:null;}
  async function save(uid,course,id,data){
    const key=id||crypto.randomUUID(),fields=Object.fromEntries(['title','teacherName','time','zone','meeting','days'].map(k=>[k,field(data[k])]));
    const updated={fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'},created={fieldPath:'createdAt',setToServerValue:'REQUEST_TIME'};
    await requested(uid,`${db}/documents:commit`,{writes:[{update:{name:record(course,key),fields},...(id?{updateMask:{fieldPaths:Object.keys(fields)}}:{}),currentDocument:{exists:!!id},updateTransforms:id?[updated]:[created,updated]}]});
    return key;
  }
  async function remove(uid,course,id){await requested(uid,`${db}/documents:commit`,{writes:[{delete:record(course,id),currentDocument:{exists:true}}]});}
  return {list,get,save,remove};
}
