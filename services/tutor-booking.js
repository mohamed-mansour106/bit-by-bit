import * as F from "../fb.js";

const { auth, db } = F;
const view = document.getElementById("view");
const statusEl = document.getElementById("status");
const langToggle = document.getElementById("langToggle");

const I18N = {
  ar: {
    title: "حجوزات الحصص الخصوصية",
    subtitle: "تابع طلبات الحصص وحالتها من مكان واحد.",
    loading: "جارٍ التحميل…",
    signedOut: "يجب تسجيل الدخول أولاً لعرض حجوزات الحصص الخصوصية.",
    signIn: "تسجيل الدخول",
    retry: "حاول مرة أخرى",
    refresh: "تحديث",
    noProfile: "لا يوجد ملف شخصي مرتبط بحسابك بعد، لذلك لا يمكن عرض لوحة الحجوزات. أكمل إعداد حسابك أولاً ثم عد إلى هنا.",
    noRole: "حسابك ليس طالبًا ولا معلمًا ولا مسؤولًا، لذلك لا توجد لوحة لعرضها هنا.",
    wantsTeacherNote: "لقد طلبت الانضمام كمعلم؛ طلبك بانتظار موافقة الإدارة.",
    tabStudent: "طلباتي",
    tabTeacher: "لوحة المعلم",
    tabAdmin: "الإدارة",
    newRequest: "طلب حصة جديدة",
    myRequests: "طلبات الحصص الخاصة بي",
    noStudentRequests: "لا توجد طلبات حصص بعد. ابدأ بطلب حصة جديدة.",
    cancelRequest: "إلغاء الطلب",
    confirmCancel: "هل أنت متأكد من إلغاء هذا الطلب؟",
    cancelledOk: "تم إلغاء الطلب.",
    subject: "المادة",
    grade: "الصف الدراسي",
    lessonType: "نوع الحصة",
    preferredDays: "الأيام المناسبة",
    preferredTime: "الأوقات المناسبة",
    student: "الطالب",
    teacher: "المعلم",
    status: "الحالة",
    createdAt: "تاريخ الطلب",
    notes: "ملاحظات",
    guardian: "ولي الأمر",
    guardianEmail: "بريد ولي الأمر",
    guardianPhone: "هاتف ولي الأمر",
    confirmedLesson: "الحصة المؤكدة",
    meetingLink: "رابط الاجتماع",
    joinLesson: "الانضمام إلى الحصة",
    availableRequests: "طلبات متاحة",
    noAvailable: "لا توجد طلبات متاحة حاليًا تطابق عوامل التصفية.",
    accept: "قبول الطلب",
    acceptedOk: "تم قبول الطلب. اقترح الآن موعد الحصة ورابط الاجتماع.",
    taken: "سبقك معلم آخر إلى هذا الطلب.",
    myTeacherRequests: "طلباتي كمعلم",
    noTeacherRequests: "لم تقبل أي طلبات بعد.",
    proposeTitle: "اقتراح موعد الحصة",
    reviseTitle: "تعديل الموعد المقترح",
    proposedAt: "موعد الحصة",
    propose: "إرسال الاقتراح",
    revise: "حفظ التعديل",
    proposedOk: "تم إرسال الاقتراح، وهو بانتظار موافقة الإدارة.",
    awaitingAdmin: "بانتظار موافقة الإدارة على الموعد المقترح.",
    invalidDate: "اختر موعدًا صحيحًا في المستقبل.",
    invalidLink: "أدخل رابط اجتماع صحيحًا من Zoom أو Google Meet.",
    upcoming: "جدول الحصص",
    noUpcoming: "لا توجد حصص مؤكدة في جدولك بعد.",
    complete: "إتمام الحصة",
    confirmComplete: "هل تمت هذه الحصة بالفعل؟",
    completedOk: "تم تسجيل الحصة كمكتملة.",
    allRequests: "كل الطلبات",
    noAdminRequests: "لا توجد طلبات تطابق عوامل التصفية.",
    search: "بحث",
    searchPlaceholder: "الطالب، ولي الأمر، المعلم…",
    allSubjects: "كل المواد",
    allStatuses: "كل الحالات",
    allTeachers: "كل المعلمين",
    gradeFilter: "الصف (نص)",
    dateFilter: "تاريخ الطلب",
    approve: "اعتماد ونشر للمعلمين",
    approvedOk: "تم اعتماد الطلب ونشره للمعلمين.",
    reject: "رفض الطلب",
    confirmReject: "هل أنت متأكد من رفض هذا الطلب؟",
    rejectedOk: "تم رفض الطلب.",
    proposal: "الموعد المقترح",
    confirmBooking: "تأكيد الحجز",
    confirmBookingQ: "تأكيد هذا الحجز وإشعار ولي الأمر؟",
    bookingConfirmedOk: "تم تأكيد الحجز وإضافة إشعار لولي الأمر إلى قائمة الإرسال.",
    rejectProposal: "رفض الموعد المقترح",
    confirmRejectProposal: "رفض الموعد المقترح وإعادة الطلب إلى المعلم لاقتراح موعد آخر؟",
    proposalRejectedOk: "تم رفض الموعد المقترح.",
    cancelAny: "إلغاء",
    teachers: "إدارة المستخدمين والمعلمين",
    makeTeacher: "تعيين كمعلم",
    makeStudent: "تعيين كطالب",
    confirmRole: "تغيير دور هذا المستخدم؟",
    dialogConfirm: "تأكيد",
    dialogCancel: "إلغاء",
    dialogTitle: "Bit by Bit",
    roleChangedOk: "تم تغيير الدور.",
    wantsTeacher: "يريد أن يصبح معلمًا",
    roleStudent: "طالب",
    roleTeacher: "معلم",
    email: "البريد الإلكتروني",
    errPermission: "ليست لديك صلاحية تنفيذ هذا الإجراء.",
    errOffline: "يبدو أن الاتصال غير متاح حاليًا. تحقق من الإنترنت وحاول مرة أخرى.",
    errAuth: "انتهت جلستك. سجّل الدخول مرة أخرى.",
    errGeneric: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    statusLabels: {
      pending: "بانتظار مراجعة الإدارة",
      available: "متاح للمعلمين",
      claimed: "قبله معلم",
      proposed: "موعد مقترح بانتظار الإدارة",
      confirmed: "حصة مؤكدة",
      completed: "مكتمل",
      cancelled: "ملغي",
      rejected: "مرفوض",
    },
    subjects: {
      english: "اللغة الإنجليزية", arabic: "اللغة العربية", math: "الرياضيات",
      science: "العلوم", physics: "الفيزياء", chemistry: "الكيمياء",
      biology: "الأحياء", history: "التاريخ", geography: "الجغرافيا",
      french: "اللغة الفرنسية", german: "اللغة الألمانية", other: "مادة أخرى",
    },
    lessonTypes: { online: "أونلاين", in_person: "حضوري" },
    days: {
      Saturday: "السبت", Sunday: "الأحد", Monday: "الاثنين", Tuesday: "الثلاثاء",
      Wednesday: "الأربعاء", Thursday: "الخميس", Friday: "الجمعة",
    },
  },
  en: {
    title: "Private Tutoring Bookings",
    subtitle: "Track lesson requests and their status in one place.",
    loading: "Loading…",
    signedOut: "You need to sign in first to view private tutoring bookings.",
    signIn: "Sign in",
    retry: "Try again",
    refresh: "Refresh",
    noProfile: "There is no profile linked to your account yet, so the booking dashboard cannot be shown. Finish setting up your account, then come back here.",
    noRole: "Your account is not a student, teacher, or admin, so there is no dashboard to show here.",
    wantsTeacherNote: "You asked to join as a teacher; your request is awaiting admin approval.",
    tabStudent: "My requests",
    tabTeacher: "Teacher dashboard",
    tabAdmin: "Admin",
    newRequest: "New lesson request",
    myRequests: "My lesson requests",
    noStudentRequests: "No lesson requests yet. Start by requesting a new lesson.",
    cancelRequest: "Cancel request",
    confirmCancel: "Are you sure you want to cancel this request?",
    cancelledOk: "Request cancelled.",
    subject: "Subject",
    grade: "Grade",
    lessonType: "Lesson type",
    preferredDays: "Preferred days",
    preferredTime: "Preferred times",
    student: "Student",
    teacher: "Teacher",
    status: "Status",
    createdAt: "Requested on",
    notes: "Notes",
    guardian: "Guardian",
    guardianEmail: "Guardian email",
    guardianPhone: "Guardian phone",
    confirmedLesson: "Confirmed lesson",
    meetingLink: "Meeting link",
    joinLesson: "Join lesson",
    availableRequests: "Available requests",
    noAvailable: "No available requests match the filters right now.",
    accept: "Accept request",
    acceptedOk: "Request accepted. Now propose a lesson time and meeting link.",
    taken: "Another teacher already took this request.",
    myTeacherRequests: "My requests as a teacher",
    noTeacherRequests: "You have not accepted any requests yet.",
    proposeTitle: "Propose a lesson time",
    reviseTitle: "Revise proposed time",
    proposedAt: "Lesson date & time",
    propose: "Send proposal",
    revise: "Save revision",
    proposedOk: "Proposal sent; it is awaiting admin approval.",
    awaitingAdmin: "Awaiting admin approval of the proposed time.",
    invalidDate: "Choose a valid time in the future.",
    invalidLink: "Enter a valid Zoom or Google Meet link.",
    upcoming: "Lesson schedule",
    noUpcoming: "No confirmed lessons in your schedule yet.",
    complete: "Mark completed",
    confirmComplete: "Has this lesson actually taken place?",
    completedOk: "Lesson marked as completed.",
    allRequests: "All requests",
    noAdminRequests: "No requests match the filters.",
    search: "Search",
    searchPlaceholder: "Student, guardian, teacher…",
    allSubjects: "All subjects",
    allStatuses: "All statuses",
    allTeachers: "All teachers",
    gradeFilter: "Grade (text)",
    dateFilter: "Request date",
    approve: "Approve & publish to teachers",
    approvedOk: "Request approved and published to teachers.",
    reject: "Reject request",
    confirmReject: "Are you sure you want to reject this request?",
    rejectedOk: "Request rejected.",
    proposal: "Proposed time",
    confirmBooking: "Confirm booking",
    confirmBookingQ: "Confirm this booking and notify the guardian?",
    bookingConfirmedOk: "Booking confirmed; a guardian notification was queued for sending.",
    rejectProposal: "Reject proposed time",
    confirmRejectProposal: "Reject the proposed time and send the request back to the teacher?",
    proposalRejectedOk: "Proposed time rejected.",
    cancelAny: "Cancel",
    teachers: "Users & teachers",
    makeTeacher: "Make teacher",
    makeStudent: "Make student",
    confirmRole: "Change this user's role?",
    dialogConfirm: "Confirm",
    dialogCancel: "Cancel",
    dialogTitle: "Bit by Bit",
    roleChangedOk: "Role updated.",
    wantsTeacher: "Wants to become a teacher",
    roleStudent: "Student",
    roleTeacher: "Teacher",
    email: "Email",
    errPermission: "You do not have permission to do that.",
    errOffline: "You appear to be offline. Check your connection and try again.",
    errAuth: "Your session has ended. Please sign in again.",
    errGeneric: "Something went wrong. Please try again.",
    statusLabels: {
      pending: "Awaiting admin review",
      available: "Available to teachers",
      claimed: "Accepted by a teacher",
      proposed: "Time proposed, awaiting admin",
      confirmed: "Lesson confirmed",
      completed: "Completed",
      cancelled: "Cancelled",
      rejected: "Rejected",
    },
    subjects: {
      english: "English", arabic: "Arabic", math: "Mathematics",
      science: "Science", physics: "Physics", chemistry: "Chemistry",
      biology: "Biology", history: "History", geography: "Geography",
      french: "French", german: "German", other: "Other subject",
    },
    lessonTypes: { online: "Online", in_person: "In person" },
    days: {
      Saturday: "Saturday", Sunday: "Sunday", Monday: "Monday", Tuesday: "Tuesday",
      Wednesday: "Wednesday", Thursday: "Thursday", Friday: "Friday",
    },
  },
};

