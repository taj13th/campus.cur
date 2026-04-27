import { currentUser, signOut } from "./auth.js";

function pathPrefix() {
  // Works on GitHub Pages subpaths because we use relative links.
  return window.location.pathname.includes("/auth/") ? "../" : "";
}

function navLink(href, label, { current = false } = {}) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = label;
  if (current) a.setAttribute("aria-current", "page");
  return a;
}

function setCurrentByPath(links, page) {
  links.forEach((a) => {
    if (a.getAttribute("href")?.endsWith(page)) a.setAttribute("aria-current", "page");
  });
}

export function renderHeaderFooter({ activePage = "" } = {}) {
  const prefix = pathPrefix();
  const headerMount = document.getElementById("site-header");
  const footerMount = document.getElementById("site-footer");
  if (!headerMount || !footerMount) return;
  const bottomMount = document.getElementById("bottom-nav");

  const user = currentUser();

  headerMount.innerHTML = "";
  footerMount.innerHTML = "";
  if (bottomMount) bottomMount.innerHTML = "";

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="container">
      <div class="nav" role="navigation" aria-label="Primary">
        <a class="brand" href="${prefix}index.html" aria-label="CampusCrave home">
          <span class="logo" aria-hidden="true"></span>
          <span>CampusCrave</span>
        </a>
        <div class="nav-links" id="desktop-links"></div>
        <div class="nav-actions" id="nav-actions"></div>
      </div>
      <div class="mobile-panel" id="mobile-panel" aria-label="Mobile navigation"></div>
    </div>
  `;

  const desktop = header.querySelector("#desktop-links");
  const mobile = header.querySelector("#mobile-panel");
  const actions = header.querySelector("#nav-actions");

  const links = [
    navLink(`${prefix}index.html`, "Home"),
    navLink(`${prefix}restaurants.html`, "Restaurants"),
    navLink(`${prefix}resources.html`, "Resources"),
    navLink(`${prefix}about.html`, "About"),
    navLink(`${prefix}contact.html`, "Contact"),
  ];
  links.forEach((a) => desktop.appendChild(a));

  const mobileLinks = [
    navLink(`${prefix}index.html`, "Home"),
    navLink(`${prefix}restaurants.html`, "Restaurants / Reviews"),
    navLink(`${prefix}submit-review.html`, "Submit a Review"),
    navLink(`${prefix}resources.html`, "Community Resources"),
    navLink(`${prefix}about.html`, "About"),
    navLink(`${prefix}contact.html`, "Contact"),
  ];
  mobileLinks.forEach((a) => mobile.appendChild(a));

  if (activePage) {
    setCurrentByPath(links, activePage);
    setCurrentByPath(mobileLinks, activePage);
  }

  const hamburger = document.createElement("button");
  hamburger.className = "hamburger";
  hamburger.type = "button";
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-controls", "mobile-panel");
  hamburger.textContent = "Menu";
  hamburger.addEventListener("click", () => {
    const open = mobile.classList.toggle("open");
    hamburger.setAttribute("aria-expanded", String(open));
  });

  const cta = document.createElement("a");
  cta.className = "btn btn-primary";
  cta.href = `${prefix}submit-review.html`;
  cta.textContent = "Submit a Review";

  actions.appendChild(cta);
  actions.appendChild(hamburger);

  if (user) {
    const chip = document.createElement("a");
    chip.className = "btn btn-ghost";
    chip.href = `${prefix}submit-review.html`;
    chip.textContent = `Signed in: ${user.name.split(" ")[0]}`;
    chip.title = "Go to Submit Review";
    actions.insertBefore(chip, cta);

    const out = document.createElement("button");
    out.className = "btn btn-danger";
    out.type = "button";
    out.textContent = "Sign out";
    out.addEventListener("click", () => {
      signOut();
      window.location.reload();
    });
    actions.insertBefore(out, hamburger);
  } else {
    const inBtn = document.createElement("a");
    inBtn.className = "btn btn-ghost";
    inBtn.href = `${prefix}auth/signin.html`;
    inBtn.textContent = "Sign in";
    actions.insertBefore(inBtn, cta);
  }

  headerMount.appendChild(header);

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="stack">
          <div class="brand" aria-label="CampusCrave footer brand">
            <span class="logo" aria-hidden="true"></span>
            <span>CampusCrave</span>
          </div>
          <p class="fineprint">A student-driven campus food guide and community resource board. Built to be fast, accessible, and easy to share.</p>
          <p class="fineprint"><strong>Tip:</strong> Share helpful resources, be kind in reviews, and report anything unsafe.</p>
        </div>
        <div class="footer-links" aria-label="Footer links">
          <strong>Explore</strong>
          <a href="${prefix}restaurants.html">Student restaurant reviews</a>
          <a href="${prefix}resources.html">Community resources</a>
          <a href="${prefix}submit-review.html">Submit a review</a>
        </div>
        <div class="footer-links" aria-label="About links">
          <strong>About</strong>
          <a href="${prefix}about.html">How it works</a>
          <a href="${prefix}contact.html">Contact</a>
          <a href="${prefix}auth/signup.html">Create an account</a>
        </div>
      </div>
      <div class="divider" role="presentation"></div>
      <div class="row between wrap center">
        <p class="fineprint">© ${new Date().getFullYear()} CampusCrave. Student-built, community-powered.</p>
        <p class="fineprint">Keywords: student restaurant reviews, campus food guide, community resources for students.</p>
      </div>
    </div>
  `;
  footerMount.appendChild(footer);

  if (bottomMount) {
    const nav = document.createElement("nav");
    nav.className = "bottom-nav";
    nav.setAttribute("aria-label", "Bottom navigation");

    const bar = document.createElement("div");
    bar.className = "bar";

    const items = [
      { href: `${prefix}index.html`, label: "Home", icon: "⌂" },
      { href: `${prefix}restaurants.html`, label: "Food", icon: "🍽" },
      { href: `${prefix}submit-review.html`, label: "Post", icon: "+" , fab: true},
      { href: `${prefix}resources.html`, label: "Resources", icon: "📚" },
      { href: `${prefix}about.html`, label: "About", icon: "☺" },
    ];

    items.forEach((it) => {
      const a = document.createElement("a");
      a.href = it.href;
      a.setAttribute("aria-label", it.label);
      if (activePage && a.getAttribute("href")?.endsWith(activePage)) {
        a.setAttribute("aria-current", "page");
      }
      if (it.fab) {
        const fab = document.createElement("span");
        fab.className = "fab";
        fab.setAttribute("aria-hidden", "true");
        fab.textContent = it.icon;
        const t = document.createElement("span");
        t.textContent = it.label;
        a.appendChild(fab);
        a.appendChild(t);
      } else {
        const i = document.createElement("span");
        i.setAttribute("aria-hidden", "true");
        i.style.fontSize = "1.05rem";
        i.textContent = it.icon;
        const t = document.createElement("span");
        t.textContent = it.label;
        a.appendChild(i);
        a.appendChild(t);
      }
      bar.appendChild(a);
    });

    nav.appendChild(bar);
    bottomMount.appendChild(nav);
  }
}

export function enhanceExternalLinks() {
  const links = document.querySelectorAll('a[href^="http://"], a[href^="https://"]');
  links.forEach((a) => {
    a.target = "_blank";
    const rel = new Set(String(a.rel || "").split(/\s+/).filter(Boolean));
    rel.add("noopener");
    rel.add("noreferrer");
    a.rel = Array.from(rel).join(" ");
  });
}

