// ===== ISKREEN — TV Renting System · PUP Calauan Campus =====
// Two ways to run the back end:
//  1. GitHub Pages + Supabase: fill in SUPABASE_URL and SUPABASE_ANON_KEY below.
//     All data and rules live in the Supabase database (supabase/iskreen.sql).
//  2. Laptop + MySQL: leave them empty and start the PHP API with start-iskreen.bat.

// From Supabase: Project Settings → API (or "Connect"). The anon key is meant to be public;
// the database only lets it call the ISKREEN function, which checks every rule.
const SUPABASE_URL = "https://uhzemtjcrhjogpspbqft.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Ek25vaCH8fqY16AtlypFOw_s3qC7u4u";   // publishable key — safe to be public
const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const TOKEN_KEY = "iskreen_session_token";

// When the page is opened with VS Code Live Server (port 5500/5501), it can't run PHP,
// so send requests to the ISKREEN PHP server started by start-iskreen.bat (port 8000).
const PHP_PORT = 8000;
const API_URL = ["5500", "5501"].includes(location.port)
  ? `${location.protocol}//${location.hostname}:${PHP_PORT}/api/api.php`
  : "api/api.php";
const START_HINT = "Double-click start-iskreen.bat and keep its black window open.";

// The live ISKREEN site on your PHP + MySQL web host, e.g. "https://iskreen.infinityfreeapp.com".
// When this is filled in, visitors who open the GitHub Pages link are sent there automatically.
const LIVE_SITE_URL = "";

// Without Supabase, the GitHub Pages copy can't log in (it can't run PHP or MySQL).
const IS_STATIC_PREVIEW = /\.github\.io$/i.test(location.hostname) && !USE_SUPABASE;
if (IS_STATIC_PREVIEW && LIVE_SITE_URL) location.replace(LIVE_SITE_URL);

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

// ---------------------------------------------------------------- Server (PHP + MySQL)
// `db` is the page's copy of what the server sent: users, tvs, rentals, notifications.
let db = { users: [], tvs: [], rentals: [], notifications: [] };

async function api(action, data) {
  return USE_SUPABASE ? supabaseApi(action, data) : phpApi(action, data);
}

