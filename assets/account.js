// The private group chat. Loaded only after the secret phone number is entered.
import { EMOJI, QUICK } from "./emoji.js";

const CFG = window.APP_CONFIG || {};
const MEMBERS = CFG.members || [];
const TITLE = CFG.chatTitle || "asu";
const NOW = "__now__";
const PAGE = 150;

/* ---------------- icons ---------------- */
const P = {
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  react: '<path d="M22 11v1a10 10 0 1 1-9-10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/><path d="M16 5h6M19 2v6"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  reply: '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checks: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  del: '<path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6M12 9l6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/>',
  plug: '<path d="M12 22v-5"/><path d="M9 8V2M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  recent: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
};
const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const member = id => MEMBERS.find(m => m.id === id) || { id, name: id || "?", color: "#8a8fa3" };
const coarse = matchMedia("(pointer: coarse)").matches;

/* ---------------- state ---------------- */
const imgCache = new Map();
const S = {
  backend: null, me: null, msgs: [], limit: PAGE, presence: {}, replyTo: null,
  visible: false, unseen: 0, loadedOnce: false, lastCreated: 0, myLastRead: 0,
  unsubMsgs: null, unsubPres: null, timers: [], keepFromBottom: false,
  emojiMode: null, typingKey: "", lastTypingWrite: 0, rows: new Map(), busy: false,
};
let R = null;

/* =====================================================
   Public API
   ===================================================== */
export async function open() {
  await ensureUI();
  R.root.classList.add("on");
  document.documentElement.classList.add("asu-open");
  S.visible = true;
  if (!S.backend) {
    if (!configured() && !CFG.demoMode) return showSetup();
    setView("loading");
    try {
      S.backend = configured() ? await firebaseBackend() : demoBackend();
    } catch (e) {
      console.error(e);
      S.backend = null;
      return showFatal("ما قدرنا نتصل. تأكدي من الإنترنت وجربي مرة تانية.");
    }
    S.backend.onAuth(onAuth);
  } else if (S.me) {
    onShow();
  } else {
    showLogin();
  }
}

export function lock() {
  if (!R) return;
  S.visible = false;
  closeLayer();
  toggleEmoji(false);
  R.root.classList.remove("on");
  document.documentElement.classList.remove("asu-open");
  if (document.activeElement && R.root.contains(document.activeElement)) document.activeElement.blur();
  if (S.me) S.backend.setPresence({ active: false, lastSeen: NOW, typingUntil: 0 });
}

function configured() {
  const f = CFG.firebase;
  return !!(f && f.apiKey && !String(f.apiKey).startsWith("PASTE"));
}

/* =====================================================
   UI skeleton
   ===================================================== */
async function ensureUI() {
  if (R) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./ui.css", import.meta.url).href;
  const loaded = new Promise(res => { link.onload = res; link.onerror = res; setTimeout(res, 2500); });
  document.head.append(link);
  await loaded;

  const root = h("div", "asu");
  root.id = "asu";
  root.dir = "ltr";
  root.innerHTML = `
  <div class="asu-view asu-loading"><div class="spin"></div><p class="fatal"></p><button class="btn-soft hidden" data-act="retry">جربي مرة تانية</button><button class="btn-soft" data-act="lock">رجوع</button></div>

  <div class="asu-view asu-login">
    <button class="ic glass lg-close" data-act="lock" title="رجوع">${icon("x")}</button>
    <div class="lg-blob b1"></div><div class="lg-blob b2"></div><div class="lg-blob b3"></div>
    <div class="lg-card">
      <div class="lg-logo">${esc(TITLE)}</div>
      <h2 class="lg-title">تسجيل الدخول</h2>
      <p class="lg-sub">فوت باسمك وكلمة السر تبعك</p>
      <form class="lg-form" autocomplete="off" novalidate>
        <label class="lg-field">${icon("user")}<input name="u" placeholder="الاسم (lara / nour / sara)" dir="ltr" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="40"></label>
        <label class="lg-field">${icon("lock")}<input name="p" type="password" placeholder="كلمة السر" dir="ltr" autocomplete="off" maxlength="64"><button type="button" class="lg-eye" data-act="eye" title="إظهار كلمة السر">${icon("eye")}</button></label>
        <label class="lg-field lg-confirm hidden">${icon("lock")}<input name="p2" type="password" placeholder="أعد كلمة السر" dir="ltr" autocomplete="off" maxlength="64"></label>
        <div class="lg-err" role="alert"></div>
        <button class="lg-btn" type="submit"><span class="lg-btn-t">دخول</span><i class="lg-spin"></i></button>
      </form>
      <button class="lg-switch" type="button" data-act="mode"><span class="lg-switch-q">أول مرة؟</span> <b class="lg-switch-a">اعمل حساب</b></button>
    </div>
  </div>

  <div class="asu-view asu-app">
    <header class="ch-top">
      <button class="ic" data-act="lock" title="رجوع للمحل (Esc)">${icon("lock")}</button>
      <div class="grp-av">${esc(TITLE.slice(0, 3))}</div>
      <div class="ch-ttl"><b>${esc(TITLE)}</b><small class="ch-sub"></small></div>
      <div class="ch-faces"></div>
      <button class="ic" data-act="menu" title="المزيد">${icon("more")}</button>
    </header>
    <div class="ch-demo hidden">🧪 وضع الاختبار: الرسائل بتضل على هالجهاز بس وبتنمسح لما تسكّري الصفحة.</div>
    <div class="ch-body">
      <div class="ch-scroll">
        <div class="ch-inner">
          <button class="ch-older hidden" data-act="older">عرض الرسائل الأقدم</button>
          <div class="ch-list"></div>
          <div class="ch-typing"></div>
        </div>
      </div>
      <button class="ch-down hidden" data-act="down" title="لتحت">${icon("down")}<span class="ch-badge hidden"></span></button>
      <div class="ch-drop hidden"><div>${icon("image")}<b>إفلتي الصور هون</b></div></div>
    </div>
    <footer class="ch-comp">
      <div class="ch-reply hidden">
        <div class="rp-txt"><b></b><span></span></div>
        <button class="ic sm" data-act="cancel-reply" title="إلغاء">${icon("x")}</button>
      </div>
      <div class="ch-emoji hidden"></div>
      <div class="ch-row">
        <button class="ic" data-act="emoji" title="إيموجي">${icon("smile")}</button>
        <button class="ic" data-act="attach" title="إرسال صورة">${icon("image")}</button>
        <div class="ch-field"><textarea rows="1" dir="auto" placeholder="اكتبي رسالة…" maxlength="4000"></textarea></div>
        <button class="ch-send" data-act="send" disabled title="إرسال">${icon("send")}</button>
      </div>
      <input type="file" accept="image/*" multiple hidden>
    </footer>
  </div>

  <div class="asu-layer"></div>
  <div class="asu-toast"></div>`;
  document.body.append(root);

  const q = s => root.querySelector(s);
  R = {
    root, layer: q(".asu-layer"), toast: q(".asu-toast"),
    views: { loading: q(".asu-loading"), login: q(".asu-login"), app: q(".asu-app") },
    fatal: q(".fatal"), retry: q('[data-act="retry"]'),
    card: q(".lg-card"), form: q(".lg-form"), user: q('.lg-form [name="u"]'), pass: q('.lg-form [name="p"]'),
    err: q(".lg-err"), lgBtn: q(".lg-btn"), eye: q(".lg-eye"),
    pass2: q('.lg-form [name="p2"]'), confirm: q(".lg-confirm"), lgTitle: q(".lg-title"), lgSub: q(".lg-sub"),
    lgBtnT: q(".lg-btn-t"), switchQ: q(".lg-switch-q"), switchA: q(".lg-switch-a"),
    sub: q(".ch-sub"), faces: q(".ch-faces"), demo: q(".ch-demo"),
    body: q(".ch-body"), scroll: q(".ch-scroll"), list: q(".ch-list"), typing: q(".ch-typing"),
    older: q(".ch-older"), down: q(".ch-down"), badge: q(".ch-badge"), drop: q(".ch-drop"),
    reply: q(".ch-reply"), emoji: q(".ch-emoji"), ta: q("textarea"), send: q(".ch-send"), file: q('input[type="file"]'),
  };

  buildLogin();
  buildEmoji();
  wire();
}

