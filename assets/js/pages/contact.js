import { initSite } from "../app.js";
import { normalizeEmail, normalizeText, safeText } from "../sanitize.js";

initSite({ activePage: "contact.html" });

const form = document.getElementById("contact-form");
const msg = document.getElementById("contact-msg");

function setMsg(kind, text) {
  if (!msg) return;
  msg.className = `notice ${kind === "good" ? "good" : kind === "bad" ? "bad" : ""}`;
  safeText(msg, text);
  msg.classList.remove("hidden");
}

if (form) {
  form.addEventListener("submit", (e) => {
    // On Netlify this will submit normally. On Vercel, we keep a friendly demo message.
    const isNetlify = form.hasAttribute("data-netlify");
    if (!isNetlify) return;

    const data = new FormData(form);
    const name = normalizeText(data.get("name"), { maxLen: 60 });
    const email = normalizeEmail(data.get("email"));
    const message = normalizeText(data.get("message"), { maxLen: 1200 });

    if (!name || !email || !message) {
      e.preventDefault();
      setMsg("bad", "Please complete name, email, and message.");
      return;
    }

    // Let the browser submit (Netlify captures). Also show instant feedback.
    setMsg("good", "Thanks! If deployed with Netlify Forms, this message will be captured. On Vercel, use this as a UI demo.");
  });
}

