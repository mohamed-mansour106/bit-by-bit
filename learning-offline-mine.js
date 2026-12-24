export function mineCopyView(copy,esc){
  const row=(name,body)=>`<div class="card"><b>${esc(name)}</b>${body}</div>`;
  const saved=copy.saved.map(x=>row(x.name,`<div class="mut">${({b:'كتاب',s:'ملخص',c:'كورس'})[x.type]||'عنصر محفوظ'}</div>`));
  const courses=copy.courses.map(x=>row(x.name,`<div class="mut">${Number(x.done)} من ${Number(x.total)} درس</div>`));
  return `<section class="card" data-study-entry><h3>تقويم المذاكرة</h3><a class="sec" href="${esc(new URL('./learn/study.html',import.meta.url).href)}">افتح التقويم</a></section><h2>كورساتي</h2><p class="card mut" role="status" data-offline-section>نسخة من آخر اتصال. فتح محتوى جديد أو تعديل المحفوظات محتاج إنترنت.${copy.partial?' قائمة الكورسات المحفوظة جزئية.':''}</p>${courses.join('')||'<p class="mut">مفيش كورسات في النسخة المحفوظة.</p>'}<h2>المحفوظات</h2>${saved.join('')||'<p class="mut">مفيش عناصر محفوظة في النسخة.</p>'}<button class="sec" data-act="nav" data-v="offline">دروسي أوفلاين</button>`;
}
