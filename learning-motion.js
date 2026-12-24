const labels={
 profile:'بنحمّل بيانات الحساب…',home:'بنجهّز الصفحة الرئيسية…',list:'بنحمّل الكورسات المتاحة…',mine:'بنجهّز كورساتك وآخر تقدّم…',
 course:'بنحمّل الدروس…',lesson:'بنفتح الدرس…',sharedcourse:'بنحمّل الكورس…',sharedlesson:'بنفتح الدرس…',quiz:'بنتأكد إن الاختبار متاح…',
 classrooms:'بنحمّل الفصول…',classhistory:'بنحمّل سجل الفصل…',books:'بنحمّل الكتب…',sums:'بنحمّل الملخصات…',faculty:'بنحمّل دليل المدرّسين…',
 teacherquiz:'بنحمّل اختبارات الكورس…',teach:'بنجهّز صفحة المدرّس…',admin:'بنحمّل صفحة الإدارة…',offline:'بنقرأ الدروس المحفوظة على الجهاز…',
 offlineLesson:'بنفتح الدرس المحفوظ…',cache:'بنقرأ النسخة المحفوظة على الجهاز…',
};
const scene=`<svg viewBox="0 0 64 56" width="54" height="47" aria-hidden="true" focusable="false"><path d="M10 40q22-7 44 0v8q-22 5-44 0z" fill="#0b1628"/><circle cx="32" cy="27" r="22" fill="#263c58"/><path d="M8 38c9-4 17-3 24 2 7-5 15-6 24-2v10c-9-3-17-2-24 3-7-5-15-6-24-3z" fill="#82c5ee"/><path d="M10 32c9-4 15-3 22 2 7-5 13-6 22-2v12c-9-3-15-2-22 3-7-5-13-6-22-3z" fill="#c5f7e7"/><path d="M32 35v11m-17-9 10 2m14 0 10-2" fill="none" stroke="#285a61" stroke-width="1.5" stroke-linecap="round"/><g class="bbb-mote m1"><rect x="17" y="15" width="8" height="8" rx="2.5" fill="#97f0d5"/></g><g class="bbb-mote m2"><rect x="29" y="5" width="7" height="7" rx="2" fill="#85c6ff"/></g><g class="bbb-mote m3"><rect x="41" y="15" width="7" height="7" rx="2" fill="#ffdb8f"/></g></svg>`;
const alternate={
 course:`<g fill="none" stroke="#a7eddb" stroke-width="2.2" stroke-linejoin="round"><rect x="19" y="19" width="30" height="24" rx="4" fill="#315471"/><rect x="15" y="23" width="30" height="24" rx="4" fill="#19404b"/><path d="M21 30h18m-18 6h14m-14 6h9" stroke-linecap="round"/></g>`,
 profile:`<g fill="none" stroke="#a7eddb" stroke-width="2.2" stroke-linejoin="round"><rect x="14" y="20" width="36" height="27" rx="5" fill="#19404b"/><circle cx="38" cy="30" r="4"/><path d="M31 40c1-6 13-6 14 0M20 29h7m-7 6h5" stroke-linecap="round"/></g>`,
 cache:`<g fill="none" stroke="#a7eddb" stroke-width="2.2" stroke-linejoin="round"><path d="M14 25h10l3-5h23v25H14z" fill="#19404b"/><path d="M25 33l5 5 10-10" stroke-linecap="round"/></g>`,
};
const visualFor=v=>{const patch=alternate[v==='list'||v==='mine'||v==='sharedcourse'?'course':v];return patch?scene.replace(/<path d="M8 38[\s\S]+?(?=<g class="bbb-mote)/,patch):scene;};
const settings=`.bbb-read-motion{position:fixed;z-index:8;inset-inline:0;inset-block-end:calc(65px + env(safe-area-inset-bottom,0px));margin-inline:auto;width:min(calc(100% - 28px),426px);display:grid;grid-template-columns:54px minmax(0,1fr);align-items:center;gap:9px;border:1px solid #548899;border-radius:15px;background:#16283e;color:#edf9ff;padding:8px 11px;box-shadow:0 9px 25px #050f21b8;pointer-events:none;text-align:start;line-height:1.35;animation:bbb-motion-enter .17s ease-out both}.bbb-read-motion.is-anchored{position:static;flex:0 1 174px;min-width:0;width:auto;inset:auto;margin:0;margin-inline-start:auto;grid-template-columns:38px minmax(0,1fr);gap:4px;padding:5px 6px;box-shadow:none;align-self:center}.bbb-read-motion.is-anchored svg{width:37px;height:32px}.bbb-read-motion.is-anchored b{font-size:12px}.bbb-read-motion.is-anchored small{font-size:9px;line-height:1.4;margin-top:2px}.bbb-read-motion b{font-size:14px}.bbb-read-motion small{color:#b7cee6;display:block;margin-top:4px;font-size:11px}.bbb-read-motion svg{display:block}.bbb-read-motion .bbb-mote{transform-box:fill-box;transform-origin:center;animation:bbb-motion-bit 1.05s ease-in-out infinite}.bbb-read-motion .m2{animation-delay:110ms}.bbb-read-motion .m3{animation-delay:220ms}.bbb-read-motion[data-mood=offline]{border-color:#977f57}.bbb-read-motion[data-mood=offline] .bbb-mote{animation:none}.bbb-motion-arrive{animation:bbb-motion-enter .17s ease-out both}.bbb-motion-local,.bbb-motion-empty,.bbb-motion-error{position:relative;padding-inline-start:47px!important;min-height:44px}.bbb-motion-ink{position:absolute;inset-inline-start:10px;inset-block-start:9px;display:grid;place-items:center;width:27px;height:27px;color:#a9efd8;background:#1e3c4e;border-radius:8px}.bbb-motion-error .bbb-motion-ink{color:#f6c694;background:#463749}.bbb-motion-local .bbb-motion-ink{color:#bce7fa}.bbb-motion-ink svg{width:19px;height:19px}@keyframes bbb-motion-bit{0%,100%{transform:translateY(5px);opacity:.57}45%{transform:translateY(-3px);opacity:1}}@keyframes bbb-motion-enter{from{transform:translateY(5px);opacity:.77}to{transform:translateY(0);opacity:1}}@media(prefers-reduced-motion:reduce){.bbb-read-motion,.bbb-read-motion .bbb-mote,.bbb-motion-arrive{animation:none!important}}@media(max-width:350px){.bbb-read-motion b{font-size:13px}}`;
let active=null;
function css(){if(document.getElementById('bbb-motion-style'))return;const el=document.createElement('style');el.id='bbb-motion-style';el.textContent=settings;document.head.append(el);}
function discard(x){if(!x)return;clearTimeout(x.short);clearTimeout(x.long);x.node?.remove();if(active===x)active=null;}
export function begin(view,{offline=false,current=()=>true}={}){
 if(!current())return()=>{};discard(active);const x={};active=x;
 x.short=setTimeout(()=>{
  if(active!==x||!current()){discard(x);return;}
  css();const el=document.createElement('aside');el.className='bbb-read-motion';el.dataset.mood=offline?'offline':'online';el.setAttribute('role','status');el.setAttribute('aria-atomic','true');el.dir='rtl';
  const text=document.createElement('div'), title=document.createElement('b'),sub=document.createElement('small');title.textContent=labels[view]||'بنجهّز الصفحة…';
  const head=document.querySelector('#app > header'),dims=head?.getBoundingClientRect();const anchor=head&&dims?.bottom>40&&dims.top>=-2;
  sub.textContent=offline?'من الجهاز':'المحتوى هيظهر أول ما يجهز';text.append(title,sub);el.innerHTML=visualFor(view);el.append(text);x.node=el;
  if(anchor){el.classList.add('is-anchored');head.append(el);}else document.body.append(el);
  if(!offline)x.long=setTimeout(()=>{if(active===x&&current())sub.textContent='الاتصال واخد وقت أطول من المعتاد';else discard(x);},4700);
 },160);
 return()=>discard(x);
}
const stamps={
 local:'M3 9v10h18V9h-3l-2-4H8L6 9H3zm0 4h5l2 2h4l2-2h5',
 empty:'M4 6h8a3 3 0 0 1 3 3v10H7a3 3 0 0 1-3-3zm11 3c0-2 1-3 3-3h2v10a3 3 0 0 1-3 3h-2m-8-9h4m-4 4h4',
 error:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-15v6m0 4h.01',
};
function decorate(el,kind){if(!el||el.querySelector('.bbb-motion-ink'))return;css();el.classList.add('bbb-motion-'+kind);const spot=document.createElement('span');spot.className='bbb-motion-ink';spot.setAttribute('aria-hidden','true');spot.innerHTML=`<svg viewBox="0 0 24 24" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${stamps[kind]}"/></svg>`;el.prepend(spot);}
const lastPage=new WeakMap();
export function settle(root,key,{error=false}={}){
 if(!root)return;const change=lastPage.get(root)!==key;lastPage.set(root,key);
 if(change){const anchor=root.querySelector('.bbb-home .bbb-subject-banner,.bbb-grade-title,.bbb-unit-map,.bbb-today,[data-offline-course]')||root.querySelector(':scope > h2,:scope > h1');if(anchor){css();anchor.classList.add('bbb-motion-arrive');anchor.addEventListener('animationend',()=>anchor.classList.remove('bbb-motion-arrive'),{once:true});}}
 const local=root.querySelector('[data-home-offline-shell] [role=status],[data-home-saved] [role=status],[data-offline-course]');if(local)decorate(local,'local');
 const empty=root.querySelector('[data-lesson-no-video]');if(empty)decorate(empty,'empty');
 const bad=error&&root.querySelector('[role=alert],.msg:not(.good)');if(bad)decorate(bad,'error');
}
export function stop(){discard(active);}
