/**
 * Tiny sanitization helpers.
 * We never inject user input into HTML; we still normalize and limit input to reduce risk.
 */

export function normalizeText(input, { maxLen = 2000 } = {}) {
  const s = String(input ?? "").replace(/\s+/g, " ").trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

export function normalizeEmail(input) {
  return normalizeText(input, { maxLen: 254 }).toLowerCase();
}

export function normalizeUrl(input) {
  const s = normalizeText(input, { maxLen: 2048 });
  if (!s) return "";
  try {
    const u = new URL(s);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return u.toString();
  } catch {
    return "";
  }
}

export function safeText(el, text) {
  if (!el) return;
  el.textContent = normalizeText(text);
}