// Supabase: every action goes to the database function public.iskreen_api.
// The login session is a random token kept in this browser.
async function supabaseApi(action, data) {
  let res, json;
  try {
    res = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/iskreen_api`, {
      method: "POST",
      // New "sb_publishable_..." keys go only in the apikey header; old "eyJ..." anon keys also as Bearer.
      headers: Object.assign({ "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        SUPABASE_ANON_KEY.startsWith("eyJ") ? { Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
      body: JSON.stringify({ p_action: action, p_token: localStorage.getItem(TOKEN_KEY), p_data: data || {} }),
    });
  } catch {
    throw new Error("Can't reach the ISKREEN database. Check your internet connection and try again.");
  }
  try { json = await res.json(); } catch { json = null; }
  if (!res.ok) {
    // Errors from Supabase itself (wrong key, database script not run yet, ...)
    const hint = res.status === 404 ? " Run supabase/iskreen.sql in the Supabase SQL Editor first." : "";
    throw new Error(`Database error (${res.status}): ${json?.message || "unknown"}.${hint}`);
  }
  if (json?.error) {
    if (json.status === 401) localStorage.removeItem(TOKEN_KEY);
    const err = new Error(json.error);
    err.status = json.status;
    throw err;
  }
  if (json?.token) localStorage.setItem(TOKEN_KEY, json.token);
  if (action === "logout") localStorage.removeItem(TOKEN_KEY);
  if (json && "user" in json) applyState(json);
  return json;
}

// Laptop: the PHP API started by start-iskreen.bat, which uses MySQL.
async function phpApi(action, data) {
  const opts = data === undefined
    ? { credentials: "include" }
    : { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) };
  let res, json;
  try {
    res = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, opts);
  } catch {
    throw new Error(`Can't reach the ISKREEN server. ${START_HINT}`);
  }
  try {
    json = await res.json();
  } catch {
    throw new Error(`The ISKREEN server isn't running. ${START_HINT}`);
  }
  if (!res.ok || json.error) {
    const err = new Error(json.error || `Server error (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  if ("user" in json) applyState(json);
  return json;
}

function applyState(s) {
  me = s.user || null;
  db = { users: s.users || [], tvs: s.tvs || [], rentals: s.rentals || [], notifications: s.notifications || [], settings: s.settings || {} };
}

// Run a server action; on success redraw + toast, on failure show the server's message.
async function act(action, data, { ok, then = () => go(view) } = {}) {
  try {
    await api(action, data);
    then();
    if (ok) toast(ok);
    return true;
  } catch (e) {
    if (e.status === 401) { showLogin(); }
    toast(e.message);
    return false;
  }
}

// Disable a form's buttons while it's waiting for the server.
async function busy(form, fn) {
  const btns = form.querySelectorAll("button");
  btns.forEach((b) => (b.disabled = true));
  try { return await fn(); } finally { btns.forEach((b) => (b.disabled = false)); }
}

const userById = (id) => db.users.find((u) => u.id === id);
// New sign-ups are "pending" until the admin approves (or rejects, with a reason) them.
const pendingUsers = () => db.users.filter((u) => u.role === "user" && u.status === "pending");
const approvedUsers = () => db.users.filter((u) => u.role === "user" && u.status === "approved");
const rejectedUsers = () => db.users.filter((u) => u.role === "user" && u.status === "rejected");
const resetRequests = () => approvedUsers().filter((u) => u.resetRequested);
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
// Rental flow: Booked → Picked up → Returned (or Cancelled). Payment is tracked separately.
// Password rule (checked again by the server): 8+ characters with at least one letter and one number.
const passwordProblem = (pw) => pw.length < 8 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)
  ? "Password needs at least 8 characters, with letters and numbers." : "";
const isMissed = (r) => r.status === "active" && !r.pickedUp && Date.now() > endsAt(r);
// A booking can be cancelled until the TV is picked up (students: only before it ends).
const canCancel = (r) => r.status === "active" && !r.pickedUp;
// Money: "collected" = paid and not waiting to be refunded; "unpaid" ignores cancelled bookings.
const isCollected = (r) => r.paid && !r.refundDue;
const isUnpaid = (r) => !r.paid && r.status !== "cancelled";
function statusPill(r) {
  if (r.status === "cancelled") return `<span class="pill returned" title="${esc(r.cancelReason || "")}">Cancelled${r.cancelledBy === "admin" ? " by Admin" : ""}</span>`;
  if (r.status === "returned") return `<span class="pill returned">Returned</span>`;
  if (isOverdue(r)) return `<span class="pill overdue">Overdue</span>`;
  if (isMissed(r)) return `<span class="pill overdue">Not picked up</span>`;
  return r.pickedUp ? `<span class="pill picked">Picked up</span>` : `<span class="pill booked">Booked</span>`;
}
function payPill(r) {
  if (r.refundDue) return `<span class="pill unpaid">Refund due</span>`;
  if (r.status === "cancelled" && !r.paid) return `<span class="pill returned">No charge</span>`;
  return r.paid ? `<span class="pill paid">Paid</span>` : `<span class="pill unpaid">Unpaid</span>`;
}
function tvVisual(tv) {
  return `<div class="tv-frame"><div class="tv-screen scr-${esc(tv?.screen || "city")}"></div></div>`;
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
    ["history", "search", "History"],
    ["settings", "gear", "Settings"],
  ],
};

async function start() {
  paintBrand();
  paintIcons();
  if (IS_STATIC_PREVIEW) {
    showLogin();
    $("loginError").textContent = "This GitHub Pages copy only shows the design. The working ISKREEN site runs on a PHP + MySQL host — see the README on GitHub.";
    return;
  }
  try {
    await api("state");           // restores the login if the session is still open
    me ? showApp() : showLogin();
  } catch (e) {
    showLogin();
    $("loginError").textContent = e.message;
  }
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
  if (me.mustChangePassword) newPasswordModal();
}
async function logout() {
  try { await api("logout", {}); } catch { /* still log out locally */ }
  localStorage.removeItem(TOKEN_KEY);
  me = null;
  db = { users: [], tvs: [], rentals: [], notifications: [], settings: {} };
  modalLocked = false;
  closeMenus();
  closeModal();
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
  const pending = me.role === "admin" ? pendingUsers().length + resetRequests().length : 0;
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
    return `<article class="tv-card" data-action="specs" data-id="${tv.id}" title="Tap to see the specs">
      ${tvVisual(tv)}
      <h4>${esc(tv.name)} <small class="spec-link">${icon("search")} Specs</small></h4>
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
        <thead><tr><th>TV Model</th><th>Rent Date</th><th>Time</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${mine.map((r) => `<tr>
          <td>${esc(tvById(r.tvId)?.name || "Removed TV")}</td>
          <td>${fmtDate(r.date)}</td><td>${timeRange(r)}</td>
          <td>${peso(total(r))}</td><td>${payPill(r)}</td><td>${statusPill(r)}</td>
          <td>${canCancel(r) && !isMissed(r)
            ? `<button class="btn btn-danger btn-sm" data-action="cancelRental" data-id="${r.id}">Cancel</button>`
            : r.status === "cancelled" && r.cancelReason ? `<small class="stock">${esc(r.cancelReason)}</small>` : "—"}</td></tr>`).join("")}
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
    // Tell the server they've been seen; this visit still highlights the new ones.
    if (list.some((n) => !n.read)) api("readNotifications", {}).then(renderNav).catch(() => {});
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
        <div class="field"><label>Email</label><input value="${esc(me.email || "—")}" disabled /></div>
        <div class="field"><label>Type</label><input value="${esc(me.type)}${me.role === "user" ? ` · ${count} rental(s)` : ""}" disabled /></div>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("lock")} Change Password</h2></div>
      <form id="pwForm" novalidate>
        <div class="grid-2">
          <div class="field"><label for="pwOld">Current password</label><input type="password" id="pwOld" /></div>
          <div class="field"><label for="pwNew">New password (8+ characters, with letters and numbers)</label><input type="password" id="pwNew" /></div>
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
    ${withActions ? `<td>${peso(total(r))}</td>` : ""}
    <td>${payPill(r)}</td>
    <td>${statusPill(r)}</td>
    ${withActions ? `<td>${rentalActions(r)}</td>` : ""}
  </tr>`).join("");
}
// Admin buttons for the next steps of a rental
function rentalActions(r) {
  const b = (action, ic, label, title, cls = "btn-ghost") =>
    `<button class="btn ${cls} btn-sm" data-action="${action}" data-id="${r.id}" title="${title}">${icon(ic)} ${label}</button>`;
  if (r.status === "cancelled") {
    return r.refundDue
      ? `<div class="row-actions">${b("refunded", "money", "Refunded", "Mark the money as given back")}</div>`
      : `<span class="stock">${esc(r.cancelReason || "Cancelled")}</span>`;
  }
  const btns = [];
  if (!r.paid) btns.push(b("paid", "money", "Paid", "Mark as paid"));
  if (r.status === "active" && !r.pickedUp) btns.push(b("pickup", "tv", "Picked Up", "Mark as picked up"));
  if (r.status === "active" && r.pickedUp) btns.push(b("return", "check", "Returned", "Mark as returned"));
  if (canCancel(r)) btns.push(b("cancelRental", "trash", "Cancel", "Cancel this booking (e.g. no-show)", "btn-danger"));
  const undo = r.paid || r.pickedUp || r.status === "returned"
    ? `<button class="undo-btn" data-action="undo" data-id="${r.id}" title="Undo the last step">↶ Undo</button>` : "";
  return (btns.length ? `<div class="row-actions">${btns.join("")}</div>` : `<span class="done">${icon("check")} Complete</span>`) + undo;
}
let rentalFilter = "all";
let historyTv = "all";   // History page: which TV to show ("all" or a TV id)

const ADMIN_VIEWS = {
  dashboard() {
    const totalTVs = db.tvs.reduce((s, t) => s + Number(t.units), 0);
    const users = approvedUsers().length;
    const waiting = pendingUsers().length;
    const revenue = db.rentals.filter(isCollected).reduce((s, r) => s + total(r), 0);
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
      cancelled: ["Cancelled", (r) => r.status === "cancelled"],
      unpaid: ["Unpaid", isUnpaid],
      refunds: ["Refunds", (r) => r.refundDue],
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
        <thead><tr><th>User</th><th>TV Model</th><th>Rent Date</th><th>Time</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rentalRows(list, true)}</tbody></table></div>`
      : `<div class="empty">${icon("calendar")}<p>No rentals in this list.</p></div>`}
    </section>`;
  },

  users() {
    const list = approvedUsers();
    const pending = pendingUsers();
    const resets = resetRequests();
    const rejected = rejectedUsers();
    return `
    ${resets.length ? `
    <section class="card pending-card">
      <div class="card-head">
        <h2 class="card-title">${icon("lock")} Password Reset Requests <span class="count">${resets.length}</span></h2>
      </div>
      <p class="hint">Check the student's ID in person, then give them the temporary password. They'll pick a new one when they log in.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Username</th><th>ID Number</th><th>Requested</th><th>Actions</th></tr></thead>
        <tbody>${resets.map((u) => `<tr>
          <td><b>${esc(u.name)}</b></td><td>${esc(u.username)}</td><td><b>${esc(u.idNo || "—")}</b></td><td>${timeAgo(u.resetRequested)}</td>
          <td><button class="btn btn-maroon btn-sm" data-action="resetPassword" data-id="${u.id}">${icon("lock")} Reset Password</button></td>
        </tr>`).join("")}</tbody></table></div>
    </section>` : ""}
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
          <td><b>${esc(u.name)}</b></td><td>${esc(u.username)}</td><td>${esc(u.email || "—")}</td><td>${esc(u.type)}</td><td>${esc(u.idNo || "—")}</td>
          <td>${db.rentals.filter((r) => r.userId === u.id).length}</td>
          <td><div class="row-actions">
            <button class="btn btn-ghost btn-sm" data-action="editUser" data-id="${u.id}">${icon("edit")} Edit</button>
            <button class="btn btn-ghost btn-sm" data-action="resetPassword" data-id="${u.id}" title="Give this user a temporary password">${icon("lock")} Reset</button>
            <button class="btn btn-danger btn-sm" data-action="deleteUser" data-id="${u.id}" title="Remove user">${icon("trash")}</button>
          </div></td>
        </tr>`).join("")}</tbody></table></div>`
      : `<div class="empty">${icon("users")}<p>No users yet.</p></div>`}
    </section>
    ${rejected.length ? `
    <section class="card">
      <div class="card-head"><h2 class="card-title">Not Approved <span class="count muted">${rejected.length}</span></h2></div>
      <p class="hint">These people see the reason when they try to log in. Approve them if they bring the right ID, or remove them.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>ID Number</th><th>Reason</th><th>Actions</th></tr></thead>
        <tbody>${rejected.map((u) => `<tr>
          <td><b>${esc(u.name)}</b><br><small class="stock">${esc(u.username)}</small></td><td>${esc(u.idNo || "—")}</td><td>${esc(u.rejectReason || "—")}</td>
          <td><div class="row-actions">
            <button class="btn btn-ghost btn-sm" data-action="approveUser" data-id="${u.id}">${icon("check")} Approve</button>
            <button class="btn btn-danger btn-sm" data-action="deleteUser" data-id="${u.id}">${icon("trash")} Remove</button>
          </div></td>
        </tr>`).join("")}</tbody></table></div>
    </section>` : ""}`;
  },

  reports() {
    const inRange = reportRentals();
    const rows = db.tvs.map((tv) => {
      const rs = inRange.filter((r) => r.tvId === tv.id);
      return { tv, count: rs.length, revenue: rs.filter(isCollected).reduce((s, r) => s + total(r), 0) };
    });
    const max = Math.max(1, ...rows.map((r) => r.revenue));
    const collected = inRange.filter(isCollected).reduce((s, r) => s + total(r), 0);
    const unpaid = inRange.filter(isUnpaid).reduce((s, r) => s + total(r), 0);
    const out = db.rentals.filter((r) => r.status === "active" && r.pickedUp).length;
    const overdue = db.rentals.filter(isOverdue).length;
    return `
    <section class="card report-head">
      <div class="card-head">
        <h2 class="card-title">${icon("chart")} Reports</h2>
      </div>
      <form id="rangeForm" class="range-row no-print">
        <div class="field"><label for="repFrom">From</label><input type="date" id="repFrom" value="${reportRange.from}" /></div>
        <div class="field"><label for="repTo">To</label><input type="date" id="repTo" value="${reportRange.to}" /></div>
        <div class="filter-chips">
          <button type="button" class="chip" data-action="range" data-id="month">This month</button>
          <button type="button" class="chip" data-action="range" data-id="last">Last month</button>
          <button type="button" class="chip" data-action="range" data-id="all">All time</button>
        </div>
      </form>
      <p class="hint">Showing ${inRange.length} rental(s) with a rent date ${reportRange.from || reportRange.to
        ? `from <b>${reportRange.from ? fmtDate(reportRange.from) : "the start"}</b> to <b>${reportRange.to ? fmtDate(reportRange.to) : "today"}</b>` : "at any time"}.</p>
    </section>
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
    </section>
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("calendar")} Rentals in this period</h2></div>
      ${inRange.length ? `<div class="table-wrap"><table>
        <thead><tr><th>User</th><th>TV Model</th><th>Rent Date</th><th>Time</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
        <tbody>${inRange.map((r) => `<tr>
          <td>${esc(userById(r.userId)?.name || "Deleted user")}</td><td>${esc(tvById(r.tvId)?.name || "Removed TV")}</td>
          <td>${fmtDate(r.date)}</td><td>${timeRange(r)}</td><td>${peso(total(r))}</td>
          <td>${payPill(r)}</td><td>${statusPill(r)}</td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty">${icon("calendar")}<p>No rentals in this period.</p></div>`}
    </section>`;
  },

  history() {
    // Every TV that has rentals, including TVs that were removed later.
    const tvName = (id) => db.tvs.find((t) => String(t.id) === String(id))?.name;
    const removed = [...new Set(db.rentals.map((r) => String(r.tvId)))].filter((id) => !tvName(id));
    if (historyTv !== "all" && !tvName(historyTv) && !removed.includes(historyTv)) historyTv = "all";
    const showAll = historyTv === "all";
    const list = db.rentals
      .filter((r) => showAll || String(r.tvId) === historyTv)
      .sort((a, b) => b.date.localeCompare(a.date) || (b.start || "").localeCompare(a.start || "") || b.created - a.created);
    const borrowers = new Set(list.map((r) => r.userId)).size;
    return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">${icon("search")} Rental History</h2>
      </div>
      <div class="range-row">
        <div class="field"><label for="historyTv">TV name</label>
          <select id="historyTv">
            <option value="all">All TVs</option>
            ${db.tvs.map((t) => `<option value="${esc(t.id)}" ${String(t.id) === historyTv ? "selected" : ""}>${esc(t.name)}</option>`).join("")}
            ${removed.map((id) => `<option value="${esc(id)}" ${id === historyTv ? "selected" : ""}>Removed TV #${esc(id)}</option>`).join("")}
          </select>
        </div>
      </div>
      <p class="hint">${showAll ? "All TVs" : `<b>${esc(tvName(historyTv) || "Removed TV")}</b>`}:
        ${list.length} rental(s) by ${borrowers} borrower(s).</p>
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Borrower</th><th>ID Number</th>${showAll ? "<th>TV Model</th>" : ""}<th>Rent Date</th><th>Time</th><th>Booked On</th><th>Payment</th><th>Status</th></tr></thead>
        <tbody>${list.map((r) => {
          const u = userById(r.userId);
          return `<tr>
          <td><b>${esc(u?.name || "Deleted user")}</b>${u?.username ? `<br><small class="stock">${esc(u.username)}</small>` : ""}</td>
          <td>${esc(u?.idNo || "—")}</td>
          ${showAll ? `<td>${esc(tvName(r.tvId) || "Removed TV")}</td>` : ""}
          <td>${fmtDate(r.date)}</td><td>${timeRange(r)}</td>
          <td>${r.created ? new Date(r.created).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—"}</td>
          <td>${payPill(r)}</td><td>${statusPill(r)}</td></tr>`;
        }).join("")}</tbody></table></div>`
      : `<div class="empty">${icon("calendar")}<p>${showAll ? "No rentals yet." : "No one has rented this TV yet."}</p></div>`}
    </section>`;
  },

  settings() {
    const s = db.settings || {};
    return `
    <section class="card">
      <div class="card-head"><h2 class="card-title">${icon("headset")} Contact Details</h2></div>
      <p class="hint">Students see this when they tap <b>Contact Admin</b>.</p>
      <form id="settingsForm" novalidate>
        <div class="field"><label for="setPlace">Where to find the Admin</label><input id="setPlace" maxlength="255" value="${esc(s.contact_place || "")}" placeholder="e.g. ISKREEN Desk, Room 101, Admin Building" /></div>
        <div class="grid-2">
          <div class="field"><label for="setHours">Office hours</label><input id="setHours" maxlength="255" value="${esc(s.contact_hours || "")}" placeholder="e.g. Mon – Fri, 8:00 AM – 5:00 PM" /></div>
          <div class="field"><label for="setInfo">Phone / Facebook page / email (optional)</label><input id="setInfo" maxlength="255" value="${esc(s.contact_info || "")}" placeholder="e.g. 0912 345 6789" /></div>
        </div>
        <p class="form-error" id="setError"></p><br>
        <button class="btn btn-maroon">${icon("check")} Save Contact Details</button>
      </form>
    </section>
    ${USER_VIEWS.account().split("</section>").slice(1).join("</section>")}`;
  },
};

