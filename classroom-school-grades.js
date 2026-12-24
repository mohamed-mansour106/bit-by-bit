// A school grade is independent of exam scores and of the courses attached to the classroom.
const groups=[
 ['رياض الأطفال',[['kg1','المستوى الأول لرياض الأطفال (KG1)'],['kg2','المستوى الثاني لرياض الأطفال (KG2)']]],
 ['الابتدائي',[['primary-1','الصف الأول الابتدائي'],['primary-2','الصف الثاني الابتدائي'],['primary-3','الصف الثالث الابتدائي'],['primary-4','الصف الرابع الابتدائي'],['primary-5','الصف الخامس الابتدائي'],['primary-6','الصف السادس الابتدائي']]],
 ['الإعدادي',[['prep-1','الصف الأول الإعدادي'],['prep-2','الصف الثاني الإعدادي'],['prep-3','الصف الثالث الإعدادي']]],
 ['الثانوي',[['secondary-1','الصف الأول الثانوي'],['secondary-2','الصف الثاني الثانوي'],['secondary-3','الصف الثالث الثانوي']]]
];
const grades=new Map(groups.flatMap(([,values])=>values));
export const classroomGrade=x=>grades.get(x)||'';
export const classroomGradeOptions=(current=null)=>'<option value="">اختار الصف الدراسي</option>'+groups.map(([label,values])=>`<optgroup label="${label}">${values.map(([code,title])=>`<option value="${code}"${code===current?' selected':''}>${title}</option>`).join('')}</optgroup>`).join('');
