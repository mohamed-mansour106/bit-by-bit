import {facultyPortraitItems,facultyMatch} from './home-faculty-row.js?v=4';
import {presetAvatar} from './profile-avatars-3d.js?v=1';
const safeId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
function cleanName(x){const n=typeof x==='string'?x.trim():'';return n&&n.length<=65&&!n.includes('@')&&!/[0-9٠-٩۰-۹][0-9٠-٩۰-۹\s()+.\-]{5,}/u.test(n)?n:'';}
const palette=[['#d8e6ff','#365892','#714649','#f0bb8e','#392c3a'],['#c2f1e0','#176d72','#70499a','#ad6b49','#222535'],['#f8ddac','#9b4844','#3c687c','#ce875e','#382c35'],['#e7d7ff','#624b97','#ae5563','#efbe97','#373058'],['#f9d9ec','#944769','#3b5d90','#9c6046','#211d35'],['#c3eaf9','#226582','#8b4f65','#d69a78','#2b3745']];
function seed(s){let n=2166136261;for(const l of s)n=Math.imul(n^l.charCodeAt(0),16777619);return n>>>0;}
function fallback(id){
 const h=seed(id),[bg,ring,cl,skin,hair]=palette[h%palette.length], style=(h>>>7)%5;
 const haircuts=['M19 34Q14 14 32 13Q50 12 46 35L41 28Q33 28 28 22Q25 29 19 34Z','M18 32Q13 14 32 12Q49 13 48 34Q46 44 43 46L41 26Q34 27 28 20Q25 27 20 31Z','M17 31Q16 17 22 19Q25 9 33 15Q44 12 47 21L45 34L40 25Q34 27 29 23Q26 29 17 31Z','M17 33Q14 15 31 12Q49 13 48 33L43 45L39 26Q32 23 25 29L21 43Z','M17 33Q16 18 32 15Q47 16 48 29L43 29Q35 30 28 23Q23 27 17 33Z'];
 const glasses=(h>>>13)%3===0?'<path d="M21 34h9v5h-9zm13 0h9v5h-9zm-4 2h4" fill="none" stroke="#273447" stroke-width="1.1"/>':'';
 return `<svg class="teacher-rail-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" fill="${bg}"/><circle cx="54" cy="12" r="16" fill="${ring}" opacity=".13"/><path d="M9 64q3-14 17-17h12q14 4 17 17Z" fill="${cl}"/><path d="M27 42h10v10q-5 6-10 0Z" fill="${skin}"/><circle cx="20" cy="35" r="3.7" fill="${skin}"/><circle cx="44" cy="35" r="3.7" fill="${skin}"/><ellipse cx="32" cy="34" rx="13" ry="15" fill="${skin}"/><path d="${haircuts[style]}" fill="${hair}"/><circle cx="27" cy="36" r="1.15" fill="#2b2430"/><circle cx="37" cy="36" r="1.15" fill="#2b2430"/><path d="M29 42q3 2.4 6 0" fill="none" stroke="#733e46" stroke-width="1.2" stroke-linecap="round"/>${glasses}</svg>`;
}
export function groupTeachers(courses){
 const groups=new Map();
 for(const c of courses){if(!c||c.published!==true||!safeId(c.teacherUid))continue; if(!groups.has(c.teacherUid))groups.set(c.teacherUid,{id:c.teacherUid,name:'',count:0}); const t=groups.get(c.teacherUid);t.name=t.name||cleanName(c.teacherName);t.count++;}
 return [...groups.values()].filter(t=>t.name).sort((a,b)=>a.name.localeCompare(b.name,'ar')||a.id.localeCompare(b.id));
}
export function teacherAvatar(t){return `<span class="teacher-rail-avatar">${fallback(t.id)}</span>`;}
function teacherRail(teachers,esc,avatars){
 const merged=new Set();
 const rows=teachers.map(t=>{const f=facultyMatch(t.name);if(f)merged.add(f.id);const label=f?f.name:t.name;
  return `<li><button type="button" class="teacher-rail-person" data-act="teacherRailOpen" data-id="${esc(t.id)}" aria-label="افتح صفحة ${esc(label)}">${f?`<img class="teacher-rail-avatar" src="${f.art}" alt="" width="38" height="38" decoding="async">`:`<span class="teacher-rail-avatar" data-home-rail-avatar="${esc(t.id)}">${presetAvatar(avatars.get(t.id))||fallback(t.id)}</span>`}<bdi>${esc(label)}</bdi></button></li>`;}).join('');
 return `<ul class="teacher-rail-track" aria-label="صفحات المدرسين والشخصيات الافتراضية">${rows}${facultyPortraitItems([...merged])}</ul>`;
}
export function mountTeacherRail(root){
 const track=root.querySelector('.teacher-rail-track'),hint=root.querySelector('[data-teacher-hint]');if(track&&hint){const update=()=>{hint.hidden=track.scrollWidth<=track.clientWidth+2;};update();if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>{if(!track.isConnected)return observer.disconnect();update();});observer.observe(track);root.teacherRailObserver?.disconnect();root.teacherRailObserver=observer;}}
 else {root.teacherRailObserver?.disconnect();root.teacherRailObserver=null;}
}

