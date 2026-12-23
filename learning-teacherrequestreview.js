export async function view({getAdmin,authorized,requestRows,liveSession,get,doc,noContact,esc,heading,formatLive,SERVICES,statusChip}) {
      const uid=await getAdmin(); if (!uid) return authorized;
      const [live,services]=await Promise.all([requestRows('teacherLiveRequests'),requestRows('teacherServiceRequests')]);
      if (!liveSession(uid)) return '';
      const names=new Map(await Promise.all([...new Set([...live,...services].map(r=>r.teacherUid))].map(async uid=>[uid,noContact((await get(doc('users',uid))).data()?.name) || 'مدرس'])));
      const who=r=>`<p class="mut">المدرس: <bdi dir="auto">${esc(names.get(r.teacherUid))}</bdi></p>`;
      const action=(r,type,label,cls='sec')=>`<button class="${cls}" data-act="teacherReview" data-id="${esc(r.id)}" data-status="${type}">${label}</button>`;
      return `${heading('طلبات المدرسين','admin','رجوع للإدارة')}<p class="mut">مراجعة داخلية فقط. مفيش حجز أو إعلان أو دفع من الصفحة دي.</p><h3>طلبات اللايف</h3>${live.map(r=>`<div class="card">${who(r)}${formatLive(r)}${r.status==='pending'?`<div class="row">${action(r,'approved','موافقة مبدئية')}${action(r,'declined','رفض','del')}</div>`:''}</div>`).join('') || '<div class="card mut">مفيش طلبات لايف.</div>'}<h3>خدمات المدرسين</h3>${services.map(r=>`<div class="card">${who(r)}<b>${esc(SERVICES[r.category])}</b> ${statusChip(r.status)}<p class="body dash-wrap">${esc(r.details)}</p>${r.status==='pending'?action(r,'reviewed','تمت المراجعة'):''}</div>`).join('') || '<div class="card mut">مفيش طلبات خدمات.</div>'}`;
    }
