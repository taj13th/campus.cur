import { initSite } from "../app.js";
import { restaurants, featuredReviews } from "../data.js";
import { makeReviewCard } from "../render.js";
import { normalizeText } from "../sanitize.js";
import { getUserReviews } from "../storage.js";

initSite({ activePage: "restaurants.html" });

const list = document.getElementById("restaurant-list");
const search = document.getElementById("restaurant-search");
const clearBtn = document.getElementById("clear-search");
const count = document.getElementById("results-count");
const pills = Array.from(document.querySelectorAll(".pill[data-filter]"));

function getQueryParam(name) {
  const u = new URL(window.location.href);
  return u.searchParams.get(name) || "";
}

function setQueryParam(name, value) {
  const u = new URL(window.location.href);
  if (!value) u.searchParams.delete(name);
  else u.searchParams.set(name, value);
  window.history.replaceState({}, "", u.toString());
}

function pillValue() {
  return pills.find((p) => p.getAttribute("aria-pressed") === "true")?.dataset.filter || "all";
}

function setActivePill(value) {
  pills.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.filter === value)));
}

function restaurantRatingMap() {
  const base = [...featuredReviews, ...getUserReviews()];
  const m = new Map();
  base.forEach((rev) => {
    const arr = m.get(rev.restaurantId) || [];
    arr.push(Number(rev.rating) || 0);
    m.set(rev.restaurantId, arr);
  });
  return m;
}

function avg(arr) {
  if (!arr?.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function tagsForFilter(f) {
  if (f === "study") return ["study", "quiet"];
  if (f === "late") return ["late-night"];
  return [];
}

function passesQuickFilter(r, f, ratingAvg) {
  if (f === "all") return true;
  if (f === "near") return r.area.toLowerCase().includes("campus") || r.area.toLowerCase().includes("library");
  if (f === "budget") return r.price === "$";
  if (f === "top") return ratingAvg >= 4.5;
  const wanted = tagsForFilter(f);
  if (!wanted.length) return true;
  const rtags = (r.tags || []).map((t) => String(t).toLowerCase());
  return wanted.some((w) => rtags.includes(w));
}

function makeRestaurantListCard(r, ratingAvg, reviewCount) {
  const card = document.createElement("article");
  card.className = "list-card";
  const stars = ratingAvg ? `${"★★★★★☆☆☆☆☆".slice(5 - Math.round(ratingAvg), 10 - Math.round(ratingAvg))}` : "☆☆☆☆☆";
  const metaCount = reviewCount ? `${reviewCount} review${reviewCount === 1 ? "" : "s"}` : "No reviews yet";
  const tags = (r.tags || []).slice(0, 3).join(" • ");
  card.innerHTML = `
    <div class="thumb" aria-hidden="true"></div>
    <div class="list-main">
      <div class="row between wrap center" style="gap:10px">
        <div class="list-title">${normalizeText(r.name, { maxLen: 70 })}</div>
        <span class="badge badge-accent">${normalizeText(r.price, { maxLen: 3 })}</span>
      </div>
      <div class="list-sub">${normalizeText(r.cuisine, { maxLen: 50 })} • ${normalizeText(r.area, { maxLen: 28 })}</div>
      <div class="list-meta">
        <span class="stars" aria-label="Average rating">${stars}</span>
        <span>•</span>
        <span>${metaCount}</span>
        ${tags ? `<span>•</span><span>${normalizeText(tags, { maxLen: 60 })}</span>` : ""}
      </div>
      <div style="margin-top:10px; display:flex; gap:10px; flex-wrap:wrap">
        <button class="btn btn-secondary" type="button" data-open="${r.id}">View reviews</button>
        <a class="btn btn-ghost" href="submit-review.html?restaurant=${encodeURIComponent(r.id)}">Review this</a>
      </div>
      <div class="hidden" id="panel-${r.id}" style="margin-top:12px"></div>
    </div>
  `;
  return card;
}

function render() {
  if (!list || !search || !count) return;
  const q = normalizeText(search.value, { maxLen: 80 }).toLowerCase();
  const f = pillValue();
  const ratings = restaurantRatingMap();

  const rows = restaurants
    .map((r) => {
      const arr = ratings.get(r.id) || [];
      return { r, ratingAvg: avg(arr), reviewCount: arr.length };
    })
    .filter(({ r, ratingAvg }) => {
      const hay = `${r.name} ${r.cuisine} ${r.area} ${(r.tags || []).join(" ")}`.toLowerCase();
      const matches = !q || hay.includes(q);
      return matches && passesQuickFilter(r, f, ratingAvg);
    })
    .sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0));

  list.innerHTML = "";
  rows.forEach(({ r, ratingAvg, reviewCount }) => list.appendChild(makeRestaurantListCard(r, ratingAvg, reviewCount)));
  count.textContent = `${rows.length} result${rows.length === 1 ? "" : "s"} • Filter: ${f === "all" ? "All" : f}`;

  list.querySelectorAll("button[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open");
      if (!id) return;
      const panel = document.getElementById(`panel-${id}`);
      if (!panel) return;
      const isOpen = !panel.classList.contains("hidden");
      panel.classList.toggle("hidden", isOpen);
      btn.textContent = isOpen ? "View reviews" : "Hide reviews";
      if (!isOpen && !panel.dataset.loaded) {
        panel.dataset.loaded = "true";
        const revs = [...featuredReviews, ...getUserReviews()].filter((rv) => rv.restaurantId === id).slice(0, 3);
        if (!revs.length) {
          const empty = document.createElement("div");
          empty.className = "notice";
          empty.textContent = "No reviews yet. Be the first to share a quick student review.";
          panel.appendChild(empty);
          return;
        }
        const grid = document.createElement("div");
        grid.className = "grid grid-2";
        revs.forEach((rv) => grid.appendChild(makeReviewCard(rv)));
        panel.appendChild(grid);
      }
    });
  });
}

if (search) {
  search.value = getQueryParam("q");
  search.addEventListener("input", () => {
    setQueryParam("q", String(search.value || "").trim());
    render();
  });
}

if (clearBtn && search) {
  clearBtn.addEventListener("click", () => {
    search.value = "";
    setQueryParam("q", "");
    render();
    search.focus();
  });
}

pills.forEach((p) => {
  p.addEventListener("click", () => {
    setActivePill(p.dataset.filter || "all");
    render();
  });
});

render();

