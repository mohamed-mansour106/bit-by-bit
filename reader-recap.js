const COURSE='1cNskMzXLBwsMBQh844k';
const CH=['','gVXykxJu0NiRGjAsSORF','uw7YH4BqrlPVAQgkWHCx','yKud7Yw0BuW6hgrA5VyT','fjpmq6WntO6yaTe5AOEf','TjCcN0P0kC4BcinulgEt','8JMjVhM1YcfNpJGVj1TC'];
const ITEMS=[
  {q:'What changes for Passepartout from Chapter 1 to Chapter 3?',options:['He goes from wanting a quiet job to leaving on an unexpected trip.','He goes from working as a detective to running a railway.','He goes from planning the trip to asking Fogg to stay in London.'],correct:0,why:'في الفصل ١ جان بيدوّر على حياة هادية، وفي الفصل ٣ بيلاقي نفسه مسافر فجأة بشنطة صغيرة.',chapters:[1,3]},
  {q:"Which pair best contrasts Fogg's choices in Cairo and near Allahabad?",options:['He stops the journey in both places.','In Cairo he checks the timetable; near Allahabad he puts helping someone first.','In Cairo he ignores the schedule; near Allahabad he refuses to stop.'],correct:1,why:'في القاهرة بيراجع مواعيد السفر، لكن قرب الله أباد بيقدّم مساعدة أودا على الالتزام بالميعاد.',chapters:[4,6]},
  {q:'How are the Reform Club wager and the Mongolia voyage connected?',options:['Both are about deciding whether to cancel the journey.','Both happen after the travellers reach Bombay.','One sets the time challenge; the other is a leg of the journey that follows.'],correct:2,why:'الرهان في الفصل ٢ بيحدد تحدّي الثمانين يوم، ورحلة السفينة في الفصل ٥ جزء من الرحلة اللي بدأت بعده.',chapters:[2,5]},
];
const badge='ترم أول · مراجعة القصة';
export function readerRecap(c,lessons,enabled){
  if(!enabled||c.id!==COURSE||c.published!==true||!CH.slice(1).every(id=>lessons.some(l=>l.id===id)))return '';
  return `<details class="card" data-reader-recap style="margin-top:14px;border-color:#315676">
    <summary style="cursor:pointer;padding:6px 0;font-weight:800;line-height:1.5">مراجعة سريعة للـReader <span class="mut">· ٣ أسئلة</span></summary>
    <p class="mut">٣ أسئلة بتربط بين فصول القصة الستة. دي مراجعة من غير درجات وبتتكلم عن أحداث القصة.</p>
    <div data-recap-panel></div>
  </details>`;
}
export function mountReaderRecap(root){
  const container=root.querySelector('[data-reader-recap]'); if(!container)return;
  const panel=container.querySelector('[data-recap-panel]');
  let n=0;
  const order=new Intl.NumberFormat('ar-EG');
  function render(focus=false){
    const item=ITEMS[n];
    panel.innerHTML=item ? `<div class="mut" style="margin:10px 0 5px">${badge} · السؤال ${order.format(n+1)} من ${order.format(ITEMS.length)}</div>
      <h4 lang="en" dir="ltr" data-recap-heading tabindex="-1" style="font-size:17px;margin:8px 0 13px;text-align:left">${item.q}</h4>
      <div style="display:grid;gap:8px">${item.options.map((x,i)=>`<button type="button" class="sec" lang="en" dir="ltr" data-recap-answer="${i}" style="width:100%;text-align:left;min-height:44px;white-space:normal;line-height:1.45">${x}</button>`).join('')}</div>
      <div data-recap-feedback aria-live="polite" aria-atomic="true"></div>` :
      `<h4 data-recap-heading tabindex="-1">خلصت المراجعة</h4><p class="mut">إجاباتك هنا ما بتتحسبش في نتيجة الكورس ولا بتتسجل.</p><button type="button" class="sec" data-recap-reset>ابدأ المراجعة من جديد</button>`;
    if(focus)panel.querySelector('[data-recap-heading]')?.focus();
  }
  panel.addEventListener('click',e=>{
    const button=e.target.closest('button'); if(!button||!panel.contains(button))return;
    if(button.hasAttribute('data-recap-next')){n++;return render(true);}
    if(button.hasAttribute('data-recap-reset')){n=0;return render(true);}
    if(!button.hasAttribute('data-recap-answer')||button.getAttribute('aria-disabled')==='true')return;
    const item=ITEMS[n]; const i=Number(button.dataset.recapAnswer);
    if(!item||i<0||i>=item.options.length)return;
    panel.querySelectorAll('[data-recap-answer]').forEach(b=>{b.setAttribute('aria-disabled','true');if(b!==button)b.tabIndex=-1;});
    button.style.boxShadow='inset 0 0 0 2px #79acc7';
    const feedback=panel.querySelector('[data-recap-feedback]');
    feedback.innerHTML=`<div class="card" style="margin:12px 0;border-color:#385969;line-height:1.6"><p style="margin:0"><strong>${i===item.correct?'إجابة صح':'بص على الفرق'}</strong></p>
      <div>${item.why}</div>${i!==item.correct?`<p lang="en" dir="ltr" style="margin:8px 0 0;text-align:left">${item.options[item.correct]}</p>`:''}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap">${item.chapters.map(x=>`<button type="button" class="sec" data-act="lesson" data-id="${COURSE}" data-lid="${CH[x]}">راجع الفصل ${order.format(x)}</button>`).join('')}
      <button type="button" data-recap-next>${n===ITEMS.length-1?'إنهاء المراجعة':'السؤال التالي'}</button></div>`;
  });
  render();
}
