const loginForm = document.querySelector("#login-form");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");
const visibilityToggle = document.querySelector("#visibility-toggle");
const forgotLink = document.querySelector("#forgot-link");
const feedback = document.querySelector("#form-feedback");
const submitButton = loginForm.querySelector('button[type="submit"]');

// Demo credentials are public in client code; this digest is not a substitute for server authentication.
const DEMO_USERNAME = "admin@aurum.com";
const DEMO_PASSWORD_SHA256 = "e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7";
const PROCESSING_DELAY_MS = 450;
const REDIRECT_DELAY_MS = 900;
let isProcessing = false;

const fieldErrors = {
  username: document.querySelector("#username-error"),
  password: document.querySelector("#password-error"),
};

function setFieldError(input, message) {
  input.setAttribute("aria-invalid", String(Boolean(message)));
  fieldErrors[input.name].textContent = message;
}

function clearFeedback() {
  feedback.textContent = "";
  feedback.removeAttribute("data-state");
}

async function hashPassword(password) {
  const passwordBytes = new TextEncoder().encode(password);
  const digest = await window.crypto.subtle.digest("SHA-256", passwordBytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

visibilityToggle.addEventListener("click", () => {
  const showPassword = passwordInput.type === "password";
  passwordInput.type = showPassword ? "text" : "password";
  visibilityToggle.setAttribute("aria-pressed", String(showPassword));
  visibilityToggle.setAttribute(
    "aria-label",
    showPassword ? "Hide password" : "Show password",
  );
});

loginForm.addEventListener("input", (event) => {
  if (isProcessing) {
    return;
  }
  if (event.target.name === "username" && usernameInput.value.trim()) {
    setFieldError(usernameInput, "");
  }
  if (event.target.name === "password" && passwordInput.value) {
    setFieldError(passwordInput, "");
  }
  clearFeedback();
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isProcessing) {
    return;
  }

  clearFeedback();

  const usernameMissing = !usernameInput.value.trim();
  const passwordMissing = !passwordInput.value;

  setFieldError(usernameInput, usernameMissing ? "Enter your email or username." : "");
  setFieldError(passwordInput, passwordMissing ? "Enter your password." : "");

  if (usernameMissing || passwordMissing) {
    feedback.textContent = "Complete the required fields to continue.";
    feedback.dataset.state = "error";
    (usernameMissing ? usernameInput : passwordInput).focus();
    return;
  }

  // Capture the submitted values, lock the form, and simulate a brief demo check.
  isProcessing = true;
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  feedback.textContent = "Checking demo credentials...";

  const submittedUsername = usernameInput.value.trim();
  const submittedPassword = passwordInput.value;
  await new Promise((resolve) => window.setTimeout(resolve, PROCESSING_DELAY_MS));
  const submittedPasswordHash = await hashPassword(submittedPassword);

  if (submittedUsername !== DEMO_USERNAME || submittedPasswordHash !== DEMO_PASSWORD_SHA256) {
    feedback.textContent = "Invalid username or password";
    feedback.dataset.state = "error";
    passwordInput.value = "";
    isProcessing = false;
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
    return;
  }

  // Store only the username for this tab; the password is never persisted.
  try {
    window.sessionStorage.setItem("aurumDemoUser", submittedUsername);
  } catch {
    feedback.textContent = "A demo session could not be started in this browser.";
    feedback.dataset.state = "error";
    isProcessing = false;
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
    return;
  }

  feedback.textContent = "Welcome back. Sign-in successful. Redirecting to your dashboard...";
  passwordInput.value = "";
  // Keep the success message visible briefly before navigating to the requested target.
  window.setTimeout(() => window.location.assign("dashboard.html"), REDIRECT_DELAY_MS);
});

forgotLink.addEventListener("click", (event) => {
  event.preventDefault();
  if (isProcessing) {
    return;
  }
  feedback.textContent = "Password reset is unavailable in this demo.";
  feedback.dataset.state = "error";
});