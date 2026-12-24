// Use the existing student-readable sources; this module has no write or enrollment operations.
const validID=id=>typeof id==='string'&&/^[-_A-Za-z0-9]{1,72}$/.test(id);
const name=(s,max)=>typeof s==='string'?s.trim().slice(0,max):'';
function normalizedTerm(x){const t=String(x??'');return ['1','2'].includes(t)?t:null;}
export const isSchoolAllowed=(student,course)=>!student.schoolType||!Array.isArray(course.schoolTypes)||!course.schoolTypes.length||course.schoolTypes.includes(student.schoolType);
export function studyOptions({student,rows,scope,courseStaff,knownSubject}){
 if(!student||student.role!=='student'||student.admin!==false)return [];
 return rows.filter(x=>validID(x.id)&&x.grade===scope.grade&&x.section===scope.section&&x.published===true&&isSchoolAllowed(student,x)&&knownSubject(x.subject|| (x.english===true?'english':'')))
  .map(x=>{
   const staff=courseStaff(x);const alias=name(staff?.name||x.teacherName,70);const t=normalizedTerm(x.term);if(x.term==='na'||t&&scope.term!==t)return null;
   return {id:x.id,subject:x.subject||(x.english===true?'english':''),title:name(x.title,130),teacher:alias,teacherKey:validID(staff?.id)?`virtual:${staff.id}`:validID(x.teacherUid)?`teacher:${x.teacherUid}`:null,courseTerm:t};
  }).filter(x=>x?.title&&x.teacher&&x.teacherKey);
}
export function termLessons({course,scope,rows,enrolled,done=[]}){
 if(!enrolled||!validID(course.id))return {lessons:[],missingTerm:0,needsEnrollment:true};
 let missingTerm=0;
 const lessons=rows.flatMap(x=>{
  if(!validID(x.id)||!name(x.title,140))return [];
  // A lesson's explicit grade/term wins; a verified course term is the fallback only for legacy imports.
  if(x.lessonGrade&&x.lessonGrade!==scope.grade)return [];
  if(x.lessonTerm==='na')return [];
  const term=normalizedTerm(x.lessonTerm)||course.courseTerm;if(!term){missingTerm++;return [];}
  if(term!==scope.term)return [];
  const order=Number.isInteger(x.order)&&x.order>=0?x.order:999999;
  return [{id:x.id,ref:`${course.id}:${x.id}`,title:name(x.title,140),kind:'lesson',min:30,order,completed:done.includes(x.id)}];
 });
 lessons.sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));return {lessons,missingTerm,needsEnrollment:false};
}
export function scheduledResource({entries,scope,student}){
 return entries.filter(x=>validID(x.id)&&x.grade===scope.grade&&x.section===scope.section&&x.subject===scope.subject&&x.term===scope.term&&['book','summary'].includes(x.kind)&&name(x.title,130)&&x.sourceKind==='existing-library'&&isSchoolAllowed(student,x))
   .map(x=>({id:x.id,title:name(x.title,130),kind:x.kind,ref:x.id,min:x.kind==='book'?25:20}));
}