export function teacherRailSlot(courses,esc){return `<div data-teacher-filter-choices="${esc(JSON.stringify(groupTeachers(courses)))}"></div>`;}
let lastUid,lastMode;
const filterModes={followed:'المدرسين اللي بتتابعهم',all:'كل المدرسين'};
document.addEventListener('pointerdown',event=>{
 const open=document.querySelector('.teacher-filter-wrap[open]');
 if(open&&!open.contains(event.target))open.open=false;
});
export function hydrateTeacherRail(root,esc,uid,role,loadFollowed,loadAvatars){
 const slot=root.querySelector('[data-teacher-filter-choices]');if(!slot||!uid)return;
 if(lastUid!==uid){lastUid=uid;lastMode='followed';}
 const choices=JSON.parse(slot.dataset.teacherFilterChoices);
 slot.innerHTML=`<section class="teacher-rail" aria-labelledby="teacher-strip-title"><div class="teacher-rail-head"><h2 id="teacher-strip-title">المدرسين</h2><details class="teacher-filter-wrap"><summary aria-label="عرض المدرسين" aria-controls="teacher-filter-panel"><span data-teacher-mode></span><span class="teacher-filter-chevron" aria-hidden="true"></span></summary><div id="teacher-filter-panel" class="teacher-filter-panel" role="group" aria-label="اختار عرض المدرسين">${Object.entries(filterModes).map(([value,label])=>`<button type="button" data-teacher-filter="${value}" aria-pressed="false"><span>${label}</span><span class="teacher-filter-check" aria-hidden="true">✓</span></button>`).join('')}</div></details></div><div data-teacher-filter-content></div><p class="teacher-rail-hint" data-teacher-hint hidden>اسحب عشان تشوف الباقي <span aria-hidden="true">←</span></p></section>`;
 const picker=slot.querySelector('details'), summary=picker.querySelector('summary'), label=picker.querySelector('[data-teacher-mode]'), content=slot.querySelector('[data-teacher-filter-content]'),hint=slot.querySelector('[data-teacher-hint]');
 const buttons=[...picker.querySelectorAll('button[data-teacher-filter]')];
 let mode=lastMode,status='idle', followed, request=0;
 const avatars=new Map(),requested=new Set();
 function refreshAvatars(rows){
  if(!loadAvatars)return;
  const ids=rows.filter(t=>!facultyMatch(t.name)&&!requested.has(t.id)).map(t=>t.id);
  if(!ids.length)return;
  ids.forEach(id=>requested.add(id));
  void loadAvatars(ids).then(records=>{
   if(!slot.isConnected||!records)return;
   for(const [id,value] of records){if(presetAvatar(value))avatars.set(id,value);}
   // Replace only artwork. Keep the scroll position, focus, selected filter and list order.
   for(const node of content.querySelectorAll('[data-home-rail-avatar]')){
    const art=presetAvatar(avatars.get(node.dataset.homeRailAvatar));
    if(art&&!node.querySelector('.bbb-3d-avatar'))node.innerHTML=art;
   }
  }).catch(()=>{});
 }
 function draw(){
  if(!slot.isConnected)return;
  label.textContent=filterModes[mode];summary.setAttribute('aria-label','عرض المدرسين: '+filterModes[mode]);
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.teacherFilter===mode));
  const all=mode==='all';let message='', rows=[];
  if(all){rows=choices;if(!rows.length)message='مفيش مدرسين عندهم كورسات متاحة دلوقتي.';}
  else if(status==='ready'){
   rows=choices.filter(c=>followed.has(c.id));
   if(!rows.length)message=followed.size?'مفيش كورسات متاحة حاليًا للمدرسين اللي بتتابعهم.':'';
  } else message=status==='error'?'مش قادرين نحمّل المدرسين اللي بتتابعهم دلوقتي. اختار «كل المدرسين» أو جرّب تاني.':'جاري تحميل المدرسين اللي بتتابعهم…';
  hint.hidden=true;content.innerHTML=teacherRail(rows,esc,avatars)+(rows.length?'':`<p class="bbb-account-teacher-note mut" role="status">${message}</p>`);
  mountTeacherRail(root);refreshAvatars(rows);
 }
 function refresh(){
  if(mode==='all'||status==='ready'||status==='loading')return;
  status='loading';const n=++request;
  loadFollowed().then(list=>{if(!slot.isConnected||n!==request||!list)return;followed=list;status='ready';if(mode==='followed')draw();},()=>{if(!slot.isConnected||n!==request)return;status='error';if(mode==='followed')draw();});
 }
 for(const button of buttons)button.addEventListener('click',()=>{lastMode=mode=button.dataset.teacherFilter;picker.open=false;refresh();draw();summary.focus();});
 picker.addEventListener('keydown',event=>{if(event.key==='Escape'&&picker.open){event.preventDefault();picker.open=false;summary.focus();}});
 picker.addEventListener('focusout',event=>{if(!picker.contains(event.relatedTarget))picker.open=false;});
 refresh();draw();
}
