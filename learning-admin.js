import { initStatsPopup, statsButton } from './learning-stats-popup.js?v=stats-1';

export async function vAdmin({S,F,db,auth,dashboard,esc}) {
  const noAccess = '<div class="card">القسم ده للإدارة بس.</div>';
  const uid = auth.currentUser?.uid;
  const stillAdminSession = () => !!uid && uid === auth.currentUser?.uid && uid === S.user?.uid && S.admin && !S.cached && S.view === 'admin';
  if (!stillAdminSession()) return noAccess;
  const {getDocFromServer,getDocsFromServer}=F;
  if (!stillAdminSession()) return noAccess;
  const conf = await getDocFromServer(F.doc(db, 'settings', 'app'));
  if (!stillAdminSession() || !conf.exists() || conf.data().adminUid !== uid) return noAccess;
  const users = (await getDocsFromServer(F.collection(db, 'users'))).docs.map(d => ({ ...d.data(), id: d.id }));
  if (!stillAdminSession()) return noAccess;
  initStatsPopup({F,db});
  const req = users.filter(u => u.wantsTeacher && u.role !== 'teacher');
  const teachers = users.filter(u => u.role === 'teacher');
  return `<h2>الإدارة</h2>${dashboard.adminLink()}<div class="row" style="margin:10px 0 14px">${statsButton()}</div><h3>طلبات مدرسين</h3>` + (req.length ? req.map(u => `<div class="card lesson"><span>${esc(u.name)}<div class="mut" dir="ltr">${esc(u.email)}</div></span><button class="ok sm" data-act="approve" data-id="${esc(u.id)}">فعّل كمدرس</button></div>`).join('') : '<div class="card mut">مفيش طلبات.</div>') +
    `<h3>المدرسين</h3>` + (teachers.length ? teachers.map(u => `<div class="card lesson"><span>${esc(u.name)}<div class="mut" dir="ltr">${esc(u.email)}</div></span><button class="del sm" data-act="revoke" data-id="${esc(u.id)}">شيل</button></div>`).join('') : '<div class="card mut">لسه مفيش مدرسين.</div>') +
    `<details class="card"><summary style="cursor:pointer;font-weight:700">المستخدمون المسجلون (${users.length})</summary><p class="mut">الاسم والإيميل المسجّلين · للأدمن فقط</p>` +
    (users.length ? users.map(u => {
      const email = typeof u.email === 'string' ? u.email.trim() : '';
      const storedName = typeof u.name === 'string' ? u.name.trim() : '';
      const name = storedName && !/\S+@\S+/.test(storedName) && storedName.toLowerCase() !== email.toLowerCase() ? storedName : 'الاسم مش متاح';
      return `<div style="border-top:1px solid var(--line);padding:10px 0;overflow-wrap:anywhere"><bdi dir="auto"><b>${esc(name)}</b></bdi><div class="mut">${email ? `<bdi dir="ltr">${esc(email)}</bdi>` : 'الإيميل مش متاح'}</div></div>`;
    }).join('') : '<p class="mut">مفيش ملفات مستخدمين.</p>') + '</details>';
}
