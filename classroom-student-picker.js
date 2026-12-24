export function studentPicker(options,esc){
 return `<fieldset class="bbb-class-picker"><legend>طالب من كورساتك</legend><details data-class-students><summary><span data-class-selected>اختار طالب</span><span aria-hidden="true">⌄</span></summary><div class="bbb-class-student-list">${options.map(x=>`<label class="bbb-class-student"><input type="radio" name="student" value="${esc(x.uid+'~'+x.course)}"><span><strong dir="auto">${esc(x.name)}</strong><small dir="auto">${esc(x.courseTitle)}</small></span></label>`).join('')}</div></details></fieldset>`;
}
document.addEventListener('change',event=>{
 const input=event.target;
 if(!input.matches?.('form[data-form="addClassroomMember"] .bbb-class-student input[name="student"]'))return;
 const details=input.closest('details'),form=input.form;
 details.querySelector('[data-class-selected]').textContent=input.nextElementSibling.querySelector('strong').textContent;
 form.querySelector('button[type="submit"]').disabled=false;
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const details=event.target.closest?.('[data-class-students][open]');if(!details)return;
 details.open=false;details.querySelector('summary').focus();event.preventDefault();
});
