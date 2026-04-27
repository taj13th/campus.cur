import { initSite } from "../app.js";
import { requireAuth, currentUser } from "../auth.js";
import { restaurants } from "../data.js";
import { normalizeText } from "../sanitize.js";
import { getUserReviews, setUserReviews } from "../storage.js";

initSite({ activePage: "submit-review.html" });

// Gate page
if (!requireAuth({ redirectTo: "auth/signin.html" })) {
  // Redirect happens inside requireAuth
}

const form = document.getElementById("review-form");
const restaurantSel = document.getElementById("restaurant");
const msg = document.getElementById("form-msg");
const authNote = document.getElementById("auth-note");

function setMsg(kind, text) {
  if (!msg) return;
  msg.className = `notice ${kind === "good" ? "good" : kind === "bad" ? "bad" : ""}`;
  msg.textContent = text;
  msg.classList.remove("hidden");
  msg.scrollIntoView({ block: "nearest" });
}

function getQueryParam(name) {
  const u = new URL(window.location.href);
  return u.searchParams.get(name) || "";
}

function fillRestaurants() {
  if (!restaurantSel) return;
  restaurantSel.innerHTML = "";
  restaurants.forEach((r) => {
    const opt = document.createElement("option");
    opt.value = r.id;
    opt.textContent = `${r.name} (${r.area})`;
    restaurantSel.appendChild(opt);
  });
  const pre = getQueryParam("restaurant");
  if (pre && restaurants.some((r) => r.id === pre)) restaurantSel.value = pre;
}

function parseList(input, { maxItems }) {
  const s = normalizeText(input, { maxLen: 120 });
  if (!s) return [];
  return s
    .split(",")
    .map((x) => normalizeText(x, { maxLen: 40 }))
    .filter(Boolean)
    .slice(0, maxItems);
}

fillRestaurants();

if (authNote) {
  const u = currentUser();
  authNote.classList.add("good");
  authNote.innerHTML = "";
  const strong = document.createElement("strong");
  strong.textContent = `Signed in as ${u?.name || "student"}.`;
  const p = document.createElement("span");
  p.textContent = " Your review will be stored on this device (demo mode).";
  authNote.appendChild(strong);
  authNote.appendChild(p);
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = currentUser();
    if (!u) {
      setMsg("bad", "You’re signed out. Please sign in again to submit.");
      return;
    }

    const data = new FormData(form);
    const restaurantId = normalizeText(data.get("restaurant"), { maxLen: 60 });
    const rating = Number(data.get("rating") || 0);
    const price = normalizeText(data.get("price"), { maxLen: 3 });
    const vibe = normalizeText(data.get("vibe"), { maxLen: 20 }) || "Campus casual";
    const title = normalizeText(data.get("title"), { maxLen: 90 });
    const body = normalizeText(data.get("body"), { maxLen: 800 });
    const pros = parseList(data.get("pros"), { maxItems: 3 });
    const cons = parseList(data.get("cons"), { maxItems: 2 });

    if (!restaurantId || !restaurants.some((r) => r.id === restaurantId)) {
      setMsg("bad", "Please choose a restaurant.");
      return;
    }
    if (!(rating >= 1 && rating <= 5)) {
      setMsg("bad", "Please choose a rating from 1–5.");
      return;
    }
    if (!title || title.length < 6) {
      setMsg("bad", "Add a short title (at least 6 characters).");
      return;
    }
    if (!body || body.length < 20) {
      setMsg("bad", "Write at least 20 characters so it’s actually helpful.");
      return;
    }

    const review = {
      id: crypto?.randomUUID?.() ?? `ur_${Date.now()}`,
      restaurantId,
      title,
      rating,
      price,
      vibe,
      pros,
      cons,
      body,
      author: `${u.name} • Student`,
      createdAt: new Date().toISOString(),
    };

    const existing = getUserReviews();
    existing.unshift(review);
    setUserReviews(existing.slice(0, 80));

    setMsg("good", "Review saved! (Demo mode: stored on this device.) Redirecting to Restaurants…");
    form.reset();
    setTimeout(() => {
      window.location.href = "restaurants.html";
    }, 800);
  });
}

