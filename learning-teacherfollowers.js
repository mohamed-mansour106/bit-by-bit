export async function view({getTeacherPage,authorized,list,col,noContact,heading,esc}) {
      const uid=await getTeacherPage('teacherfollowers'); if (!uid) return authorized;
      const rs=await list(col('teacherFollowers',uid,'entries'));
      const names=rs.map(x=>noContact(x.displayName)).filter(Boolean).sort((a,b)=>a.localeCompare(b,'ar'));
      const anon=rs.length-names.length;
      return `${heading('الطلبة المتابعون')}<div class="card"><strong>${rs.length} متابع</strong><span class="tag">خاص بالمدرس</span><p class="mut">الاسم الظاهر للطلبة اللي اختاروا يشاركوه معاك بس. مفيش إيميلات أو أرقام.</p>${names.map(n=>`<div class="dash-line"><bdi dir="auto">${esc(n)}</bdi> <span class="tag">مشاركة الاسم</span></div>`).join('')}${anon ? `<div class="dash-line">${anon} بدون اسم</div>` : ''}${rs.length ? '' : '<p class="mut">لسه مفيش متابعين.</p>'}</div>`;
    }
