import {drawingCard} from './lesson-drawing.js?v=1';
import {lessonWorksheetBody} from './lesson-worksheets.js?v=6';
import {reviewCard} from './lesson-review-cards.js?v=batch-5';
export async function lessonView(shared,{S,F,db,eid,lessonsOf,auth,sharing,offline,offlineFor,dlgHtml,ytId,safeUrl,parseQuiz,esc}) {
  const params=S.p,{id:cid,lid}=params;
  if(offlineFor())return offline.page(cid,lid,dlgHtml);
  const share=shared?await sharing.validateLesson(cid,lid,()=>S.view==='sharedlesson'&&S.p===params):null;
  if(shared&&!share)return sharing.unavail();
  if(share?.enroll)return sharing.enrollmentNeeded(cid);
  const fresh=S.freshLesson?.cid===cid&&S.freshLesson?.lid===lid?S.freshLesson:null;
  const [cs,enrollment] = await Promise.all([F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'enrollments',eid(cid)))]);
  if(!cs.exists())return '<div class="card">الكورس مش موجود.</div>';
  const c = {id:cid,...(share?.c||fresh?.c||cs.data())};
  if(!shared&&(auth.currentUser?.uid!==S.user?.uid||S.cached||(!enrollment.exists()&&c.teacherUid!==S.user?.uid)||!sharing.schoolAllowed(c)||(!c.published&&c.teacherUid!==S.user?.uid)))return '<div class="card mut">اشترك في الكورس الأول (مجاناً)</div><button class="sec back-nav" data-act="course" data-id="'+esc(cid)+'">الكورس</button>';
  if(S.p!==params)return '';
  const [lessons,pr]=await Promise.all([lessonsOf(cid),F.getDoc(F.doc(db,'progress',eid(cid)))]);
  let i = lessons.findIndex(l => l.id === lid);
  if(share?.l&&i>=0)lessons[i]=share.l;
  if(fresh){if(i<0){i=lessons.length;lessons.push({id:lid,...fresh.l});}else lessons[i]={id:lid,...fresh.l}; S.freshLesson=null;}
  const l = lessons[i];
  if (!l) return '<div class="card">الدرس مش موجود.</div>';
  const done = pr.exists() ? (pr.data().done || []) : [];
  const isDone = done.includes(lid);
  const source=typeof l.videoUrl==='string'?l.videoUrl.trim():'';
  const yid=ytId(source);
  const mp4=/^https:\/\/(?:github\.com\/mohamed-mansour106\/bit-by-bit\/releases\/download\/[\w.\-]+\/[\w.\-]+\.mp4|mohamed-mansour106\.github\.io\/bit-by-bit\/[\w.\-%()]+\.mp4)$/.test(source)?source:null;
  const link=!yid&&!mp4&&source?safeUrl(source):null;
  const external=(url,label)=>`<p class="mut"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a></p>`;
  const vid=mp4?`<div class="vid"><video controls playsinline preload="none" src="${esc(mp4)}" style="position:absolute;inset:0;width:100%;height:100%;background:#000"></video></div>`:yid?`<div class="vid"><iframe title="فيديو الدرس" src="https://www.youtube-nocookie.com/embed/${yid}" allowfullscreen loading="lazy"></iframe></div>${external('https://www.youtube.com/watch?v='+yid,'لو الفيديو ما اشتغلش، افتحه على يوتيوب')}`:link?external(link,'رابط الفيديو'):'<div class="card mut" data-lesson-no-video>الدرس ده مفيهوش فيديو، تقدر تكمل من الشرح اللي تحت.</div>';
  const enrolled = enrollment.exists();
  const quiz = parseQuiz(l.quizText);
  const eligible=c.published&&enrolled&&!S.admin&&sharing.schoolAllowed(c)&&auth.currentUser?.uid===S.user?.uid&&cs.metadata?.fromCache!==true&&enrollment.metadata?.fromCache!==true;
  const reopened=S.offlineReconnected===true;S.offlineReconnected=false;
  if(eligible)await offline.snapshot({cid,lid,courseTitle:c.title,lessonTitle:l.title,body:l.body,dialogue:l.dialogue,questions:quiz,source:l.videoUrl}).catch(()=>{});
  const stored=eligible?await offline.lookup(cid,lid).catch(()=>null):null;
  const videoMirror=offline.mirror(l.videoUrl);
  const snapshotBadge=stored&&!shared?`<div class="card mut"><div role="status" data-offline-note>${reopened?'الدرس اتحدّث من النت. ':''}${stored.blob?'الفيديو والشرح محفوظين للجهاز ده.':videoMirror?'الشرح محفوظ. تقدر تحفظ الفيديو ده لو محتاجه أوفلاين.':'الشرح محفوظ. الفيديو ده متاح مع النت بس.'}</div>${!stored.blob&&videoMirror?`<button class="sec" type="button" data-act="offlineDownload" data-id="${esc(cid)}" data-lid="${esc(lid)}">احفظ الفيديو أوفلاين (حوالي ${esc(videoMirror.label)})</button>`:stored.blob&&videoMirror?.sha?`<button class="sec" type="button" data-act="offlineDropVideo" data-id="${esc(cid)}" data-lid="${esc(lid)}">امسح الفيديو بس</button>`:''}</div>`:'';
  const quizHtml=quiz.length?(enrolled?`<div class="card"><h3 style="margin-top:0">اختبار قصير</h3><button type="button" data-act="openquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">افتح الاختبار</button></div>`:'<div class="card mut">اشترك في الكورس علشان تحل الاختبار.</div>'):'';
  const board=new URL('./learn/board.html',import.meta.url);board.search=new URLSearchParams({c:cid,l:lid});
  const boardLink=eligible&&S.profile?.role==='student'?`<section class="card" data-lesson-board-view><b>سبورة المراجعة</b><p class="mut">شوف المثال خطوة بخطوة لو المدرس حفظ واحد للدرس.</p><a class="sec" href="${esc(board.href)}">افتح سبورة المراجعة</a></section>`:'';
  const cmBox=`<div data-lesson-comments data-course="${esc(cid)}" data-lesson="${esc(lid)}" data-owner="${esc(c.teacherUid)}" aria-live="polite"></div>`;
  return `<div class="mut">${esc(c.title)} - ${l.unit ? (() => { const us = lessons.filter(x => x.unit === l.unit); return 'وحدة ' + l.unit + (l.unitTitle ? ': ' + esc(l.unitTitle) : '') + ' - درس ' + (us.indexOf(l) + 1) + ' من ' + us.length; })() : 'درس ' + (i + 1) + ' من ' + lessons.length}</div><h2 data-drawing-lesson-title style="margin-top:4px" dir="auto">${esc(l.title)}</h2>${vid}${!shared&&c.published===true ? reviewCard(cid,lid,esc) : ''}<div class="row" data-lesson-share>${sharing.lessonButton(c,l,enrolled)}</div><div class="msg good" role="status" data-lesson-share-status hidden></div>${snapshotBadge}${dlgHtml(l.dialogue)}<div class="card body">${lessonWorksheetBody(l.body,esc,l.title)}</div>${drawingCard(l.body)}${boardLink}${quizHtml}
    <div class="row" data-lesson-actions style="justify-content:space-between;align-items:center;margin-bottom:8px">${enrolled ? `<button class="${isDone ? 'sec' : 'ok'}" data-act="toggledone" data-id="${esc(cid)}" data-lid="${esc(lid)}">${isDone ? 'لغي علامة الخلص' : 'خلصت الدرس'}</button>` : '<div class="mut">اشترك في الكورس علشان تتابع تقدمك.</div>'}</div>
    ${cmBox}
    <div class="row" style="margin-top:10px">${i > 0 ? `<button class="sec back-nav" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(lessons[i - 1].id)}">السابق</button>` : ''}${i < lessons.length - 1 ? `<button class="sec" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(lessons[i + 1].id)}">التالي</button>` : ''}<button class="sec back-nav" data-act="course" data-id="${esc(cid)}">الكورس</button></div>`;
}
