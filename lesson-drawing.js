// Match explicit instructions, not every mention of drawing, image, or PDF.
const AR_PROMPT=/(?:^|[\s:،؛.!؟(])(?:و|ف)?(?:[اأإ]رسم(?:ي|وا)?|[اأإ]رسمي)(?=\s|[،؛.!؟])/u;
const EN_PROMPT=/(?:^|[.!?][\t ]+|:[\t ]+)(?:now[\t ]+)?draw[\t ]+(?!(?:(?:a|the)[\t ]+)?conclusions?\b|(?:lots|on)\b)\S/i;
export function drawingPrompt(body) {
  return String(body??'').split(/\r?\n/).map(x=>x.trim()).find(line=>{
    if(!line||line.length>1200||/^https?:/.test(line))return false;
    const normalized=line.replace(/[\u064B-\u065F\u0670]/g,'').replace(/(?:كلمة|معنى)[\t ]+[اأإ]رسم(?=\s|[.؟]|$)/gu,'');
    return AR_PROMPT.test(normalized)||EN_PROMPT.test(normalized);
  }) || '';
}
export function drawingCard(body) {
  if(!drawingPrompt(body))return '';
  return `<section class="card" data-lesson-drawing><h3 style="margin:0 0 6px">نشاط الرسم</h3><p class="mut" style="margin:0 0 10px">جرّب الرسم بصباعك هنا بدل الورقة.</p><button type="button" class="ok" style="min-height:44px" data-act="opendrawing">افتح صفحة الرسم</button></section>`;
}
export function openDrawing({title,trigger}) {
  if(document.querySelector('dialog.bbb-draw[open]'))return;
  const modal=document.createElement('dialog');modal.className='bbb-draw';modal.setAttribute('aria-labelledby','bbb-draw-title');
  modal.innerHTML=`<style>
    dialog.bbb-draw{box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#101b2b;color:#f6f8fc;overflow:auto;overscroll-behavior:contain}
    .bbb-draw::backdrop{background:#101b2b}.bbb-draw .dw-shell{max-width:560px;margin:auto;padding:12px 12px max(16px,env(safe-area-inset-bottom));font:inherit}.bbb-draw .dw-top,.bbb-draw .dw-tools,.bbb-draw .dw-colors,.bbb-draw .dw-confirm-actions{display:flex;align-items:center;gap:8px}.bbb-draw .dw-top{justify-content:space-between}.bbb-draw h2{margin:0;color:inherit;font-size:22px}.bbb-draw .dw-lesson{margin:4px 2px 12px;color:#c0cee0;font-size:13px}.bbb-draw .dw-colors{flex-wrap:wrap;margin:10px 0}.bbb-draw .dw-tools{flex-wrap:wrap;margin-top:9px}.bbb-draw button{appearance:none;box-sizing:border-box;border:1px solid #496280;border-radius:12px;background:#223551;color:#fff;margin:0;font:inherit;font-size:14px;min-height:44px;min-width:44px;padding:7px 10px;cursor:pointer;touch-action:manipulation}.bbb-draw button[aria-pressed=true]{outline:2px solid #7fffd1;outline-offset:0}.bbb-draw button:focus-visible{outline:3px solid #ffc56b;outline-offset:2px}.bbb-draw button:disabled{opacity:.48;cursor:default}.bbb-draw button.dw-swatch{border:2px solid #a6b6d1;background:var(--swatch);padding:0;border-radius:50%}.bbb-draw canvas{background:#fff;display:block;width:100%;aspect-ratio:6/7;border-radius:15px;touch-action:none;cursor:crosshair;box-shadow:0 0 0 2px #6884aa}.bbb-draw .dw-note{color:#c0cee0;font-size:13px;text-align:start;margin:11px 0 0}.bbb-draw .dw-confirm{background:#293b59;padding:10px;border:1px solid #7089a8;border-radius:12px;margin:10px 0}.bbb-draw .dw-confirm p{margin:0 0 8px}
  </style><div class="dw-shell" dir="rtl"><header class="dw-top"><h2 id="bbb-draw-title">صفحة الرسم</h2><button type="button" data-draw="back">رجوع للدرس</button></header><p class="dw-lesson" dir="auto"></p><div class="dw-colors" role="group" aria-label="الألوان"></div><canvas aria-label="مساحة الرسم" role="img"></canvas><div class="dw-tools" role="group" aria-label="أدوات الرسم"><button type="button" data-draw="brush" aria-pressed="true">فرشة</button><button type="button" data-draw="eraser" aria-pressed="false">ممحاة</button><button type="button" data-draw="undo" disabled>تراجع</button><button type="button" data-draw="clear" disabled>امسح الكل</button></div><div class="dw-confirm" hidden><p role="status"></p><div class="dw-confirm-actions"><button type="button" data-draw="confirm">أيوه</button><button type="button" data-draw="cancel">خليك هنا</button></div></div><p class="dw-note">ارسم بصباعك. الرسمة للتدريب هنا بس، مش بتتحفظ أو تتبعت.</p></div>`;
  modal.querySelector('.dw-lesson').textContent=title||'نشاط الرسم';
  const colors=[['كحلي','#192a45'],['أحمر','#d92c55'],['أصفر','#f2b827'],['أخضر','#159d69'],['أزرق','#255dde'],['بنفسجي','#843bc8']];
  const btn=n=>modal.querySelector(`[data-draw="${n}"]`), canvas=modal.querySelector('canvas'), context=canvas.getContext('2d');
  if(!context||typeof modal.showModal!=='function')return;
  const palette=modal.querySelector('.dw-colors'), prompt=modal.querySelector('.dw-confirm');
  let color=0, erasing=false, strokes=[], active=null, pointer=null, action='', closed=false, confirmationFrom;
  for(const [i,[label,hex]] of colors.entries()) {const b=document.createElement('button');b.type='button';b.className='dw-swatch';b.dataset.color=i;b.setAttribute('aria-label',label);b.style.setProperty('--swatch',hex);palette.append(b);}
  function buttons(){btn('brush').setAttribute('aria-pressed',String(!erasing));btn('eraser').setAttribute('aria-pressed',String(erasing));for(const b of palette.children)b.setAttribute('aria-pressed',String(!erasing&&Number(b.dataset.color)===color));btn('undo').disabled=btn('clear').disabled=!strokes.length;}
  function paint(stroke,from,to){const w=canvas.width,h=canvas.height;context.globalCompositeOperation=stroke.erase?'destination-out':'source-over';context.strokeStyle=context.fillStyle=stroke.hex;context.lineWidth=w*(stroke.erase ? .065 : .017);context.lineCap=context.lineJoin='round';context.beginPath();if(!to){context.arc(from.x*w,from.y*h,context.lineWidth/2,0,Math.PI*2);context.fill();}else{context.moveTo(from.x*w,from.y*h);context.lineTo(to.x*w,to.y*h);context.stroke();}}
  function redraw(){context.clearRect(0,0,canvas.width,canvas.height);for(const s of strokes){paint(s,s.points[0]);for(let i=1;i<s.points.length;i++)paint(s,s.points[i-1],s.points[i]);}}
  function size(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w||!h||w===canvas.width&&h===canvas.height)return;canvas.width=w;canvas.height=h;redraw();}
  function point(e){const r=canvas.getBoundingClientRect(),lim=x=>Math.max(0,Math.min(1,x));return {x:lim((e.clientX-r.left)/r.width),y:lim((e.clientY-r.top)/r.height)};}
  canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.pointerType==='mouse'&&e.button!==0||action)return;e.preventDefault();if(strokes.length>=600)return;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);active={erase:erasing,hex:colors[color][1],points:[point(e)]};strokes.push(active);paint(active,active.points[0]);buttons();});
  canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||!active)return;for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){if(active.points.length>=3500)break;const next=point(p);paint(active,active.points.at(-1),next);active.points.push(next);}});
  function end(e){if(pointer!==e.pointerId)return;pointer=null;active=null;}
  ['pointerup','pointercancel','lostpointercapture'].forEach(x=>canvas.addEventListener(x,end));
  function dismiss(){if(closed)return;closed=true;observer.disconnect();modal.close();modal.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true});}
  function ask(next){action=next;confirmationFrom=document.activeElement;prompt.querySelector('p').textContent=next==='clear'?'تمسح الرسمة كلها؟':'ترجع للدرس؟ الرسمة مش هتتحفظ.';btn('confirm').textContent=next==='clear'?'امسح الرسمة':'ارجع للدرس';prompt.hidden=false;prompt.scrollIntoView({block:'nearest'});btn('cancel').focus();}
  function cancel(){action='';prompt.hidden=true;if(confirmationFrom?.isConnected)confirmationFrom.focus({preventScroll:true});}
  modal.addEventListener('cancel',e=>{e.preventDefault();if(action)cancel();else if(strokes.length)ask('back');else dismiss();});
  function control(b){if(!b||b.disabled)return;if(b.dataset.color!==undefined&&!action){color=Number(b.dataset.color);erasing=false;buttons();return;}switch(b.dataset.draw){case 'brush':if(!action){erasing=false;buttons();}break;case 'eraser':if(!action){erasing=true;buttons();}break;case 'undo':if(!action){strokes.pop();redraw();buttons();}break;case 'clear':if(!action&&strokes.length)ask('clear');break;case 'back':if(!action){if(strokes.length)ask('back');else dismiss();}break;case 'cancel':cancel();break;case 'confirm':if(action==='back')dismiss();else if(action==='clear'){strokes=[];redraw();buttons();cancel();btn('brush').focus();}break;}}
  let touchButton, lastTouchButton, lastTouchTime=0;
  modal.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchButton=e.target.closest('button');});
  modal.addEventListener('pointercancel',()=>{touchButton=null;});
  modal.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')return;const b=e.target.closest('button');if(b&&b===touchButton&&document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===b){lastTouchButton=b;lastTouchTime=performance.now();b.focus({preventScroll:true});if(b.dataset.draw==='back'||b.dataset.draw==='confirm')requestAnimationFrame(()=>{if(!closed)control(b);});else control(b);}touchButton=null;});
  modal.addEventListener('touchend',e=>{if(e.target.closest('button')&&e.cancelable)e.preventDefault();},{passive:false});
  modal.addEventListener('click',e=>{const b=e.target.closest('button');if(e.detail!==0&&b===lastTouchButton&&performance.now()-lastTouchTime<650)return;control(b);});
  const observer=new ResizeObserver(size);document.body.append(modal);modal.showModal();observer.observe(canvas);buttons();size();btn('back').focus({preventScroll:true});
}
