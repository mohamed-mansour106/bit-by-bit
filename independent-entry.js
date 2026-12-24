// Route rollout: expand only after checking real navigation and fallback.
const enabled=new Set(['home','list','mine']);
export function independentEntry(view,{section,grade,subject}={},current=location.href){
 if(!enabled.has(view)||!['home','mine','list'].includes(view))return null;
 const here=new URL(current);
 if(here.searchParams.has('classic'))return null;
 const target=new URL(view==='list'?'learn/courses.html':`learn/${view}.html`,new URL('./',here));
 if(view==='list'){
   if(typeof section!=='string'||!/^(foundation|primary|prep|secondary|skills|none)$/.test(section))return null;
   target.searchParams.set('level',section);
   if(grade&&grade!=='all')target.searchParams.set('grade',grade);
   if(grade&&grade!=='all'&&subject&&subject!=='all')target.searchParams.set('subject',subject);
 }
 return target;
}
