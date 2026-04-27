import { initSite } from "../app.js";

// For simple static pages that only need layout.
const page = window.location.pathname.split("/").slice(-1)[0] || "index.html";
initSite({ activePage: page });