function setView(name) {
  for (const [k, el] of Object.entries(R.views)) el.classList.toggle("on", k === name);
}

function showFatal(msg) {
  setView("loading");
  R.views.loading.classList.add("failed");
  R.fatal.textContent = msg;
  R.retry.classList.remove("hidden");
}

function showSetup() {
  setView("loading");
  R.views.loading.classList.add("failed");
  R.fatal.innerHTML = `<span class="setup-ic">${icon("plug")}</span><b>الشات لسا مش مربوط</b><span>لازم تحطي إعدادات Firebase بملف <code>config.js</code>.<br>الخطوات كلها مشروحة بالدليل.</span>`;
  R.retry.classList.add("hidden");
}

/* =====================================================
   Login
   ===================================================== */
function avatar(id, size) {
  const m = member(id);
  const el = h("span", "av");
  el.style.setProperty("--c", m.color);
  if (size) el.style.setProperty("--s", size + "px");
  el.textContent = (m.name || "?").charAt(0).toUpperCase();
  el.title = m.name;
  return el;
}

function buildLogin() {
  R.form.addEventListener("submit", doLogin);
  [R.user, R.pass, R.pass2].forEach(i => i.addEventListener("input", () => { R.err.textContent = ""; R.card.classList.remove("bad"); }));
}

function showLogin() {
  setView("login");
  setMode("login");
  R.pass.value = "";
  R.card.classList.remove("bad");
  if (!coarse) setTimeout(() => (R.user.value ? R.pass : R.user).focus(), 50);
}

// "login" or "signup" (first time: pick a name from the group and a password)
function setMode(mode) {
  S.mode = mode;
  const up = mode === "signup";
  R.confirm.classList.toggle("hidden", !up);
  R.lgTitle.textContent = up ? "حساب جديد" : "تسجيل الدخول";
  R.lgSub.textContent = up ? "اختار اسمك من الشلة وكلمة سر تحفظها" : "فوت باسمك وكلمة السر تبعك";
  R.lgBtnT.textContent = up ? "اعمل الحساب" : "دخول";
  R.switchQ.textContent = up ? "عندك حساب؟" : "أول مرة؟";
  R.switchA.textContent = up ? "سجّل دخول" : "اعمل حساب";
  R.err.textContent = "";
  R.pass2.value = "";
}

function togglePassword() {
  const show = R.pass.type === "password";
  R.pass.type = show ? "text" : "password";
  R.pass2.type = R.pass.type;
  R.eye.innerHTML = icon(show ? "eyeOff" : "eye");
  R.eye.title = show ? "إخفاء كلمة السر" : "إظهار كلمة السر";
}

async function doLogin(e) {
  e.preventDefault();
  if (S.busy) return;
  const u = R.user.value.trim().toLowerCase();
  const p = R.pass.value;
  const signup = S.mode === "signup";
  R.err.textContent = "";
  const fail = (msg, field) => {
    R.err.textContent = msg;
    R.card.classList.remove("bad"); void R.card.offsetWidth; R.card.classList.add("bad");
    if (field) field.focus();
  };
  if (!u) return fail("اكتب الاسم", R.user);
  if (!p) return fail("اكتب كلمة السر", R.pass);
  if (signup) {
    if (!MEMBERS.some(m => m.id === u)) return fail(`هالاسم مش من الشلة. الأسماء: ${MEMBERS.map(m => m.id).join(" / ")}`, R.user);
    if (p.length < 4) return fail("كلمة السر لازم تكون 4 أحرف أو أرقام على الأقل", R.pass);
    if (p !== R.pass2.value) return fail("كلمتين السر مش متل بعض", R.pass2);
  }
  S.busy = true;
  R.lgBtn.classList.add("busy");
  R.lgBtn.disabled = true;
  try {
    if (signup) await S.backend.signUp(u, p);
    else await S.backend.signIn(u, p);
    R.pass.value = "";
    R.pass2.value = "";
  } catch (err) {
    const code = err && err.code || "";
    fail(code.includes("too-many") ? "محاولات كتير، استنى شوي وجرّب مرة تانية"
      : code.includes("network") ? "في مشكلة بالإنترنت، تأكد من الاتصال"
      : code.includes("email-already-in-use") ? "هالاسم إلو حساب من قبل. اكبس «سجّل دخول» تحت."
      : code.includes("weak-password") ? "كلمة السر ضعيفة كتير، جرّب وحدة أطول"
      : code.includes("operation-not-allowed") || code.includes("admin-restricted") ? "عمل الحسابات مسكّر هلق."
      : signup ? "ما زبط عمل الحساب، جرّب مرة تانية"
      : "الاسم أو كلمة السر غلط");
    if (!signup) R.pass.select();
  } finally {
    S.busy = false;
    R.lgBtn.classList.remove("busy");
    R.lgBtn.disabled = false;
  }
}

