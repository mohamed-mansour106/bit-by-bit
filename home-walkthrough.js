// Only wired into the isolated homepage preview, not the teacher build or live app.
export const walkthroughCard = () => `<section class="card walkthrough" aria-labelledby="bbb-walkthrough-heading"><div class="walkthrough-row"><div><b id="bbb-walkthrough-heading">كيف تستخدم منصة Bit by Bit</b><div class="mut">جولة سريعة · ٤٢ ثانية</div></div><button type="button" class="sec sm" data-walkthrough aria-expanded="false" aria-controls="bbb-walkthrough-player">شغّل الفيديو</button></div><div id="bbb-walkthrough-player" hidden></div></section>`;
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-walkthrough]'); if(!b)return;
 const box=document.getElementById('bbb-walkthrough-player'); if(!box)return;
 if(!box.hidden) {box.querySelector('video')?.pause();box.hidden=true;b.textContent='شغّل الفيديو';b.setAttribute('aria-expanded','false');return;}
 if(!box.firstElementChild){const v=document.createElement('video');v.src='./home-walkthrough.mp4';v.poster='./home-poster.png';v.controls=true;v.playsInline=true;v.preload='none';v.setAttribute('aria-label','كيف تستخدم منصة Bit by Bit');box.append(v);}
 box.hidden=false;b.textContent='اقفل الفيديو';b.setAttribute('aria-expanded','true');box.firstElementChild.play().catch(()=>{});
});
