import { renderHeaderFooter, enhanceExternalLinks } from "./layout.js";

export function initSite({ activePage = "" } = {}) {
  renderHeaderFooter({ activePage });
  enhanceExternalLinks();
}