/* =====================================================
   Session
   ===================================================== */
function onAuth(user) {
  stopApp();
  S.me = user;
  if (!user) { if (S.visible) showLogin(); return; }
  startApp();
}

function startApp() {
  R.demo.classList.toggle("hidden", !S.backend.demo);
  S.msgs = []; S.rendered = null; S.loadedOnce = false; S.unseen = 0; S.lastCreated = 0; S.myLastRead = 0; S.limit = PAGE;
  R.list.innerHTML = `<div class="ch-skel">${'<i></i>'.repeat(6)}</div>`;
  subscribeMessages();
  S.unsubPres = S.backend.watchPresence(p => { S.presence = p; renderHeader(); renderTyping(); renderSeen(); });
  S.timers.push(setInterval(() => { renderHeader(); renderTyping(); }, 1000));
  S.timers.push(setInterval(() => {
    if (S.visible && !document.hidden) S.backend.setPresence({ active: true, lastSeen: NOW });
  }, 25000));
  onShow();
  renderHeader();
}

function stopApp() {
  if (S.unsubMsgs) S.unsubMsgs();
  if (S.unsubPres) S.unsubPres();
  S.unsubMsgs = S.unsubPres = null;
  S.timers.forEach(clearInterval);
  S.timers = [];
  S.presence = {};
  cancelReply();
}

function onShow() {
  if (!S.visible) return;
  setView("app");
  S.backend.setPresence({ active: true, lastSeen: NOW });
  requestAnimationFrame(() => { scrollToBottom(false); markRead(); });
  if (!coarse) R.ta.focus();
}

function subscribeMessages() {
  if (S.unsubMsgs) S.unsubMsgs();
  S.unsubMsgs = S.backend.watchMessages(S.limit, onMessages, err => {
    console.error(err);
    const denied = String(err && err.code).includes("permission");
    R.list.innerHTML = "";
    const e = h("div", "ch-empty");
    e.textContent = denied ? "ما في صلاحية لقراءة الرسائل. تأكدي إنكن حطيتو قواعد Firestore (firestore.rules)." : "ما قدرنا نجيب الرسائل. تأكدي من الإنترنت.";
    R.list.append(e);
  });
}

async function logout() {
  closeLayer();
  await S.backend.setPresence({ active: false, lastSeen: NOW, typingUntil: 0 });
  await S.backend.signOut();
}

/* =====================================================
   Messages
   ===================================================== */
function onMessages(list) {
  const prevIds = new Set(S.msgs.map(m => m.id));
  const prevLast = S.msgs[S.msgs.length - 1];
  const near = nearBottom();
  const fresh = list.filter(m => !prevIds.has(m.id) && +m.createdAt >= S.lastCreated);
  S.msgs = list;
  S.lastCreated = list.length ? +list[list.length - 1].createdAt : 0;
  const last = list[list.length - 1];
  const iSent = fresh.some(m => m.user === S.me.id);
  if (S.loadedOnce && !near) S.unseen += fresh.filter(m => m.user !== S.me.id).length;
  const keep = S.keepFromBottom;
  S.keepFromBottom = false;
  renderMessages({ stick: !S.loadedOnce || (near && !keep) || iSent, keepFromBottom: keep });
  S.loadedOnce = true;
  if (last && last !== prevLast) markRead();
}

function dayKey(d) { return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
function dayLabel(d) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const that = new Date(d); that.setHours(0, 0, 0, 0);
  const diff = Math.round((today - that) / 864e5);
  if (diff === 0) return "اليوم";
  if (diff === 1) return "مبارح";
  if (diff < 7) return that.toLocaleDateString("ar-u-nu-latn", { weekday: "long" });
  return that.toLocaleDateString("ar-u-nu-latn", { day: "numeric", month: "long", year: that.getFullYear() === today.getFullYear() ? undefined : "numeric" });
}
const fmtTime = d => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function renderMessages({ stick = false, keepFromBottom = false } = {}) {
  const sc = R.scroll;
  const fromBottom = sc.scrollHeight - sc.scrollTop;
  const top = sc.scrollTop;
  R.list.textContent = "";
  S.rows = new Map();
  const L = S.msgs;
  const before = S.rendered;
  S.rendered = new Set(L.map(m => m.id));
  S.fresh = m => before && !before.has(m.id);
  let lastDay = "";
  L.forEach((m, i) => {
    const prev = L[i - 1], next = L[i + 1];
    const day = dayKey(m.createdAt);
    if (day !== lastDay) {
      const sep = h("div", "ch-day"); const s = h("span"); s.textContent = dayLabel(m.createdAt); sep.append(s);
      R.list.append(sep);
      lastDay = day;
    }
    const joins = (a, b) => a && b && a.user === b.user && dayKey(a.createdAt) === dayKey(b.createdAt) && Math.abs(b.createdAt - a.createdAt) < 5 * 60e3;
    R.list.append(msgRow(m, !joins(prev, m), !joins(m, next)));
  });
  if (!L.length) {
    const e = h("div", "ch-empty", `<div class="big">👋</div><b>ما في رسائل لسا</b><span>بلّشي الحكي، قولي مرحبا للشلة!</span>`);
    R.list.append(e);
  }
  R.older.classList.toggle("hidden", L.length < S.limit);
  renderSeen();
  if (stick) scrollToBottom(false);
  else if (keepFromBottom) sc.scrollTop = sc.scrollHeight - fromBottom;
  else sc.scrollTop = top;
  updateDown();
}

const EMO_RE = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[‍️⃣]|\s)+$/u;
function isEmojiOnly(t) {
  if (!t || t.length > 40 || !EMO_RE.test(t)) return false;
  const clean = t.replace(/\s/g, "");
  const n = typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter().segment(clean)].length : clean.length / 2;
  return n <= 3;
}

function appendText(el, text) {
  const re = /https?:\/\/[^\s<>"]+/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    el.append(text.slice(last, m.index));
    const url = m[0];
    if (url.startsWith("https://")) {
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = url;
      el.append(a);
    } else el.append(url);
    last = m.index + url.length;
  }
  el.append(text.slice(last));
}

function quoteEl(r) {
  const q = h("div", "q");
  q.dataset.jump = r.id;
  q.style.setProperty("--c", member(r.user).color);
  const b = h("b"); b.textContent = member(r.user).name;
  const s = h("span"); s.textContent = r.type === "image" ? "📷 صورة" + (r.text ? " · " + r.text : "") : r.text;
  q.append(b, s);
  return q;
}