let lang = localStorage.getItem("bbb_tutor_lang") === "en" ? "en" : "ar";
const t = (key) => I18N[lang][key] ?? key;

const state = {
  user: null,
  profile: null,
  isAdmin: false,
  tabs: [],
  activeTab: null,
  student: null,
  teacher: null,
  admin: null,
  teacherFilters: { subject: "", grade: "", lessonType: "" },
  adminFilters: { search: "", subject: "", grade: "", status: "", teacher: "", date: "" },
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value.seconds === "number") return new Date(value.seconds * 1000);
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtDateTime(value) {
  const d = toDate(value);
  if (!d) return "—";
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
    dateStyle: "medium", timeStyle: "short",
  }).format(d);
}

function fmtDate(value) {
  const d = toDate(value);
  if (!d) return "—";
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB", {
    dateStyle: "medium",
  }).format(d);
}

function subjectLabel(v) { return I18N[lang].subjects[v] ?? String(v ?? "—"); }
function lessonTypeLabel(v) { return I18N[lang].lessonTypes[v] ?? String(v ?? "—"); }
function statusLabel(v) { return I18N[lang].statusLabels[v] ?? String(v ?? "—"); }
function daysLabel(days) {
  if (!Array.isArray(days) || !days.length) return "—";
  return days.map((d) => I18N[lang].days[d] ?? d).join(lang === "ar" ? "، " : ", ");
}

