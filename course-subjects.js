// A fictional byline does not change the actual owner or access.
export const EDITORIAL_UID='57z2coYcUuToJbkHyyOJHPW14tl1';
const entries=[['dina','دينا','math','الرياضيات'],['salma','سلمى','english','اللغة الإنجليزية'],['adam','آدم','arabic','اللغة العربية'],['hassan','حسن','science','العلوم'],['hana','هنا','social','الدراسات الاجتماعية'],['yassin','ياسين','computing','الحاسب والتكنولوجيا'],['nour','نُور','discover','اكتشف'],['omar','عمر','integrated','العلوم المتكاملة'],['mariam','مريم','history','التاريخ'],['farida','فريدة','geography','الجغرافيا'],['ali','علي','philosophy','الفلسفة والمنطق'],['amira','أميرة','secondlang','اللغة الأجنبية الثانية'],['ziad','زياد','physics','الفيزياء'],['malak','ملك','chemistry','الكيمياء'],['layla','ليلى','biology','الأحياء'],['heba','هبة','religion','التربية الدينية']];
const staff=new Map(entries.map(([id,name,subject,label])=>[id,{id,name,subject,label}]));
export const SUBJECTS=Object.freeze(Object.fromEntries(entries.map(x=>[x[2],x[3]])));
export const knownSubject=id=>Object.hasOwn(SUBJECTS,id);
export const cachedSubject=c=>knownSubject(c.subject)?c.subject:c.english===true?'english':null;
export const courseStaff=c=>{
 if(c.teacherUid!==EDITORIAL_UID)return null;
 const t=staff.get(c.fictionalInstructor);
 return t&&t.subject===c.subject?t:null;
};
export const byline=c=>courseStaff(c)?.name||c.teacherName||'';
export const supportsStaff=(uid,subject,id)=>uid===EDITORIAL_UID&&staff.get(id)?.subject===subject;
export const subjectFields=(uid,c,esc)=>{
 const subject=c?c.subject||'english':'';
 const current=courseStaff(c||{})?.id||'';
 const unknown=subject&&!knownSubject(subject);
 const options='<option value="">اختار المادة</option>'+(unknown?`<option value="${esc(subject)}" selected>${esc(subject)}</option>`:'')+Object.entries(SUBJECTS).map(([id,label])=>`<option value="${id}"${subject===id?' selected':''}>${label}</option>`).join('');
 return `<label>المادة<select name="subject" required>${options}</select></label>`+(uid===EDITORIAL_UID?`<label>المدرس في الدليل<select name="fictionalInstructor"><option value="">اسم صاحب الحساب</option>${[...staff.values()].filter(t=>t.subject===subject).map(t=>`<option value="${t.id}"${current===t.id?' selected':''}>${t.name} (شخصية تعليمية)</option>`).join('')}</select></label><p class="mut">اسم المدرس هنا للعرض فقط. ملكية الكورس والاشتراكات زي ما هي.</p>`:'');
};
export function refreshStaff(form){
 const field=form.elements.fictionalInstructor,subject=form.elements.subject.value;
 if(!field)return;
 const keep=field.value;
 const opts=[new Option('اسم صاحب الحساب',''),...[...staff.values()].filter(t=>t.subject===subject).map(t=>new Option(`${t.name} (شخصية تعليمية)`,t.id))];
 field.replaceChildren(...opts);field.value=opts.some(o=>o.value===keep)?keep:'';
 field.dispatchEvent(new Event('change',{bubbles:true}));
}

// These two published courses cover the same grade and term with different pacing.
export function formatHint(c){
  if(c?.id==='Mbs36iUVTlq2gHyWNZNh')return 'فيديو لكل وحدة';
  if(c?.id==='UQwrjfhpVcKnbSqlE62F')return 'دروس منفصلة داخل كل وحدة';
  return '';
}
