// ===== ISKREEN — TV Renting System · PUP Calauan Campus =====
// Front-end only. All data is saved in this browser (localStorage).

const STORE_KEY = "iskreen_v2";
const SESSION_KEY = "iskreen_session";

// Change these to the real admin contact details.
const CONTACT = {
  place: "ISKREEN Desk, Admin Office",
  hours: "Monday – Friday, 8:00 AM – 5:00 PM",
};

// ---------------------------------------------------------------- Icons
const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const F = (d) => `<svg viewBox="0 0 24 24" fill="currentColor">${d}</svg>`;
const ICONS = {
  user: F('<circle cx="12" cy="7.5" r="4.5"/><path d="M3.5 21c0-4.6 3.8-7.5 8.5-7.5s8.5 2.9 8.5 7.5z"/>'),
  userCircle: F('<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 14a8 8 0 0 1-6.2-2.9C7 15.4 9.3 14.5 12 14.5s5 .9 6.2 2.6A8 8 0 0 1 12 20z"/>'),
  lock: F('<rect x="4.5" y="10" width="15" height="11.5" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/>'),
  eye: S('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: S('<path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M2 2l20 20"/>'),
  arrow: S('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  users: F('<circle cx="9" cy="7.5" r="3.6"/><circle cx="17" cy="8.5" r="2.8"/><path d="M1.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5z"/><path d="M17.5 13c3 0 5.5 1.9 5.5 5.2V20h-4.6c0-2.6-1-4.9-3.2-6.4.7-.4 1.5-.6 2.3-.6z"/>'),
  shield: F('<path d="M12 1.5 3.5 5v6.2c0 5.4 3.6 9.9 8.5 11.3 4.9-1.4 8.5-5.9 8.5-11.3V5z"/><path d="m8 12 3 3 5-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  home: F('<path d="M12 2.5 1.5 11.5h3V21h5.5v-6h4v6h5.5v-9.5h3z"/>'),
  tv: S('<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  tvRetro: S('<rect x="2.5" y="7" width="19" height="14" rx="2.5"/><path d="m7.5 2.5 4.5 4.5 4.5-4.5"/>'),
  calendar: S('<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>'),
  bell: F('<path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v4.3L3.5 17v1h17v-1l-2-3.7V9A6.5 6.5 0 0 0 12 2.5z"/><path d="M9.5 19.5a2.5 2.5 0 0 0 5 0z"/>'),
  logout: S('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>'),
  chart: F('<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="17" rx="1"/><rect x="17" y="8" width="4" height="13" rx="1"/>'),
  gear: F('<path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.3 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/>'),
  plus: S('<circle cx="12" cy="12" r="9.5"/><path d="M12 8v8M8 12h8"/>'),
  headset: S('<path d="M3.5 14v-2a8.5 8.5 0 0 1 17 0v2"/><rect x="2.5" y="13" width="4.5" height="7" rx="1.5"/><rect x="17" y="13" width="4.5" height="7" rx="1.5"/><path d="M19 20c0 1.5-2 2-4.5 2"/>'),
  menu: S('<path d="M3 6h18M3 12h18M3 18h18"/>'),
  chevron: S('<path d="m6 9 6 6 6-6"/>'),
  edit: S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  trash: S('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  search: S('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  check: S('<path d="m5 12 5 5 9-10"/>'),
  idCard: S('<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.5 16c.5-1.6 1.6-2.4 3-2.4s2.5.8 3 2.4M14 10h4.5M14 13.5h3"/>'),
  mail: S('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6.5 9 6.5 9-6.5"/>'),
  money: S('<circle cx="12" cy="12" r="9.5"/><path d="M15 8.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.3 0 3.2 6 1.7 6 4.9 0 1.4-1.3 2.3-3 2.3-1.4 0-2.5-.6-3-1.6M12 5.5V7M12 16.5V18"/>'),
};
function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    if (!el.dataset.painted) { el.innerHTML = ICONS[el.dataset.icon] || ""; el.dataset.painted = "1"; }
  });
}
const icon = (name) => `<span data-icon="${name}"></span>`;

// ---------------------------------------------------------------- Seal & Logo
function paintBrand() {
  document.querySelectorAll(".seal").forEach((el) => (el.innerHTML = `<img src="assets/pup-logo-gold.png" alt="PUP seal" />`));
  document.querySelectorAll(".logo").forEach((el) =>
    (el.innerHTML = `<span class="word"><span class="w1">ISK</span><span class="w2">REEN</span></span>`));
}

// ---------------------------------------------------------------- Data
const $ = (id) => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const peso = (n) => "₱" + Number(n).toLocaleString("en-PH");
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function isoDate(offset = 0, base) {
  const d = base ? new Date(base + "T00:00:00") : new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// Rental hours (minutes from midnight) and time-slot size
const OPEN = 7 * 60;   // 7:00 AM
const CLOSE = 21 * 60; // 9:00 PM
const STEP = 30;
const PRICE = 100; // ₱ per day, same for every TV
const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const toHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
function fmtTime(t) {
  const m = typeof t === "number" ? t : toMin(t);
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const timeRange = (r) => (r.start ? `${fmtTime(r.start)} – ${fmtTime(r.end)}` : "Whole day");
function timeAgo(ts) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr${h > 1 ? "s" : ""} ago`;
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function seed() {
  const users = [
    { id: "admin", name: "Admin", username: "admin", email: "admin@iskreen.local", password: "admin123", role: "admin", type: "Admin" },
    { id: "u1", name: "Juan Dela Cruz", username: "juan", email: "juan@iskreen.local", password: "1234", role: "user", type: "Student" },
    { id: "u2", name: "Maria Santos", username: "maria", email: "maria@iskreen.local", password: "1234", role: "user", type: "Student" },
    { id: "u3", name: "Carlos Reyes", username: "carlos", email: "carlos@iskreen.local", password: "1234", role: "user", type: "Professor" },
  ];
  const tvs = [
    { id: "tv32", name: 'Smart TV 32"', price: PRICE, units: 1, screen: "city" },
    { id: "tv43", name: 'Smart TV 43"', price: PRICE, units: 1, screen: "mountain" },
    { id: "tv50", name: 'Smart TV 50"', price: PRICE, units: 1, screen: "wave" },
    { id: "tv55", name: 'Smart TV 55"', price: PRICE, units: 1, screen: "sunset" },
  ];
  const now = Date.now();
  const rentals = [
    { id: uid(), userId: "u3", tvId: "tv50", date: isoDate(-9), days: 2, start: "08:00", end: "12:00", price: PRICE, status: "returned", paid: true, pickedUp: true, created: now - 9 * 864e5 },
    { id: uid(), userId: "u1", tvId: "tv32", date: isoDate(-6), days: 3, start: "13:00", end: "17:00", price: PRICE, status: "returned", paid: true, pickedUp: true, created: now - 6 * 864e5 },
    { id: uid(), userId: "u3", tvId: "tv32", date: isoDate(-1), days: 1, start: "09:00", end: "11:30", price: PRICE, status: "returned", paid: true, pickedUp: true, created: now - 864e5 },
    { id: uid(), userId: "u2", tvId: "tv55", date: isoDate(0), days: 2, start: "10:00", end: "15:00", price: PRICE, status: "active", paid: true, pickedUp: true, created: now - 2 * 36e5 },
    { id: uid(), userId: "u1", tvId: "tv43", date: isoDate(0), days: 3, start: "07:30", end: "12:00", price: PRICE, status: "active", paid: false, pickedUp: false, created: now - 36e5 },
  ];
  const notifications = [
    { id: uid(), userId: "u1", text: 'Your rental of Smart TV 43" is confirmed. Good luck with your class!', ts: now - 36e5, read: false },
    { id: uid(), userId: "u1", text: 'Thanks for returning Smart TV 32". See you again!', ts: now - 3 * 864e5, read: true },
  ];
  return { users, tvs, rentals, notifications };
}

let db;
function load() {
  try { db = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { db = null; }
  if (!db || !db.users) { db = seed(); save(); }
  // One-time update: every TV costs the same flat rate per day.
  if (!db.flatPrice) { db.tvs.forEach((t) => (t.price = PRICE)); db.flatPrice = true; save(); }
  // One-time update: each TV model has a single unit.
  if (!db.singleUnit) { db.tvs.forEach((t) => (t.units = 1)); db.singleUnit = true; save(); }
  // "Staff" accounts are now called "Professor"
  db.users.forEach((u) => { if (u.type === "Staff") u.type = "Professor"; });
  // One-time update: add payment & pickup tracking to rentals saved before it existed.
  if (!db.tracking) {
    db.rentals.forEach((r) => {
      if (r.paid === undefined) r.paid = r.status === "returned";
      if (r.pickedUp === undefined) r.pickedUp = r.status === "returned";
    });
    db.tracking = true; save();
  }
}
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(db));

const userById = (id) => db.users.find((u) => u.id === id);
// New sign-ups are "pending" until the admin approves them. Older accounts have no status and count as approved.
const pendingUsers = () => db.users.filter((u) => u.role === "user" && u.status === "pending");
const approvedUsers = () => db.users.filter((u) => u.role === "user" && u.status !== "pending");
const tvById = (id) => db.tvs.find((t) => t.id === id);
const activeCount = (tvId) => db.rentals.filter((r) => r.tvId === tvId && r.status === "active").length;
// Units free at this moment (rentals booked for other times don't count)
const available = (tv) => {
  const m = nowMin();
  return Math.max(0, tv.units - unitsBusy(tv.id, { date: isoDate(0), days: 1, start: toHHMM(m), end: toHHMM(m + 1) }));
};
// Timed rentals end on their last day at the end time; older rentals without times end the day after.
const returnDate = (r) => isoDate(r.start ? r.days - 1 : r.days, r.date);
const endsAt = (r) => new Date(`${returnDate(r)}T${r.start ? r.end : "00:00"}:00`).getTime();
const isOverdue = (r) => r.status === "active" && r.pickedUp && Date.now() > endsAt(r);
// Do two rentals use the TV on a shared day during shared hours?
function overlaps(a, b) {
  const daysOverlap = a.date <= isoDate(b.days - 1, b.date) && b.date <= isoDate(a.days - 1, a.date);
  const [as, ae] = a.start ? [toMin(a.start), toMin(a.end)] : [0, 1440];
  const [bs, be] = b.start ? [toMin(b.start), toMin(b.end)] : [0, 1440];
  return daysOverlap && as < be && bs < ae;
}
const unitsBusy = (tvId, slot) => db.rentals.filter((r) => r.tvId === tvId && r.status === "active" && overlaps(r, slot)).length;
const total = (r) => r.price * r.days;
// Rental flow: Booked → Picked up → Returned. Payment is tracked separately (Unpaid / Paid).
const isMissed = (r) => r.status === "active" && !r.pickedUp && Date.now() > endsAt(r);
function statusPill(r) {
  if (r.status === "returned") return `<span class="pill returned">Returned</span>`;
  if (isOverdue(r)) return `<span class="pill overdue">Overdue</span>`;
  if (isMissed(r)) return `<span class="pill overdue">Not picked up</span>`;
  return r.pickedUp ? `<span class="pill picked">Picked up</span>` : `<span class="pill booked">Booked</span>`;
}
const payPill = (r) => (r.paid ? `<span class="pill paid">Paid</span>` : `<span class="pill unpaid">Unpaid</span>`);
function tvVisual(tv) {
  return `<div class="tv-frame"><div class="tv-screen scr-${esc(tv?.screen || "city")}"></div></div>`;
}
function notify(userId, text) {
  db.notifications.unshift({ id: uid(), userId, text, ts: Date.now(), read: false });
}

// ---------------------------------------------------------------- Session & routing
let me = null;
let view = "dashboard";
let role = "user";

const NAV = {
  user: [
    ["dashboard", "home", "Dashboard"],
    ["browse", "tv", "Browse TVs"],
    ["rentals", "calendar", "My Rentals"],
    ["notifications", "bell", "Notifications"],
    ["account", "user", "Account"],
  ],
  admin: [
    ["dashboard", "home", "Dashboard"],
    ["tvs", "tv", "Manage TVs"],
    ["rentals", "calendar", "Manage Rentals"],
    ["users", "users", "Users"],
    ["reports", "chart", "Reports"],
    ["settings", "gear", "Settings"],
  ],
};

function start() {
  load();
  paintBrand();
  const sid = sessionStorage.getItem(SESSION_KEY);
  me = sid ? userById(sid) : null;
  me ? showApp() : showLogin();
  paintIcons();
}

function showLogin() {
  $("appView").hidden = true;
  $("loginView").hidden = false;
  $("loginForm").reset();
  $("loginError").textContent = "";
  $("loginForm").hidden = false;
  $("signupForm").hidden = true;
}
function showApp() {
  $("loginView").hidden = true;
  $("appView").hidden = false;
  $("helloText").textContent = me.role === "admin" ? "Admin" : `Hello, ${me.name}!`;
  go("dashboard");
}
function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  me = null;
  closeMenus();
  showLogin();
}

function go(name) {
  view = name;
  renderNav();
  const views = me.role === "admin" ? ADMIN_VIEWS : USER_VIEWS;
  $("content").innerHTML = (views[name] || views.dashboard)();
  paintIcons($("content"));
  labelTables($("content"));
  closeMenus();
  window.scrollTo({ top: 0 });
}

function renderNav() {
  const unread = db.notifications.filter((n) => n.userId === me.id && !n.read).length;
  const pending = me.role === "admin" ? pendingUsers().length : 0;
  const badge = (n) => (n ? `<span class="badge">${n}</span>` : "");
  $("sideNav").innerHTML = NAV[me.role].map(([key, ic, label]) => `
    <button class="side-link ${view === key ? "active" : ""}" data-go="${key}">
      ${icon(ic)}${label}${key === "notifications" ? badge(unread) : ""}${key === "users" ? badge(pending) : ""}
    </button>`).join("");
  paintIcons($("sideNav"));
}

// ---------------------------------------------------------------- USER views
function tvCards(list) {
  if (!list.length) return `<div class="empty">${icon("tv")}<p>No TVs match your search.</p></div>`;
  return `<div class="tv-grid">${list.map((tv) => {
    const left = available(tv);
    return `<article class="tv-card">
      ${tvVisual(tv)}
      <h4>${esc(tv.name)}</h4>
      <p class="price">${peso(tv.price)} <small>/ day</small></p>
      <p class="stock ${left ? "" : "out"}">${left ? (tv.units > 1 ? `${left} of ${tv.units} free right now` : "Available right now") : "In use now · book a later time"}</p>
      <button class="btn btn-maroon btn-sm" data-action="rent" data-id="${tv.id}">${icon("calendar")} Rent Now</button>
    </article>`;
  }).join("")}</div>`;
}

const USER_VIEWS = {
  dashboard() {
    return `
    <section class="hero">
      <div class="hero-art" aria-hidden="true"><div class="building"></div></div>
      <div class="hero-text">
        <h1>Welcome to <span>ISKREEN!</span></h1>
        <p>Rent a TV, anytime, anywhere<br />at PUP Calauan Campus.</p>
        <button class="btn btn-gold" data-go="browse">Rent Now ${icon("arrow")}</button>
      </div>
    </section>

    <section>
      <div class="card-head">
        <h2 class="section-title">${icon("tvRetro")} Available TVs</h2>
        <button class="link-btn" data-go="browse">View All ${icon("arrow")}</button>
      </div>
      ${tvCards(db.tvs.slice(0, 4))}
    </section>

    <section class="card help-bar">
      ${icon("headset")}
      <div><h4>Need Help?</h4><p>Contact the Admin for assistance.</p></div>
      <button class="btn btn-maroon btn-sm" data-action="contact">Contact Admin ${icon("arrow")}</button>
    </section>`;
  },

  browse() {
    return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">${icon("tv")} Browse TVs</h2>
        <label class="search">${icon("search")}<input id="tvSearch" placeholder="Search TV size or name" /></label>
      </div>
      <div id="tvResults">${tvCards(db.tvs)}</div>
    </section>`;
  },

  rentals() {
    const mine = db.rentals.filter((r) => r.userId === me.id).sort((a, b) => b.created - a.created);
    return `
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("calendar")} My Rentals</h2></div>
      ${mine.length ? `<div class="table-wrap"><table>
        <thead><tr><th>TV Model</th><th>Rent Date</th><th>Time</th><th>Return By</th><th>Days</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
        <tbody>${mine.map((r) => `<tr>
          <td>${esc(tvById(r.tvId)?.name || "Removed TV")}</td>
          <td>${fmtDate(r.date)}</td><td>${timeRange(r)}</td><td>${fmtDate(returnDate(r))}</td>
          <td>${r.days}</td><td>${peso(total(r))}</td><td>${payPill(r)}</td><td>${statusPill(r)}</td></tr>`).join("")}
        </tbody></table></div>`
      : `<div class="empty">${icon("calendar")}<p>You have no rentals yet.</p><br><button class="btn btn-maroon btn-sm" data-go="browse">Browse TVs</button></div>`}
    </section>`;
  },

  notifications() {
    const list = db.notifications.filter((n) => n.userId === me.id);
    const html = `
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("bell")} Notifications</h2></div>
      ${list.length ? list.map((n) => `
        <div class="notif ${n.read ? "" : "unread"}">${icon("bell")}
          <div><p>${esc(n.text)}</p><time>${timeAgo(n.ts)}</time></div>
        </div>`).join("") : `<div class="empty">${icon("bell")}<p>No notifications yet.</p></div>`}
    </section>`;
    list.forEach((n) => (n.read = true));
    save();
    setTimeout(renderNav);
    return html;
  },

  account() {
    const count = db.rentals.filter((r) => r.userId === me.id).length;
    return `
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("user")} My Account</h2></div>
      <div class="grid-2">
        <div class="field"><label>Full name</label><input value="${esc(me.name)}" disabled /></div>
        <div class="field"><label>Username</label><input value="${esc(me.username)}" disabled /></div>
        <div class="field"><label>Email</label><input value="${esc(me.email)}" disabled /></div>
        <div class="field"><label>Type</label><input value="${esc(me.type)}${me.role === "user" ? ` · ${count} rental(s)` : ""}" disabled /></div>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("lock")} Change Password</h2></div>
      <form id="pwForm" novalidate>
        <div class="grid-2">
          <div class="field"><label for="pwOld">Current password</label><input type="password" id="pwOld" /></div>
          <div class="field"><label for="pwNew">New password (min. 4 characters)</label><input type="password" id="pwNew" /></div>
        </div>
        <p class="form-error" id="pwError"></p><br>
        <button class="btn btn-maroon">Save Password</button>
      </form>
    </section>`;
  },
};

// ---------------------------------------------------------------- ADMIN views
function rentalRows(list, withActions) {
  return list.map((r) => `<tr>
    <td>${esc(userById(r.userId)?.name || "Deleted user")}</td>
    <td>${esc(tvById(r.tvId)?.name || "Removed TV")}</td>
    <td>${fmtDate(r.date)}</td>
    <td>${timeRange(r)}</td>
    ${withActions ? `<td>${fmtDate(returnDate(r))}</td><td>${r.days}</td><td>${peso(total(r))}</td>` : ""}
    <td>${payPill(r)}</td>
    <td>${statusPill(r)}</td>
    ${withActions ? `<td>${rentalActions(r)}</td>` : ""}
  </tr>`).join("");
}
// Admin buttons for the next steps of a rental
function rentalActions(r) {
  const b = (action, ic, label) => `<button class="btn btn-ghost btn-sm" data-action="${action}" data-id="${r.id}" title="Mark as ${label.toLowerCase()}">${icon(ic)} ${label}</button>`;
  const btns = [];
  if (!r.paid) btns.push(b("paid", "money", "Paid"));
  if (r.status === "active" && !r.pickedUp) btns.push(b("pickup", "tv", "Picked Up"));
  if (r.status === "active" && r.pickedUp) btns.push(b("return", "check", "Returned"));
  return btns.length ? `<div class="row-actions">${btns.join("")}</div>` : `<span class="done">${icon("check")} Complete</span>`;
}
let rentalFilter = "all";

const ADMIN_VIEWS = {
  dashboard() {
    const totalTVs = db.tvs.reduce((s, t) => s + Number(t.units), 0);
    const users = approvedUsers().length;
    const waiting = pendingUsers().length;
    const revenue = db.rentals.filter((r) => r.paid).reduce((s, r) => s + total(r), 0);
    const recent = [...db.rentals].sort((a, b) => b.created - a.created).slice(0, 5);
    return `
    <section class="admin-hero">
      <div class="hero-art" aria-hidden="true"><div class="building"></div></div>
      <div class="stripe" aria-hidden="true"></div>
      <h1>Admin Dashboard</h1>
      <p>Manage your TV rentals and users.</p>
    </section>

    ${waiting ? `<section class="card help-bar pending-bar">
      ${icon("idCard")}
      <div><h4>${waiting} new account${waiting > 1 ? "s" : ""} waiting for approval</h4><p>Check that they're PUP Calauan students or professors.</p></div>
      <button class="btn btn-maroon btn-sm" data-go="users">Review ${icon("arrow")}</button>
    </section>` : ""}

    <section class="stats">
      <div class="card stat">${icon("tv")}<div><small>Total TVs</small><strong>${totalTVs}</strong></div></div>
      <div class="card stat">${icon("calendar")}<div><small>Total Rentals</small><strong>${db.rentals.length}</strong></div></div>
      <div class="card stat">${icon("users")}<div><small>Total Users</small><strong>${users}</strong></div></div>
      <div class="card stat"><span class="coin">₱</span><div><small>Total Revenue</small><strong>${peso(revenue)}</strong></div></div>
    </section>

    <section class="admin-grid">
      <div class="card">
        <div class="card-head">
          <h2 class="card-title">Recent Rentals</h2>
          <button class="link-btn" data-go="rentals">View All ${icon("arrow")}</button>
        </div>
        ${recent.length ? `<div class="table-wrap"><table>
          <thead><tr><th>User</th><th>TV Model</th><th>Rent Date</th><th>Time</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>${rentalRows(recent, false)}</tbody></table></div>`
        : `<div class="empty">${icon("calendar")}<p>No rentals yet.</p></div>`}
      </div>
      <div class="card">
        <div class="card-head"><h2 class="card-title">Quick Actions</h2></div>
        <div class="quick">
          <button class="btn btn-maroon" data-action="addTv">${icon("plus")} Add TV</button>
          <button class="btn btn-maroon" data-go="reports">${icon("chart")} View Reports</button>
          <button class="btn btn-maroon" data-go="users">${icon("users")} Manage Users</button>
        </div>
      </div>
    </section>`;
  },

  tvs() {
    return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">${icon("tv")} Manage TVs</h2>
        <button class="btn btn-maroon btn-sm" data-action="addTv">${icon("plus")} Add TV</button>
      </div>
      ${db.tvs.length ? `<div class="table-wrap"><table>
        <thead><tr><th></th><th>TV Model</th><th>Price / day</th><th>Units</th><th>Free now</th><th>Actions</th></tr></thead>
        <tbody>${db.tvs.map((tv) => `<tr>
          <td style="width:90px">${tvVisual(tv)}</td>
          <td><b>${esc(tv.name)}</b></td><td>${peso(tv.price)}</td><td>${tv.units}</td>
          <td>${available(tv)}</td>
          <td><div class="row-actions">
            <button class="btn btn-ghost btn-sm" data-action="editTv" data-id="${tv.id}">${icon("edit")} Edit</button>
            <button class="btn btn-danger btn-sm" data-action="deleteTv" data-id="${tv.id}">${icon("trash")}</button>
          </div></td></tr>`).join("")}
        </tbody></table></div>` : `<div class="empty">${icon("tv")}<p>No TVs yet. Add one to get started.</p></div>`}
    </section>`;
  },

  rentals() {
    const filters = {
      all: ["All", () => true],
      booked: ["Booked", (r) => r.status === "active" && !r.pickedUp],
      picked: ["Picked up", (r) => r.status === "active" && r.pickedUp && !isOverdue(r)],
      overdue: ["Overdue", (r) => isOverdue(r) || isMissed(r)],
      returned: ["Returned", (r) => r.status === "returned"],
      unpaid: ["Unpaid", (r) => !r.paid],
    };
    const list = db.rentals.filter(filters[rentalFilter][1]).sort((a, b) => b.created - a.created);
    return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">${icon("calendar")} Manage Rentals</h2>
        <div class="filter-chips">${Object.entries(filters).map(([k, [label]]) =>
          `<button class="chip ${rentalFilter === k ? "active" : ""}" data-action="filter" data-id="${k}">${label}</button>`).join("")}
        </div>
      </div>
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr><th>User</th><th>TV Model</th><th>Rent Date</th><th>Time</th><th>Return By</th><th>Days</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rentalRows(list, true)}</tbody></table></div>`
      : `<div class="empty">${icon("calendar")}<p>No rentals in this list.</p></div>`}
    </section>`;
  },

  users() {
    const list = approvedUsers();
    const pending = pendingUsers();
    return `
    ${pending.length ? `
    <section class="card pending-card">
      <div class="card-head">
        <h2 class="card-title">${icon("idCard")} Waiting for Approval <span class="count">${pending.length}</span></h2>
      </div>
      <p class="hint">Check each ID number against PUP Calauan records before approving.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Type</th><th>ID Number</th><th>Username</th><th>Email</th><th>Signed up</th><th>Actions</th></tr></thead>
        <tbody>${pending.map((u) => `<tr>
          <td><b>${esc(u.name)}</b></td><td>${esc(u.type)}</td><td><b>${esc(u.idNo || "—")}</b></td>
          <td>${esc(u.username)}</td><td>${esc(u.email)}</td><td>${u.created ? timeAgo(u.created) : "—"}</td>
          <td><div class="row-actions">
            <button class="btn btn-maroon btn-sm" data-action="approveUser" data-id="${u.id}">${icon("check")} Approve</button>
            <button class="btn btn-danger btn-sm" data-action="rejectUser" data-id="${u.id}">Reject</button>
          </div></td>
        </tr>`).join("")}</tbody></table></div>
    </section>` : ""}
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">${icon("users")} Users</h2>
        <button class="btn btn-maroon btn-sm" data-action="addUser">${icon("plus")} Add User</button>
      </div>
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Type</th><th>ID Number</th><th>Rentals</th><th>Actions</th></tr></thead>
        <tbody>${list.map((u) => `<tr>
          <td><b>${esc(u.name)}</b></td><td>${esc(u.username)}</td><td>${esc(u.email)}</td><td>${esc(u.type)}</td><td>${esc(u.idNo || "—")}</td>
          <td>${db.rentals.filter((r) => r.userId === u.id).length}</td>
          <td><button class="btn btn-danger btn-sm" data-action="deleteUser" data-id="${u.id}">${icon("trash")} Remove</button></td>
        </tr>`).join("")}</tbody></table></div>`
      : `<div class="empty">${icon("users")}<p>No users yet.</p></div>`}
    </section>`;
  },

  reports() {
    const rows = db.tvs.map((tv) => {
      const rs = db.rentals.filter((r) => r.tvId === tv.id);
      return { tv, count: rs.length, revenue: rs.filter((r) => r.paid).reduce((s, r) => s + total(r), 0) };
    });
    const max = Math.max(1, ...rows.map((r) => r.revenue));
    const collected = db.rentals.filter((r) => r.paid).reduce((s, r) => s + total(r), 0);
    const unpaid = db.rentals.filter((r) => !r.paid).reduce((s, r) => s + total(r), 0);
    const out = db.rentals.filter((r) => r.status === "active" && r.pickedUp).length;
    const overdue = db.rentals.filter(isOverdue).length;
    return `
    <section class="stats">
      <div class="card stat"><span class="coin">₱</span><div><small>Collected</small><strong>${peso(collected)}</strong></div></div>
      <div class="card stat">${icon("money")}<div><small>Unpaid</small><strong>${peso(unpaid)}</strong></div></div>
      <div class="card stat">${icon("tv")}<div><small>TVs Picked Up Now</small><strong>${out}</strong></div></div>
      <div class="card stat">${icon("bell")}<div><small>Overdue</small><strong>${overdue}</strong></div></div>
    </section>
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("chart")} Collected Revenue by TV</h2></div>
      <div class="bars">${rows.map((r) => `
        <div class="bar-row"><span>${esc(r.tv.name)}<br><small class="stock">${r.count} rental(s)</small></span>
          <div class="bar-track"><div class="bar-fill" style="width:${(r.revenue / max) * 100}%"></div></div>
          <b>${peso(r.revenue)}</b></div>`).join("")}
      </div>
    </section>`;
  },

  settings() {
    return `
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("gear")} Settings</h2></div>
      <p>All ISKREEN data is stored in this browser only. Resetting restores the demo TVs, users and rentals.</p><br>
      <button class="btn btn-danger" data-action="reset">${icon("trash")} Reset Demo Data</button>
    </section>
    ${USER_VIEWS.account().split("</section>").slice(1).join("</section>")}`;
  },
};

// ---------------------------------------------------------------- Modals
function openModal(html) {
  $("modalContent").innerHTML = html;
  $("modal").hidden = false;
  paintIcons($("modalContent"));
  $("modalContent").querySelector("input, select, button")?.focus();
}
const closeModal = () => ($("modal").hidden = true);

function rentModal(tv) {
  openModal(`
    <h3>Rent ${esc(tv.name)}</h3>
    <p class="sub">${tv.units} unit(s) · ${peso(tv.price)} per day</p>
    <div class="modal-tv">${tvVisual(tv)}<div><b>${esc(tv.name)}</b><p class="price">${peso(tv.price)} <small>/ day</small></p></div></div>
    <form id="rentForm" data-id="${tv.id}">
      <div class="grid-2">
        <div class="field"><label for="rentDate">Rent date</label><input type="date" id="rentDate" min="${isoDate(0)}" value="${isoDate(0)}" required /></div>
        <div class="field"><label for="rentDays">Number of days</label><input type="number" id="rentDays" min="1" max="30" value="1" required /></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="rentStart">Start time</label><select id="rentStart"></select></div>
        <div class="field"><label for="rentEnd">End time</label><select id="rentEnd"></select></div>
      </div>
      <p class="hint" id="rentHint">Rental hours are ${fmtTime(OPEN)} – ${fmtTime(CLOSE)}.</p>
      <div class="slot-alert" id="rentAlert" role="alert" hidden></div>
      <div class="total-box"><span>Total<br><small id="rentReturn" class="stock"></small></span><strong id="rentTotal"></strong></div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
        <button class="btn btn-maroon" id="rentConfirm">${icon("check")} Confirm Rental</button>
      </div>
    </form>`);
  fillStartTimes();
  updateRentTotal();
}
// Start times: every 30 min within rental hours, skipping times already passed today.
function fillStartTimes() {
  const sel = $("rentStart"), prev = sel.value;
  const isToday = $("rentDate").value === isoDate(0);
  const opts = [];
  for (let m = OPEN; m < CLOSE; m += STEP) if (!isToday || m >= nowMin()) opts.push(m);
  sel.innerHTML = opts.length
    ? opts.map((m) => `<option value="${toHHMM(m)}">${fmtTime(m)}</option>`).join("")
    : `<option value="">No times left today</option>`;
  if (opts.some((m) => toHHMM(m) === prev)) sel.value = prev;
  fillEndTimes();
}
// End times: after the start time, up to closing. Defaults to 2 hours after start.
function fillEndTimes() {
  const sel = $("rentEnd"), prev = sel.value, start = $("rentStart").value;
  if (!start) { sel.innerHTML = `<option value="">—</option>`; return; }
  const s = toMin(start), opts = [];
  for (let m = s + STEP; m <= CLOSE; m += STEP) opts.push(m);
  sel.innerHTML = opts.map((m) => `<option value="${toHHMM(m)}">${fmtTime(m)}</option>`).join("");
  sel.value = opts.some((m) => toHHMM(m) === prev) ? prev : toHHMM(Math.min(s + 120, CLOSE));
}
function updateRentTotal() {
  const tv = tvById($("rentForm").dataset.id);
  const days = Math.min(30, Math.max(1, parseInt($("rentDays").value) || 1));
  $("rentTotal").textContent = peso(tv.price * days);
  const d = $("rentDate").value, end = $("rentEnd").value;
  $("rentReturn").textContent = d && end ? `Return by ${fmtDate(isoDate(days - 1, d))}, ${fmtTime(end)}` : "";
  checkSlot();
}

// Warn right away if the chosen date/time is already booked. Returns true when the slot is free.
function checkSlot() {
  const tv = tvById($("rentForm").dataset.id);
  const box = $("rentAlert"), btn = $("rentConfirm");
  const date = $("rentDate").value, start = $("rentStart").value, end = $("rentEnd").value;
  const days = Math.min(30, Math.max(1, parseInt($("rentDays").value) || 1));
  if (!date || !start || !end) { box.hidden = true; btn.disabled = false; return true; }

  const slot = { date, days, start, end };
  const clashes = db.rentals
    .filter((r) => r.tvId === tv.id && r.status === "active" && overlaps(r, slot))
    .sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")));
  const short = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const when = (r) => `${short(r.date)}${r.days > 1 ? ` – ${short(isoDate(r.days - 1, r.date))}` : ""} · ${timeRange(r)}`;
  const list = [...new Set(clashes.map(when))].map((t) => `<li>${esc(t)}</li>`).join("");

  if (clashes.length >= tv.units) {
    box.className = "slot-alert full";
    box.innerHTML = `<b>${icon("bell")} You can't rent this TV at your chosen time.</b>
      <p>${tv.units > 1 ? `All ${tv.units} units of ${esc(tv.name)} are` : `${esc(tv.name)} is`} already booked at:</p><ul>${list}</ul>
      <p>Please choose a different time or date.</p>`;
    box.hidden = false;
    btn.disabled = true;
    paintIcons(box);
    return false;
  }
  if (clashes.length) {
    box.className = "slot-alert some";
    box.innerHTML = `<b>Only ${tv.units - clashes.length} of ${tv.units} unit(s) left at this time.</b>`;
    box.hidden = false;
  } else {
    box.hidden = true;
  }
  btn.disabled = false;
  return true;
}

function tvModal(tv) {
  const screens = ["city", "mountain", "wave", "sunset"];
  openModal(`
    <h3>${tv ? "Edit TV" : "Add TV"}</h3>
    <p class="sub">${tv ? "Update the details of this TV." : "Add a new TV model that users can rent."}</p>
    <form id="tvForm" data-id="${tv?.id || ""}" novalidate>
      <div class="field"><label for="tvName">TV model name</label><input id="tvName" value="${esc(tv?.name || "")}" placeholder='e.g. Smart TV 65"' /></div>
      <div class="grid-2">
        <div class="field"><label for="tvPrice">Price per day (₱)</label><input type="number" id="tvPrice" min="1" value="${tv?.price || PRICE}" /></div>
        <div class="field"><label for="tvUnits">Number of units</label><input type="number" id="tvUnits" min="1" value="${tv?.units || 1}" /></div>
      </div>
      <div class="field"><label for="tvScreen">Card picture</label>
        <select id="tvScreen">${screens.map((s) => `<option ${tv?.screen === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      <p class="form-error" id="tvError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
        <button class="btn btn-maroon">${icon("check")} Save</button>
      </div>
    </form>`);
}

function userModal() {
  openModal(`
    <h3>Add User</h3>
    <p class="sub">Create an account for a student or staff member.</p>
    <form id="userForm" novalidate>
      <div class="field"><label for="nuName">Full name</label><input id="nuName" placeholder="e.g. Ana Cruz" /></div>
      <div class="grid-2">
        <div class="field"><label for="nuUser">Username</label><input id="nuUser" /></div>
        <div class="field"><label for="nuPw">Password</label><input id="nuPw" type="text" /></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="nuEmail">Email</label><input id="nuEmail" type="email" /></div>
        <div class="field"><label for="nuType">Type</label><select id="nuType"><option>Student</option><option>Professor</option></select></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="nuIdNo">Student no. / Employee ID</label><input id="nuIdNo" /></div>
      </div>
      <p class="form-error" id="nuError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
        <button class="btn btn-maroon">${icon("check")} Create User</button>
      </div>
    </form>`);
}

function confirmModal(title, text, onYes) {
  openModal(`<h3>${title}</h3><p class="sub">${text}</p>
    <div class="modal-actions"><button class="btn btn-ghost" data-action="close">Cancel</button>
    <button class="btn btn-maroon" id="yesBtn">Yes, continue</button></div>`);
  $("yesBtn").onclick = () => { onYes(); closeModal(); };
}

// ---------------------------------------------------------------- Toast
let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

// ---------------------------------------------------------------- Events
// Login
$("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = $("loginId").value.trim().toLowerCase();
  const pw = $("loginPw").value;
  const err = $("loginError");
  $("loginOk").hidden = true;
  if (!id || !pw) { err.textContent = "Please enter your username and password."; return; }
  const u = db.users.find((x) => (x.username.toLowerCase() === id || x.email.toLowerCase() === id) && x.password === pw);
  if (!u) { err.textContent = "Wrong username or password."; return; }
  if (u.status === "pending") {
    err.textContent = "Your account is still waiting for Admin approval. Please check back later.";
    return;
  }
  if (u.role !== role) {
    err.textContent = role === "admin" ? "This account is not an Admin account." : "This is an Admin account. Choose “Admin” below.";
    return;
  }
  me = u;
  sessionStorage.setItem(SESSION_KEY, u.id);
  showApp();
});
// Toggle buttons: User/Admin on login, Student/Staff on sign up
function pickToggle(b, group) {
  document.querySelectorAll(group).forEach((x) => {
    x.classList.toggle("active", x === b);
    x.setAttribute("aria-checked", x === b);
  });
}
document.querySelectorAll(".role-btn[data-role]").forEach((b) => b.addEventListener("click", () => {
  role = b.dataset.role;
  pickToggle(b, ".role-btn[data-role]");
  $("loginError").textContent = "";
}));
let signupType = "Student";
document.querySelectorAll(".role-btn[data-type]").forEach((b) => b.addEventListener("click", () => {
  signupType = b.dataset.type;
  pickToggle(b, ".role-btn[data-type]");
  $("suIdNo").placeholder = signupType === "Student" ? "Student number (e.g. 2023-00123-CL-0)" : "Employee ID number";
}));

// Switch between Log in and Create account
function showAuth(which) {
  $("loginForm").hidden = which !== "login";
  $("signupForm").hidden = which !== "signup";
  $("loginError").textContent = "";
  $("signupError").textContent = "";
  $("loginOk").hidden = true;
  (which === "login" ? $("loginId") : $("suName")).focus();
}
document.querySelectorAll("[data-auth]").forEach((b) => b.addEventListener("click", () => showAuth(b.dataset.auth)));

// Create account
$("signupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const err = $("signupError");
  const name = $("suName").value.trim();
  const username = $("suUser").value.trim();
  const email = $("suEmail").value.trim();
  const idNo = $("suIdNo").value.trim().toUpperCase();
  const pw = $("suPw").value, pw2 = $("suPw2").value;

  if (!name || !username || !email || !idNo || !pw) return (err.textContent = "Please fill in all fields.");
  if (!/^[A-Za-z0-9._-]{3,}$/.test(username)) return (err.textContent = "Username needs 3+ characters (letters, numbers, . _ -).");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (err.textContent = "Please enter a valid email.");
  const taken = (field, v) => db.users.some((u) => (u[field] || "").toLowerCase() === v.toLowerCase());
  if (taken("username", username) || taken("email", username)) return (err.textContent = "That username is already taken.");
  if (taken("email", email) || taken("username", email)) return (err.textContent = "That email already has an account.");
  if (idNo.length < 4) return (err.textContent = `Please enter your full ${signupType === "Student" ? "student number" : "employee ID"}.`);
  if (taken("idNo", idNo)) return (err.textContent = "That ID number already has an account.");
  if (pw.length < 4) return (err.textContent = "Password needs at least 4 characters.");
  if (pw !== pw2) return (err.textContent = "Passwords don't match.");

  db.users.push({ id: uid(), name, username, email, idNo, password: pw, role: "user", type: signupType, status: "pending", created: Date.now() });
  save();
  $("signupForm").reset();
  showAuth("login");
  $("loginId").value = username;
  $("loginOk").textContent = "Account submitted! The Admin will verify that you're from PUP Calauan. You can log in once it's approved.";
  $("loginOk").hidden = false;
});
$("togglePw").addEventListener("click", () => {
  const show = $("loginPw").type === "password";
  $("loginPw").type = show ? "text" : "password";
  const ic = $("togglePw").firstElementChild;
  ic.dataset.icon = show ? "eye" : "eyeOff";
  delete ic.dataset.painted;
  paintIcons($("togglePw"));
  $("togglePw").setAttribute("aria-label", show ? "Hide password" : "Show password");
});

// Shell
$("logoutBtn").addEventListener("click", logout);
$("menuBtn").addEventListener("click", () => { $("sidebar").classList.add("open"); $("scrim").classList.add("show"); });
$("scrim").addEventListener("click", closeMenus);
$("userChip").addEventListener("click", (e) => {
  e.stopPropagation();
  const dd = $("userDropdown");
  dd.hidden = !dd.hidden;
  $("userChip").setAttribute("aria-expanded", !dd.hidden);
});
function closeMenus() {
  $("sidebar").classList.remove("open");
  $("scrim").classList.remove("show");
  $("userDropdown").hidden = true;
}
document.addEventListener("click", (e) => {
  if (!e.target.closest(".user-menu")) $("userDropdown").hidden = true;
});
$("modalX").addEventListener("click", closeModal);
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeMenus(); } });

// Click actions anywhere in the app
document.addEventListener("click", (e) => {
  const goBtn = e.target.closest("[data-go]");
  if (goBtn && me) { go(goBtn.dataset.go); return; }
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;

  switch (btn.dataset.action) {
    case "close": closeModal(); break;
    case "logout": logout(); break;
    case "rent": rentModal(tvById(id)); break;
    case "contact":
      openModal(`<h3>Contact the Admin</h3><p class="sub">We're happy to help with your rental.</p>
        <div class="notif">${icon("headset")}<div><p><b>${esc(CONTACT.place)}</b></p><time>${esc(CONTACT.hours)}</time></div></div><br>
        <div class="modal-actions"><button class="btn btn-maroon" data-action="close">Got it</button></div>`);
      break;
    case "addTv": tvModal(null); break;
    case "editTv": tvModal(tvById(id)); break;
    case "deleteTv": {
      const tv = tvById(id);
      if (activeCount(id)) { toast("This TV has active rentals. Mark them returned first."); break; }
      confirmModal("Delete TV?", `${esc(tv.name)} will be removed from the list.`, () => {
        db.tvs = db.tvs.filter((t) => t.id !== id); save(); go("tvs"); toast("TV deleted.");
      });
      break;
    }
    case "paid": case "pickup": case "return": {
      const r = db.rentals.find((x) => x.id === id);
      const tvName = tvById(r.tvId)?.name || "your TV";
      if (btn.dataset.action === "paid") {
        r.paid = true; r.paidAt = Date.now();
        notify(r.userId, `Payment of ${peso(total(r))} for ${tvName} received. Thank you!`);
        toast("Marked as paid.");
      } else if (btn.dataset.action === "pickup") {
        r.pickedUp = true; r.pickedUpAt = Date.now();
        notify(r.userId, `You picked up ${tvName}. Please return it by ${fmtDate(returnDate(r))}${r.start ? `, ${fmtTime(r.end)}` : ""}.`);
        toast("Marked as picked up.");
      } else {
        r.status = "returned"; r.returnedAt = Date.now();
        notify(r.userId, `Thanks for returning ${tvName}. See you again!`);
        toast("Marked as returned.");
      }
      save(); go(view);
      break;
    }
    case "filter": rentalFilter = id; go("rentals"); break;
    case "addUser": userModal(); break;
    case "approveUser": {
      const u = userById(id);
      delete u.status;
      u.approvedAt = Date.now();
      notify(u.id, `Welcome to ISKREEN, ${u.name}! Your account has been approved. You can now rent a TV for your class.`);
      save(); go("users"); toast(`${u.name} approved.`);
      break;
    }
    case "rejectUser": {
      const u = userById(id);
      confirmModal("Reject this account?", `${esc(u.name)} (${esc(u.idNo || "no ID")}) will be removed and won't be able to log in.`, () => {
        db.users = db.users.filter((x) => x.id !== id); save(); go("users"); toast("Account rejected.");
      });
      break;
    }
    case "deleteUser": {
      const u = userById(id);
      if (db.rentals.some((r) => r.userId === id && r.status === "active")) { toast("This user still has an active rental."); break; }
      confirmModal("Remove user?", `${esc(u.name)} will no longer be able to log in.`, () => {
        db.users = db.users.filter((x) => x.id !== id); save(); go("users"); toast("User removed.");
      });
      break;
    }
    case "reset":
      confirmModal("Reset all data?", "Every TV, user and rental will go back to the demo data.", () => {
        db = seed(); save();
        me = userById(me.id) || userById("admin");
        go("dashboard"); toast("Demo data restored.");
      });
      break;
  }
});

