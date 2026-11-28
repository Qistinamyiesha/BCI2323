/* =========================================================
   Tickets & Booking page - visit cost calculator
   Calculation rules:
   1. Ticket cost   = sum of (visitors in each category x price)
                      (price depends on Malaysian / Non-Malaysian)
   2. Group discount on tickets: 10% for 10-19 visitors, 15% for 20+
   3. Add-ons: guided tour RM30 per guide (1 guide per 15 visitors),
               audio guide RM5 per visitor, workshop RM25 per participant
   4. Promo code: MOCA10 = 10% off, PELAJAR = RM5 off (needs a student)
   5. Service tax 6% charged on add-ons only
   6. Total = tickets - group discount + add-ons - promo + tax
   ========================================================= */

const PRICES = {
  adult:   { label: "Adult", who: "18 - 59 years",           malaysian: 5, foreigner: 15 },
  student: { label: "Student", who: "With valid student card", malaysian: 3, foreigner: 10 },
  child:   { label: "Child", who: "7 - 17 years",            malaysian: 2, foreigner: 8 },
  senior:  { label: "Senior", who: "60 years and above",      malaysian: 2, foreigner: 8 },
  infant:  { label: "Under 7", who: "Below 7 years",           malaysian: 0, foreigner: 0 }
};

const ADDON = { tourPerGuide: 30, visitorsPerGuide: 15, audio: 5, workshop: 25 };
const TAX_RATE = 0.06;
const MAX_VISITORS = 100;

const PROMOS = {
  MOCA10:  { type: "percent", value: 10, text: "MOCA10 (10% off)" },
  PELAJAR: { type: "fixed",   value: 5,  text: "PELAJAR (RM 5 off)", needsStudent: true }
};

const $ = id => document.getElementById(id);

/* ---------- Build price table and visitor inputs ---------- */
function buildPriceTable() {
  $("priceTable").innerHTML = Object.values(PRICES).map(p => `
    <tr><td>${p.label}</td><td>${p.who}</td>
        <td>${p.malaysian ? formatRM(p.malaysian) : "Free"}</td>
        <td>${p.foreigner ? formatRM(p.foreigner) : "Free"}</td></tr>`).join("");

  $("visitorInputs").innerHTML = Object.entries(PRICES).map(([key, p]) => `
    <div class="field">
      <label for="qty_${key}">${p.label} <span class="hint">(${p.who})</span></label>
      <input type="number" id="qty_${key}" min="0" max="50" value="0">
      <div class="error-msg"></div>
    </div>`).join("");
}

/* ---------- Read the form ---------- */
function readInputs() {
  const qty = {};
  for (const key in PRICES) {
    const raw = $("qty_" + key).value;
    qty[key] = raw === "" ? 0 : Number(raw);
  }
  return {
    date: $("visitDate").value,
    time: $("visitTime").value,
    nationality: $("nationality").value,
    qty,
    tour: $("addTour").checked,
    audio: $("addAudio").checked,
    workshop: $("workshopPax").value === "" ? 0 : Number($("workshopPax").value),
    promo: $("promoCode").value.trim().toUpperCase()
  };
}

/* ---------- The main calculation ---------- */
function calculate(input) {
  const lines = [];
  let tickets = 0;
  let totalVisitors = 0;

  // 1. Tickets
  for (const key in PRICES) {
    const count = Number.isInteger(input.qty[key]) && input.qty[key] > 0 ? input.qty[key] : 0;
    if (count === 0) continue;
    const price = PRICES[key][input.nationality];
    const amount = count * price;
    tickets += amount;
    totalVisitors += count;
    lines.push({ item: `${PRICES[key].label} ticket @ ${formatRM(price)}`, qty: count, amount });
  }

  // 2. Group discount
  let groupRate = 0;
  if (totalVisitors >= 20) groupRate = 0.15;
  else if (totalVisitors >= 10) groupRate = 0.10;
  const groupDiscount = tickets * groupRate;

  // 3. Add-ons
  let addons = 0;
  if (input.tour && totalVisitors > 0) {
    const guides = Math.ceil(totalVisitors / ADDON.visitorsPerGuide);
    const amount = guides * ADDON.tourPerGuide;
    addons += amount;
    lines.push({ item: `Guided tour (${guides} guide${guides > 1 ? "s" : ""})`, qty: guides, amount });
  }
  if (input.audio && totalVisitors > 0) {
    const amount = totalVisitors * ADDON.audio;
    addons += amount;
    lines.push({ item: `Audio guide @ ${formatRM(ADDON.audio)}`, qty: totalVisitors, amount });
  }
  const workshopPax = Number.isInteger(input.workshop) && input.workshop > 0 ? input.workshop : 0;
  if (workshopPax > 0) {
    const amount = workshopPax * ADDON.workshop;
    addons += amount;
    lines.push({ item: `Art workshop @ ${formatRM(ADDON.workshop)}`, qty: workshopPax, amount });
  }

  // 4. Promo code
  const subtotal = tickets + addons;
  let promoDiscount = 0;
  const promo = PROMOS[input.promo];
  if (promo && (!promo.needsStudent || input.qty.student > 0)) {
    const base = subtotal - groupDiscount;
    promoDiscount = promo.type === "percent" ? base * promo.value / 100 : Math.min(promo.value, base);
  }

  // 5. Tax on add-ons
  const tax = addons * TAX_RATE;

  // 6. Total
  const total = Math.max(0, subtotal - groupDiscount - promoDiscount + tax);

  return { lines, tickets, addons, subtotal, groupRate, groupDiscount,
           promo: promoDiscount > 0 ? promo : null, promoDiscount, tax, total, totalVisitors };
}

