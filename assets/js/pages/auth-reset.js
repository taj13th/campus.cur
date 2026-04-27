import { initSite } from "../app.js";
import { startPasswordReset, finishPasswordReset } from "../auth.js";
import { normalizeEmail, normalizeText, safeText } from "../sanitize.js";

initSite({ activePage: "reset.html" });

const startForm = document.getElementById("reset-start");
const finishForm = document.getElementById("reset-finish");
const tokenBox = document.getElementById("token-box");
const msg = document.getElementById("reset-msg");

function setBox(kind, text) {
  if (!tokenBox) return;
  tokenBox.className = `notice ${kind === "good" ? "good" : kind === "bad" ? "bad" : ""}`;
  safeText(tokenBox, text);
  tokenBox.classList.remove("hidden");
}

function setMsg(kind, text) {
  if (!msg) return;
  msg.className = `notice ${kind === "good" ? "good" : kind === "bad" ? "bad" : ""}`;
  safeText(msg, text);
  msg.classList.remove("hidden");
}

if (startForm) {
  startForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(startForm);
    const email = normalizeEmail(data.get("email"));
    if (!email) {
      setBox("bad", "Enter your email.");
      return;
    }
    const res = startPasswordReset({ email });
    if (!res.ok) {
      setBox("bad", res.error || "Could not start reset.");
      return;
    }
    const token = normalizeText(res.token || "", { maxLen: 80 });
    if (token) {
      setBox("good", `${res.message}\n\nReset token: ${token}`);
      const tokenInput = document.getElementById("token");
      if (tokenInput) tokenInput.value = token;
    } else {
      setBox("good", res.message || "If that email exists, you’ll see next steps below.");
    }
  });
}

if (finishForm) {
  finishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = normalizeEmail(document.getElementById("email")?.value || "");
    const token = normalizeText(document.getElementById("token")?.value || "", { maxLen: 80 });
    const newPassword = String(document.getElementById("newPassword")?.value || "");
    if (!email) {
      setMsg("bad", "Enter your email above first.");
      return;
    }
    const res = finishPasswordReset({ email, token, newPassword });
    if (!res.ok) {
      setMsg("bad", res.error || "Password reset failed.");
      return;
    }
    setMsg("good", "Password updated (demo). You can now sign in.");
    setTimeout(() => {
      window.location.href = "signin.html";
    }, 650);
  });
}