// ---------------------------------------------------------------- Reports helpers
// First / last day of this month (offset 0), last month (-1), etc., as "YYYY-MM-DD".
const monthStart = (offset = 0) => {
  const d = new Date(new Date().getFullYear(), new Date().getMonth() + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};
const monthEnd = (offset = 0) => isoDate(-1, monthStart(offset + 1));
let reportRange = { from: monthStart(0), to: monthEnd(0) };
function reportRentals() {
  return db.rentals
    .filter((r) => (!reportRange.from || r.date >= reportRange.from) && (!reportRange.to || r.date <= reportRange.to))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.start || "").localeCompare(a.start || ""));
}

// ---------------------------------------------------------------- Modals
let modalLocked = false;   // true while the user must set a new password
function openModal(html, { locked = false } = {}) {
  modalLocked = locked;
  $("modalContent").innerHTML = html;
  $("modal").hidden = false;
  $("modalX").hidden = locked;
  paintIcons($("modalContent"));
  $("modalContent").querySelector("input, select, textarea, button")?.focus();
}
function closeModal() {
  if (modalLocked) return;
  $("modal").hidden = true;
}

// Shown after logging in with a starting or temporary password; can't be closed until it's changed.
function newPasswordModal() {
  const isAdmin = me.role === "admin";
  openModal(`
    <h3>${icon("lock")} Set a new password</h3>
    <p class="sub">${isAdmin ? "You're using the starting Admin password. Choose your own before continuing." : "You're using a temporary password. Choose your own before continuing."}</p>
    <form id="newPwForm" novalidate>
      <div class="field"><label for="npOld">Current password</label><input type="password" id="npOld" autocomplete="current-password" /></div>
      <div class="field"><label for="npNew">New password (8+ characters, with letters and numbers)</label><input type="password" id="npNew" autocomplete="new-password" /></div>
      <div class="field"><label for="npNew2">Type it again</label><input type="password" id="npNew2" autocomplete="new-password" /></div>
      <p class="form-error" id="npError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="logout">Log out</button>
        <button class="btn btn-maroon">${icon("check")} Save Password</button>
      </div>
    </form>`, { locked: true });
}