function loadImage(id) {
  if (!imgCache.has(id)) {
    const p = S.backend.getImage(id)
      .then(d => (typeof d === "string" && d.startsWith("data:image/")) ? d : null)
      .catch(() => null)
      .then(d => { if (!d) imgCache.delete(id); return d; });
    imgCache.set(id, p);
  }
  return imgCache.get(id);
}

function imageBox(m) {
  const box = h("div", "m-img");
  box.dataset.img = m.imageId;
  const w = m.w || 4, hh = m.h || 3;
  box.style.aspectRatio = `${w} / ${hh}`;
  box.style.width = Math.round(Math.min(290, 330 * w / hh)) + "px";
  loadImage(m.imageId).then(src => {
    if (!src) { box.classList.add("err"); return; }
    const im = new Image(); im.src = src; im.alt = ""; im.draggable = false;
    box.append(im); box.classList.add("ok");
  });
  return box;
}

function msgRow(m, first, last) {
  const mine = m.user === S.me.id;
  const row = h("div", "row" + (mine ? " mine" : "") + (first ? " first" : "") + (last ? " last" : ""));
  row.dataset.id = m.id;
  if (!mine) {
    const slot = h("div", "av-slot");
    if (last) slot.append(avatar(m.user, 30));
    row.append(slot);
  }
  const col = h("div", "col");
  if (!mine && first) {
    const n = h("div", "name"); n.textContent = member(m.user).name; n.style.color = member(m.user).color;
    col.append(n);
  }
  const bw = h("div", "bw");
  const bub = h("div", "bubble");
  const jumbo = m.type === "text" && !m.replyTo && isEmojiOnly(m.text);
  if (jumbo) bub.classList.add("jumbo");
  if (S.fresh(m)) bub.classList.add("new");
  if (m.type === "image") bub.classList.add("has-img");
  if (m.replyTo) bub.append(quoteEl(m.replyTo));
  if (m.type === "image") bub.append(imageBox(m));
  if (m.text) { const t = h("div", "text"); t.dir = "auto"; appendText(t, m.text); bub.append(t); }
  const meta = h("span", "meta"); meta.textContent = fmtTime(m.createdAt);
  if (mine) meta.append(h("span", "st"));
  bub.append(meta);
  bw.append(bub);
  const tools = h("div", "tools",
    `<button data-t="react" title="رياكشن">${icon("react")}</button><button data-t="reply" title="رد">${icon("reply")}</button><button data-t="more" title="المزيد">${icon("more")}</button>`);
  bw.append(tools);
  col.append(bw);

  const rx = Object.entries(m.reactions || {});
  if (rx.length) {
    const groups = {};
    for (const [u, e] of rx) (groups[e] = groups[e] || []).push(u);
    const wrap = h("div", "rxs");
    for (const [e, users] of Object.entries(groups)) {
      const c = h("button", "rx" + (users.includes(S.me.id) ? " on" : ""));
      c.dataset.rx = e;
      c.title = users.map(u => member(u).name).join("، ");
      c.textContent = e + (users.length > 1 ? " " + users.length : "");
      wrap.append(c);
    }
    col.append(wrap);
  }
  col.append(h("div", "seen"));
  row.append(col);
  S.rows.set(m.id, row);
  return row;
}

/* seen markers + ticks */
function renderSeen() {
  if (!S.me || !R) return;
  R.list.querySelectorAll(".seen").forEach(s => s.textContent = "");
  const others = MEMBERS.filter(m => m.id !== S.me.id);
  const L = S.msgs;
  for (const o of others) {
    const lr = S.presence[o.id]?.lastRead;
    if (!lr) continue;
    for (let i = L.length - 1; i >= 0; i--) {
      if (L[i].createdAt <= lr && !L[i].pending) {
        if (L[i].user !== o.id) S.rows.get(L[i].id)?.querySelector(".seen")?.append(avatar(o.id, 16));
        break;
      }
    }
  }
  for (const m of L) {
    if (m.user !== S.me.id) continue;
    const st = S.rows.get(m.id)?.querySelector(".st");
    if (!st) continue;
    const all = others.length && others.every(o => { const lr = S.presence[o.id]?.lastRead; return lr && lr >= m.createdAt; });
    st.innerHTML = m.pending ? icon("clock") : all ? icon("checks", "blue") : icon("check");
    st.title = m.pending ? "عم تنبعت" : all ? "الكل شافها" : "انبعتت";
  }
}

function markRead() {
  if (!S.me || !S.visible || document.hidden || !nearBottom()) return;
  const L = S.msgs;
  let last = null;
  for (let i = L.length - 1; i >= 0; i--) if (!L[i].pending) { last = L[i]; break; }
  if (!last || last.user === S.me.id || +last.createdAt <= S.myLastRead) return;
  S.myLastRead = +last.createdAt;
  S.backend.setPresence({ lastRead: NOW });
}

/* =====================================================
   Header / presence / typing
   ===================================================== */
const othersList = () => MEMBERS.filter(m => m.id !== S.me?.id);
function isOnline(id) {
  const p = S.presence[id];
  return !!(p && p.active && p.lastSeen && Date.now() - p.lastSeen < 70e3);
}
const typingIds = () => othersList().filter(m => (S.presence[m.id]?.typingUntil || 0) > Date.now()).map(m => m.id);

function renderHeader() {
  if (!S.me) return;
  const typing = typingIds();
  const online = othersList().filter(m => isOnline(m.id));
  R.sub.classList.toggle("typing", typing.length > 0);
  if (typing.length) {
    const names = typing.map(id => member(id).name).join(" و ");
    R.sub.textContent = `${names} عم ${typing.length > 1 ? "يكتبوا" : "تكتب"}…`;
  } else if (online.length) {
    R.sub.textContent = `🟢 ${online.map(m => m.name).join("، ")} أونلاين`;
  } else {
    R.sub.textContent = MEMBERS.map(m => m.name).join(" · ");
  }
  const key = othersList().map(m => m.id + isOnline(m.id)).join();
  if (R.faces.dataset.key !== key) {
    R.faces.dataset.key = key;
    R.faces.textContent = "";
    for (const m of othersList()) {
      const a = avatar(m.id, 30);
      if (isOnline(m.id)) a.classList.add("online");
      R.faces.append(a);
    }
  }
}

function renderTyping() {
  if (!S.me) return;
  const ids = typingIds();
  const key = ids.join();
  if (key === S.typingKey) return;
  const near = nearBottom();
  S.typingKey = key;
  R.typing.textContent = "";
  for (const id of ids) {
    const row = h("div", "row typing-row last");
    const slot = h("div", "av-slot"); slot.append(avatar(id, 30));
    row.append(slot, h("div", "bubble dots", "<i></i><i></i><i></i>"));
    R.typing.append(row);
  }
  if (near) scrollToBottom(true);
}

