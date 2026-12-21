// Keep one coherent offline shell per deployed app version. The worker fetches only static files.
const VERSION = 'bbb-shell-offline-3';
const root = new URL(self.registration.scope);
const url = path => new URL(path, root).href;
const shell = [
 './', './app.js?v=offline-lesson-share-menu-3', './offline.js?v=1', './reader-recap.js?v=1',
 './growth-pilot.js?v=20261218a', './sharing.js?v=lesson-share-menu-3', './home-walkthrough.js',
 './fb.js?v=teacher-dashboard-20261217', './firebase-config.js', './logo.js', './series.js',
 './teacher-dashboard.js?v=follow-state-1', './teacher-strip.js?v=teacher-filter-menu-2',
 './teacher-strip.css?v=teacher-filter-menu-2', './icon.svg', './manifest.webmanifest',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js'
].map(url);
const shellUrls = new Set(shell);
self.addEventListener('install', event => {
 event.waitUntil((async()=>{
  const c=await caches.open(VERSION);
  try { await c.addAll(shell.map(href => new Request(href,{mode:'cors',cache:'reload',credentials:'omit'}))); }
  catch(e) { await caches.delete(VERSION); throw e; }
 })());
});
self.addEventListener('activate', event => {
 event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith('bbb-shell-')&&k!==VERSION).map(k=>caches.delete(k)));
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
 const navigation=r.mode==='navigate'&&u.origin===root.origin&&(u.pathname===root.pathname||u.pathname===new URL('index.html',root).pathname);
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
   const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),1600);
   try {
    const live=await fetch(url('index.html'),{cache:'no-store',credentials:'same-origin',signal:controller.signal});
    return live.ok?live:offline();
   }
   catch(_) { return offline(); }
   finally {clearTimeout(timeout);}
  }
  const pinned=u.hostname==='www.gstatic.com'||u.pathname.startsWith(new URL('sdk/',root).pathname);
  if(cached&&(pinned||fallbackClients.has(event.clientId)))return cached;
  try{return await fetch(r);}catch(e){if(cached)return cached;throw e;}
 })());
});