function forgotModal() {
  openModal(`
    <h3>Forgot your password?</h3>
    <p class="sub">Enter your username, email or ID number. The Admin will reset it — bring your school ID to the ISKREEN desk to get a temporary password.</p>
    <form id="forgotForm" novalidate>
      <div class="field"><label for="fgLogin">Username, email or ID number</label><input id="fgLogin" value="${esc($("loginId").value.trim())}" /></div>
      <p class="form-error" id="fgError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
        <button class="btn btn-maroon">Send Request</button>
      </div>
    </form>`);
}

function contactModal() {
  const s = db.settings || {};
  openModal(`<h3>Contact the Admin</h3><p class="sub">We're happy to help with your rental.</p>
    <div class="notif">${icon("headset")}<div>
      <p><b>${esc(s.contact_place || "ISKREEN Desk, Admin Office")}</b></p>
      ${s.contact_hours ? `<time>${esc(s.contact_hours)}</time>` : ""}
      ${s.contact_info ? `<p style="margin-top:4px">${esc(s.contact_info)}</p>` : ""}
    </div></div><br>
    <div class="modal-actions"><button class="btn btn-maroon" data-action="close">Got it</button></div>`);
}

// Asks for a reason (required or optional), then runs onSubmit(reason).
function reasonModal({ title, text, label, placeholder, button, required, onSubmit }) {
  openModal(`<h3>${title}</h3><p class="sub">${text}</p>
    <form id="reasonForm" novalidate>
      <div class="field"><label for="reasonText">${label}</label>
        <textarea id="reasonText" rows="3" maxlength="255" placeholder="${esc(placeholder)}"></textarea></div>
      <p class="form-error" id="reasonError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Back</button>
        <button class="btn btn-maroon">${button}</button>
      </div>
    </form>`);
  $("reasonForm").onsubmit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const reason = $("reasonText").value.trim();
    if (required && !reason) return ($("reasonError").textContent = "Please write a short reason.");
    busy($("reasonForm"), async () => {
      if (await onSubmit(reason)) closeModal();
    });
  };
}