/* =====================================================
   Scrolling
   ===================================================== */
function nearBottom() {
  const sc = R.scroll;
  return sc.scrollHeight - sc.scrollTop - sc.clientHeight < 120;
}
function scrollToBottom(smooth) {
  R.scroll.scrollTo({ top: R.scroll.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  S.unseen = 0;
  updateDown();
}
function updateDown() {
  const far = R.scroll.scrollHeight - R.scroll.scrollTop - R.scroll.clientHeight > 300;
  R.down.classList.toggle("hidden", !far);
  if (!far) S.unseen = 0;
  R.badge.classList.toggle("hidden", !S.unseen);
  R.badge.textContent = S.unseen > 99 ? "99+" : S.unseen;
}

/* =====================================================
   Composer
   ===================================================== */
function autosize() {
  const ta = R.ta;
  ta.style.height = "auto";
  ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
  R.send.disabled = !ta.value.trim();
}

function onInput() {
  autosize();
  if (R.ta.value.trim() && Date.now() - S.lastTypingWrite > 2500) {
    S.lastTypingWrite = Date.now();
    S.backend.setPresence({ typingUntil: Date.now() + 5000 });
  }
}

function sendText() {
  const text = R.ta.value.trim();
  if (!text || !S.me) return;
  const msg = { type: "text", text, replyTo: S.replyTo };
  R.ta.value = "";
  autosize();
  cancelReply();
  toggleEmoji(false);
  S.lastTypingWrite = 0;
  S.backend.setPresence({ typingUntil: 0 });
  S.backend.send(msg).catch(err => {
    console.error(err);
    toast("ما انبعتت الرسالة 😕");
    if (!R.ta.value) { R.ta.value = text; autosize(); }
  });
  if (!coarse) R.ta.focus();
}

function setReply(m) {
  S.replyTo = { id: m.id, user: m.user, type: m.type, text: (m.text || "").slice(0, 120) };
  R.reply.querySelector("b").textContent = "رد على " + member(m.user).name;
  R.reply.querySelector("b").style.color = member(m.user).color;
  R.reply.querySelector("span").textContent = m.type === "image" ? "📷 صورة" + (m.text ? " · " + m.text : "") : m.text;
  R.reply.style.setProperty("--c", member(m.user).color);
  R.reply.classList.remove("hidden");
  R.ta.focus();
}
function cancelReply() {
  S.replyTo = null;
  if (R) R.reply.classList.add("hidden");
}

/* ---------------- emoji panel ---------------- */
function recent() {
  try { return JSON.parse(localStorage.getItem("asu-recent") || "[]"); } catch { return []; }
}
function pushRecent(e) {
  const list = [e, ...recent().filter(x => x !== e)].slice(0, 24);
  try { localStorage.setItem("asu-recent", JSON.stringify(list)); } catch { }
}

function buildEmoji() {
  const tabs = [{ id: "recent", icon: "🕘", name: "الأخيرة" }, ...EMOJI];
  R.emoji.innerHTML = `
    <div class="em-head"><span class="em-title"></span><button class="ic sm" data-act="emoji-close" title="سكّر">${icon("x")}</button></div>
    <div class="em-tabs">${tabs.map(t => `<button data-tab="${t.id}" title="${esc(t.name)}">${t.icon}</button>`).join("")}</div>
    <div class="em-grid"></div>`;
  const grid = R.emoji.querySelector(".em-grid");
  for (const c of EMOJI) {
    const sec = h("section"); sec.dataset.sec = c.id;
    const t = h("h4"); t.textContent = c.name; sec.append(t);
    const g = h("div", "em-cells");
    g.innerHTML = c.list.map(e => `<button data-emo="${e}">${e}</button>`).join("");
    sec.append(g);
    grid.append(sec);
  }
  const rec = h("section"); rec.dataset.sec = "recent";
  rec.innerHTML = `<h4>الأخيرة</h4><div class="em-cells"></div>`;
  grid.prepend(rec);

  R.emoji.addEventListener("click", e => {
    const tab = e.target.closest("[data-tab]");
    const emo = e.target.closest("[data-emo]");
    if (tab) {
      const sec = grid.querySelector(`[data-sec="${tab.dataset.tab}"]`);
      if (sec) grid.scrollTo({ top: sec.offsetTop - 4, behavior: "smooth" });
    } else if (emo) pickEmoji(emo.dataset.emo);
  });
}

function renderRecent() {
  const sec = R.emoji.querySelector('[data-sec="recent"]');
  const list = recent();
  sec.classList.toggle("hidden", !list.length);
  sec.querySelector(".em-cells").innerHTML = list.map(e => `<button data-emo="${e}">${e}</button>`).join("");
}

function toggleEmoji(on, mode = { type: "insert" }) {
  if (!R) return;
  const open = on ?? R.emoji.classList.contains("hidden");
  S.emojiMode = open ? mode : null;
  if (open) {
    renderRecent();
    R.emoji.querySelector(".em-title").textContent = mode.type === "react" ? "اختاري رياكشن" : "إيموجي";
    R.emoji.classList.toggle("react", mode.type === "react");
    if (coarse) R.ta.blur();
  }
  R.emoji.classList.toggle("hidden", !open);
  R.root.querySelector('[data-act="emoji"]').classList.toggle("on", open && mode.type === "insert");
}

function pickEmoji(e) {
  pushRecent(e);
  if (S.emojiMode?.type === "react") {
    const m = S.msgs.find(x => x.id === S.emojiMode.id);
    toggleEmoji(false);
    if (m) react(m, e);
    return;
  }
  const ta = R.ta;
  const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a;
  ta.value = ta.value.slice(0, a) + e + ta.value.slice(b);
  ta.selectionStart = ta.selectionEnd = a + e.length;
  onInput();
  if (!coarse) ta.focus();
  renderRecent();
}

/* ---------------- reactions / actions ---------------- */
function react(m, emoji) {
  const cur = m.reactions?.[S.me.id];
  S.backend.react(m.id, cur === emoji ? null : emoji).catch(err => { console.error(err); toast("ما زبط الرياكشن"); });
}

function closeLayer() {
  if (!R) return;
  R.layer.textContent = "";
  R.layer.className = "asu-layer";
}

function openActions(m, anchor) {
  closeLayer();
  const mine = m.user === S.me.id;
  R.layer.classList.add("on", "clear");
  const menu = h("div", "menu");
  const rx = h("div", "menu-rx");
  for (const e of QUICK) {
    const b = h("button", m.reactions?.[S.me.id] === e ? "on" : "");
    b.textContent = e;
    b.onclick = () => { closeLayer(); react(m, e); };
    rx.append(b);
  }
  const more = h("button", "more", icon("plus"));
  more.title = "إيموجي تاني";
  more.onclick = () => { closeLayer(); toggleEmoji(true, { type: "react", id: m.id }); };
  rx.append(more);
  menu.append(rx);
  const item = (ic, label, fn, cls = "") => {
    const b = h("button", "mi " + cls, `${icon(ic)}<span>${label}</span>`);
    b.onclick = () => { closeLayer(); fn(); };
    menu.append(b);
  };
  item("reply", "رد", () => setReply(m));
  if (m.text) item("copy", "نسخ", () => navigator.clipboard?.writeText(m.text).then(() => toast("انسخت ✓")).catch(() => { }));
  if (m.type === "image") item("download", "حفظ الصورة", () => saveImage(m.imageId));
  if (mine) item("trash", "حذف", () => confirmDelete(m), "danger");
  R.layer.append(menu);

  const r = anchor.getBoundingClientRect();
  const mw = menu.offsetWidth, mh = menu.offsetHeight;
  let top = r.bottom + 8;
  if (top + mh > innerHeight - 10) top = Math.max(10, r.top - mh - 8);
  let left = mine ? r.right - mw : r.left;
  left = Math.max(10, Math.min(left, innerWidth - mw - 10));
  menu.style.top = top + "px";
  menu.style.left = left + "px";
}

function openMenu(anchor) {
  closeLayer();
  R.layer.classList.add("on", "clear");
  const menu = h("div", "menu");
  const me = h("div", "menu-me");
  me.append(avatar(S.me.id, 34));
  const t = h("div"); t.innerHTML = `<b></b><small>${S.backend.demo ? "وضع الاختبار" : "متصلة"}</small>`;
  t.querySelector("b").textContent = member(S.me.id).name;
  me.append(t);
  menu.append(me);
  const item = (ic, label, fn, cls = "") => {
    const b = h("button", "mi " + cls, `${icon(ic)}<span>${label}</span>`);
    b.onclick = () => { closeLayer(); fn(); };
    menu.append(b);
  };
  item("lock", "رجوع للمحل", lock);
  item("logout", "تسجيل خروج", logout, "danger");
  R.layer.append(menu);
  const r = anchor.getBoundingClientRect();
  menu.style.top = r.bottom + 8 + "px";
  menu.style.left = Math.max(10, r.right - menu.offsetWidth) + "px";
}

function modal(inner, cls = "") {
  closeLayer();
  R.layer.classList.add("on");
  const box = h("div", "modal " + cls);
  box.append(inner);
  R.layer.append(box);
  return box;
}

function confirmDelete(m) {
  const c = h("div", "confirm", `<div class="c-ic">${icon("trash")}</div><h3>حذف الرسالة؟</h3><p>رح تنحذف عند الكل، وما فيكي ترجعيها.</p><div class="c-btns"><button class="btn-soft" data-c="no">إلغاء</button><button class="btn-danger" data-c="yes">حذف</button></div>`);
  modal(c, "small");
  c.querySelector('[data-c="no"]').onclick = closeLayer;
  c.querySelector('[data-c="yes"]').onclick = () => {
    closeLayer();
    S.backend.deleteMessage(m).catch(err => { console.error(err); toast("ما انحذفت 😕"); });
  };
}

async function saveImage(id) {
  const src = await loadImage(id);
  if (!src) return;
  const a = document.createElement("a");
  a.href = src; a.download = `asu-${Date.now()}.jpg`;
  document.body.append(a); a.click(); a.remove();
}

function lightbox(m) {
  closeLayer();
  R.layer.classList.add("on", "dark");
  const lb = h("div", "lightbox");
  const bar = h("div", "lb-bar");
  const who = h("div", "lb-who");
  who.append(avatar(m.user, 34));
  const t = h("div"); const b = h("b"); b.textContent = member(m.user).name;
  const s = h("small"); s.textContent = dayLabel(m.createdAt) + " · " + fmtTime(m.createdAt);
  t.append(b, s); who.append(t);
  const dl = h("button", "ic", icon("download")); dl.title = "حفظ"; dl.onclick = e => { e.stopPropagation(); saveImage(m.imageId); };
  const x = h("button", "ic", icon("x")); x.title = "سكّر"; x.onclick = closeLayer;
  bar.append(who, dl, x);
  const stage = h("div", "lb-stage");
  loadImage(m.imageId).then(src => { if (src) { const im = new Image(); im.src = src; stage.append(im); } });
  stage.onclick = e => { if (e.target === stage) closeLayer(); };
  lb.append(bar, stage);
  if (m.text) { const c = h("div", "lb-cap"); c.dir = "auto"; c.textContent = m.text; lb.append(c); }
  R.layer.append(lb);
}

/* ---------------- images ---------------- */
async function compress(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    let max = 1600, q = .82, out = "", w = 0, hh = 0;
    for (let k = 0; k < 10; k++) {
      const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      w = Math.max(1, Math.round(img.naturalWidth * sc));
      hh = Math.max(1, Math.round(img.naturalHeight * sc));
      const c = document.createElement("canvas");
      c.width = w; c.height = hh;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, hh);
      ctx.drawImage(img, 0, 0, w, hh);
      out = c.toDataURL("image/jpeg", q);
      if (out.length < 880000) return { data: out, w, h: hh };
      if (q > .6) q -= .1; else max = Math.round(max * .8);
    }
    return null;
  } catch { return null; }
  finally { URL.revokeObjectURL(url); }
}

