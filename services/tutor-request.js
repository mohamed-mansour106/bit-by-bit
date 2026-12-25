// Student private-tutoring request form (services/tutor.html).
// Writes ONLY to tutorRequestsPrivate. Guardian data lives there and is
// readable by the owning student and the admin only (Firestore Rules);
// teachers only ever see the separate tutorRequestsPublic document that
// the admin creates after approving a request.
import * as F from "../fb.js";

const { auth, db } = F;

const form = document.getElementById("tutorRequestForm");
const message = document.getElementById("tutorRequestMessage");
const submitButton = document.getElementById("submitTutorRequest");

const ACTIVE_STATUSES = ["pending", "available", "claimed", "proposed", "confirmed"];

function show(text, isError = false) {
  if (!message) return;
  message.textContent = text;
  message.style.color = isError ? "#a8294b" : "#174b38";
  message.style.fontWeight = "700";
}

if (form) {
  F.onAuthStateChanged(auth, (user) => {
    if (!user) {
      submitButton.disabled = true;
      show("يجب تسجيل الدخول أولاً لإرسال طلب الحصة.", true);
      return;
    }
    submitButton.disabled = false;
    show("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      show("سجل الدخول أولاً ثم حاول مرة أخرى.", true);
      return;
    }

    const data = new FormData(form);
    const preferredDays = data.getAll("preferredDays");
    if (preferredDays.length === 0) {
      show("اختر يومًا مناسبًا واحدًا على الأقل.", true);
      return;
    }

    const request = {
      uid: user.uid,
      studentName: String(data.get("studentName") || "").trim(),
      grade: String(data.get("grade") || "").trim(),
      guardianName: String(data.get("guardianName") || "").trim(),
      guardianEmail: String(data.get("guardianEmail") || "").trim().toLowerCase(),
      guardianPhone: String(data.get("guardianPhone") || "").trim(),
      subject: String(data.get("subject") || ""),
      lessonType: String(data.get("lessonType") || ""),
      preferredDays,
      preferredTime: String(data.get("preferredTime") || "").trim(),
      notes: String(data.get("notes") || "").trim(),
      status: "pending",
      createdAt: F.serverTimestamp(),
      updatedAt: F.serverTimestamp(),
    };

    if (
      !request.studentName || !request.grade || !request.guardianName ||
      !request.guardianEmail || !request.guardianPhone || !request.subject || !request.lessonType ||
      !request.preferredTime
    ) {
      show("من فضلك أكمل جميع البيانات المطلوبة.", true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.guardianEmail)) {
      show("من فضلك أدخل بريدًا إلكترونيًا صحيحًا لولي الأمر.", true);
      return;
    }

    const originalLabel = submitButton.textContent;
    try {
      submitButton.disabled = true;
      submitButton.textContent = "جارٍ إرسال الطلب...";

      // Prevent duplicate active requests for the same subject. The rules
      // only let a student list their own requests, so this query is safe.
      const mine = await F.getDocsFromServer(
        F.query(F.collection(db, "tutorRequestsPrivate"), F.where("uid", "==", user.uid))
      );
      const duplicate = mine.docs.some((d) => {
        const r = d.data();
        return r.subject === request.subject && ACTIVE_STATUSES.includes(r.status);
      });
      if (duplicate) {
        show("لديك طلب نشط بالفعل لهذه المادة. تابع حالته من صفحة طلباتي بدل إرسال طلب مكرر.", true);
        return;
      }

      await F.addDoc(F.collection(db, "tutorRequestsPrivate"), request);
      form.reset();
      show("تم إرسال طلبك بنجاح. الطلب الآن في انتظار مراجعة الإدارة، ويمكنك متابعته من صفحة «طلباتي ولوحة الحجز».");
    } catch (error) {
      console.error("Tutor request error:", error);
      if (error && error.code === "permission-denied") {
        show("لا يمكن إرسال الطلب بهذا الحساب. تأكد أن حسابك مسجل كطالب ثم حاول مرة أخرى.", true);
      } else if (error && (error.code === "unavailable" || !navigator.onLine)) {
        show("الاتصال ضعيف الآن. لم يتم إرسال الطلب، حاول مرة أخرى عند تحسن الاتصال.", true);
      } else {
        show("حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى.", true);
      }
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalLabel;
    }
  });
}