/* ---------- Show result on the page ---------- */
function renderSummary(r) {
  $("breakdownBody").innerHTML = r.lines.length
    ? r.lines.map(l => `<tr><td>${l.item}</td><td class="num">${l.qty}</td><td class="num">${formatRM(l.amount)}</td></tr>`).join("")
    : `<tr><td colspan="3" class="hint">Add visitors to see the cost.</td></tr>`;

  $("subtotal").textContent = formatRM(r.subtotal);
  $("groupLabel").textContent = r.groupRate ? `Group discount (${r.groupRate * 100}% on tickets)` : "Group discount (10+ visitors)";
  $("groupDiscount").textContent = "- " + formatRM(r.groupDiscount);
  $("promoLabel").textContent = r.promo ? "Promo " + r.promo.text : "Promo discount";
  $("promoDiscount").textContent = "- " + formatRM(r.promoDiscount);
  $("tax").textContent = formatRM(r.tax);
  $("grandTotal").textContent = formatRM(r.total);
  $("perPerson").textContent = r.totalVisitors
    ? `${r.totalVisitors} visitor(s) - average ${formatRM(r.total / r.totalVisitors)} per person`
    : "";
}

function recalc() { renderSummary(calculate(readInputs())); }

/* ---------- Validation ---------- */
function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function validateForm(input) {
  let ok = true;

  // Date: required, not in the past, within 90 days, not Monday (museum closed)
  if (!input.date) ok = setFieldState($("visitDate"), "Please choose a visit date.") && ok;
  else {
    const chosen = new Date(input.date + "T00:00:00");
    const today = new Date(todayString() + "T00:00:00");
    const limit = new Date(today); limit.setDate(limit.getDate() + 90);
    if (chosen < today) ok = setFieldState($("visitDate"), "Date cannot be in the past.") && ok;
    else if (chosen > limit) ok = setFieldState($("visitDate"), "You can book up to 90 days ahead only.") && ok;
    else if (chosen.getDay() === 1) ok = setFieldState($("visitDate"), "The museum is closed on Mondays.") && ok;
    else setFieldState($("visitDate"), "");
  }

  if (!input.time) ok = setFieldState($("visitTime"), "Please choose a time slot.") && ok;
  else setFieldState($("visitTime"), "");

  // Each visitor number: whole number 0 - 50
  let total = 0;
  for (const key in PRICES) {
    const v = input.qty[key];
    const el = $("qty_" + key);
    if (!Number.isInteger(v) || v < 0 || v > 50) ok = setFieldState(el, "Enter a whole number from 0 to 50.") && ok;
    else { setFieldState(el, ""); total += v; }
  }

  const vErr = $("visitorError");
  vErr.textContent = "";
  if (ok && total === 0) { vErr.textContent = "Please add at least one visitor."; ok = false; }
  else if (total > MAX_VISITORS) { vErr.textContent = `Maximum ${MAX_VISITORS} visitors per booking.`; ok = false; }
  else if ((input.qty.child + input.qty.infant) > 0 && (input.qty.adult + input.qty.senior) === 0) {
    vErr.textContent = "Children must be accompanied by at least one adult or senior."; ok = false;
  }

  // Workshop participants
  const w = input.workshop;
  if (!Number.isInteger(w) || w < 0) ok = setFieldState($("workshopPax"), "Enter a whole number (0 or more).") && ok;
  else if (w > total) ok = setFieldState($("workshopPax"), "Participants cannot be more than total visitors.") && ok;
  else if (w > 30) ok = setFieldState($("workshopPax"), "Workshop is limited to 30 participants.") && ok;
  else setFieldState($("workshopPax"), "");

  // Promo code
  if (input.promo) {
    const p = PROMOS[input.promo];
    if (!p) ok = setFieldState($("promoCode"), "Invalid promo code.") && ok;
    else if (p.needsStudent && input.qty.student === 0) ok = setFieldState($("promoCode"), "PELAJAR needs at least one student ticket.") && ok;
    else setFieldState($("promoCode"), "");
  } else {
    $("promoCode").closest(".field").classList.remove("invalid", "valid");
    $("promoCode").closest(".field").querySelector(".error-msg").textContent = "";
  }

  return ok;
}

