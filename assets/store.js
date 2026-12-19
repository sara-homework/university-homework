const CFG = window.APP_CONFIG || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CUR = CFG.currency || "د.أ";
const FREE_OVER = CFG.freeDeliveryOver ?? 10;
const DELIVERY = CFG.deliveryFee ?? 1;
const money = n => `${n.toFixed(2)} ${CUR}`;
const moneyHTML = n => `${n.toFixed(2)}<small>${CUR}</small>`;

/* ---------------- Photos (Unsplash, free licence) ---------------- */
const PHOTO = {
  hero: "1646615077267-97c6088b74d9",
  heroStack: "1551024601-bec78aea704b",
  glazed: "1597419765826-5b03fa018c18",
  strawberry: "1783171375537-af3cca3ba347",
  pink: "1626094309830-abbb0c99da4a",
  chocsprinkle: "1740872569638-0bacd19ed6bc",
  doublechoc: "1551106652-a5bcf4b29ab6",
  caramel: "1685779923180-b78b6b8231b9",
  blue: "1631397833253-aac001967638",
  raspberry: "1769372742179-ed95c30f8b94",
  jam: "1619875594588-65166d11d94e",
  cream: "1631956356592-555d93794ca1",
  powdered: "1775244384610-fe5358835f7a",
  box6: "1514517521153-1be72277b32f",
  box12: "1618427012521-6a6d79af2c3b",
  box24: "1527515545081-5db817172677",
  story1: "1730742645649-c224bbe648b3",
  story2: "1527904324834-3bda86da6771",
  cta: "1551024601-bec78aea704b",
  g1: "1785386451920-a22dc8eb1206",
  g2: "1631397831887-936e99c984de",
  g3: "1694319838098-77a2586f667c",
  g4: "1649035570125-fc9c965cc51c",
  g5: "1562945431-ce2b63d5a7fe",
  g6: "1650846852086-a2a172d34dc5",
};
const src = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ""}&q=75`;
const img = (id, w, h, alt = "", cls = "", eager = false) =>
  `<img class="${cls}" src="${src(id, w, h)}" srcset="${src(id, w, h)} 1x, ${src(id, w * 2, h ? h * 2 : 0)} 2x" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

/* ---------------- Catalogue ---------------- */
const CATS = [
  { id: "all", name: "الكل" },
  { id: "classic", name: "كلاسيك" },
  { id: "special", name: "مميز" },
  { id: "filled", name: "محشي" },
];

const PRODUCTS = [
  { id: "glazed", cat: "classic", name: "كلاسيك جليز", price: 0.75,
    desc: "عجينة هشة مع طبقة جليز لامعة.", long: "الدونات الأصلية اللي بلّشنا فيها. عجينة خفيفة متل الغيمة، مقلية على حرارة مظبوطة، ومغطّاية بطبقة جليز رقيقة بتلمع.", tags: ["خفيف", "الأصلي"] },
  { id: "strawberry", cat: "classic", name: "فراولة ورشّات", price: 0.95, badge: ["الأكثر طلباً", "hot"],
    desc: "كريمة فراولة مع رشّات ملونة.", long: "طبقة كريمة فراولة طبيعية مع رشّات ملونة. الحبة اللي بيحبها الكبار قبل الصغار.", tags: ["فراولة", "ملوّن"] },
  { id: "pink", cat: "classic", name: "وردي فانيلا", price: 0.85,
    desc: "جليز وردي ناعم بطعمة الفانيلا.", long: "جليز وردي ناعم بطعمة فانيلا خفيفة. بسيطة، حلوة، ومثالية مع فنجان قهوة.", tags: ["فانيلا", "ناعم"] },
  { id: "chocsprinkle", cat: "classic", name: "شوكولا ورشّات", price: 1.00,
    desc: "شوكولا حليب مع رشّات ملونة.", long: "طبقة شوكولا حليب غنية مع رشّات ملونة مقرمشة. الاختيار اللي ما بيخيّب.", tags: ["شوكولا", "رشّات"] },
  { id: "doublechoc", cat: "special", name: "دبل شوكولا", price: 1.25,
    desc: "شوكولا غامقة مع خطوط شوكولا بيضا.", long: "طبقة غنية من الشوكولا الغامقة، وفوقها خطوط شوكولا بيضا ورشّات. لعشاق الشوكولا الحقيقيين.", tags: ["شوكولا غامقة", "غني"] },
  { id: "caramel", cat: "special", name: "كراميل وزبدة", price: 1.20,
    desc: "جليز كراميل مع خطوط زبدة مكرملة.", long: "جليز كراميل منطبخ على نار هادية، مع خطوط من صوص الزبدة المكرملة.", tags: ["كراميل", "زبدة"] },
  { id: "blue", cat: "special", name: "بلوبيري ورشّات", price: 1.15, badge: ["جديد", "new"],
    desc: "جليز بلوبيري مع رشّات ملونة.", long: "جليز بلوبيري بلون السما مع رشّات ملونة. نكهة الأسبوع اللي الكل عم يسأل عنها.", tags: ["بلوبيري", "جديد"] },
  { id: "raspberry", cat: "special", name: "كريمة وتوت العليق", price: 1.50,
    desc: "كريمة طازة مع حبة توت عليق.", long: "دونات طرية فوقها كريمة طازة وحبة توت عليق كاملة. خفيفة ومنعشة.", tags: ["توت", "كريمة"] },
  { id: "jam", cat: "filled", name: "محشي توت", price: 1.25,
    desc: "محشي مربى توت أحمر لآخره.", long: "دونات طرية محشية لآخرها بمربى توت أحمر طبيعي، ومغطّاية بشوكولا.", tags: ["توت", "محشي"] },
  { id: "cream", cat: "filled", name: "محشي كريمة", price: 1.30,
    desc: "محشي كريمة فانيلا وفوقه كريمة.", long: "كريمة فانيلا ناعمة من جوّا ومن فوق. منحضّرها كل يوم الصبح بالمطبخ.", tags: ["فانيلا", "كريمي"] },
  { id: "powdered", cat: "filled", name: "محشي بسكر بودرة", price: 1.25, badge: ["الأكثر طلباً", "hot"],
    desc: "محشي مربى ومرشوش سكر بودرة.", long: "حبات صغيرة طرية محشية مربى، ومرشوشة سكر بودرة. أطيب شي مع القهوة.", tags: ["سكر بودرة", "محشي"] },
];

