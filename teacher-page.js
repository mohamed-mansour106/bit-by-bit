// Student-facing sections for a teacher's public page.
// Pure renderers: every value is escaped here; data comes from the caller.
const nf=new Intl.NumberFormat('ar-EG');
const count=(n)=>nf.format(Number(n)||0);
const clamp=(t,max)=>String(t||'').slice(0,max);

export function teacherStats({courses=0,lessons=0,rooms=0},esc){
  const parts=[];
  if(courses)parts.push(`<span class="tag">${count(courses)} كورس</span>`);
  if(lessons)parts.push(`<span class="tag">${count(lessons)} درس</span>`);
  if(rooms)parts.push(`<span class="tag">${count(rooms)} فصل مفتوح</span>`);
  return parts.length?`<div class="chips" style="margin-top:6px" data-teacher-stats>${parts.join('')}</div>`:'';
}

// Open classrooms the student can ask to join.
export function roomsSection({rooms,state,esc,insideLabel='انت في الفصل'}){
  if(!rooms||!rooms.length)return '';
  const rows=rooms.map(r=>{
    const s=state(r.id);
    const action=s==='member'
      ? `<button type="button" class="sec sm" data-act="classroomOpenFromPage" data-id="${esc(r.id)}">${insideLabel}</button>`
      : s==='pending'
        ? '<button type="button" class="sec sm" disabled>الطلب مرسل</button>'
        : `<button type="button" class="sec sm" data-act="classroomJoinRequest" data-id="${esc(r.id)}">اطلب الانضمام</button>`;
    const grade=r.grade?`<div class="mut">${esc(r.grade)}</div>`:'';
    return `<div class="card" style="margin:6px 0"><b>${esc(r.title)}</b>${grade}<div style="margin-top:8px">${action}</div></div>`;
  }).join('');
  return `<section class="card" data-section="rooms"><h3 style="margin:0 0 6px">الفصول المفتوحة</h3>${rows}<p class="mut">ابعت طلب، والمدرس يوافق فيدخلك الفصل.</p></section>`;
}

export function coursesSection({courses,esc,openCourse}){
  if(!courses.length)return '';
  const card=(c,i)=>`<div class="card" style="margin:6px 0"${i>=3?' hidden':''} data-more="courses"><bdi dir="auto"><b>${esc(c.title)}</b></bdi><p class="mut shared-clamp">${esc(clamp(c.description||'',160))}</p><button type="button" class="sec sm" data-act="shareCourseView" data-id="${esc(c.id)}">افتح الكورس</button></div>`;
  const more=courses.length>3?`<button type="button" class="sec" style="width:100%" data-act="teacherPageMore" data-target="courses">عرض كل الكورسات (${count(courses.length)})</button>`:'';
  return `<section class="card" data-section="courses"><h3 style="margin:0 0 8px">أحدث الكورسات</h3>${courses.map(card).join('')}${more}</section>`;
}

export function lessonsSection({lessons,esc,openLesson}){
  if(!lessons.length)return '';
  const row=(l,i)=>`<div class="card" style="margin:6px 0"${i>=4?' hidden':''} data-more="lessons"><b>${esc(l.title)}</b><div class="mut">${esc([l.courseTitle,l.grade,l.kind].filter(Boolean).join(' · '))}</div>${l.courseId&&l.id?`<button type="button" class="sec sm" data-act="teacherPageLesson" data-id="${esc(l.courseId)}" data-lid="${esc(l.id)}">افتح الدرس</button>`:''}</div>`;
  const more=lessons.length>4?`<button type="button" class="sec" style="width:100%" data-act="teacherPageMore" data-target="lessons">عرض المزيد من الدروس (${count(lessons.length)})</button>`:'';
  return `<section class="card" data-section="lessons"><h3 style="margin:0 0 8px">أحدث الدروس</h3>${lessons.map(row).join('')}${more}</section>`;
}