// Inputs
document.addEventListener("input", (e) => {
  if (e.target.id === "rentDate") fillStartTimes();
  if (e.target.id === "rentStart") fillEndTimes();
  if (["rentDays", "rentDate", "rentStart", "rentEnd"].includes(e.target.id)) updateRentTotal();
  if (e.target.id === "tvSearch") {
    const q = e.target.value.trim().toLowerCase();
    $("tvResults").innerHTML = tvCards(db.tvs.filter((t) => t.name.toLowerCase().includes(q)));
    paintIcons($("tvResults"));
  }
});

// Form submits inside the app
document.addEventListener("submit", (e) => {
  const f = e.target;
  if (f.id === "loginForm" || f.id === "signupForm") return;
  e.preventDefault();

  if (f.id === "rentForm") {
    const tv = tvById(f.dataset.id);
    const date = $("rentDate").value;
    const days = parseInt($("rentDays").value);
    if (!date || date < isoDate(0)) return toast("Please pick today or a future date.");
    if (!(days >= 1 && days <= 30)) return toast("Rent for 1 to 30 days.");
    const start = $("rentStart").value, end = $("rentEnd").value;
    if (!start || !end) return toast("Please choose a start and end time.");
    if (toMin(end) <= toMin(start)) return toast("End time must be after the start time.");
    if (date === isoDate(0) && toMin(start) < nowMin() - STEP) return toast("That start time has already passed.");
    const slot = { date, days, start, end };
    if (unitsBusy(tv.id, slot) >= tv.units) {
      checkSlot();
      return toast("Already booked at that time. Please choose another time.");
    }
    db.rentals.push({ id: uid(), userId: me.id, tvId: tv.id, date, days, start, end, price: tv.price, status: "active", created: Date.now() });
    notify(me.id, `Your rental of ${tv.name} is confirmed for ${fmtDate(date)}, ${fmtTime(start)} – ${fmtTime(end)}${days > 1 ? ` (${days} days)` : ""}. Total: ${peso(tv.price * days)}.`);
    save(); closeModal(); go("rentals"); toast("Rental confirmed! 🎉");
  }

  if (f.id === "tvForm") {
    const name = $("tvName").value.trim();
    const price = parseInt($("tvPrice").value);
    const units = parseInt($("tvUnits").value);
    if (!name) return ($("tvError").textContent = "Enter the TV model name.");
    if (!(price > 0)) return ($("tvError").textContent = "Enter a price greater than 0.");
    if (!(units > 0)) return ($("tvError").textContent = "Enter at least 1 unit.");
    const existing = tvById(f.dataset.id);
    const inUse = existing ? existing.units - available(existing) : 0;
    if (units < inUse) return ($("tvError").textContent = `${inUse} unit(s) are in use right now.`);
    const data = { name, price, units, screen: $("tvScreen").value };
    existing ? Object.assign(existing, data) : db.tvs.push({ id: uid(), ...data });
    save(); closeModal(); go("tvs"); toast(existing ? "TV updated." : "TV added.");
  }

  if (f.id === "userForm") {
    const name = $("nuName").value.trim(), username = $("nuUser").value.trim(), pw = $("nuPw").value;
    const email = $("nuEmail").value.trim(), err = $("nuError");
    if (!name || !username || !pw) return (err.textContent = "Name, username and password are required.");
    if (pw.length < 4) return (err.textContent = "Password needs at least 4 characters.");
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return (err.textContent = "That username is already taken.");
    db.users.push({ id: uid(), name, username, email: email || "—", idNo: $("nuIdNo").value.trim().toUpperCase(), password: pw, role: "user", type: $("nuType").value });
    save(); closeModal(); go("users"); toast("User created.");
  }

  if (f.id === "pwForm") {
    const err = $("pwError");
    if ($("pwOld").value !== me.password) return (err.textContent = "Current password is incorrect.");
    if ($("pwNew").value.length < 4) return (err.textContent = "New password needs at least 4 characters.");
    me.password = $("pwNew").value;
    save(); f.reset(); err.textContent = ""; toast("Password updated.");
  }
});

start();

// On phones, each table row is shown as a card. Give every cell its column name so it can show "Status: Paid" etc.
function labelTables(root) {
  root.querySelectorAll("table").forEach((t) => {
    const heads = [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim());
    t.querySelectorAll("tbody tr").forEach((tr) => [...tr.children].forEach((td, i) => (td.dataset.label = heads[i] || "")));
  });
}
