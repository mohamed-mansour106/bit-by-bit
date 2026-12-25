import * as F from "../fb.js";

const { auth, db } = F;

const form = document.getElementById("tutorRequestForm");
const message = document.getElementById("tutorRequestMessage");
const submitButton = document.getElementById("submitTutorRequest");

if (form) {
  F.onAuthStateChanged(auth, (user) => {
    if (!user) {
      submitButton.disabled = true;
      message.textContent = "يجب تسجيل الدخول أولاً لإرسال طلب الحصة.";
      return;
    }

    submitButton.disabled = false;
    message.textContent = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user) {
      message.textContent = "سجل الدخول أولاً ثم حاول مرة أخرى.";
      return;
    }

    const data = new FormData(form);

    const preferredDays = data.getAll("preferredDays");

    if (preferredDays.length === 0) {
      message.textContent = "اختر يومًا مناسبًا واحدًا على الأقل.";
      return;
    }

    const request = {
      uid: user.uid,

      studentName: String(data.get("studentName")).trim(),
      grade: String(data.get("grade")).trim(),

      guardianName: String(data.get("guardianName")).trim(),
      guardianEmail: String(data.get("guardianEmail")).trim().toLowerCase(),
      guardianPhone: String(data.get("guardianPhone") || "").trim(),

      subject: String(data.get("subject")),
      lessonType: String(data.get("lessonType")),

      preferredDays,
      preferredTime: String(data.get("preferredTime")).trim(),
      notes: String(data.get("notes") || "").trim(),

      status: "pending",
      createdAt: F.serverTimestamp()
    };

    if (
      !request.studentName ||
      !request.grade ||
      !request.guardianName ||
      !request.guardianEmail ||
      !request.subject ||
      !request.lessonType ||
      !request.preferredTime
    ) {
      message.textContent = "من فضلك أكمل جميع البيانات المطلوبة.";
      return;
    }

    try {
      submitButton.disabled = true;
      submitButton.textContent = "جارٍ إرسال الطلب...";

      await F.addDoc(
        F.collection(db, "tutorRequestsPrivate"),
        request
      );

      form.reset();

      message.textContent =
        "تم إرسال طلبك بنجاح. الطلب الآن في انتظار مراجعة الإدارة.";

    } catch (error) {
      console.error("Tutor request error:", error);

      message.textContent =
        "حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى.";

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "إرسال طلب الحصة";
    }
  });
}
