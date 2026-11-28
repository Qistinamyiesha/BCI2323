/* =========================================================
   Visit & Contact page - feedback form with validation
   Also calculates the average visitor rating from all feedback.
   ========================================================= */

function validateFeedbackField(id) {
  const input = document.getElementById(id);
  const value = input.value.trim();

  switch (id) {
    case "fbName":
      if (!value) return setFieldState(input, "Name is required.");
      if (!PATTERNS.name.test(value)) return setFieldState(input, "Name must be 3-50 letters (no numbers).");
      return setFieldState(input, "");
    case "fbEmail":
      if (!value) return setFieldState(input, "Email is required.");
      if (!PATTERNS.email.test(value)) return setFieldState(input, "Please enter a valid email address.");
      return setFieldState(input, "");
    case "fbTopic":
      if (!value) return setFieldState(input, "Please choose a topic.");
      return setFieldState(input, "");
    case "fbRating":
      if (!value) return setFieldState(input, "Please give a rating.");
      return setFieldState(input, "");
    case "fbMessage":
      if (!value) return setFieldState(input, "Message is required.");
      if (value.length < 20) return setFieldState(input, `Message is too short (${value.length}/20 characters minimum).`);
      return setFieldState(input, "");
  }
  return true;
}

/* Average rating = sum of ratings / number of feedback messages */
function renderFeedbackSummary() {
  const list = loadList(STORAGE.feedback);
  const box = document.getElementById("feedbackSummary");
  if (list.length === 0) { box.innerHTML = ""; return; }
  const sum = list.reduce((s, f) => s + Number(f.rating), 0);
  const avg = sum / list.length;
  box.innerHTML = `<div class="stats"><div><b>${avg.toFixed(1)} / 5</b>Average visitor rating<br>
    <span class="hint">${`from ${list.length} feedback message(s)`}</span></div></div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("feedbackForm");
  const ids = ["fbName", "fbEmail", "fbTopic", "fbRating", "fbMessage"];

  // Fill in name and email for logged-in users
  const user = currentUser();
  if (user) {
    document.getElementById("fbName").value = user.name;
    document.getElementById("fbEmail").value = user.email;
  }

  ids.forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener(el.tagName === "SELECT" ? "change" : "blur", () => validateFeedbackField(id));
    // Clear an error as soon as the user fixes it, while typing
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("invalid")) validateFeedbackField(id); });
  });

  const msg = document.getElementById("fbMessage");
  msg.addEventListener("input", () => {
    document.getElementById("fbCount").textContent = msg.value.length;
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const alertBox = document.getElementById("feedbackAlert");
    if (!ids.map(validateFeedbackField).every(Boolean)) {
      showAlert(alertBox, "error", "Please fix the highlighted fields.");
      return;
    }
    const list = loadList(STORAGE.feedback);
    list.push({
      name: document.getElementById("fbName").value.trim(),
      email: document.getElementById("fbEmail").value.trim().toLowerCase(),
      topic: document.getElementById("fbTopic").value,
      rating: Number(document.getElementById("fbRating").value),
      message: msg.value.trim(),
      sentAt: new Date().toISOString()
    });
    saveList(STORAGE.feedback, list);

    showAlert(alertBox, "success", "Thank you! Your feedback has been sent.");
    form.reset();
    form.querySelectorAll(".field").forEach(f => f.classList.remove("valid", "invalid"));
    document.getElementById("fbCount").textContent = "0";
    if (user) {
      document.getElementById("fbName").value = user.name;
      document.getElementById("fbEmail").value = user.email;
    }
    renderFeedbackSummary();
  });

  renderFeedbackSummary();
});
