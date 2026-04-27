import { initSite } from "../app.js";
import { restaurants, featuredReviews, resourceHighlights } from "../data.js";
import { makeReviewCard, makeResourceCard } from "../render.js";

initSite({ activePage: "index.html" });

const featuredMount = document.getElementById("featured-restaurants");
const reviewsMount = document.getElementById("top-reviews");
const resourcesMount = document.getElementById("resource-highlights");

if (featuredMount) {
  restaurants
    .filter((r) => r.featured)
    .slice(0, 3)
    .forEach((r) => {
      const card = document.createElement("article");
      card.className = "list-card";
      card.innerHTML = `
        <div class="thumb" aria-hidden="true"></div>
        <div class="list-main">
          <div class="row between wrap center" style="gap:10px">
            <div class="list-title">${r.name}</div>
            <span class="badge badge-accent">${r.price}</span>
          </div>
          <div class="list-sub">${r.cuisine} • ${r.area}</div>
          <div class="list-meta">
            <span class="stars" aria-label="Rating">★★★★☆</span>
            <span>•</span>
            <span>${(r.tags || []).slice(0, 2).join(" • ")}</span>
          </div>
        </div>
      `;
      featuredMount.appendChild(card);
    });
}

if (reviewsMount) {
  featuredReviews.slice(0, 3).forEach((rev) => reviewsMount.appendChild(makeReviewCard(rev)));
}

if (resourcesMount) {
  resourceHighlights.slice(0, 3).forEach((res) => resourcesMount.appendChild(makeResourceCard(res)));
}

// Lightweight home search (client-side filter + quick jump)
const search = document.getElementById("home-search");
if (search) {
  search.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const q = String(search.value || "").trim();
      const url = new URL("restaurants.html", window.location.href);
      if (q) url.searchParams.set("q", q);
      window.location.href = url.toString();
    }
  });
}

