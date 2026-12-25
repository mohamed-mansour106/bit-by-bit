import {F,auth,db,GR,legacy} from '../shared.js?v=independent-install-1';
import {SUBJECTS,knownSubject,courseStaff} from '../../course-subjects.js?v=course-format-1';
import {studyOptions,termLessons} from './catalog.mjs?v=1';
import {studyEnglishBook} from '../../learning-books.js?v=library-subject-1';
import {HOSTED} from '../../hosted-data.js';
export {F,auth,db,GR,legacy,SUBJECTS};
const signed=(user,valid)=>user?.uid&&auth.currentUser?.uid===user.uid&&valid();
const stable=(user,valid)=>{if(!signed(user,valid))throw Error('الحساب اتغيّر. افتح التقويم من بروفايل الطالب.');};
const unpack=snap=>snap.docs.map(x=>({...x.data(),id:x.id}));
export function pathname(view,fields){return legacy(view,fields).href;}
export async function verifiedStudent(user,valid){
 stable(user,valid);const [p,settings]=await Promise.all([F.getDocFromServer(F.doc(db,'users',user.uid)),F.getDocFromServer(F.doc(db,'settings','app'))]);stable(user,valid);
 return {role:p.exists()?p.data().role:null,schoolType:p.exists()?p.data().schoolType||null:null,admin:settings.exists()?settings.data()?.adminUid===user.uid:null};
}
export async function publishedCourses(user,valid){
 stable(user,valid);const docs=await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('published','==',true)));stable(user,valid);return unpack(docs);
}
export function choices(rows,scope,student){return studyOptions({student,rows,scope,courseStaff,knownSubject}).sort((a,b)=>a.subject.localeCompare(b.subject)||a.teacher.localeCompare(b.teacher,'ar')||a.title.localeCompare(b.title,'ar'));}
const paperTerm=s=>{const a=String(s||'').replace(/[أإآ]/g,'ا').replace(/[\u064B-\u065F]/g,'').toLowerCase();const first=/الترم الاول|الفصل الدراسي الاول|term\s*1/.test(a),second=/الترم الثان[ىي]|الترم التان[ىي]|الفصل الدراسي الثان[ىي]|term\s*2/.test(a);return first===second?null:first?'1':'2';};
function englishSupport(scope,student){
 if(scope.subject!=='english'||student.schoolType==='international')return {items:[],gaps:['كتاب','ملخص']};
 const items=[],gaps=[];const book=studyEnglishBook({section:scope.section,grade:scope.grade,term:scope.term,school:student.schoolType});
 const grade=Object.keys(GR[scope.section]||{}).indexOf(scope.grade)+1;
 const summary=HOSTED.find(x=>x.sec===scope.section&&x.g===grade&&paperTerm(x.t)===scope.term&&Array.isArray(x.tr)&&(!student.schoolType||x.tr.includes(student.schoolType)));
 if(book)items.push({id:'book',title:book.title,kind:'book',min:25,lib:['books',scope.section,scope.grade]});else gaps.push('كتاب');
 if(summary)items.push({id:'summary',title:`ملخص الإنجليزي · ${String(summary.t).slice(0,120)}`,kind:'summary',min:20,lib:['sums',scope.section,scope.grade]});else gaps.push('ملخص');
 return {items,gaps};
}
export async function loadGroup({user,valid,student,scope,choice,exam}){
 stable(user,valid);const cid=choice.id,key=`${user.uid}_${cid}`;
 const [courseSnap,enroll]=await Promise.all([F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'enrollments',key))]);stable(user,valid);
 const selected=courseSnap.exists()?choices([{...courseSnap.data(),id:cid}],scope,student)[0]:null;
 if(!selected||selected.subject!==choice.subject)return {code:'unavailable',choice};
 if(!enroll.exists()||enroll.data()?.uid!==user.uid||enroll.data()?.courseId!==cid)return {code:'enroll',choice};
 const [lessonSnap,progress]=await Promise.all([F.getDocsFromServer(F.collection(db,'courses',cid,'lessons')),F.getDocFromServer(F.doc(db,'progress',key))]);stable(user,valid);
 const done=progress?.exists()&&Array.isArray(progress.data().done)?progress.data().done:[];
 const {lessons,missingTerm}=termLessons({course:selected,scope,rows:unpack(lessonSnap),enrolled:true,done});
 if(!lessons.length)return {code:missingTerm?'termUnknown':'empty',choice};
 const lib=englishSupport({...scope,subject:choice.subject},student);
 return {code:'ok',missingTerm,gaps:lib.gaps,group:{id:cid,title:SUBJECTS[selected.subject],teacher:selected.teacher,course:selected.title,subject:selected.subject,exam,allowEmpty:true,items:[...lessons.filter(x=>!x.completed).map(x=>({id:`l_${x.id}`,title:x.title,kind:'lesson',min:x.min,lesson:[cid,x.id]})),...lib.items],earlier:lessons.filter(x=>x.completed).map(x=>x.id)}};
}
