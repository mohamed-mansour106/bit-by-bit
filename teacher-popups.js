export const shortcuts={
  teachernewcourse:['إضافة كورس','teachernewcourse'],teacherlesson:['إضافة درس','teacherlesson'],teacherquiz:['إضافة اختبار','teacherquiz'],teacherfollowers:['الطلبة المتابعون','teacherfollowers'],teacherlive:['طلب كورس لايف','teacherlive'],tracking:['متابعة الطلبة المسجلين','stats'],services:['خدمات المدرسين','teach'],stats:['إحصائيات','stats'],teachersaved:['المحفوظات','teachersaved'],studentfollows:['المدرسون اللي بتتابعهم','studentfollows'],mine:['كورساتي','mine']
};
export function mountPopup(root,name,content,onClose){
  const d=document.createElement('dialog');d.className='dash-dialog bbb-teach-popup';d.dataset.teachPopup=name;
  const h=document.createElement('div');h.className='dash-heading bbb-popup-heading';
  const label=document.createElement('h2');label.textContent=shortcuts[name]?.[0]||'إضافة درس';d.setAttribute('aria-label',label.textContent);
  const close=document.createElement('button');close.className='sec sm';close.type='button';close.textContent='قفل';close.autofocus=true;
  close.addEventListener('click',()=>d.close());h.append(label,close);
  const body=document.createElement('div');if(typeof content==='string')body.innerHTML=content;else body.append(content);
  body.querySelector('.dash-page-heading')?.remove();
  if(name==='studentfollows'||name==='mine'||name==='teachersaved')body.querySelector('h2')?.remove();
  d.append(h,body);root.append(d);d.addEventListener('close',()=>{if(!d.isConnected)return;d.remove();onClose();},{once:true});installPickers(d);d.showModal();return d;
}
export function installPickers(d){
  for(const field of d.querySelectorAll('select:not([multiple])')){
    if(field.dataset.inlinePicker)continue;
    const holder=field.closest('label');const prev=field.previousElementSibling;
    const labelText=field.getAttribute('aria-label')||holder?.firstChild?.textContent?.trim()||(prev?.tagName==='LABEL'?prev.textContent:'اختيار');
    const pick=document.createElement('details');pick.className='bbb-inline-picker';
    const summary=document.createElement('summary'), list=document.createElement('div');list.className='bbb-inline-options';pick.append(summary,list);
    if(holder){holder.after(pick);}else field.after(pick);
    field.hidden=true;field.dataset.inlinePicker='1';
    const sync=()=>{
      const selected=field.selectedOptions[0];summary.textContent=`${labelText}: ${selected?.textContent.trim()||'اختار'}`;
      list.replaceChildren(...Array.from(field.options,(o,i)=>{
        const btn=document.createElement('button');btn.type='button';btn.className='sec';btn.textContent=o.textContent;btn.disabled=o.disabled;btn.setAttribute('aria-pressed',String(i===field.selectedIndex));
        btn.addEventListener('click',()=>{field.selectedIndex=i;sync();pick.open=false;summary.focus();field.dispatchEvent(new Event('change',{bubbles:true}));});return btn;
      }));
    };
    field.addEventListener('invalid',e=>{e.preventDefault();pick.open=true;summary.focus();summary.textContent+=' (مطلوب)';});
    field.addEventListener('change',sync);pick.addEventListener('toggle',()=>{if(pick.open)for(const other of d.querySelectorAll('.bbb-inline-picker[open]'))if(other!==pick)other.open=false;});
    const obs=new MutationObserver(sync);obs.observe(field,{childList:true,subtree:true,attributes:true,attributeFilter:['selected','disabled']});
    d.addEventListener('close',()=>obs.disconnect(),{once:true});sync();
  }
}
const formNote='<p role="alert" class="dash-note dash-form-note" hidden></p>';
export function lessonPopupForm(cid,c,nextOrder,esc,grades,subject){
  const opts=Object.entries(grades||{}).map(([id,label])=>`<option value="${esc(id)}" ${c.grade===id?'selected':''}>${esc(label)}</option>`).join('');
  const usefulGrade=Object.hasOwn(grades||{},c.grade);
  return `<div hidden data-new-lesson><form data-form="savelesson" data-kind="popup" data-id="${esc(cid)}" data-lid=""><fieldset class="bbb-lesson-part"><legend>١. بيانات الدرس</legend><p class="mut">الكورس: <bdi>${esc(c.title)}</bdi> · المادة: <bdi>${esc(subject)}</bdi></p><label>الصف<select name="lessonGrade" ${usefulGrade?'required':''}>${usefulGrade?'':'<option value="">غير محدد</option>'}${opts}</select></label><label>الترم<select name="lessonTerm" required><option value="">اختار الترم</option><option value="1">الترم الأول</option><option value="2">الترم الثاني</option><option value="na">مش مرتبط بترم دراسي</option></select></label><div class="bbb-lesson-pair"><label>رقم الوحدة<input name="unit" type="number" min="1" max="999" inputmode="numeric"></label><label>رقم الدرس<input name="lessonNumber" type="number" min="1" max="999" inputmode="numeric" required></label></div><label>اسم الوحدة (اختياري)<input name="unitTitle" maxlength="100" dir="auto"></label></fieldset><fieldset class="bbb-lesson-part"><legend>٢. محتوى الدرس</legend><label>عنوان الدرس<input name="title" dir="auto" required maxlength="100"></label><label>الشرح<textarea name="body" maxlength="8000" dir="auto"></textarea></label><label>لينك الفيديو (اختياري)<input name="videoUrl" type="url" dir="ltr" placeholder="https://…"></label><details><summary>الحوار (اختياري)</summary><textarea name="dialogue" aria-label="الحوار" maxlength="3000" dir="ltr"></textarea></details></fieldset><fieldset class="bbb-lesson-part"><legend>٣. الاختبار (اختياري)</legend><div class="dash-questions"></div><button type="button" class="sec sm" data-act="lessonAddQuestion">+ إضافة سؤال</button> <button type="button" class="sec sm" data-act="lessonAddEssay">+ سؤال مقالي</button></fieldset><input name="order" type="hidden" value="${nextOrder}">${formNote}<button type="submit">حفظ الدرس</button></form></div>`;
}
export function quizText(form){
  const items=[...form.querySelectorAll('.dash-question')];if(items.length>10)throw Error('الحد الأقصى ١٠ أسئلة.');
  const txt=items.map(fs=>{
    const q=fs.querySelector('[name=prompt]').value.trim();
    if(fs.dataset.type==='essay'){
      const m=(fs.querySelector('[name=model]')||{}).value?.trim().replace(/\s*\n+\s*/g,' ')||'';
      const exe=fs.querySelector('[name=explain]')?.value.trim().replace(/\s*\n+\s*/g,' ')||'';
      if(!q||/[\r\n]/.test(q))throw Error('اكتب نص السؤال المقالي في سطر واحد.');
      return '[essay] '+q+(m?'\nmodel: '+m:'')+(exe?'\nwhy: '+exe:'');
    }
    const opts=[...fs.querySelectorAll('[name=answer]')].map(o=>o.value.trim()), a=fs.querySelector('input[type=radio]:checked');
    if(!q||/[\r\n]/.test(q)||opts.length<2||opts.some(o=>!o||o.startsWith('*'))||!a)throw Error('اكتب السؤال والاختيارات وحدّد إجابة واحدة صح.');
    const ex=fs.querySelector('[name=explain]')?.value.trim().replace(/\s*\n+\s*/g,' ')||'';
    return [q,...opts.map((o,i)=>i===Number(a.value)?'*'+o:o)].join('\n')+(ex?'\nwhy: '+ex:'');
  }).join('\n\n');if(txt.length>8000)throw Error('الاختبار أطول من الحد المسموح (٨٠٠٠ حرف).');return txt;
}
export function keepError(form,message){const note=form.querySelector('.dash-form-note');if(!note)return;note.hidden=false;note.textContent=message;note.scrollIntoView({block:'nearest'});}