// Specs of a TV, shown when a user taps its card. Each line the Admin typed is one spec;
// "Label: value" lines are shown as a two-column list.
function specsModal(tv) {
  const lines = String(tv.specs || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const left = available(tv);
  openModal(`
    <h3>${icon("tv")} ${esc(tv.name)}</h3>
    <p class="sub">${peso(tv.price)} per day · ${left ? (tv.units > 1 ? `${left} of ${tv.units} free right now` : "Available right now") : "In use now · book a later time"}</p>
    <div class="modal-tv">${tvVisual(tv)}</div>
    ${lines.length ? `<dl class="spec-list">${lines.map((l) => {
      const i = l.indexOf(":");
      return i > 0
        ? `<div><dt>${esc(l.slice(0, i).trim())}</dt><dd>${esc(l.slice(i + 1).trim())}</dd></div>`
        : `<div><dd class="full">${esc(l)}</dd></div>`;
    }).join("")}</dl>` : `<p class="hint">No specs added for this TV yet. Ask the Admin for details.</p>`}
    <div class="modal-actions">
      <button type="button" class="btn btn-ghost" data-action="close">Close</button>
      <button type="button" class="btn btn-maroon" data-action="rent" data-id="${tv.id}">${icon("calendar")} Rent Now</button>
    </div>`);
}

function rentModal(tv) {
  openModal(`
    <h3>Rent ${esc(tv.name)}</h3>
    <p class="sub">${tv.units} unit(s) · ${peso(tv.price)} per rental (one day)</p>
    <div class="modal-tv">${tvVisual(tv)}<div><b>${esc(tv.name)}</b><p class="price">${peso(tv.price)} <small>/ day</small></p></div></div>
    <form id="rentForm" data-id="${tv.id}">
      <div class="field"><label for="rentDate">Rent date</label><input type="date" id="rentDate" min="${isoDate(0)}" value="${isoDate(0)}" required /></div>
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
  $("rentTotal").textContent = peso(tv.price);
  const d = $("rentDate").value, end = $("rentEnd").value;
  $("rentReturn").textContent = d && end ? `Return the same day by ${fmtTime(end)}` : "";
  checkSlot();
}

// Warn right away if the chosen date/time is already booked. Returns true when the slot is free.
function checkSlot() {
  const tv = tvById($("rentForm").dataset.id);
  const box = $("rentAlert"), btn = $("rentConfirm");
  const date = $("rentDate").value, start = $("rentStart").value, end = $("rentEnd").value;
  if (!date || !start || !end) { box.hidden = true; btn.disabled = false; return true; }

  const slot = { date, days: 1, start, end };   // every rental is for one day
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
      <div class="field"><label for="tvSpecs">Specs (one per line, shown to users)</label>
        <textarea id="tvSpecs" rows="5" maxlength="1000" placeholder="Screen size: 43 inches&#10;Resolution: 4K UHD&#10;Smart TV: Netflix, YouTube&#10;Ports: 2 HDMI, 1 USB&#10;Includes: remote, power cable">${esc(tv?.specs || "")}</textarea></div>
      <p class="form-error" id="tvError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
        <button class="btn btn-maroon">${icon("check")} Save</button>
      </div>
    </form>`);
}

// Add a user (u = null) or edit one (u = the user). Username and password are only set when adding.
function userModal(u = null) {
  const type = u?.type || "Student";
  openModal(`
    <h3>${u ? "Edit User" : "Add User"}</h3>
    <p class="sub">${u ? `Update ${esc(u.name)}'s details. Username: <b>${esc(u.username)}</b>` : "Create an account for a student or professor. They'll be asked to choose their own password when they first log in."}</p>
    <form id="userForm" data-id="${u?.id || ""}" novalidate>
      <div class="field"><label for="nuName">Full name</label><input id="nuName" value="${esc(u?.name || "")}" placeholder="e.g. Ana Cruz" /></div>
      ${u ? "" : `<div class="grid-2">
        <div class="field"><label for="nuUser">Username</label><input id="nuUser" /></div>
        <div class="field"><label for="nuPw">Starting password</label><input id="nuPw" type="text" /></div>
      </div>`}
      <div class="grid-2">
        <div class="field"><label for="nuEmail">Email</label><input id="nuEmail" type="email" value="${esc(u?.email || "")}" /></div>
        <div class="field"><label for="nuType">Type</label><select id="nuType">
          <option ${type === "Student" ? "selected" : ""}>Student</option><option ${type === "Professor" ? "selected" : ""}>Professor</option></select></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="nuIdNo">Student no. / Employee ID</label><input id="nuIdNo" value="${esc(u?.idNo || "")}" /></div>
      </div>
      <p class="form-error" id="nuError"></p><br>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
        <button class="btn btn-maroon">${icon("check")} ${u ? "Save Changes" : "Create User"}</button>
      </div>
    </form>`);
}

function confirmModal(title, text, onYes) {
  openModal(`<h3>${title}</h3><p class="sub">${text}</p>
    <div class="modal-actions"><button class="btn btn-ghost" data-action="close">Cancel</button>
    <button class="btn btn-maroon" id="yesBtn">Yes, continue</button></div>`);
  $("yesBtn").onclick = () => { closeModal(); onYes(); };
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
  const login = $("loginId").value.trim();
  const password = $("loginPw").value;
  const err = $("loginError");
  $("loginOk").hidden = true;
  err.textContent = "";
  if (!login || !password) { err.textContent = "Please enter your username and password."; return; }
  busy($("loginForm"), async () => {
    try {
      await api("login", { login, password, role });
      $("loginPw").value = "";
      showApp();
    } catch (ex) {
      err.textContent = ex.message;
    }
  });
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
  if (idNo.length < 4) return (err.textContent = `Please enter your full ${signupType === "Student" ? "student number" : "employee ID"}.`);
  if (passwordProblem(pw)) return (err.textContent = passwordProblem(pw));
  if (pw !== pw2) return (err.textContent = "Passwords don't match.");
  err.textContent = "";

  // The server checks that the username, email and ID number aren't already used.
  busy($("signupForm"), async () => {
    try {
      await api("signup", { name, username, email, idNo, type: signupType, password: pw });
      $("signupForm").reset();
      showAuth("login");
      $("loginId").value = username;
      $("loginOk").textContent = "Account submitted! The Admin will verify that you're from PUP Calauan. You can log in once it's approved.";
      $("loginOk").hidden = false;
    } catch (ex) {
      err.textContent = ex.message;
    }
  });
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
    case "specs": specsModal(tvById(id)); break;
    case "contact": contactModal(); break;
    case "forgot": forgotModal(); break;
    case "cancelRental": {
      const r = db.rentals.find((x) => x.id === id);
      const tvName = esc(tvById(r.tvId)?.name || "this TV");
      const refundNote = r.paid ? ` It was already paid, so it will be marked <b>Refund due</b>.` : "";
      if (me.role === "admin") {
        reasonModal({
          title: "Cancel this booking?",
          text: `${esc(userById(r.userId)?.name || "The student")}'s booking of ${tvName} on ${fmtDate(r.date)} will be cancelled and the time will be free again.${refundNote}`,
          label: "Reason (the student will see it)", placeholder: "e.g. Did not pick up the TV", button: "Cancel Booking", required: false,
          onSubmit: (reason) => act("cancelRental", { id, reason }, { ok: "Booking cancelled." }),
        });
      } else {
        confirmModal("Cancel your booking?", `Your booking of ${tvName} on ${fmtDate(r.date)}, ${timeRange(r)} will be cancelled.${r.paid ? " Get your refund at the ISKREEN desk." : ""}`,
          () => act("cancelRental", { id }, { ok: "Booking cancelled." }));
      }
      break;
    }
    case "refunded": case "undo": {
      const step = btn.dataset.action;
      btn.disabled = true;
      act("rentalStep", { id, step }, { ok: step === "undo" ? "Last step undone." : "Marked as refunded." })
        .finally(() => (btn.disabled = false));
      break;
    }
    case "editUser": userModal(userById(id)); break;
    case "resetPassword": {
      const u = userById(id);
      confirmModal("Reset password?", `${esc(u.name)} will get a temporary password and must choose a new one when they log in. Only do this after checking their ID.`, async () => {
        try {
          const res = await api("resetPassword", { id });
          go("users");
          openModal(`<h3>${icon("lock")} Temporary password</h3>
            <p class="sub">Give this to <b>${esc(u.name)}</b> (username <b>${esc(u.username)}</b>). It's shown only once.</p>
            <p class="temp-pw">${esc(res.tempPassword)}</p>
            <div class="modal-actions"><button class="btn btn-maroon" data-action="close">Done</button></div>`);
        } catch (ex) { toast(ex.message); }
      });
      break;
    }
    case "range": {
      reportRange = id === "month" ? { from: monthStart(0), to: monthEnd(0) }
        : id === "last" ? { from: monthStart(-1), to: monthEnd(-1) } : { from: "", to: "" };
      go("reports");
      break;
    }
    case "addTv": tvModal(null); break;
    case "editTv": tvModal(tvById(id)); break;
    case "deleteTv": {
      const tv = tvById(id);
      if (activeCount(id)) { toast("This TV has active rentals. Mark them returned first."); break; }
      confirmModal("Delete TV?", `${esc(tv.name)} will be removed from the list.`, () =>
        act("deleteTv", { id }, { ok: "TV deleted." }));
      break;
    }
    case "paid": case "pickup": case "return": {
      const step = btn.dataset.action;
      btn.disabled = true;
      act("rentalStep", { id, step }, {
        ok: { paid: "Marked as paid.", pickup: "Marked as picked up.", return: "Marked as returned." }[step],
      }).finally(() => (btn.disabled = false));
      break;
    }
    case "filter": rentalFilter = id; go("rentals"); break;
    case "addUser": userModal(); break;
    case "approveUser": {
      const u = userById(id);
      btn.disabled = true;
      act("approveUser", { id }, { ok: `${u.name} approved.` }).finally(() => (btn.disabled = false));
      break;
    }
    case "rejectUser": {
      const u = userById(id);
      reasonModal({
        title: "Reject this account?",
        text: `${esc(u.name)} (${esc(u.idNo || "no ID")}) won't be able to log in. They'll see your reason when they try.`,
        label: "Reason", placeholder: "e.g. Student number not found in PUP Calauan records", button: "Reject Account", required: true,
        onSubmit: (reason) => act("rejectUser", { id, reason }, { ok: "Account rejected." }),
      });
      break;
    }
    case "deleteUser": {
      const u = userById(id);
      if (db.rentals.some((r) => r.userId === id && r.status === "active")) { toast("This user still has an active rental."); break; }
      confirmModal("Remove user?", `${esc(u.name)} will no longer be able to log in.`, () =>
        act("deleteUser", { id }, { ok: "User removed." }));
      break;
    }
  }
});

