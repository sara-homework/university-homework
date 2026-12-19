// ================== الإعدادات ==================
window.APP_CONFIG = {

  /* ---------- محل الدونات (الواجهة اللي الكل بيشوفها) ---------- */
  shopName: "دونات الصباح",
  currency: "د.أ",
  deliveryFee: 1,          // سعر التوصيل
  freeDeliveryOver: 10,    // التوصيل مجاني فوق هالمبلغ

  /* ---------- الباب السري ---------- */
  // لما حدا يكتب الرقم السري بخانة "رقم الموبايل" بالسلة ويكبس "تأكيد الطلب"، بيفتح الشات.
  // الرقم مش مكتوب هون، مكتوب بشكل مشفّر بس.
  // لتغيّره: افتح make-code.html على جهازك واعمل كود جديد والصقه هون.
  secretPhoneHash: "6c68aa78048718ec2818d3042edaed4ef9841ddd1a7e9b9f6ddad333cada9ff6",

  /* ---------- الشات ---------- */
  chatTitle: "asu",
  members: [
    { id: "lara", name: "Lara", color: "#ec4899" },
    { id: "nour", name: "Nour", color: "#8b5cf6" },
    { id: "sara", name: "Sara", color: "#14b8a6" },
  ],

  // تسجيل الدخول: اسم المستخدم (lara / nour / sara) وكلمة السر.
  // Firebase بدو كلمة سر 6 أحرف على الأقل، فالموقع بيزيد هالكلمة ورا كلمة السر.
  // يعني كلمة السر 0606 بتكون بـ Firebase: 0606-asu
  passwordSuffix: "-asu",

  // للاختبار بس: إذا true والـ Firebase مش مربوط، الشات بيشتغل على جهازك لحالو ورسائلو بتنمسح.
  demoMode: false,

  // إذا true: لما تطلعي من التاب أو تصغّري المتصفح، الشات بيتسكّر وبيرجع محل الدونات
  hideWhenLeaving: true,

  // لا تغيّروها بعد ما تعملو الحسابات (الحسابات بتكون lara@chat.local وهيك)
  loginDomain: "chat.local",

  /* ---------- Firebase ---------- */
  // الصقو هون الإعدادات من Firebase (الخطوة 2 بالدليل).
  // طول ما هي PASTE، الشات بيقلك إنو لسا مش مربوط.
  firebase: {
    apiKey: "AIzaSyCTMMy0ZC6N4Ix4XTApcwoVqfR9yPiGe2o",
    authDomain: "donuts-site.firebaseapp.com",
    projectId: "donuts-site",
    storageBucket: "donuts-site.firebasestorage.app",
    messagingSenderId: "526573268090",
    appId: "1:526573268090:web:012197f2ba4c42fefc5fc3"
  }
};
