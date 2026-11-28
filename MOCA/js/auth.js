/* =========================================================
   Registration & Login pages - form validation + auth
   ========================================================= */

/* ---------- Registration ---------- */
function validateRegisterField(id) {
  const input = document.getElementById(id);
  const value = input.type === "checkbox" ? input.checked : input.value.trim();

  switch (id) {
    case "regName":
      if (!value) return setFieldState(input, "Full name is required.");
      if (!PATTERNS.name.test(value)) return setFieldState(input, "Name must be 3-50 letters (no numbers).");
      return setFieldState(input, "");

    case "regEmail":
      if (!value) return setFieldState(input, "Email is required.");
      if (!PATTERNS.email.test(value)) return setFieldState(input, "Please enter a valid email address.");
      if (findUser(value)) return setFieldState(input, "This email is already registered.");
      return setFieldState(input, "");

    case "regPhone":
      if (!value) return setFieldState(input, "Phone number is required.");
      if (!PATTERNS.phone.test(value)) return setFieldState(input, "Use a Malaysian mobile number, e.g. 012-3456789.");
      return setFieldState(input, "");

    case "regNationality":
      if (!value) return setFieldState(input, "Please choose your nationality.");
      return setFieldState(input, "");

    case "regPassword":
      if (!value) return setFieldState(input, "Password is required.");
      if (!PATTERNS.password.test(input.value))
        return setFieldState(input, "Password needs 8+ characters, an uppercase letter, a lowercase letter and a number.");
      return setFieldState(input, "");

    case "regConfirm":
      if (!value) return setFieldState(input, "Please confirm your password.");
      if (input.value !== document.getElementById("regPassword").value)
        return setFieldState(input, "Passwords do not match.");
      return setFieldState(input, "");

    case "regTerms":
      if (!value) return setFieldState(input, "You must agree to the terms to register.");
      return setFieldState(input, "");
  }
  return true;
}

function updateStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const colors = ["#e5e5e5", "#d64545", "#e08a2b", "#e0c22b", "#7bb342", "#1f7a3f"];
  const bar = document.getElementById("strengthBar");
  bar.style.width = (score * 20) + "%";
  bar.style.background = colors[score];
}

function setupRegister() {
  const form = document.getElementById("registerForm");
  if (!form) return;
  const ids = ["regName", "regEmail", "regPhone", "regNationality", "regPassword", "regConfirm", "regTerms"];

  // Validate each field when the user leaves it (real-time feedback)
  ids.forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener(el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "blur",
      () => validateRegisterField(id));
    // Clear an error as soon as the user fixes it, while typing
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("invalid")) validateRegisterField(id); });
  });
  document.getElementById("regPassword").addEventListener("input", e => updateStrength(e.target.value));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const alertBox = document.getElementById("registerAlert");
    const allValid = ids.map(validateRegisterField).every(Boolean);

    if (!allValid) {
      showAlert(alertBox, "error", "Please fix the highlighted fields.");
      return;
    }

    registerUser({
      name: document.getElementById("regName").value,
      email: document.getElementById("regEmail").value,
      phone: document.getElementById("regPhone").value,
      nationality: document.getElementById("regNationality").value,
      password: document.getElementById("regPassword").value
    });

    showAlert(alertBox, "success", "Registration successful! Taking you to the login page...");
    form.reset();
    setTimeout(() => { window.location.href = "login.html"; }, 1500);
  });
}

/* ---------- Login ---------- */
function setupLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const emailInput = document.getElementById("loginEmail");
  const passInput = document.getElementById("loginPassword");
  const alertBox = document.getElementById("loginAlert");

  // Message when redirected here from a page that needs login
  if (new URLSearchParams(location.search).get("need") === "login") {
    showAlert(alertBox, "info", "Please log in first to save a booking.");
  }

  document.getElementById("showPassword").addEventListener("change", e => {
    passInput.type = e.target.checked ? "text" : "password";
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;

    const email = emailInput.value.trim();
    if (!email) ok = setFieldState(emailInput, "Email is required.") && ok;
    else if (!PATTERNS.email.test(email)) ok = setFieldState(emailInput, "Please enter a valid email address.") && ok;
    else setFieldState(emailInput, "");

    if (!passInput.value) ok = setFieldState(passInput, "Password is required.") && ok;
    else setFieldState(passInput, "");

    if (!ok) return;

    if (!loginUser(email, passInput.value)) {
      setFieldState(passInput, " ");
      showAlert(alertBox, "error", "Incorrect email or password. Please try again.");
      return;
    }

    showAlert(alertBox, "success", "Login successful! Redirecting...");
    let back = new URLSearchParams(location.search).get("next") || "tickets.html";
    if (!/^[a-z]+\.html$/.test(back)) back = "tickets.html"; // only allow our own pages
    setTimeout(() => { window.location.href = back; }, 1000);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // If already logged in, no need to see login/register forms
  if (currentUser()) {
    const alertBox = document.getElementById("loginAlert") || document.getElementById("registerAlert");
    showAlert(alertBox, "info", `You are already logged in. <a href="tickets.html">Go to Tickets &amp; Booking</a>`);
  }
  setupRegister();
  setupLogin();
});