async function handleFiles(fileList) {
  const files = [...fileList].filter(f => f.type.startsWith("image/")).slice(0, 10);
  if (!files.length) return toast("بس الصور مسموحة");
  const wrap = h("div", "pv", `<div class="pv-head"><b>إرسال ${files.length > 1 ? files.length + " صور" : "صورة"}</b><button class="ic sm" data-c="x">${icon("x")}</button></div><div class="pv-grid"><div class="spin"></div></div><div class="pv-foot"><input dir="auto" placeholder="ضيفي تعليق…" maxlength="1000"><button class="ch-send" disabled>${icon("send")}</button></div>`);
  modal(wrap, "pv-modal");
  wrap.querySelector('[data-c="x"]').onclick = closeLayer;
  const results = (await Promise.all(files.map(compress))).filter(Boolean);
  const grid = wrap.querySelector(".pv-grid");
  if (!wrap.isConnected) return;
  if (!results.length) { closeLayer(); return toast("ما قدرنا نقرا الصورة 😕"); }
  grid.textContent = "";
  grid.classList.toggle("multi", results.length > 1);
  for (const r of results) { const im = new Image(); im.src = r.data; grid.append(im); }
  const cap = wrap.querySelector("input");
  const btn = wrap.querySelector(".ch-send");
  btn.disabled = false;
  if (!coarse) cap.focus();
  const go = async () => {
    btn.disabled = true;
    const caption = cap.value.trim();
    const replyTo = S.replyTo;
    closeLayer();
    cancelReply();
    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      try {
        await S.backend.sendImage({ text: i === 0 ? caption : "", replyTo: i === 0 ? replyTo : null, w: r.w, h: r.h }, r.data);
      } catch (err) { console.error(err); toast("ما انبعتت الصورة 😕"); break; }
    }
  };
  btn.onclick = go;
  cap.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } });
}