function safeHttpsUrl(value) {
  try {
    const u = new URL(String(value ?? ""));
    return u.protocol === "https:" ? u.href : null;
  } catch { return null; }
}

function isMeetingLink(value) {
  try {
    const u = new URL(String(value ?? "").trim());
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return host === "meet.google.com" || host === "zoom.us" || host.endsWith(".zoom.us");
  } catch { return false; }
}

function deriveStatus(priv, pub) {
  if (priv && (priv.status === "cancelled" || priv.status === "rejected")) return priv.status;
  if (pub && pub.status) return pub.status;
  return priv?.status ?? "pending";
}

function createdMs(doc) {
  return toDate(doc?.createdAt)?.getTime() ?? 0;
}

function friendlyError(err) {
  const code = String(err?.code ?? err?.message ?? "");
  if (code === "taken") return t("taken");
  if (code.includes("permission-denied")) return t("errPermission");
  if (code.includes("unavailable") || code.includes("network") || code.includes("offline")) return t("errOffline");
  if (code.includes("unauthenticated")) return t("errAuth");
  return t("errGeneric");
}

function showStatus(message, kind = "") {
  statusEl.textContent = message;
  statusEl.className = "status" + (kind ? " " + kind : "");
  statusEl.hidden = !message;
}

function snapDocs(snap) {
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

async function runAction(button, fn, successKey) {
  if (button) button.disabled = true;
  try {
    await fn();
    if (successKey) showStatus(t(successKey), "ok");
  } catch (err) {
    showStatus(friendlyError(err), "error");
    if (button) button.disabled = false;
    throw err;
  }
}

// ---------- Custom confirmation dialog (replaces native confirm) ----------

let dialogOpen = false;

function confirmDialog(message, { danger = false, confirmLabel = null } = {}) {
  if (dialogOpen) return Promise.resolve(false);
  dialogOpen = true;
  const previouslyFocused = document.activeElement;
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "dialog-backdrop";
    backdrop.innerHTML = `
      <div class="dialog-card${danger ? " danger" : ""}" role="alertdialog" aria-modal="true"
           aria-label="${esc(t("dialogTitle"))}" aria-describedby="dialogMessage">
        <div class="dialog-icon" aria-hidden="true">${danger
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 7v6"/><circle cx="12" cy="16.8" r=".4" fill="currentColor"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'}</div>
        <p class="dialog-message" id="dialogMessage"></p>
        <div class="dialog-actions">
          <button type="button" class="btn ghost dialog-cancel"></button>
          <button type="button" class="btn dialog-confirm${danger ? " danger" : ""}"></button>
        </div>
      </div>`;
    backdrop.querySelector(".dialog-message").textContent = message;
    const cancelBtn = backdrop.querySelector(".dialog-cancel");
    const confirmBtn = backdrop.querySelector(".dialog-confirm");
    cancelBtn.textContent = t("dialogCancel");
    confirmBtn.textContent = confirmLabel ?? t("dialogConfirm");
    document.body.appendChild(backdrop);
    document.body.classList.add("dialog-locked");
    requestAnimationFrame(() => backdrop.classList.add("show"));

    const close = (result) => {
      document.removeEventListener("keydown", onKey, true);
      backdrop.classList.remove("show");
      document.body.classList.remove("dialog-locked");
      setTimeout(() => backdrop.remove(), 180);
      dialogOpen = false;
      if (previouslyFocused?.isConnected) previouslyFocused.focus({ preventScroll: true });
      resolve(result);
    };
    const onKey = (event) => {
      if (event.key === "Escape") { event.preventDefault(); close(false); }
      if (event.key === "Tab") {
        const focusables = [cancelBtn, confirmBtn];
        const index = focusables.indexOf(document.activeElement);
        event.preventDefault();
        const next = event.shiftKey
          ? focusables[(index <= 0 ? focusables.length : index) - 1]
          : focusables[(index + 1) % focusables.length];
        next.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    backdrop.addEventListener("mousedown", (event) => {
      if (event.target === backdrop) close(false);
    });
    cancelBtn.addEventListener("click", () => close(false));
    confirmBtn.addEventListener("click", () => close(true));
    (danger ? cancelBtn : confirmBtn).focus({ preventScroll: true });
  });
}

// ---------- Shell / auth ----------

function applyLang() {
  document.documentElement.lang = lang === "ar" ? "ar-EG" : "en";
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("title") + " | Bit by Bit";
  document.getElementById("pageTitle").textContent = t("title");
  document.getElementById("pageSubtitle").textContent = t("subtitle");
  langToggle.textContent = lang === "ar" ? "EN" : "عربي";
}

langToggle.addEventListener("click", () => {
  lang = lang === "ar" ? "en" : "ar";
  localStorage.setItem("bbb_tutor_lang", lang);
  applyLang();
  showStatus("");
  render();
});

function stateCard(html) {
  view.innerHTML = `<section class="card state-card">${html}</section>`;
}

function render() {
  if (!state.user) {
    stateCard(`<p>${esc(t("signedOut"))}</p>
      <p><a class="btn" href="../?classic=1">${esc(t("signIn"))}</a></p>`);
    return;
  }
  if (!state.tabs.length) {
    const msg = state.profile ? t("noRole") : t("noProfile");
    const want = state.profile?.wantsTeacher ? `<p class="muted">${esc(t("wantsTeacherNote"))}</p>` : "";
    stateCard(`<p>${esc(msg)}</p>${want}
      <p><button type="button" class="btn ghost" data-action="retry">${esc(t("retry"))}</button></p>`);
    return;
  }
  const tabLabels = { student: t("tabStudent"), teacher: t("tabTeacher"), admin: t("tabAdmin") };
  view.innerHTML = `
    <nav class="tabs" role="tablist">
      ${state.tabs.map((tab) => `<button type="button" role="tab" class="tab"
        aria-selected="${tab === state.activeTab}" data-action="tab" data-tab="${tab}">${esc(tabLabels[tab])}</button>`).join("")}
    </nav>
    <div id="panel"><section class="card state-card"><p class="muted">${esc(t("loading"))}</p></section></div>`;
  renderPanel();
}

async function loadIdentity(user) {
  const [profileSnap, settingsSnap] = await Promise.all([
    F.getDoc(F.doc(db, "users", user.uid)),
    F.getDoc(F.doc(db, "settings", "app")).catch(() => null),
  ]);
  state.profile = profileSnap.exists() ? { id: profileSnap.id, ...profileSnap.data() } : null;
  state.isAdmin = !!settingsSnap?.exists() && settingsSnap.data().adminUid === user.uid;
  state.tabs = [];
  if (state.profile?.role === "student") state.tabs.push("student");
  if (state.profile?.role === "teacher") state.tabs.push("teacher");
  if (state.isAdmin) state.tabs.push("admin");
  if (!state.tabs.includes(state.activeTab)) state.activeTab = state.tabs[0] ?? null;
}

async function init(user) {
  state.user = user;
  state.student = state.teacher = state.admin = null;
  if (!user) { state.profile = null; state.isAdmin = false; state.tabs = []; render(); return; }
  stateCard(`<p class="muted">${esc(t("loading"))}</p>`);
  try {
    await loadIdentity(user);
    render();
  } catch (err) {
    stateCard(`<p>${esc(friendlyError(err))}</p>
      <p><button type="button" class="btn" data-action="retry">${esc(t("retry"))}</button></p>`);
  }
}

function panelEl() { return document.getElementById("panel"); }

function panelError(err) {
  const panel = panelEl();
  if (panel) panel.innerHTML = `<section class="card state-card"><p>${esc(friendlyError(err))}</p>
    <p><button type="button" class="btn" data-action="refresh">${esc(t("retry"))}</button></p></section>`;
}

async function renderPanel(forceReload = false) {
  const panel = panelEl();
  if (!panel) return;
  try {
    if (state.activeTab === "student") {
      if (!state.student || forceReload) await loadStudent();
      renderStudent();
    } else if (state.activeTab === "teacher") {
      if (!state.teacher || forceReload) await loadTeacher();
      renderTeacher();
    } else if (state.activeTab === "admin") {
      if (!state.admin || forceReload) await loadAdmin();
      renderAdmin();
    }
  } catch (err) {
    panelError(err);
  }
}

function metaItem(label, value) {
  return `<div><dt>${esc(label)}</dt><dd>${esc(value ?? "—")}</dd></div>`;
}

function requestMeta(req) {
  return `<dl class="meta">
    ${metaItem(t("subject"), subjectLabel(req.subject))}
    ${metaItem(t("grade"), req.grade)}
    ${metaItem(t("lessonType"), lessonTypeLabel(req.lessonType))}
    ${metaItem(t("preferredDays"), daysLabel(req.preferredDays))}
    ${metaItem(t("preferredTime"), req.preferredTime)}
    ${metaItem(t("createdAt"), fmtDate(req.createdAt))}
  </dl>`;
}

function confirmationBox(conf) {
  if (!conf || !["confirmed", "completed"].includes(conf.status)) return "";
  const url = safeHttpsUrl(conf.meetingLink);
  const link = url
    ? `<br><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t("joinLesson"))}</a>`
    : "";
  return `<div class="lesson-box"><strong>${esc(t("confirmedLesson"))}:</strong>
    ${esc(fmtDateTime(conf.lessonAt))}${conf.teacherName ? ` · ${esc(t("teacher"))}: ${esc(conf.teacherName)}` : ""}${link}</div>`;
}

// ---------- Student ----------

async function loadStudent() {
  const uid = state.user.uid;
  const [priv, pub, conf] = await Promise.all([
    F.getDocs(F.query(F.collection(db, "tutorRequestsPrivate"), F.where("uid", "==", uid))),
    F.getDocs(F.query(F.collection(db, "tutorRequestsPublic"), F.where("studentUid", "==", uid))),
    F.getDocs(F.query(F.collection(db, "tutorConfirmations"), F.where("studentUid", "==", uid))),
  ]);
  const byId = new Map();
  for (const p of snapDocs(priv)) byId.set(p.id, { id: p.id, priv: p, pub: null, conf: null });
  for (const p of snapDocs(pub)) {
    const entry = byId.get(p.id) ?? { id: p.id, priv: null, pub: null, conf: null };
    entry.pub = p;
    byId.set(p.id, entry);
  }
  for (const c of snapDocs(conf)) {
    const entry = byId.get(c.requestId) ?? { id: c.requestId, priv: null, pub: null, conf: null };
    entry.conf = c;
    byId.set(c.requestId, entry);
  }
  state.student = [...byId.values()].sort(
    (a, b) => createdMs(b.priv ?? b.pub) - createdMs(a.priv ?? a.pub));
}

function renderStudent() {
  const panel = panelEl();
  if (!panel) return;
  const cards = state.student.map(({ id, priv, pub, conf }) => {
    const req = priv ?? pub ?? {};
    const status = deriveStatus(priv, pub);
    const showTeacher = pub?.teacherName && ["claimed", "proposed", "confirmed", "completed"].includes(status);
    const canCancel = ["pending", "available", "claimed", "proposed"].includes(status);
    return `<article class="card">
      <div class="card-head"><h3>${esc(subjectLabel(req.subject))}</h3>
        <span class="badge ${esc(status)}">${esc(statusLabel(status))}</span></div>
      ${requestMeta(req)}
      ${showTeacher ? `<p>${esc(t("teacher"))}: <strong>${esc(pub.teacherName)}</strong></p>` : ""}
      ${confirmationBox(conf)}
      ${canCancel ? `<div class="actions"><button type="button" class="btn danger small-btn"
        data-action="student-cancel" data-id="${esc(id)}">${esc(t("cancelRequest"))}</button></div>` : ""}
    </article>`;
  }).join("");
  panel.innerHTML = `
    <div class="toolbar"><h2>${esc(t("myRequests"))}</h2><span class="spacer"></span>
      <button type="button" class="btn ghost small-btn" data-action="refresh">${esc(t("refresh"))}</button>
      <a class="btn small-btn" href="tutor.html?subject=english">${esc(t("newRequest"))}</a></div>
    ${cards || `<section class="card empty">${esc(t("noStudentRequests"))}</section>`}`;
}

async function studentCancel(id, button) {
  if (!(await confirmDialog(t("confirmCancel"), { danger: true }))) return;
  const entry = state.student.find((e) => e.id === id);
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    const patch = { status: "cancelled", updatedAt: F.serverTimestamp() };
    if (entry?.priv) batch.update(F.doc(db, "tutorRequestsPrivate", id), patch);
    if (entry?.pub) batch.update(F.doc(db, "tutorRequestsPublic", id), patch);
    await batch.commit();
  }, "cancelledOk");
  await renderPanel(true);
}

