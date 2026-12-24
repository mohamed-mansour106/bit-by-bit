// Read-only digest for an already verified classroom owner. No results, answers, or lesson progress.
const nf=new Intl.NumberFormat('ar-EG');
const css=`<style>
.bbb-digest{--digest-text:#dbe5f9;--digest-muted:#bbc9e5}.bbb-digest h2,.bbb-digest h3{color:var(--digest-text);margin:0 0 7px}.bbb-digest h3{font-size:16px}.bbb-digest p{font-size:13px;margin:4px 0 9px;color:var(--digest-muted)}.bbb-digest .digest-hero{background:linear-gradient(125deg,#163a41,#213251 70%,#362952);border-color:#517490}.bbb-digest .digest-tag{display:inline-block;color:#c9f6e9;background:#254a49;border-radius:7px;padding:3px 7px;font-size:11px;margin-bottom:7px}.bbb-digest select{margin:0 0 8px}.bbb-digest .digest-schedule,.bbb-digest .digest-roster{margin:0;list-style:none;padding:0}.bbb-digest li{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #324565;padding:8px 0;font-size:13px}.bbb-digest li span:first-child{min-width:0;overflow-wrap:anywhere}.bbb-digest .digest-time{display:block;color:var(--digest-muted);font-size:11px;margin-top:2px}.bbb-digest .digest-pill{white-space:nowrap;color:#f1dfb5;background:#463a26;border:1px solid #715d39;border-radius:7px;padding:3px 6px;font-size:11px}.bbb-digest .digest-pill[data-state=yes]{color:#c5f7e5;background:#23483f;border-color:#478c7d}.bbb-digest .digest-pill[data-state=unknown]{color:#d2def5;background:#283956;border-color:#4d6187}
</style>`;
export function classroomDigest({esc,tool,sessions,exams,selected,roster,receiptIds,date,days,zones}) {
 const section=(name,body)=>`<section class="card"><h3>${name}</h3>${body}</section>`;
 const byDay=[...sessions].filter(x=>Number.isInteger(x.day)&&days[x.day]&&Object.hasOwn(zones,x.zone)&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x.time||'')).sort((a,b)=>a.day-b.day || a.time.localeCompare(b.time));
 const schedule=byDay.length?`<ul class="digest-schedule">${byDay.map(x=>`<li><span><bdi>${esc(x.title)}</bdi><small class="digest-time">${esc(days[x.day])} · <bdi>${esc(x.time)}</bdi> · ${esc(zones[x.zone])}</small></span></li>`).join('')}</ul>`:'<p>مفيش مواعيد أسبوعية متاحة.</p>';
 const options=exams.map(x=>`<option value="${esc(x.id)}" ${x.id===selected?'selected':''}>${esc(x.title)}</option>`).join('');
 const exam=exams.find(x=>x.id===selected);
 let details='';
 if(exam && receiptIds===null) details='<p role="status">ما قدرناش نتأكد من التسليمات. جرّب تاني.</p>';
 if(exam && receiptIds!==null) {
   const receipts=new Set(receiptIds), limited=receiptIds.length===50;
   const entries=roster.map((row,i)=>({...row,name:row.name||`طالب في الفصل (${nf.format(i+1)})`,state:receipts.has(row.uid)?'yes':limited?'unknown':'no'}));
   const submitted=entries.filter(x=>x.state==='yes').length;
   const message=entries.length?(limited?`تم تأكيد ${nf.format(submitted)} تسليم من الطلاب المعروضين. بنعرض أول ٥٠ إيصال تسليم.`:`سلّم ${nf.format(submitted)} من ${nf.format(entries.length)} طالب في القائمة.`):'مفيش طلاب في قائمة الفصل.';
   details=`<p role="status">${message}</p>${roster.length===50?'<p>بنعرض أول ٥٠ طالب في الفصل.</p>':''}${exam.due?`<p>آخر موعد: ${esc(date(exam.due))} (القاهرة)</p>`:''}<ul class="digest-roster">${entries.map(x=>`<li><span><bdi>${esc(x.name)}</bdi></span><span class="digest-pill" data-state="${x.state}">${{yes:'سلّم',no:'لسه ما سلّمش',unknown:'التسليم مش مؤكد'}[x.state]}</span></li>`).join('')}</ul>`;
 }
 const selector=options?`<form data-form="classroomContent" data-mode="digestExam"><label for="digest-exam-choice">اختار اختبار من الفصل</label><select id="digest-exam-choice" name="exam" required><option value="">اختار الاختبار</option>${options}</select><button type="submit" class="sec">اعرض التسليمات</button></form>`:'<p>لسه مفيش اختبارات في الفصل.</p>';
 return css+`<div class="bbb-digest"><section class="card digest-hero"><span class="digest-tag">لصاحب الفصل بس</span><h2>ملخص فصلي</h2><p>مواعيد الفصل ومين سلّم الاختبار اللي تختاره.</p></section>${section('جدول الحصص الأسبوعي',schedule+(sessions.length===20?'<p>بنعرض أول ٢٠ ميعاد.</p>':''))}${section('تسليمات الاختبار',selector+(exams.length===30?'<p>بنعرض أول ٣٠ اختبار.</p>':'')+details)}${tool('home','← رجوع للفصل')}</div>`;
}
