import { normalizeUrl, normalizeText } from "./sanitize.js";
import { restaurants } from "./data.js";

function stars(n) {
  const clamped = Math.max(1, Math.min(5, Number(n) || 1));
  return "★★★★★☆☆☆☆☆".slice(5 - clamped, 10 - clamped);
}

export function restaurantNameById(id) {
  return restaurants.find((r) => r.id === id)?.name ?? "Unknown";
}

export function makeReviewCard(review) {
  const card = document.createElement("article");
  card.className = "card";
  const title = normalizeText(review.title, { maxLen: 90 });
  const body = normalizeText(review.body, { maxLen: 500 });
  const author = normalizeText(review.author, { maxLen: 60 });
  const price = normalizeText(review.price, { maxLen: 3 });
  const vibe = normalizeText(review.vibe, { maxLen: 20 });
  const rating = Math.max(1, Math.min(5, Number(review.rating) || 1));

  const pros = Array.isArray(review.pros) ? review.pros.slice(0, 3).map((p) => normalizeText(p, { maxLen: 40 })) : [];
  const cons = Array.isArray(review.cons) ? review.cons.slice(0, 2).map((c) => normalizeText(c, { maxLen: 40 })) : [];

  const prosText = pros.length ? pros.join(" • ") : "Student notes";
  const consText = cons.length ? cons.join(" • ") : "No major downsides noted";

  card.innerHTML = `
    <div class="row between wrap center" style="gap:10px">
      <div class="stack" style="gap:6px">
        <div class="pillbar">
          <span class="badge badge-primary">${restaurantNameById(review.restaurantId)}</span>
          <span class="badge">${vibe || "Campus casual"}</span>
          <span class="badge badge-accent">${price || "$"}</span>
        </div>
        <h3>${title}</h3>
      </div>
      <div class="stack" style="gap:6px; text-align:right">
        <div class="stars" aria-label="Rating">${stars(rating)}</div>
        <div class="muted" style="font-weight:650">${author}</div>
      </div>
    </div>
    <p class="muted" style="margin-top:12px">${body}</p>
    <div class="meta" aria-label="Review highlights">
      <span><strong>Pros:</strong> ${prosText}</span>
      <span><strong>Cons:</strong> ${consText}</span>
    </div>
  `;
  return card;
}

export function makeRestaurantCard(r) {
  const card = document.createElement("article");
  card.className = "card";
  const tags = (r.tags ?? []).slice(0, 3).map((t) => normalizeText(t, { maxLen: 20 }));
  card.innerHTML = `
    <div class="row between wrap center">
      <div class="stack" style="gap:8px">
        <h3>${normalizeText(r.name, { maxLen: 70 })}</h3>
        <div class="meta">
          <span>${normalizeText(r.cuisine, { maxLen: 40 })}</span>
          <span>•</span>
          <span>${normalizeText(r.area, { maxLen: 24 })}</span>
          <span>•</span>
          <span>${normalizeText(r.price, { maxLen: 3 })}</span>
        </div>
      </div>
      <span class="badge badge-secondary">${r.featured ? "Featured" : "Student pick"}</span>
    </div>
    <div class="pillbar" style="margin-top:12px">
      ${tags.map((t) => `<span class="badge">${t}</span>`).join("")}
    </div>
  `;
  return card;
}

export function makeResourceCard(res) {
  const card = document.createElement("article");
  card.className = "card";
  const url = normalizeUrl(res.url);
  const a = url ? `<a class="btn btn-secondary" href="${url}">Open</a>` : "";
  card.innerHTML = `
    <div class="row between wrap center">
      <div class="stack" style="gap:8px">
        <div class="pillbar">
          <span class="badge badge-secondary">${normalizeText(res.category, { maxLen: 28 })}</span>
          <span class="badge badge-accent">${normalizeText(res.badge || "Student shared", { maxLen: 28 })}</span>
        </div>
        <h3>${normalizeText(res.title, { maxLen: 90 })}</h3>
      </div>
      ${a}
    </div>
    <p class="muted" style="margin-top:12px">${normalizeText(res.description, { maxLen: 220 })}</p>
  `;
  return card;
}