/* ---------- Bookings ---------- */
function renderBookings() {
  const user = currentUser();
  const box = $("myBookings");
  if (!user) {
    box.innerHTML = `<p class="hint"><a href="login.html?next=tickets.html">Log in</a> to see your bookings.</p>`;
    return;
  }
  const mine = loadList(STORAGE.bookings).filter(b => b.email === user.email);
  if (mine.length === 0) {
    box.innerHTML = `<p class="hint">You have no bookings yet.</p>`;
    return;
  }
  box.innerHTML = `<div style="overflow-x:auto"><table>
    <thead><tr><th>Ref</th><th>Date &amp; time</th><th>Visitors</th><th>Add-ons</th><th>Total</th><th></th></tr></thead>
    <tbody>${mine.map(b => `
      <tr><td>${b.ref}</td><td>${b.date}, ${b.time}</td><td>${b.visitors}</td>
          <td>${b.addons || "-"}</td><td><b>${formatRM(b.total)}</b></td>
          <td><button type="button" class="btn" data-cancel="${b.ref}" style="padding:4px 10px">Cancel</button></td></tr>`).join("")}
    </tbody></table></div>`;
}

function saveBooking(input, result) {
  const user = currentUser();
  const addons = [];
  if (input.tour) addons.push("Guided tour");
  if (input.audio) addons.push("Audio guide");
  if (input.workshop > 0) addons.push(`Workshop x${input.workshop}`);

  const list = loadList(STORAGE.bookings);
  const ref = "MOCA-" + Date.now().toString().slice(-6);
  list.push({
    ref, email: user.email, date: input.date, time: input.time,
    nationality: input.nationality, visitors: result.totalVisitors,
    addons: addons.join(", "), total: Number(result.total.toFixed(2)),
    createdAt: new Date().toISOString()
  });
  saveList(STORAGE.bookings, list);
  return ref;
}

/* ---------- Page setup ---------- */
document.addEventListener("DOMContentLoaded", () => {
  buildPriceTable();
  $("visitDate").min = todayString();

  const user = currentUser();
  if (user) $("nationality").value = user.nationality;

  const form = $("calcForm");
  form.addEventListener("input", recalc);
  form.addEventListener("change", recalc);

  $("resetBtn").addEventListener("click", () => {
    form.reset();
    form.querySelectorAll(".field").forEach(f => f.classList.remove("invalid", "valid"));
    form.querySelectorAll(".error-msg").forEach(e => e.textContent = "");
    $("calcAlert").className = "alert";
    if (user) $("nationality").value = user.nationality;
    recalc();
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const input = readInputs();
    if (!validateForm(input)) {
      showAlert($("calcAlert"), "error", "Please fix the highlighted fields before saving.");
      return;
    }
    if (!currentUser()) {
      showAlert($("calcAlert"), "info",
        `Your total is <b>${formatRM(calculate(input).total)}</b>. Please
         <a href="login.html?next=tickets.html">log in</a> or <a href="register.html">register</a> to save this booking.`);
      return;
    }
    const result = calculate(input);
    const ref = saveBooking(input, result);
    showAlert($("calcAlert"), "success", `Booking <b>${ref}</b> saved. Total: <b>${formatRM(result.total)}</b>.`);
    renderBookings();
  });

  $("myBookings").addEventListener("click", e => {
    const ref = e.target.dataset.cancel;
    if (!ref) return;
    saveList(STORAGE.bookings, loadList(STORAGE.bookings).filter(b => b.ref !== ref));
    renderBookings();
  });

  recalc();
  renderBookings();
});
