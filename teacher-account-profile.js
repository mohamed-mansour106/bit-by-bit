import {profileAvatarChoices as choices,presetAvatar,automaticAvatar} from './profile-avatars-3d.js?v=1';
const validName=n=>typeof n==='string'&&n.length>=2&&n.length<=60&&!/[@0-9٠-٩۰-۹<>\u0000-\u001f\u007f]/u.test(n);
const schoolNames=Object.freeze({gov:'حكومي',private:'خاص',international:'انترناشيونال'});
function studentProfileControls({S,esc}){
 if(S.profile?.role!=='student'||S.admin||S.view!=='mine')return '';
 const p=S.profile,school=Object.hasOwn(schoolNames,p.schoolType)?schoolNames[p.schoolType]:'';
 const schools=(!school||S.stEdit)?`<section class="card" data-profile-school><b>إنت في مدرسة إيه؟</b><div class="mut">اختار نوع مدرستك عشان نظهرلك المنهج المناسب</div><div class="row" style="margin-top:6px">${Object.keys(schoolNames).map(k=>`<button type="button" class="${p.schoolType===k?'ok':'sec'}" data-act="schooltype" data-v="${k}">${schoolNames[k]}</button>`).join('')}</div></section>`:`<section class="card" data-profile-school><div class="row"><span class="mut">مدرستك: <b>${esc(school)}</b></span><button type="button" class="sec sm" data-act="stedit">غيّر</button></div></section>`;
 const activation=p.wantsTeacher?'<section class="card" data-profile-activation><b>⏳ طلب تفعيل المدرس قيد المراجعة</b><div class="mut">طلبك وصل للإدارة ومستني الموافقة. لحد ما يتفعل، تقدر تستخدم التطبيق كطالب عادي.</div></section>':'<section class="card" data-profile-activation><div class="row"><span class="mut">لو إنت مدرس وعايز تضيف كورساتك:</span><button type="button" class="sec sm" data-act="askteacher">اطلب تفعيل مدرس</button></div></section>';
 const study=`<section class="card" data-study-entry><h3>تقويم المذاكرة</h3><p class="mut">رتّب الدروس والمراجعة قبل الامتحان.</p><a class="sec" href="${esc(new URL('./learn/study.html',import.meta.url).href)}">افتح التقويم</a></section>`;
 return schools+activation+study;
}
export function accountProfileCard({S,esc}){
 const p=S.profile||{};if(!S.user?.uid||S.cached||!['teacher','student'].includes(p.role))return '';
 const name=validName(p.name)?p.name:'',chosen=choices.includes(p.profileAvatar)?p.profileAvatar:'';
 const roles={teacher:'مدرس معتمد',student:'طالب'},schools={gov:'حكومي',private:'خاص',international:'انترناشيونال'};
 const role=roles[p.role],school=Object.hasOwn(schools,p.schoolType)?schools[p.schoolType]:'';
 const email=typeof p.email==='string'&&p.email===S.user.email?p.email:'';
 const details=`<dl class="bbb-account-data"><div><dt>نوع الحساب</dt><dd>${role}</dd></div>${email?`<div><dt>البريد الإلكتروني</dt><dd><bdi dir="ltr">${esc(email)}</bdi></dd></div>`:''}${p.role==='teacher'&&school?`<div><dt>نوع المدرسة</dt><dd>${school}</dd></div>`:''}</dl>`;
 const face=id=>presetAvatar(id)||automaticAvatar('bbb-account-'+S.user.uid);
 const prep=p.role==='teacher'&&S.view==='teach'?`<section class="card" data-teacher-prep-entry><h3>تحضير درس</h3><p class="mut">اكتب تحضيرك أو ابدأ بنموذج، واختار شكل ورقة PDF.</p><a class="sec" href="${esc(new URL('./learn/prep.html',import.meta.url).href)}">افتح تحضير الدرس</a></section>`:'';
 return `<section class="card bbb-account-profile"><h2>ملفي الشخصي</h2><div class="bbb-account-current">${face(chosen)}<bdi>${esc(name||'الاسم الظاهر')}</bdi></div>${details}<details><summary>تعديل الاسم والصورة</summary><form data-form="accountProfile"><label for="bbb-account-name">الاسم الظاهر في حسابك</label><input id="bbb-account-name" name="displayName" dir="auto" maxlength="60" minlength="2" required value="${esc(name)}"><fieldset><legend>اختار صورة رمزية</legend><div class="bbb-account-avatars">${['',...choices].map((id,i)=>`<label class="bbb-account-avatar"><input type="radio" name="avatar" value="${id}" aria-label="${i?'الصورة '+i:'الصورة التلقائية'}" ${id===chosen?'checked':''}>${face(id)}</label>`).join('')}</div></fieldset><p class="mut">${p.role==='teacher'?'لو حسابك ظاهر في دليل المدرسين، الصورة الرمزية اللي بتختارها هنا هتظهر فيه تلقائيًا. بيانات الكورسات المنشورة مش بتتغير من هنا.':'البريد الإلكتروني خاص بحسابك ومش بيتغير من هنا.'}</p><output class="mut" aria-live="polite"></output><button type="submit">حفظ التغييرات</button></form></details></section>${studentProfileControls({S,esc})}${prep}`;
}
export async function saveAccountProfile(f,{F,auth,db,S,say,render,syncDirectory}){
 const uid=S.user?.uid,role=S.profile?.role,view=role==='teacher'?'teach':role==='student'?'mine':null;
 const current=()=>!!uid&&!!view&&!S.cached&&S.view===view&&S.profile?.role===role&&auth.currentUser?.uid===uid&&S.user?.uid===uid&&navigator.onLine;
 if(!current()||!f.isConnected)return;
 const data=new FormData(f), name=String(data.get('displayName')||'').trim(), profileAvatar=data.get('avatar'), note=f.querySelector('output'), submit=f.querySelector('[type=submit]');
 if(!validName(name)||typeof profileAvatar!=='string'||(profileAvatar!==''&&!choices.includes(profileAvatar))){note.textContent='اكتب اسم من غير أرقام أو بيانات تواصل واختار الصورة.';return;}
 submit.disabled=true;
 try{
  const ref=F.doc(db,'users',uid), snap=await F.getDocFromServer(ref);
  if(!current()||!f.isConnected||!snap.exists()||snap.data().role!==role)return;
  if(snap.data().email===name){note.textContent='اكتب اسم بدل البريد الإلكتروني.';return;}
  await F.updateDoc(ref,{name,profileAvatar});
  const verified=await F.getDocFromServer(ref);
  if(!current()||!f.isConnected)return;
  if(verified.data()?.name!==name||verified.data()?.profileAvatar!==profileAvatar)throw new Error('profile not saved');
  S.profile=verified.data();if(role==='teacher')await syncDirectory?.();
  if(!current()||!f.isConnected)return;
  say('الاسم والصورة اتحفظوا.',true);await render();
 }catch{if(current()&&f.isConnected)note.textContent='مقدرناش نتأكد من الحفظ. اتأكد من الاتصال وحاول تاني.';}
 finally{if(f.isConnected)submit.disabled=false;}
}
