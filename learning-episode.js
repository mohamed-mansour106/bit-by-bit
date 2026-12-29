import {SERIES} from './series.js?v=amal-roby-e34-1';
export function episodeView(id,num,esc,offline){
  const sr=SERIES.find(x=>x.id===id), e=sr?.episodes.find(x=>String(x.n)===num&&!!(x.mp4||x.yt));
  const back=`<button type="button" class="sec back-nav" data-act="${sr?'series':'nav'}" data-id="${esc(id)}" data-v="series">${sr?'كل الحلقات':'كل المسلسلات'}</button>`;
  if(!e)return '<div class="card mut">الحلقة مش متاحة.</div>'+back;
  const head=`<div class="mut">${esc(sr.title)}</div><h2>الحلقة ${e.n}: ${esc(e.title)}</h2>`;
  if(offline)return head+'<p class="card mut" role="status" data-offline-section>عنوان الحلقة محفوظ. تشغيل الفيديو وصفحة الدرس محتاجين نت.</p>'+back;
  return head+`<div class="card"><div class="vid">${e.mp4 ? `<video controls playsinline preload="metadata"${e.poster ? ` poster="${esc(e.poster)}"` : ''} src="${esc(e.mp4)}" style="position:absolute;inset:0;width:100%;height:100%;background:#000">${e.captions ? `<track kind="subtitles" srclang="ar" label="العربية" src="${esc(e.captions)}" default>` : ''}</video>` : `<iframe title="مشغل الحلقة" src="https://www.youtube-nocookie.com/embed/${esc(e.yt)}" allowfullscreen loading="lazy"></iframe>`}</div>${e.cid ? `<button data-act="${e.openCourse ? 'course' : 'lesson'}" data-id="${esc(e.cid)}" data-lid="${esc(e.lid)}" style="margin:8px 0">${e.openCourse ? 'كورس الحلقة: شرح وكلمات واختبار' : 'صفحة الحلقة: كلمات وملاحظات واختبار'}</button><br>` : ''}${e.yt ? `<a href="https://youtu.be/${esc(e.yt)}" target="_blank" rel="noopener noreferrer" class="mut">افتح على يوتيوب</a>` : ''}</div>`+back;
}
