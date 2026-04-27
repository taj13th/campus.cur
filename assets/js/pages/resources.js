import { initSite } from "../app.js";
import { resourceHighlights } from "../data.js";
import { makeResourceCard } from "../render.js";
import { normalizeText } from "../sanitize.js";
import { getUserResources } from "../storage.js";

initSite({ activePage: "resources.html" });

const list = document.getElementById("resource-list");
const search = document.getElementById("resource-search");
const clearBtn = document.getElementById("clear-resource-search");
const count = document.getElementById("resource-count");
const pills = Array.from(document.querySelectorAll(".pill[data-cat]"));

function activeCat() {
  return pills.find((p) => p.getAttribute("aria-pressed") === "true")?.dataset.cat || "all";
}

function setActiveCat(cat) {
  pills.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.cat === cat)));
}

function allResources() {
  return [...resourceHighlights, ...getUserResources()];
}

function render() {
  if (!list || !count || !search) return;
  const q = normalizeText(search.value, { maxLen: 80 }).toLowerCase();
  const cat = activeCat();
  const rows = allResources().filter((r) => {
    const matchesCat = cat === "all" || String(r.category || "").toLowerCase() === cat.toLowerCase();
    const hay = `${r.title} ${r.category} ${r.description}`.toLowerCase();
    const matchesQ = !q || hay.includes(q);
    return matchesCat && matchesQ;
  });

  list.innerHTML = "";
  rows.forEach((r) => list.appendChild(makeResourceCard(r)));
  count.textContent = `${rows.length} resource${rows.length === 1 ? "" : "s"} • Category: ${cat}`;
}

if (search) {
  search.addEventListener("input", render);
}
if (clearBtn && search) {
  clearBtn.addEventListener("click", () => {
    search.value = "";
    render();
    search.focus();
  });
}
pills.forEach((p) => {
  p.addEventListener("click", () => {
    setActiveCat(p.dataset.cat || "all");
    render();
  });
});

render();