// ---------- Teacher ----------

async function loadTeacher() {
  const uid = state.user.uid;
  const [available, mine, conf, proposals] = await Promise.all([
    F.getDocs(F.query(F.collection(db, "tutorRequestsPublic"), F.where("status", "==", "available"))),
    F.getDocs(F.query(F.collection(db, "tutorRequestsPublic"), F.where("teacherUid", "==", uid))),
    F.getDocs(F.query(F.collection(db, "tutorConfirmations"), F.where("teacherUid", "==", uid))),
    F.getDocs(F.query(F.collection(db, "tutorProposals"), F.where("teacherUid", "==", uid))),
  ]);
  state.teacher = {
    available: snapDocs(available).sort((a, b) => createdMs(b) - createdMs(a)),
    mine: snapDocs(mine).sort((a, b) => createdMs(b) - createdMs(a)),
    confirmations: snapDocs(conf).sort(
      (a, b) => (toDate(a.lessonAt)?.getTime() ?? 0) - (toDate(b.lessonAt)?.getTime() ?? 0)),
    proposals: new Map(snapDocs(proposals).map((p) => [p.requestId, p])),
  };
}

function subjectOptions(values, selected, allKey) {
  const unique = [...new Set(values.filter(Boolean))].sort();
  return `<option value="">${esc(t(allKey))}</option>` + unique.map((v) =>
    `<option value="${esc(v)}" ${v === selected ? "selected" : ""}>${esc(subjectLabel(v))}</option>`).join("");
}