// Inputs
document.addEventListener("input", (e) => {
  if (e.target.id === "rentDate") fillStartTimes();
  if (e.target.id === "rentStart") fillEndTimes();
  if (["rentDate", "rentStart", "rentEnd"].includes(e.target.id)) updateRentTotal();
  if (e.target.id === "repFrom" || e.target.id === "repTo") {
    reportRange = { from: $("repFrom").value, to: $("repTo").value };
    go("reports");
    return;
  }
  if (e.target.id === "historyTv") {
    historyTv = e.target.value;
    go("history");
    return;
  }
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
    if (!date || date < isoDate(0)) return toast("Please pick today or a future date.");
    const start = $("rentStart").value, end = $("rentEnd").value;
    if (!start || !end) return toast("Please choose a start and end time.");
    if (toMin(end) <= toMin(start)) return toast("End time must be after the start time.");
    if (date === isoDate(0) && toMin(start) < nowMin() - STEP) return toast("That start time has already passed.");
    const slot = { date, days: 1, start, end };
    if (unitsBusy(tv.id, slot) >= tv.units) {
      checkSlot();
      return toast("Already booked at that time. Please choose another time.");
    }
    // The server checks again (someone else may have just booked it) and saves the rental.
    busy(f, async () => {
      try {
        await api("rent", { tvId: tv.id, date, start, end });
        closeModal(); go("rentals"); toast("Rental confirmed! 🎉");
      } catch (ex) {
        if (ex.status === 409) {
          try { await api("state"); } catch {}   // get the latest bookings so the warning shows them
          checkSlot();
        }
        toast(ex.message);
      }
    });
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
    const data = { id: existing?.id, name, price, units, screen: $("tvScreen").value, specs: $("tvSpecs").value.trim() };
    busy(f, async () => {
      try {
        await api("saveTv", data);
        closeModal(); go("tvs"); toast(existing ? "TV updated." : "TV added.");
      } catch (ex) { $("tvError").textContent = ex.message; }
    });
  }

  if (f.id === "userForm") {
    const editing = f.dataset.id;
    const name = $("nuName").value.trim(), email = $("nuEmail").value.trim(), err = $("nuError");
    const common = { name, email, idNo: $("nuIdNo").value.trim(), type: $("nuType").value };
    let action, data;
    if (editing) {
      if (!name) return (err.textContent = "Enter the full name.");
      action = "updateUser"; data = { id: editing, ...common };
    } else {
      const username = $("nuUser").value.trim(), pw = $("nuPw").value;
      if (!name || !username || !pw) return (err.textContent = "Name, username and password are required.");
      if (passwordProblem(pw)) return (err.textContent = passwordProblem(pw));
      action = "addUser"; data = { username, password: pw, ...common };
    }
    busy(f, async () => {
      try {
        await api(action, data);
        closeModal(); go("users"); toast(editing ? "User updated." : "User created.");
      } catch (ex) { err.textContent = ex.message; }
    });
  }

  if (f.id === "settingsForm") {
    const err = $("setError");
    const data = { contact_place: $("setPlace").value.trim(), contact_hours: $("setHours").value.trim(), contact_info: $("setInfo").value.trim() };
    if (!data.contact_place) return (err.textContent = "Enter where students can find the Admin.");
    busy(f, async () => {
      try {
        await api("saveSettings", data);
        err.textContent = ""; toast("Contact details saved.");
      } catch (ex) { err.textContent = ex.message; }
    });
  }

  if (f.id === "newPwForm") {
    const err = $("npError");
    if (passwordProblem($("npNew").value)) return (err.textContent = passwordProblem($("npNew").value));
    if ($("npNew").value !== $("npNew2").value) return (err.textContent = "The new passwords don't match.");
    busy(f, async () => {
      try {
        await api("changePassword", { old: $("npOld").value, new: $("npNew").value });
        modalLocked = false; closeModal(); go(view); toast("Password saved. You're all set!");
      } catch (ex) { err.textContent = ex.message; }
    });
  }

  if (f.id === "forgotForm") {
    const login = $("fgLogin").value.trim();
    if (!login) return ($("fgError").textContent = "Enter your username, email or ID number.");
    busy(f, async () => {
      try {
        await api("requestReset", { login });
        openModal(`<h3>Request sent</h3>
          <p class="sub">If that account exists, the Admin can now reset its password. Bring your school ID to the ISKREEN desk to get a temporary password.</p>
          <div class="modal-actions"><button class="btn btn-maroon" data-action="close">OK</button></div>`);
      } catch (ex) { $("fgError").textContent = ex.message; }
    });
  }

  if (f.id === "pwForm") {
    const err = $("pwError");
    if (passwordProblem($("pwNew").value)) return (err.textContent = passwordProblem($("pwNew").value));
    busy(f, async () => {
      try {
        await api("changePassword", { old: $("pwOld").value, new: $("pwNew").value });
        f.reset(); err.textContent = ""; toast("Password updated.");
      } catch (ex) { err.textContent = ex.message; }
    });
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