/* ---------------- toast ---------------- */
let toastT;
function toast(msg) {
  R.toast.textContent = msg;
  R.toast.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => R.toast.classList.remove("on"), 2200);
}

/* =====================================================
   Events
   ===================================================== */
function wire() {
  R.root.addEventListener("click", e => {
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const act = a.dataset.act;
    if (act === "lock") lock();
    else if (act === "retry") { R.views.loading.classList.remove("failed"); R.retry.classList.add("hidden"); R.fatal.textContent = ""; open(); }
    else if (act === "eye") togglePassword();
    else if (act === "mode") { setMode(S.mode === "signup" ? "login" : "signup"); if (!coarse) R.user.focus(); }
    else if (act === "menu") openMenu(a);
    else if (act === "send") sendText();
    else if (act === "emoji") toggleEmoji();
    else if (act === "emoji-close") toggleEmoji(false);
    else if (act === "attach") R.file.click();
    else if (act === "cancel-reply") cancelReply();
    else if (act === "down") scrollToBottom(true);
    else if (act === "older") { S.limit += PAGE; S.keepFromBottom = true; subscribeMessages(); }
  });

  R.layer.addEventListener("click", e => { if (e.target === R.layer) closeLayer(); });

  R.ta.addEventListener("input", onInput);
  R.ta.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && !coarse && !e.isComposing) { e.preventDefault(); sendText(); }
  });
  R.ta.addEventListener("focus", () => { if (coarse) toggleEmoji(false); });
  R.ta.addEventListener("paste", e => {
    const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith("image/"));
    if (files.length) { e.preventDefault(); handleFiles(files); }
  });
  R.file.addEventListener("change", () => { if (R.file.files.length) handleFiles(R.file.files); R.file.value = ""; });

  R.scroll.addEventListener("scroll", () => { updateDown(); if (nearBottom()) markRead(); }, { passive: true });

  // message interactions
  let pressT = null, pressed = false, sx = 0, sy = 0;
  const msgOf = el => S.msgs.find(m => m.id === el.closest(".row")?.dataset.id);
  R.list.addEventListener("click", e => {
    if (pressed) { pressed = false; return; }
    const tool = e.target.closest("[data-t]");
    const rx = e.target.closest("[data-rx]");
    const img = e.target.closest(".m-img.ok");
    const q = e.target.closest("[data-jump]");
    const m = msgOf(e.target);
    if (!m) return;
    if (tool) {
      const t = tool.dataset.t;
      if (t === "reply") setReply(m);
      else if (t === "react") toggleEmoji(true, { type: "react", id: m.id });
      else openActions(m, tool.closest(".bw").querySelector(".bubble"));
    } else if (rx) react(m, rx.dataset.rx);
    else if (img) lightbox(m);
    else if (q) jumpTo(q.dataset.jump);
  });
  R.list.addEventListener("dblclick", e => {
    const b = e.target.closest(".bubble");
    if (!b || e.target.closest(".m-img")) return;
    const m = msgOf(b);
    if (m) { window.getSelection()?.removeAllRanges(); react(m, "❤️"); }
  });
  R.list.addEventListener("contextmenu", e => {
    const b = e.target.closest(".bubble");
    const m = b && msgOf(b);
    if (!m) return;
    e.preventDefault();
    openActions(m, b);
  });
  R.list.addEventListener("pointerdown", e => {
    pressed = false;
    if (e.pointerType !== "touch") return;
    const b = e.target.closest(".bubble");
    if (!b) return;
    sx = e.clientX; sy = e.clientY;
    clearTimeout(pressT);
    pressT = setTimeout(() => {
      const m = msgOf(b);
      if (m) { pressed = true; navigator.vibrate?.(12); openActions(m, b); }
    }, 430);
  });
  const cancelPress = e => {
    if (e.type === "pointermove" && Math.hypot(e.clientX - sx, e.clientY - sy) < 10) return;
    clearTimeout(pressT);
  };
  ["pointerup", "pointercancel", "pointermove"].forEach(ev => R.list.addEventListener(ev, cancelPress, { passive: true }));

  // drag & drop images
  let dragDepth = 0;
  R.body.addEventListener("dragenter", e => { if ([...e.dataTransfer.types].includes("Files")) { dragDepth++; R.drop.classList.remove("hidden"); } });
  R.body.addEventListener("dragleave", () => { if (--dragDepth <= 0) { dragDepth = 0; R.drop.classList.add("hidden"); } });
  R.body.addEventListener("dragover", e => e.preventDefault());
  R.body.addEventListener("drop", e => {
    e.preventDefault(); dragDepth = 0; R.drop.classList.add("hidden");
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  });

  // keyboard
  document.addEventListener("keydown", e => {
    if (!S.visible) return;
    if (e.key === "Escape") {
      if (R.layer.classList.contains("on")) closeLayer();
      else if (!R.emoji.classList.contains("hidden")) toggleEmoji(false);
      else if (S.replyTo) cancelReply();
      else lock();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!S.me || !S.backend) return;
    if (document.hidden) {
      if (S.visible && CFG.hideWhenLeaving !== false) lock();
      else S.backend.setPresence({ active: false, lastSeen: NOW });
    } else if (S.visible) {
      S.backend.setPresence({ active: true, lastSeen: NOW });
      markRead();
    }
  });
}

function jumpTo(id) {
  const row = S.rows.get(id);
  if (!row) return toast("الرسالة قديمة كتير أو انحذفت");
  row.scrollIntoView({ behavior: "smooth", block: "center" });
  row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash");
}

/* =====================================================
   Backend: Firebase
   ===================================================== */
