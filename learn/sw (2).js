// Scoped to /learn/. Never cache account, document, API, or media responses.
const VERSION='bbb-learn-static-audit-fixes-1',scope=new URL(self.registration.scope),app=new URL('../',scope),u=x=>new URL(x,app).href;
const pages=new Set(['home.html','mine.html','courses.html','study.html'].map(f=>u('learn/'+f)));
const staticAssets=[
 'learn/study/main.mjs?v=4','learn/study/source.mjs?v=2','learn/study/catalog.mjs?v=1','learn/study/engine.mjs?v=1','learn/study/store.mjs?v=1','learn/study/style.css?v=3','learn/study/logo.webp','learning-books.js?v=library-subject-1','hosted-data.js',
 'learn/home.js?v=study-shortcut-1','services-cards.js?v=2','learn/mine.js?v=audit-fixes-1','learn/today.js?v=audit-fixes-1','learn/today.css?v=1','learn/catalog.js?v=course-a11y-1','learn/start.js?v=audit-fixes-1','learn/shared.js?v=independent-install-1','learn/visual.css?v=course-a11y-1','manifest.webmanifest','learning-motion.js?v=1',
 'teacher-strip.css?v=teacher-filter-menu-2','icon.svg','subject-banner-mentor.webp','teacher-strip.js?v=home-saved-avatar-1','home-faculty-row.js?v=4','profile-avatars-3d.js?v=1','profile-avatars-3d.webp',
 'course-subjects.js?v=course-format-1','fb.js?v=auth-reset-1','firebase-config.js','logo.js','classes-logo.webp','loading-page.css?v=1','home-walkthrough.js','growth-pilot.js?v=20261218a',
 'learning-offline-catalog.js?v=3','learning-offline-mine.js?v=1','learning-mine.js?v=today-step-1','learning-list.js?v=staff-courses-1','teacher-account-profile.js?v=2',
 'offline.js?v=maple-e02-1','learning-offline-course.js?v=1','learning-offline-pdf.js?v=1',
 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js','https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js','https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js'
].map(u);
const allowed=new Set(staticAssets);
self.addEventListener('install',ev=>ev.waitUntil((async()=>{const bucket=await caches.open(VERSION);try{await bucket.addAll([...pages,...staticAssets].map(href=>new Request(href,{cache:'reload',credentials:'omit'})));}catch(e){await caches.delete(VERSION);throw e;}})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('bbb-learn-static-')&&k!==VERSION).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',ev=>{
 const r=ev.request;if(r.method!=='GET'||r.headers.has('range'))return;
 const url=new URL(r.url),page=r.mode==='navigate'&&pages.has(url.origin+url.pathname);
 if(!page&&!allowed.has(url.href))return;
 ev.respondWith((async()=>{
  const cache=await caches.open(VERSION),hit=await cache.match(page?url.origin+url.pathname:url.href);
  if(!page&&url.origin==='https://www.gstatic.com'&&hit)return hit;
  try{const response=await fetch(r,{cache:page?'no-cache':'default'});if(response.ok||!hit)return response;}catch(e){if(!hit)throw e;}
  if(!page)return hit;
  const html=(await hit.text()).replace('<meta name="bbb-offline-launch" content="0">','<meta name="bbb-offline-launch" content="1">');
  return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','X-BBB-Shell':'learn-offline'}});
 })());
});
