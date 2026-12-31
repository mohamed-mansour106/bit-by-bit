// Keep one coherent offline shell per deployed app version. The worker fetches only static files.
const VERSION = 'bbb-shell-portfolio-6';
const root = new URL(self.registration.scope);
const url = path => new URL(path, root).href;
const servicePages=new Set(['tutor','follow-up','help'].map(id=>url(`services/${id}.html`)));
const shell = [
 './learn/study/store.mjs?v=1',
 './virtual-follow.js?v=1', './', './app.js?v=portfolio-6','./lesson-worksheets.js?v=6','./services-cards.js?v=2','./learning-motion.js?v=1','./independent-entry.js?v=3', './course-subjects.js?v=course-format-1', './teacher-account-profile.js?v=2', './profile-avatars-3d.js?v=1', './profile-avatars-3d.webp', './teacher-popups.js?v=1', './home-faculty-row.js?v=4','./real-teachers.js?v=review-fix-1', './offline.js?v=maple-e02-1', './reader-recap.js?v=1',
 './growth-pilot.js?v=guest-subjects-1','./guest-samples.js?v=subjects-1', './sharing.js?v=directory-3d-1', './home-walkthrough.js',
 './fb.js?v=auth-reset-1', './firebase-config.js', './logo.js', './classes-logo.webp', './loading-page.css?v=1', './learning-offline-course.js?v=1', './learning-offline-pdf.js?v=1', './learning-offline-shelf.js?v=3', './learning-offline-lesson.js?v=2',
 './teacher-dashboard.js?v=real-teachers-1', './teacher-strip.js?v=home-saved-avatar-1', './teacher-strip.js?v=course-card-1',
 './teacher-strip.css?v=teacher-filter-menu-2', './icon.svg', './manifest.webmanifest',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js'
].map(url).concat([...servicePages]);
// Static public app resources only. No authenticated responses, PDFs or media are cached here.
const optional=['./lesson-review-cards.js?v=batch-5','./learning-course.js?v=unit-map-a11y-1','./learning-unit-map.js?v=1','./subject-banner-mentor.webp','./virtual-teachers.js?v=staff-courses-1','./virtual-teachers.css?v=unified-1','./exam.js?v=learning-pilot-7','./placement-listening-1-f20c4d93.mp3','./placement-listening-2-5dd76022.mp3','./grade-picker.js?v=1','./subject-grid.js?v=term-tag-1','./subject-icons.js?v=1','./learning-offline-catalog.js?v=3','./learning-offline-mine.js?v=1','./learning-books.js?v=library-subject-1','./learning-summaries.js?v=library-subject-1','./hosted-data.js','./games.js?v=learning-pilot-3','./learning-game.js?v=a11y-1','./series.js?v=amal-roby-e34-1','./learning-series.js?v=amal-roby-e34-1','./learning-series-detail.js?v=amal-roby-e34-1','./learning-episode.js?v=amal-roby-e34-1'].map(url);
const shellUrls = new Set([...shell,...optional]);
self.addEventListener('install', event => {
 event.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  try { await c.addAll(shell.map(href => new Request(href,{mode:'cors',cache:'reload',credentials:'omit'}))); }
  catch(e) { await caches.delete(VERSION); throw e; }
  await Promise.allSettled(optional.map(href=>c.add(new Request(href,{cache:'reload',credentials:'omit'}))));
 })());
});
self.addEventListener('activate', event => {
 event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>(k.startsWith('bbb-shell-')||k.startsWith('bbb-pages-'))&&k!=='bbb-pages-'+VERSION&&k!==VERSION).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('message',event=>{
 if(event.data==='BBB_SHELL_VERSION'&&event.ports[0])event.ports[0].postMessage(VERSION);
});
// Normal online visits read the current deployment even if this worker has not changed.
// The pinned copy is an offline fallback, never a replacement for deployment versioning.
const fallbackClients=new Set();
self.addEventListener('fetch', event => {
 const r=event.request;
 if(r.method!=='GET'||r.headers.has('Range'))return;
 const u=new URL(r.url);
 const serviceKey=u.origin+u.pathname;
 if(r.mode==='navigate'&&servicePages.has(serviceKey)){
  event.respondWith((async()=>{
   const cache=await caches.open(VERSION), hit=await cache.match(serviceKey);
   if(self.navigator.onLine!==false){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),1600);
    try{const fresh=await fetch(r,{cache:'no-cache',signal:controller.signal});if(fresh.ok||!hit)return fresh;}
    catch(e){if(!hit)throw e;}
    finally{clearTimeout(timeout);}
   }
   if(!hit)return fetch(r);
   const headers=new Headers(hit.headers);
   headers.set('X-BBB-Shell','services-offline');
   return new Response(hit.body,{status:200,headers});
  })());
  return;
 }
 const appNavigation=r.mode==='navigate'&&u.origin===root.origin&&(u.pathname===root.pathname||u.pathname===new URL('index.html',root).pathname);
 // Any other same-origin page (revision exams, public lesson pages, printable pages) keeps a copy so it opens offline.
 const toolsPath=new URL('tools/',root).pathname;
  const pageNavigation=r.mode==='navigate'&&u.origin===root.origin&&u.pathname.startsWith(root.pathname)&&!u.pathname.startsWith(toolsPath)&&!appNavigation;
 if(pageNavigation){
  event.respondWith((async()=>{
   const cache=await caches.open('bbb-pages-'+VERSION);
   const key=u.origin+u.pathname+u.search;
   try{
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),2500);
    const fresh=await fetch(r,{signal:controller.signal});
    clearTimeout(timeout);
    if(fresh.ok)cache.put(key,fresh.clone()).catch(()=>{});
    return fresh;
   }catch(e){
    const hit=await cache.match(key);
    if(hit){const headers=new Headers(hit.headers);headers.set('X-BBB-Page','offline');return new Response(hit.body,{status:200,headers});}
    throw e;
   }
  })());
  return;
 }
 const navigation=appNavigation;
 if(!navigation&&!shellUrls.has(u.href))return;
 event.respondWith((async()=>{
  const c=await caches.open(VERSION);
  const cached=await c.match(navigation?url('./'):u.href);
  const offline=async()=>{
   if(event.resultingClientId){
    if(fallbackClients.size>=32)fallbackClients.delete(fallbackClients.values().next().value);
    fallbackClients.add(event.resultingClientId);
   }
   const text=await cached.text();
   const headers=new Headers(cached.headers);
   for(const name of ['content-length','content-encoding','etag','last-modified'])headers.delete(name);
   headers.set('X-BBB-Shell','offline');
   headers.set('Cache-Control','no-store');
   return new Response(text.replace('<meta name="bbb-offline-launch" content="0">','<meta name="bbb-offline-launch" content="1">'),{status:200,headers});
  };
  if(navigation){
   if(!cached)return fetch(r);
   if(self.navigator.onLine===false)return offline();
   const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),6000);
   try {
    const live=await fetch(url('index.html'),{cache:'no-store',credentials:'same-origin',signal:controller.signal});
    return live.ok?live:offline();
   }
   catch(_) { return offline(); }
   finally {clearTimeout(timeout);}
  }
  const pinned=u.hostname==='www.gstatic.com'||u.pathname.startsWith(new URL('sdk/',root).pathname);
 // Same-origin static subresources of any page (css/js/json/webp under the site) are cached on first use.
 const pageAsset=u.origin===root.origin&&/\/(?:[\w.-]+\.(?:css|js|json|webp|png|svg|woff2))$/.test(u.pathname);
 if(pageAsset&&!cached){
  try{const fresh=await fetch(r);if(fresh.ok){(await caches.open('bbb-pages-'+VERSION)).put(u.origin+u.pathname+u.search,fresh.clone()).catch(()=>{});}return fresh;}
  catch(e){const hit=await (await caches.open('bbb-pages-'+VERSION)).match(u.origin+u.pathname+u.search);if(hit)return hit;throw e;}
 }
  if(cached&&(pinned||fallbackClients.has(event.clientId)))return cached;
  try{const fresh=await fetch(r);if(fresh.ok&&optional.includes(u.href))await c.put(u.href,fresh.clone()).catch(()=>{});return fresh;}catch(e){if(cached)return cached;throw e;}
 })());
});