function lessonTypeOptions(selected) {
  return `<option value="">${esc(t("lessonType"))}</option>` +
    ["online", "in_person"].map((v) =>
      `<option value="${v}" ${v === selected ? "selected" : ""}>${esc(lessonTypeLabel(v))}</option>`).join("");
}

function toLocalInputValue(value) {
  const d = toDate(value);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function renderTeacher() {
  const panel = panelEl();
  if (!panel) return;
  const f = state.teacherFilters;
  const { available, mine, confirmations, proposals } = state.teacher;
  const filtered = available.filter((r) =>
    (!f.subject || r.subject === f.subject) &&
    (!f.lessonType || r.lessonType === f.lessonType) &&
    (!f.grade || String(r.grade ?? "").toLowerCase().includes(f.grade.toLowerCase())));

  const availableCards = filtered.map((r) => `<article class="card">
      <div class="card-head"><h3>${esc(r.studentName ?? "—")}</h3>
        <span class="badge ${esc(r.status)}">${esc(statusLabel(r.status))}</span></div>
      ${requestMeta(r)}
      <div class="actions"><button type="button" class="btn small-btn"
        data-action="teacher-accept" data-id="${esc(r.id)}">${esc(t("accept"))}</button></div>
    </article>`).join("");

  const mineCards = mine.map((r) => {
    const proposal = proposals.get(r.id);
    const canPropose = ["claimed", "proposed"].includes(r.status);
    const form = canPropose ? `<form class="propose-form" data-propose-form data-id="${esc(r.id)}">
        <label class="field">${esc(t("proposedAt"))}
          <input class="box" type="datetime-local" name="proposedAt" required
            value="${esc(toLocalInputValue(proposal?.proposedAt))}"></label>
        <label class="field">${esc(t("meetingLink"))}
          <input class="box" type="url" name="meetingLink" required dir="ltr"
            placeholder="https://meet.google.com/…" value="${esc(proposal?.meetingLink ?? "")}"></label>
        <button type="submit" class="btn small-btn">${esc(proposal ? t("revise") : t("propose"))}</button>
      </form>` : "";
    return `<article class="card">
      <div class="card-head"><h3>${esc(r.studentName ?? "—")}</h3>
        <span class="badge ${esc(r.status)}">${esc(statusLabel(r.status))}</span></div>
      ${requestMeta(r)}
      ${r.status === "proposed" ? `<p class="muted">${esc(t("awaitingAdmin"))}${
        proposal ? ` ${esc(t("proposal"))}: ${esc(fmtDateTime(proposal.proposedAt))}` : ""}</p>` : ""}
      ${form}
    </article>`;
  }).join("");

  const scheduleCards = confirmations.map((c) => `<article class="card">
      <div class="card-head"><h3>${esc(fmtDateTime(c.lessonAt))}</h3>
        <span class="badge ${esc(c.status)}">${esc(statusLabel(c.status))}</span></div>
      ${safeHttpsUrl(c.meetingLink)
        ? `<p><a href="${esc(safeHttpsUrl(c.meetingLink))}" target="_blank" rel="noopener noreferrer">${esc(t("joinLesson"))}</a></p>` : ""}
      ${c.status === "confirmed" ? `<div class="actions"><button type="button" class="btn small-btn"
        data-action="teacher-complete" data-id="${esc(c.id)}" data-request="${esc(c.requestId)}">${esc(t("complete"))}</button></div>` : ""}
    </article>`).join("");

  panel.innerHTML = `
    <div class="toolbar"><h2>${esc(t("availableRequests"))}</h2><span class="spacer"></span>
      <button type="button" class="btn ghost small-btn" data-action="refresh">${esc(t("refresh"))}</button></div>
    <div class="filters">
      <label class="field">${esc(t("subject"))}
        <select class="box" data-filter="teacher-subject">${subjectOptions(available.map((r) => r.subject), f.subject, "allSubjects")}</select></label>
      <label class="field">${esc(t("gradeFilter"))}
        <input class="box" type="text" data-filter="teacher-grade" value="${esc(f.grade)}"></label>
      <label class="field">${esc(t("lessonType"))}
        <select class="box" data-filter="teacher-lessonType">${lessonTypeOptions(f.lessonType)}</select></label>
    </div>
    <div id="teacherAvailable">${availableCards || `<section class="card empty">${esc(t("noAvailable"))}</section>`}</div>
    <h2 class="section-title">${esc(t("myTeacherRequests"))}</h2>
    ${mineCards || `<section class="card empty">${esc(t("noTeacherRequests"))}</section>`}
    <h2 class="section-title">${esc(t("upcoming"))}</h2>
    ${scheduleCards || `<section class="card empty">${esc(t("noUpcoming"))}</section>`}`;
}

async function teacherAccept(id, button) {
  try {
    await runAction(button, async () => {
      const ref = F.doc(db, "tutorRequestsPublic", id);
      await F.runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists() || snap.data().status !== "available") throw new Error("taken");
        tx.update(ref, {
          status: "claimed",
          teacherUid: state.user.uid,
          teacherName: state.profile?.name ?? "",
          claimedAt: F.serverTimestamp(),
          updatedAt: F.serverTimestamp(),
        });
      });
    }, "acceptedOk");
  } finally {
    // Refresh either way: on "taken" the stale card must disappear.
    await renderPanel(true);
  }
}

