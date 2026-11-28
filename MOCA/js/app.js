/* =========================================================
   MOCA Kuantan - shared script (loaded on every page)
   - Builds the header (navigation) and footer
   - User registration / login / logout using localStorage
   - Reusable form-validation helpers
   ========================================================= */

/* ---------- 1. Storage helpers ---------- */
const STORAGE = {
  users: "moca_users",          // array of registered users
  session: "moca_session",      // email of the logged-in user
  bookings: "moca_bookings",    // array of ticket bookings
  feedback: "moca_feedback"     // array of feedback messages
};

function loadList(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch (e) { return []; }
}
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

/* Simple one-way hash so passwords are not stored as plain text.
   (Demo only - a real website must hash passwords on the server.) */
function hashPassword(text) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

/* ---------- 2. Authentication ---------- */
function getUsers() { return loadList(STORAGE.users); }

function findUser(email) {
  email = email.trim().toLowerCase();
  return getUsers().find(u => u.email === email) || null;
}

function registerUser(data) {
  const users = getUsers();
  users.push({
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    nationality: data.nationality,
    password: hashPassword(data.password),
    registeredAt: new Date().toISOString()
  });
  saveList(STORAGE.users, users);
}

function loginUser(email, password) {
  const user = findUser(email);
  if (!user || user.password !== hashPassword(password)) return false;
  localStorage.setItem(STORAGE.session, user.email);
  return true;
}

function logoutUser() {
  localStorage.removeItem(STORAGE.session);
  window.location.href = "index.html";
}

function currentUser() {
  const email = localStorage.getItem(STORAGE.session);
  return email ? findUser(email) : null;
}

/* ---------- 3. Header & footer ---------- */
const NAV_LINKS = [
  { href: "index.html", label: "Home" },
  { href: "exhibitions.html", label: "Exhibitions" },
  { href: "tickets.html", label: "Tickets & Booking" },
  { href: "contact.html", label: "Visit & Contact" }
];

function buildHeader() {
  const page = location.pathname.split("/").pop() || "index.html";
  const user = currentUser();

  const links = NAV_LINKS.map(l =>
    `<li><a href="${l.href}" class="${l.href === page ? "active" : ""}">${l.label}</a></li>`
  ).join("");

  const userArea = user
    ? `<span>Hi, <b>${escapeHtml(user.name.split(" ")[0])}</b></span>
       <button type="button" id="logoutBtn">Log out</button>`
    : `<a href="login.html">Log in</a>
       <a href="register.html" class="btn small">Register</a>`;

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="container nav-wrap">
      <a class="logo" href="index.html">MOCA<b>.</b><span>Kuantan &middot; Pahang</span></a>
      <nav><ul>${links}</ul></nav>
      <div class="user-box">${userArea}</div>
    </div>`;
  document.body.prepend(header);

  const btn = document.getElementById("logoutBtn");
  if (btn) btn.addEventListener("click", logoutUser);
}

function buildFooter() {
  const footer = document.createElement("footer");
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-brand">MOCA<b>.</b></div>
          Museum of Contemporary Art Pahang<br>
          Managed by the Pahang State Museum Corporation
        </div>
        <div>
          <h4>Visit</h4>
          Kompleks Muzium Diraja<br>Sultan Haji Ahmad Shah,<br>Jalan Masjid, 25000 Kuantan
        </div>
        <div>
          <h4>Hours</h4>
          Tuesday &ndash; Sunday<br>9.00 am &ndash; 4.30 pm<br>Closed Mondays
        </div>
        <div>
          <h4>Explore</h4>
          <ul>${NAV_LINKS.map(l => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul>
        </div>
      </div>
      <div class="footer-note">
        Student project for a web development course. Ticket prices are sample figures for the calculator, not official museum prices.
      </div>
    </div>`;
  document.body.appendChild(footer);
}

/* ---------- 4. Validation helpers ---------- */
const PATTERNS = {
  name: /^[A-Za-z@'.\- ]{3,50}$/,
  email: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/,
  phone: /^01[0-9]-?[0-9]{7,8}$/,                // Malaysian mobile: 012-3456789
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/ // 8+ chars, upper, lower, digit
};

/* Show or clear an error under a field. Returns true when valid. */
function setFieldState(input, message) {
  const field = input.closest(".field");
  const box = field ? field.querySelector(".error-msg") : null;
  if (message) {
    field && field.classList.add("invalid");
    field && field.classList.remove("valid");
    if (box) box.textContent = message;
    return false;
  }
  field && field.classList.remove("invalid");
  field && field.classList.add("valid");
  if (box) box.textContent = "";
  return true;
}

function showAlert(el, type, message) {
  el.className = `alert ${type} show`;
  el.innerHTML = message;
  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function formatRM(value) {
  return "RM " + value.toFixed(2);
}

/* Run on every page */
document.addEventListener("DOMContentLoaded", () => {
  buildHeader();
  buildFooter();
});