const BOXES = [
  { id: "box6", name: "علبة ٦ مشكّلة", price: 5.25, was: 6.10, desc: "تشكيلة من ٦ نكهات، مثالية لشخصين." },
  { id: "box12", name: "علبة ١٢ مشكّلة", price: 9.90, was: 12.20, desc: "الأكثر طلباً للعزايم والسهرات مع الشلة.", featured: true },
  { id: "box24", name: "علبة الحفلات ٢٤", price: 18.50, was: 24.40, desc: "لأعياد الميلاد والمناسبات الكبيرة." },
];

const ALL = [...PRODUCTS, ...BOXES.map(b => ({ ...b, isBox: true }))];
const byId = id => ALL.find(p => p.id === id);

/* ---------------- Static photos ---------------- */
const put = (sel, html) => $$(`[data-photo="${sel}"]`).forEach(el => el.innerHTML = html);
put("hero", img(PHOTO.hero, 900, 1050, "دونات بالشوكولا والفراولة", "", true));
put("heroSmall1", img(PHOTO.blue, 160, 160, "", "", true));
put("heroSmall2", img(PHOTO.doublechoc, 160, 160, "", "", true));
put("mark", img(PHOTO.strawberry, 96, 96, "", "", true));
put("mark2", img(PHOTO.strawberry, 96, 96, ""));
put("story1", img(PHOTO.story1, 700, 820, "تشكيلة دونات على ستاند"));
put("story2", img(PHOTO.story2, 420, 420, "دونات طازة"));
put("cta", img(PHOTO.cta, 1400, 600, ""));
["g1", "g2", "g3", "g4", "g5", "g6"].forEach((g, i) => put(g, img(PHOTO[g], i % 3 === 0 ? 600 : 420, i % 3 === 0 ? 760 : 420, "دونات من مطبخنا")));

$$("[data-shop]").forEach(el => el.textContent = CFG.shopName || el.textContent);
$$("[data-free]").forEach(el => el.textContent = money(FREE_OVER));
$("#year").textContent = new Date().getFullYear();

const flavors = ["كلاسيك جليز", "دبل شوكولا", "بلوبيري ورشّات", "كراميل وزبدة", "فراولة ورشّات", "محشي توت", "كريمة وتوت العليق"];
const half = `<span>${flavors.map(f => `${f} <i>✦</i>`).join(" ")}</span>`;
$("#marquee").innerHTML = half + half;

/* ---------------- Cart state ---------------- */
const cart = new Map();
const favs = new Set();
const qty = id => cart.get(id) || 0;
function setQty(id, n) {
  const before = qty(id);
  if (n <= 0) cart.delete(id); else cart.set(id, Math.min(n, 99));
  if (n > before) bumpBadge();
  renderBuyButtons();
  renderCart();
}