async function teacherPropose(id, form) {
  const button = form.querySelector("button[type=submit]");
  const when = new Date(form.elements.proposedAt.value);
  const meetingLink = form.elements.meetingLink.value.trim();
  if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
    showStatus(t("invalidDate"), "error");
    return;
  }
  if (!isMeetingLink(meetingLink)) {
    showStatus(t("invalidLink"), "error");
    return;
  }
  await runAction(button, async () => {
    // Proposal id = request id: one live proposal per request, easy to revise.
    // Decide create-vs-update from the already-loaded teacher state, NOT
    // getDoc: the security rules read resource.data.teacherUid, which
    // errors (permission-denied) when the proposal doc does not exist yet,
    // so a getDoc existence check can never succeed for a first proposal.
    const proposalRef = F.doc(db, "tutorProposals", id);
    const existing = state.teacher?.proposals?.get(id);
    const batch = F.writeBatch(db);
    if (existing) {
      batch.update(proposalRef, {
        proposedAt: F.Timestamp.fromDate(when),
        meetingLink,
        status: "proposed",
        updatedAt: F.serverTimestamp(),
      });
    } else {
      batch.set(proposalRef, {
        requestId: id,
        teacherUid: state.user.uid,
        teacherName: state.profile?.name ?? "",
        proposedAt: F.Timestamp.fromDate(when),
        meetingLink,
        status: "proposed",
        createdAt: F.serverTimestamp(),
        updatedAt: F.serverTimestamp(),
      });
    }
    batch.update(F.doc(db, "tutorRequestsPublic", id), {
      status: "proposed",
      updatedAt: F.serverTimestamp(),
    });
    await batch.commit();
  }, "proposedOk");
  await renderPanel(true);
}

async function teacherComplete(confirmationId, requestId, button) {
  if (!(await confirmDialog(t("confirmComplete")))) return;
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    batch.update(F.doc(db, "tutorConfirmations", confirmationId), {
      status: "completed", updatedAt: F.serverTimestamp(),
    });
    batch.update(F.doc(db, "tutorRequestsPublic", requestId), {
      status: "completed", completedAt: F.serverTimestamp(), updatedAt: F.serverTimestamp(),
    });
    await batch.commit();
  }, "completedOk");
  await renderPanel(true);
}

// ---------- Admin ----------

async function loadAdmin() {
  const [priv, pub, proposals, confirmations, users] = await Promise.all([
    F.getDocs(F.collection(db, "tutorRequestsPrivate")),
    F.getDocs(F.collection(db, "tutorRequestsPublic")),
    F.getDocs(F.collection(db, "tutorProposals")),
    F.getDocs(F.collection(db, "tutorConfirmations")),
    F.getDocs(F.collection(db, "users")),
  ]);
  const byId = new Map();
  const entryFor = (id) => {
    if (!byId.has(id)) byId.set(id, { id, priv: null, pub: null, proposal: null, conf: null });
    return byId.get(id);
  };
  for (const p of snapDocs(priv)) entryFor(p.id).priv = p;
  for (const p of snapDocs(pub)) entryFor(p.id).pub = p;
  for (const p of snapDocs(proposals)) {
    const entry = entryFor(p.requestId);
    if (!entry.proposal || createdMs(p) > createdMs(entry.proposal)) entry.proposal = p;
  }
  for (const c of snapDocs(confirmations)) entryFor(c.requestId).conf = c;
  state.admin = {
    requests: [...byId.values()].sort(
      (a, b) => createdMs(b.priv ?? b.pub) - createdMs(a.priv ?? a.pub)),
    users: snapDocs(users).sort((a, b) =>
      Number(b.wantsTeacher === true && b.role !== "teacher") -
        Number(a.wantsTeacher === true && a.role !== "teacher") ||
      String(a.name ?? "").localeCompare(String(b.name ?? ""))),
  };
}

