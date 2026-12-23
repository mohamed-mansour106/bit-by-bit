// Loaded only when a grade picker is opened. The app shell still controls sign-in and routing.
export function gradePicker({stage,label,grades,courses,art}){
  const rows=Object.entries(grades).map(([code,title],i)=>{const count=courses.filter(c=>c.grade===code).length;
    return `<button type="button" class="bbb-grade-row" data-act="pickStageGrade" data-stage="${stage}" data-v="${code}" data-available="${!!count}"><span><strong>${title}</strong><small>${count?`${count} كورس متاح`:'لسه مفيش كورسات منشورة'}</small></span>${art(i+2)}</button>`;}).join('');
  return `<main class="bbb-grade-screen"><div class="bbb-grade-title"><button type="button" data-act="goback" aria-label="رجوع"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12h14m-5-5 5 5-5 5"/></svg></button><h1>اختار الصف الدراسي</h1></div><p class="mut">${label}</p><div class="bbb-grade-list">${rows}</div></main>`;
}
