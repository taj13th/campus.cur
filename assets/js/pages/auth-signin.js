import { initSite } from "../app.js";
import { signIn } from "../auth.js";
import { normalizeEmail, normalizeText, safeText } from "../sanitize.js";

initSite({ activePage: "signin.html" });

const form = document.getElementById("signin-form");
const msg = document.getElementById("signin-msg");

function setMsg(kind, text) {
  if (!msg) return;
  msg.className = `notice ${kind === "good" ? "good" : kind === "bad" ? "bad" : ""}`;
  safeText(msg, text);
  msg.classList.remove("hidden");
}

function nextTarget() {
  const u = new URL(window.location.href);
  const next = normalizeText(u.searchParams.get("next"), { maxLen: 80 });
  const allow = new Set(["submit-review.html", "restaurants.html", "resources.html", "index.html"]);
  return allow.has(next) ? `../${next}` : "../submit-review.html";
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const email = normalizeEmail(data.get("email"));
    const password = String(data.get("password") || "");

    const res = signIn({ email, password });
    if (!res.ok) {
      setMsg("bad", res.error || "Sign in failed.");
      return;
    }
    setMsg("good", "Signed in (demo). Redirecting…");
    setTimeout(() => {
      window.location.href = nextTarget();
    }, 550);
  });
}