// Files the teacher chose to show from the Bit by Bit library.
export function librarySection({items,esc,safeUrl}){
  if(!items||!items.length)return '';
  const card=(x,i)=>{
    const url=safeUrl?safeUrl(x.u):'';
    const kind=x.k==='book'?'كتاب':'ملخص';
    const meta=[x.g,x.p?`${count(x.p)} صفحة`:'',x.u&&/\.pdf($|\?)/i.test(x.u)?'PDF':''].filter(Boolean).join(' · ');
    return `<div class="card" style="margin:6px 0"${i>=3?' hidden':''} data-more="library"><span class="tag">${esc(kind)}</span> <bdi dir="auto"><b>${esc(x.t)}</b></bdi>${meta?`<div class="mut">${esc(meta)}</div>`:''}${url?`<div class="brow"><a class="booklink" href="${esc(url)}" target="_blank" rel="noopener noreferrer">افتح الملف</a></div>`:''}</div>`;
  };
  const more=items.length>3?`<button type="button" class="sec" style="width:100%" data-act="teacherPageMore" data-target="library">عرض المزيد (${count(items.length)})</button>`:'';
  return `<section class="card" data-section="library"><h3 style="margin:0 0 8px">ملخصات وكتب نزّلها المدرس</h3>${items.map(card).join('')}${more}</section>`;
}

export function extrasSection({hasRooms,canShare,esc}){
  const buttons=[
    hasRooms?'<button type="button" class="sec sm" data-act="nav" data-v="classrooms">فصولي الدراسية</button>':'',
    '<button type="button" class="sec sm" data-act="nav" data-v="books">كتب وملخصات</button>',
    canShare?'<button type="button" class="sec sm" data-act="teacherPageShare">شارك الصفحة</button>':''
  ].filter(Boolean).join('');
  if(!buttons)return '';
  return `<section class="card" data-section="extras"><h3 style="margin:0 0 8px">تقدر تعمل إيه كمان</h3><div class="chips">${buttons}</div></section>`;
}

const stars=(n)=>'★'.repeat(Math.max(0,Math.min(5,Math.round(n))))+'☆'.repeat(Math.max(0,5-Math.max(0,Math.min(5,Math.round(n)))));

// Ratings: average, count, latest comments, and the student's own rating form.
export function reviewsSection({avg=0,count=0,rows=[],own=null,limited=false,esc}){
  const latest=(rows||[]).filter(r=>r.text).slice(0,3).map(r=>`<div class="card" style="margin:6px 0"><b>${esc(stars(r.stars))}</b>${r.name?` <span class="mut">${esc(r.name)}</span>`:''}${r.text?`<p class="mut" dir="auto">${esc(r.text)}</p>`:''}</div>`).join('');
  const summary=count?`<div class="mut" data-review-summary>${esc(stars(avg))} ${esc(String(avg))} من 5 · ${count} تقييم${limited?' (بنعرض أحدث ٥٠)':''}</div>`:'<div class="mut" data-review-summary>لسه مفيش تقييمات. كن أول واحد يقيّم المدرس.</div>';
  const label=own?`عدّل تقييمك (${own.stars} من 5)`:'قيّم المدرس';
  const form=`<details class="card" data-review-form><summary>${esc(label)}</summary><form data-form="teacherReview"><label for="review-stars">نجومك</label><select id="review-stars" name="stars" required>${[5,4,3,2,1].map(n=>`<option value="${n}"${own&&own.stars===n?' selected':''}>${n} من 5</option>`).join('')}</select><label for="review-text">تعليق (اختياري)</label><textarea id="review-text" name="text" maxlength="300" rows="3" placeholder="اكتب رأيك في الشرح والتنظيم…">${esc(own?.text||'')}</textarea><p><button type="submit">احفظ التقييم</button></p><output aria-live="polite"></output></form></details>`;
  return `<section class="card" data-section="reviews"><h3 style="margin:0 0 6px">تقييمات الطلاب</h3>${summary}${latest}${form}</section>`;
}