/* ---------------- Menu ---------------- */
let currentCat = "all";
function renderChips() {
  $("#chips").innerHTML = "";
  for (const c of CATS) {
    const n = c.id === "all" ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === c.id).length;
    const b = document.createElement("button");
    b.className = "chip" + (c.id === currentCat ? " on" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", c.id === currentCat);
    b.innerHTML = `${c.name}<small>${n}</small>`;
    b.onclick = () => { currentCat = c.id; renderChips(); renderGrid(); };
    $("#chips").append(b);
  }
}

const plusIcon = `<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>`;
const heartIcon = `<svg viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;

function buyHTML(id) {
  const q = qty(id);
  return q
    ? `<div class="stepper"><button data-dec="${id}" aria-label="أقل">−</button><b>${q}</b><button data-inc="${id}" aria-label="أكتر">+</button></div>`
    : `<button class="add" data-inc="${id}">${plusIcon}أضف</button>`;
}

function renderGrid() {
  const grid = $("#grid");
  grid.innerHTML = "";
  PRODUCTS.filter(p => currentCat === "all" || p.cat === currentCat).forEach((p, i) => {
    const el = document.createElement("article");
    el.className = "card";
    el.style.animationDelay = `${i * 45}ms`;
    el.innerHTML = `
      <div class="card-photo" data-open="${p.id}">
        ${img(PHOTO[p.id], 520, 520, p.name)}
        ${p.badge ? `<span class="badge ${p.badge[1]}">${p.badge[0]}</span>` : ""}
      </div>
      <button class="fav${favs.has(p.id) ? " on" : ""}" data-fav="${p.id}" aria-label="مفضلة">${heartIcon}</button>
      <div class="card-body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="card-foot"><span class="price">${moneyHTML(p.price)}</span><div class="buy" data-buy="${p.id}">${buyHTML(p.id)}</div></div>
      </div>`;
    grid.append(el);
  });
}

function renderBoxes() {
  $("#boxGrid").innerHTML = BOXES.map(b => `
    <article class="box-card reveal${b.featured ? " featured" : ""}">
      <div class="box-photo" data-open="${b.id}">${img(PHOTO[b.id], 720, 540, b.name)}<span class="save">وفّر ${Math.round((1 - b.price / b.was) * 100)}%</span>${b.featured ? `<span class="badge hot">الأكثر طلباً</span>` : ""}</div>
      <div class="box-body">
        <h3>${b.name}</h3>
        <p>${b.desc}</p>
        <div class="row"><span class="price">${moneyHTML(b.price)}<span class="was">${b.was.toFixed(2)}</span></span><div class="buy" data-buy="${b.id}">${buyHTML(b.id)}</div></div>
      </div>
    </article>`).join("");
}

function renderBuyButtons() {
  $$("[data-buy]").forEach(el => el.innerHTML = buyHTML(el.dataset.buy));
}

document.addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const fav = e.target.closest("[data-fav]");
  const open = e.target.closest("[data-open]");
  if (inc) {
    const id = inc.dataset.inc;
    if (!qty(id) && !inc.closest(".drawer")) toast(`انضافت ${byId(id).name} للسلة 🍩`);
    setQty(id, qty(id) + 1);
  } else if (dec) setQty(dec.dataset.dec, qty(dec.dataset.dec) - 1);
  else if (fav) {
    const id = fav.dataset.fav;
    favs.has(id) ? favs.delete(id) : favs.add(id);
    fav.classList.toggle("on", favs.has(id));
  } else if (open) openProduct(open.dataset.open);
});

/* ---------------- Product modal ---------------- */
let pmId = null, pmQty = 1;
const pModal = $("#pModal");
function openProduct(id) {
  const p = byId(id);
  pmId = id; pmQty = 1;
  $("#pmArt").innerHTML = img(PHOTO[p.id], 700, 700, p.name);
  $("#pmCat").textContent = p.isBox ? "علب" : CATS.find(c => c.id === p.cat)?.name || "";
  $("#pmName").textContent = p.name;
  $("#pmLong").textContent = p.long || p.desc;
  $("#pmTags").innerHTML = (p.tags || []).map(t => `<span>${t}</span>`).join("");
  $("#pmPrice").innerHTML = moneyHTML(p.price);
  updatePm();
  pModal.showModal();
}
function updatePm() {
  $("#pmQty").textContent = pmQty;
  $("#pmAdd").textContent = `أضف للسلة · ${money(byId(pmId).price * pmQty)}`;
}
$("#pmMinus").onclick = () => { pmQty = Math.max(1, pmQty - 1); updatePm(); };
$("#pmPlus").onclick = () => { pmQty = Math.min(99, pmQty + 1); updatePm(); };
$("#pmAdd").onclick = () => {
  setQty(pmId, qty(pmId) + pmQty);
  toast(`انضافت ${byId(pmId).name} للسلة 🍩`);
  pModal.close();
};
$$("dialog").forEach(d => {
  d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
});

/* ---------------- Cart drawer ---------------- */
const drawer = $("#drawer"), scrim = $("#scrim");
function openCart() {
  drawer.classList.add("on"); scrim.classList.add("on");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  drawer.classList.remove("on"); scrim.classList.remove("on");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
$("#cartBtn").onclick = openCart;
$("#closeDrawer").onclick = closeCart;
scrim.onclick = closeCart;
document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("on")) closeCart(); });

function totals() {
  let sub = 0, count = 0;
  for (const [id, q] of cart) { sub += byId(id).price * q; count += q; }
  const del = sub === 0 || sub >= FREE_OVER ? 0 : DELIVERY;
  return { sub, count, del, total: sub + del };
}

function renderCart() {
  const { sub, count, del, total } = totals();
  const badge = $("#cartBadge");
  badge.textContent = count;
  badge.classList.toggle("on", count > 0);
  $("#drawerCount").textContent = count;

  const lines = $("#lines");
  if (!count) {
    lines.innerHTML = `<div class="empty"><span class="e-ic">🛍️</span><b>سلّتك فاضية</b><br><small>ضيف شوية دونات وارجع لهون.</small></div>`;
  } else {
    lines.innerHTML = "";
    for (const [id, q] of cart) {
      const p = byId(id);
      const row = document.createElement("div");
      row.className = "line";
      row.innerHTML = `<div class="thumb">${img(PHOTO[id], 128, 128, "")}</div>
        <div class="info"><b>${p.name}</b><small>${money(p.price)} × ${q}</small></div>
        <div class="stepper"><button data-dec="${id}" aria-label="أقل">−</button><b>${q}</b><button data-inc="${id}" aria-label="أكتر">+</button></div>`;
      lines.append(row);
    }
  }
  const left = Math.max(0, FREE_OVER - sub);
  $("#freeText").innerHTML = left > 0
    ? `ضيف <b>${money(left)}</b> كمان وبيصير التوصيل مجاني 🚚`
    : `🎉 التوصيل عليك مجاني!`;
  $("#freeFill").style.width = Math.min(100, sub / FREE_OVER * 100) + "%";
  $("#subtotal").textContent = money(sub);
  $("#delivery").textContent = del ? money(del) : "مجاني";
  $("#total").textContent = money(total);
  $("#placeOrder").textContent = count ? `تأكيد الطلب · ${money(total)}` : "تأكيد الطلب";
}

function bumpBadge() {
  const b = $("#cartBadge");
  b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}

/* ---------------- Checkout (+ the hidden door) ---------------- */
function normalizePhone(s) {
  let d = String(s).replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("962")) d = "0" + d.slice(3);
  return d;
}
async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

const form = $("#checkout");
form.addEventListener("submit", async e => {
  e.preventDefault();
  const phoneInput = $("#phone");
  const phone = normalizePhone(phoneInput.value);

  if (phone && CFG.secretPhoneHash && crypto.subtle && (await sha256(phone)) === CFG.secretPhoneHash) {
    phoneInput.value = "";
    closeCart();
    const btn = $("#placeOrder");
    btn.disabled = true;
    try { (await import("./account.js")).open(); }
    finally { btn.disabled = false; }
    return;
  }

  // Normal visitors: validate, then explain that online ordering is paused. Nothing is saved or sent.
  $$(".field", form).forEach(f => f.classList.remove("err"));
  if (!totals().count) return toast("سلّتك فاضية، ضيف شي أول 🍩");
  let bad = null;
  for (const name of ["name", "phone", "address"]) {
    const input = form.elements[name];
    const ok = name === "phone" ? phone.length >= 9 : input.value.trim().length > 1;
    if (!ok) { input.closest(".field").classList.add("err"); bad = bad || input; }
  }
  if (bad) { bad.focus(); return toast("كمّل معلومات التوصيل لو سمحت"); }
  $("#infoModal").showModal();
});

/* ---------------- Misc UI ---------------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2200);
}

const hdr = $(".hdr");
addEventListener("scroll", () => hdr.classList.toggle("scrolled", scrollY > 10), { passive: true });

const burger = $("#burger"), nav = $("#nav");
burger.onclick = () => {
  const on = nav.classList.toggle("on");
  burger.setAttribute("aria-expanded", on);
};
nav.addEventListener("click", e => { if (e.target.closest("a")) nav.classList.remove("on"); });

renderChips();
renderGrid();
renderBoxes();
renderCart();

const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
}, { threshold: .12 });
$$(".reveal").forEach(el => io.observe(el));