async function firebaseBackend() {
  const cdn = "https://www.gstatic.com/firebasejs/10.12.2/";
  const [A, U, F] = await Promise.all([
    import(cdn + "firebase-app.js"),
    import(cdn + "firebase-auth.js"),
    import(cdn + "firebase-firestore.js"),
  ]);
  const app = A.initializeApp(CFG.firebase);
  const auth = U.getAuth(app);
  try { await U.setPersistence(auth, U.browserSessionPersistence); } catch { }
  const db = F.getFirestore(app);
  let me = null;
  const toDate = ts => ts && ts.toDate ? ts.toDate() : null;
  const base = m => {
    const o = { type: "text", text: m.text || "", user: me.id, uid: me.uid, createdAt: F.serverTimestamp(), reactions: {} };
    if (m.replyTo) o.replyTo = m.replyTo;
    return o;
  };

  return {
    demo: false,
    onAuth(cb) {
      return U.onAuthStateChanged(auth, u => { me = u ? { id: u.email.split("@")[0], uid: u.uid } : null; cb(me); });
    },
    signIn: (id, pin) => U.signInWithEmailAndPassword(auth, `${id}@${CFG.loginDomain || "chat.local"}`, pin + (CFG.passwordSuffix || "")),
    signUp: (id, pin) => U.createUserWithEmailAndPassword(auth, `${id}@${CFG.loginDomain || "chat.local"}`, pin + (CFG.passwordSuffix || "")),
    signOut: () => U.signOut(auth),
    watchMessages(limit, cb, err) {
      const q = F.query(F.collection(db, "messages"), F.orderBy("createdAt"), F.limitToLast(limit));
      return F.onSnapshot(q, { includeMetadataChanges: true }, snap => cb(snap.docs.map(d => {
        const x = d.data({ serverTimestamps: "estimate" });
        return {
          id: d.id, type: x.type || "text", text: x.text || "", user: x.user,
          createdAt: toDate(x.createdAt) || new Date(), imageId: x.imageId, w: x.w, h: x.h,
          replyTo: x.replyTo || null, reactions: x.reactions || {}, pending: d.metadata.hasPendingWrites,
        };
      })), err);
    },
    watchPresence(cb) {
      return F.onSnapshot(F.collection(db, "presence"), snap => {
        const o = {};
        snap.forEach(d => {
          const x = d.data({ serverTimestamps: "estimate" });
          o[d.id] = { active: !!x.active, lastSeen: toDate(x.lastSeen), typingUntil: x.typingUntil || 0, lastRead: toDate(x.lastRead) };
        });
        cb(o);
      }, err => console.error(err));
    },
    send: m => F.addDoc(F.collection(db, "messages"), base(m)),
    async sendImage(m, data) {
      const imgRef = F.doc(F.collection(db, "images"));
      const msgRef = F.doc(F.collection(db, "messages"));
      imgCache.set(imgRef.id, Promise.resolve(data));
      const b = F.writeBatch(db);
      b.set(imgRef, { data, uid: me.uid });
      b.set(msgRef, { ...base(m), type: "image", imageId: imgRef.id, w: m.w, h: m.h });
      await b.commit();
    },
    async getImage(id) {
      const s = await F.getDoc(F.doc(db, "images", id));
      return s.exists() ? s.data().data : null;
    },
    react: (id, emoji) => F.updateDoc(F.doc(db, "messages", id), { [`reactions.${me.id}`]: emoji || F.deleteField() }),
    async deleteMessage(m) {
      const b = F.writeBatch(db);
      b.delete(F.doc(db, "messages", m.id));
      if (m.imageId) b.delete(F.doc(db, "images", m.imageId));
      await b.commit();
    },
    setPresence(p) {
      if (!me) return Promise.resolve();
      const o = {};
      for (const k in p) o[k] = p[k] === NOW ? F.serverTimestamp() : p[k];
      return F.setDoc(F.doc(db, "presence", me.id), o, { merge: true }).catch(err => console.warn(err));
    },
  };
}

/* =====================================================
   Local test mode (config demoMode: true, Firebase not set up).
   Starts empty, keeps everything in memory only, nothing is sent anywhere.
   ===================================================== */
function demoBackend() {
  let me = null, authCb = () => { };
  let msgs = [], seq = 0;
  const pres = {};
  const msgCbs = new Set(), presCbs = new Set();
  const accounts = new Map();
  const emit = () => { const snap = msgs.slice(); msgCbs.forEach(f => f(snap)); };
  const emitP = () => { const snap = {}; for (const k in pres) snap[k] = { ...pres[k] }; presCbs.forEach(f => f(snap)); };
  const add = m => { msgs = [...msgs, { id: "t" + (++seq), createdAt: new Date(), reactions: {}, user: me.id, ...m }]; emit(); };

  return {
    demo: true,
    onAuth(cb) { authCb = cb; setTimeout(() => cb(me), 0); return () => { }; },
    async signIn(id, password) {
      await sleep(400);
      if (!accounts.has(id) || accounts.get(id) !== password) throw { code: "auth/invalid-credential" };
      me = { id, uid: "local-" + id };
      authCb(me);
    },
    async signUp(id, password) {
      await sleep(400);
      if (accounts.has(id)) throw { code: "auth/email-already-in-use" };
      accounts.set(id, password);
      me = { id, uid: "local-" + id };
      authCb(me);
    },
    async signOut() { me = null; authCb(null); },
    watchMessages(limit, cb) { const f = list => cb(list.slice(-limit)); msgCbs.add(f); setTimeout(() => f(msgs.slice()), 150); return () => msgCbs.delete(f); },
    watchPresence(cb) { presCbs.add(cb); setTimeout(emitP, 0); return () => presCbs.delete(cb); },
    async send(m) { add({ type: "text", text: m.text, replyTo: m.replyTo || null }); },
    async sendImage(m, data) {
      const id = "img" + (++seq);
      imgCache.set(id, Promise.resolve(data));
      add({ type: "image", text: m.text || "", replyTo: m.replyTo || null, imageId: id, w: m.w, h: m.h });
    },
    async getImage() { return null; },
    async react(id, emoji) {
      msgs = msgs.map(x => {
        if (x.id !== id) return x;
        const r = { ...x.reactions };
        if (emoji) r[me.id] = emoji; else delete r[me.id];
        return { ...x, reactions: r };
      });
      emit();
    },
    async deleteMessage(m) { msgs = msgs.filter(x => x.id !== m.id); emit(); },
    async setPresence(p) {
      if (!me) return;
      const cur = pres[me.id] || {};
      for (const k in p) cur[k] = p[k] === NOW ? new Date() : p[k];
      pres[me.id] = cur;
      emitP();
    },
  };
}