function adminFiltered() {
  const f = state.adminFilters;
  const q = f.search.trim().toLowerCase();
  return state.admin.requests.filter(({ priv, pub }) => {
    const req = priv ?? pub ?? {};
    const status = deriveStatus(priv, pub);
    if (f.subject && req.subject !== f.subject) return false;
    if (f.status && status !== f.status) return false;
    if (f.grade && !String(req.grade ?? "").toLowerCase().includes(f.grade.toLowerCase())) return false;
    if (f.teacher && pub?.teacherUid !== f.teacher) return false;
    if (f.date) {
      const d = toDate(req.createdAt);
      if (!d) return false;
      const pad = (n) => String(n).padStart(2, "0");
      if (`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` !== f.date) return false;
    }
    if (q) {
      const haystack = [req.studentName, req.grade, subjectLabel(req.subject), req.subject,
        priv?.guardianName, priv?.guardianEmail, priv?.guardianPhone, pub?.teacherName]
        .join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function adminRequestCard({ id, priv, pub, proposal, conf }) {
  const req = priv ?? pub ?? {};
  const status = deriveStatus(priv, pub);
  const actions = [];
  if (status === "pending" && priv) {
    actions.push(`<button type="button" class="btn small-btn" data-action="admin-approve" data-id="${esc(id)}">${esc(t("approve"))}</button>`);
    actions.push(`<button type="button" class="btn danger small-btn" data-action="admin-reject" data-id="${esc(id)}">${esc(t("reject"))}</button>`);
  }
  if (status === "proposed" && proposal) {
    actions.push(`<button type="button" class="btn small-btn" data-action="admin-confirm" data-id="${esc(id)}">${esc(t("confirmBooking"))}</button>`);
    actions.push(`<button type="button" class="btn ghost small-btn" data-action="admin-reject-proposal" data-id="${esc(id)}">${esc(t("rejectProposal"))}</button>`);
  }
  if (status === "confirmed") {
    actions.push(`<button type="button" class="btn small-btn" data-action="admin-complete" data-id="${esc(id)}">${esc(t("complete"))}</button>`);
  }
  if (!["completed", "cancelled", "rejected"].includes(status)) {
    actions.push(`<button type="button" class="btn danger small-btn" data-action="admin-cancel" data-id="${esc(id)}">${esc(t("cancelAny"))}</button>`);
  }
  const proposalUrl = proposal ? safeHttpsUrl(proposal.meetingLink) : null;
  return `<article class="card">
    <div class="card-head"><h3>${esc(req.studentName ?? "—")}</h3>
      <span class="badge ${esc(status)}">${esc(statusLabel(status))}</span></div>
    ${requestMeta(req)}
    ${pub?.teacherName ? `<p>${esc(t("teacher"))}: <strong>${esc(pub.teacherName)}</strong></p>` : ""}
    ${proposal && ["claimed", "proposed"].includes(status)
      ? `<p>${esc(t("proposal"))}: ${esc(fmtDateTime(proposal.proposedAt))}${
          proposalUrl ? ` · <a href="${esc(proposalUrl)}" target="_blank" rel="noopener noreferrer">${esc(t("meetingLink"))}</a>` : ""}</p>` : ""}
    ${confirmationBox(conf)}
    ${priv ? `<div class="guardian-box"><dl class="meta">
      ${metaItem(t("guardian"), priv.guardianName)}
      ${metaItem(t("guardianEmail"), priv.guardianEmail)}
      ${metaItem(t("guardianPhone"), priv.guardianPhone)}
      ${priv.notes ? metaItem(t("notes"), priv.notes) : ""}
    </dl></div>` : ""}
    ${actions.length ? `<div class="actions">${actions.join("")}</div>` : ""}
  </article>`;
}

function renderAdmin() {
  const panel = panelEl();
  if (!panel) return;
  const f = state.adminFilters;
  const { requests, users } = state.admin;
  const statuses = ["pending", "available", "claimed", "proposed", "confirmed", "completed", "cancelled", "rejected"];
  const teachers = [...new Map(requests
    .filter((r) => r.pub?.teacherUid)
    .map((r) => [r.pub.teacherUid, r.pub.teacherName || r.pub.teacherUid])).entries()];

  const userCards = users.map((u) => {
    const wants = u.wantsTeacher === true && u.role !== "teacher";
    return `<article class="card user-row ${wants ? "wants" : ""}">
      <div class="who"><strong>${esc(u.name ?? "—")}</strong>
        <span class="badge">${esc(u.role === "teacher" ? t("roleTeacher") : t("roleStudent"))}</span>
        ${wants ? `<span class="badge want">${esc(t("wantsTeacher"))}</span>` : ""}
        <div class="muted small">${esc(t("email"))}: ${esc(u.email ?? "—")}</div></div>
      <button type="button" class="btn ghost small-btn" data-action="admin-toggle-role"
        data-id="${esc(u.id)}" data-role="${esc(u.role ?? "student")}">${
        esc(u.role === "teacher" ? t("makeStudent") : t("makeTeacher"))}</button>
    </article>`;
  }).join("");

  panel.innerHTML = `
    <div class="toolbar"><h2>${esc(t("allRequests"))}</h2><span class="spacer"></span>
      <button type="button" class="btn ghost small-btn" data-action="refresh">${esc(t("refresh"))}</button></div>
    <div class="filters">
      <label class="field">${esc(t("search"))}
        <input class="box" type="search" data-filter="admin-search" value="${esc(f.search)}"
          placeholder="${esc(t("searchPlaceholder"))}"></label>
      <label class="field">${esc(t("subject"))}
        <select class="box" data-filter="admin-subject">${
          subjectOptions(requests.map((r) => (r.priv ?? r.pub)?.subject), f.subject, "allSubjects")}</select></label>
      <label class="field">${esc(t("gradeFilter"))}
        <input class="box" type="text" data-filter="admin-grade" value="${esc(f.grade)}"></label>
      <label class="field">${esc(t("status"))}
        <select class="box" data-filter="admin-status"><option value="">${esc(t("allStatuses"))}</option>${
          statuses.map((s) => `<option value="${s}" ${s === f.status ? "selected" : ""}>${esc(statusLabel(s))}</option>`).join("")}</select></label>
      <label class="field">${esc(t("teacher"))}
        <select class="box" data-filter="admin-teacher"><option value="">${esc(t("allTeachers"))}</option>${
          teachers.map(([uid, name]) => `<option value="${esc(uid)}" ${uid === f.teacher ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>
      <label class="field">${esc(t("dateFilter"))}
        <input class="box" type="date" data-filter="admin-date" value="${esc(f.date)}"></label>
    </div>
    <div id="adminRequests"></div>
    <h2 class="section-title">${esc(t("teachers"))}</h2>
    ${userCards || `<section class="card empty">—</section>`}`;
  renderAdminRequests();
}

function renderAdminRequests() {
  const container = document.getElementById("adminRequests");
  if (!container) return;
  const list = adminFiltered();
  container.innerHTML = list.length
    ? list.map(adminRequestCard).join("")
    : `<section class="card empty">${esc(t("noAdminRequests"))}</section>`;
}

function adminEntry(id) {
  return state.admin.requests.find((r) => r.id === id);
}

async function adminApprove(id, button) {
  const { priv } = adminEntry(id);
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    batch.set(F.doc(db, "tutorRequestsPublic", id), {
      studentUid: priv.uid,
      studentName: priv.studentName ?? "",
      grade: priv.grade ?? "",
      subject: priv.subject ?? "",
      lessonType: priv.lessonType ?? "",
      preferredDays: Array.isArray(priv.preferredDays) ? priv.preferredDays : [],
      preferredTime: priv.preferredTime ?? "",
      status: "available",
      teacherUid: null,
      teacherName: null,
      claimedAt: null,
      completedAt: null,
      createdAt: F.serverTimestamp(),
      updatedAt: F.serverTimestamp(),
    });
    batch.update(F.doc(db, "tutorRequestsPrivate", id), {
      status: "available", updatedAt: F.serverTimestamp(),
    });
    await batch.commit();
  }, "approvedOk");
  await renderPanel(true);
}

async function adminReject(id, button) {
  if (!(await confirmDialog(t("confirmReject"), { danger: true }))) return;
  await runAction(button, async () => {
    await F.updateDoc(F.doc(db, "tutorRequestsPrivate", id), {
      status: "rejected", updatedAt: F.serverTimestamp(),
    });
  }, "rejectedOk");
  await renderPanel(true);
}

async function adminConfirm(id, button) {
  if (!(await confirmDialog(t("confirmBookingQ"), { confirmLabel: t("confirmBooking") }))) return;
  const { priv, pub, proposal } = adminEntry(id);
  const teacherUid = pub?.teacherUid ?? proposal.teacherUid;
  const teacherName = pub?.teacherName ?? proposal.teacherName ?? "";
  const studentUid = pub?.studentUid ?? priv?.uid ?? "";
  const studentName = pub?.studentName ?? priv?.studentName ?? "";
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    // Confirmation id = request id: exactly one confirmation per request.
    batch.set(F.doc(db, "tutorConfirmations", id), {
      requestId: id,
      studentUid,
      teacherUid,
      teacherName,
      lessonAt: proposal.proposedAt,
      meetingLink: proposal.meetingLink,
      status: "confirmed",
      createdAt: F.serverTimestamp(),
      updatedAt: F.serverTimestamp(),
    });
    batch.update(F.doc(db, "tutorProposals", proposal.id), {
      status: "confirmed", updatedAt: F.serverTimestamp(),
    });
    if (pub) batch.update(F.doc(db, "tutorRequestsPublic", id), {
      status: "confirmed", updatedAt: F.serverTimestamp(),
    });
    if (priv) batch.update(F.doc(db, "tutorRequestsPrivate", id), {
      status: "confirmed", updatedAt: F.serverTimestamp(),
    });
    batch.set(F.doc(F.collection(db, "tutorNotifications")), {
      type: "guardian_lesson_confirmed",
      requestId: id,
      guardianEmail: priv?.guardianEmail ?? "",
      studentName,
      teacherName,
      lessonAt: proposal.proposedAt,
      meetingLink: proposal.meetingLink,
      status: "pending_send",
      createdAt: F.serverTimestamp(),
      updatedAt: F.serverTimestamp(),
    });
    await batch.commit();
  }, "bookingConfirmedOk");
  await renderPanel(true);
}

async function adminRejectProposal(id, button) {
  if (!(await confirmDialog(t("confirmRejectProposal"), { danger: true }))) return;
  const { priv, pub, proposal } = adminEntry(id);
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    batch.update(F.doc(db, "tutorProposals", proposal.id), {
      status: "rejected", updatedAt: F.serverTimestamp(),
    });
    if (pub) batch.update(F.doc(db, "tutorRequestsPublic", id), {
      status: "claimed", updatedAt: F.serverTimestamp(),
    });
    if (priv) batch.update(F.doc(db, "tutorRequestsPrivate", id), {
      status: "claimed", updatedAt: F.serverTimestamp(),
    });
    await batch.commit();
  }, "proposalRejectedOk");
  await renderPanel(true);
}

async function adminCancel(id, button) {
  if (!(await confirmDialog(t("confirmCancel"), { danger: true }))) return;
  const { priv, pub, conf } = adminEntry(id);
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    const patch = { status: "cancelled", updatedAt: F.serverTimestamp() };
    if (priv) batch.update(F.doc(db, "tutorRequestsPrivate", id), patch);
    if (pub) batch.update(F.doc(db, "tutorRequestsPublic", id), patch);
    if (conf && conf.status === "confirmed") {
      batch.update(F.doc(db, "tutorConfirmations", conf.id), patch);
    }
    await batch.commit();
  }, "cancelledOk");
  await renderPanel(true);
}

async function adminComplete(id, button) {
  if (!(await confirmDialog(t("confirmComplete")))) return;
  const { priv, pub, conf } = adminEntry(id);
  await runAction(button, async () => {
    const batch = F.writeBatch(db);
    if (conf) batch.update(F.doc(db, "tutorConfirmations", conf.id), {
      status: "completed", updatedAt: F.serverTimestamp(),
    });
    if (pub) batch.update(F.doc(db, "tutorRequestsPublic", id), {
      status: "completed", completedAt: F.serverTimestamp(), updatedAt: F.serverTimestamp(),
    });
    if (priv) batch.update(F.doc(db, "tutorRequestsPrivate", id), {
      status: "completed", updatedAt: F.serverTimestamp(),
    });
    await batch.commit();
  }, "completedOk");
  await renderPanel(true);
}

async function adminToggleRole(uid, currentRole, button) {
  if (!(await confirmDialog(t("confirmRole")))) return;
  await runAction(button, async () => {
    await F.updateDoc(F.doc(db, "users", uid), {
      role: currentRole === "teacher" ? "student" : "teacher",
    });
  }, "roleChangedOk");
  await renderPanel(true);
}

// ---------- Events / boot ----------

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  const { action, id, tab, role, request } = button.dataset;
  const guard = (promise) => promise.catch(() => { /* already reported */ });
  if (action === "tab") {
    state.activeTab = tab;
    showStatus("");
    render();
  } else if (action === "retry") {
    guard(init(state.user));
  } else if (action === "refresh") {
    guard(renderPanel(true));
  } else if (action === "student-cancel") {
    guard(studentCancel(id, button));
  } else if (action === "teacher-accept") {
    guard(teacherAccept(id, button));
  } else if (action === "teacher-complete") {
    guard(teacherComplete(id, request, button));
  } else if (action === "admin-approve") {
    guard(adminApprove(id, button));
  } else if (action === "admin-reject") {
    guard(adminReject(id, button));
  } else if (action === "admin-confirm") {
    guard(adminConfirm(id, button));
  } else if (action === "admin-reject-proposal") {
    guard(adminRejectProposal(id, button));
  } else if (action === "admin-cancel") {
    guard(adminCancel(id, button));
  } else if (action === "admin-complete") {
    guard(adminComplete(id, button));
  } else if (action === "admin-toggle-role") {
    guard(adminToggleRole(id, role, button));
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-propose-form]");
  if (!form) return;
  event.preventDefault();
  teacherPropose(form.dataset.id, form).catch(() => { /* already reported */ });
});

document.addEventListener("input", (event) => {
  const el = event.target.closest("[data-filter]");
  if (!el) return;
  const [scope, key] = el.dataset.filter.split(/-(.+)/);
  if (scope === "teacher") {
    state.teacherFilters[key] = el.value;
    // Re-render only the list so the filter input keeps focus.
    const { available } = state.teacher;
    const f = state.teacherFilters;
    const filtered = available.filter((r) =>
      (!f.subject || r.subject === f.subject) &&
      (!f.lessonType || r.lessonType === f.lessonType) &&
      (!f.grade || String(r.grade ?? "").toLowerCase().includes(f.grade.toLowerCase())));
    const container = document.getElementById("teacherAvailable");
    if (container) {
      container.innerHTML = filtered.length ? filtered.map((r) => `<article class="card">
        <div class="card-head"><h3>${esc(r.studentName ?? "—")}</h3>
          <span class="badge ${esc(r.status)}">${esc(statusLabel(r.status))}</span></div>
        ${requestMeta(r)}
        <div class="actions"><button type="button" class="btn small-btn"
          data-action="teacher-accept" data-id="${esc(r.id)}">${esc(t("accept"))}</button></div>
      </article>`).join("") : `<section class="card empty">${esc(t("noAvailable"))}</section>`;
    }
  } else if (scope === "admin") {
    state.adminFilters[key] = el.value;
    renderAdminRequests();
  }
});

applyLang();
F.onAuthStateChanged(auth, (user) => { init(user); });
