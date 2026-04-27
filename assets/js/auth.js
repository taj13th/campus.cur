/**
 * Demo-only authentication using localStorage.
 * - Not secure for real accounts (no server, no secure password storage).
 * - Enough to simulate signup/signin/reset and gate pages.
 */

import { normalizeEmail, normalizeText } from "./sanitize.js";
import { getSession, setSession, getUsers, setUsers } from "./storage.js";

function pseudoHash(password) {
  // Lightweight (NOT cryptographic). Prevents storing plain text only.
  // For real apps, passwords must be hashed server-side with a strong KDF.
  let h = 2166136261;
  const s = String(password ?? "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function nowIso() {
  return new Date().toISOString();
}

export function currentUser() {
  const session = getSession();
  if (!session?.email) return null;
  const users = getUsers();
  return users.find((u) => u.email === session.email) ?? null;
}

export function requireAuth({ redirectTo = "auth/signin.html" } = {}) {
  const session = getSession();
  if (session?.email) return true;
  const here = window.location.pathname.split("/").slice(-1)[0] || "index.html";
  const prefix = window.location.pathname.includes("/auth/") ? "../" : "";
  const target = prefix + redirectTo;
  const url = new URL(target, window.location.href);
  url.searchParams.set("next", here);
  window.location.href = url.toString();
  return false;
}

export function signOut() {
  setSession(null);
}

export function signUp({ name, email, password }) {
  const cleanName = normalizeText(name, { maxLen: 60 });
  const cleanEmail = normalizeEmail(email);
  const pass = String(password ?? "");
  if (!cleanName) return { ok: false, error: "Please enter your name." };
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (pass.length < 8) return { ok: false, error: "Password must be at least 8 characters." };

  const users = getUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, error: "That email is already registered. Try signing in." };
  }

  const user = {
    id: crypto?.randomUUID?.() ?? `u_${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    passHash: pseudoHash(pass),
    createdAt: nowIso(),
    resetToken: null,
    resetTokenCreatedAt: null,
  };
  users.push(user);
  setUsers(users);
  setSession({ email: cleanEmail, createdAt: nowIso() });
  return { ok: true };
}

export function signIn({ email, password }) {
  const cleanEmail = normalizeEmail(email);
  const pass = String(password ?? "");
  const users = getUsers();
  const user = users.find((u) => u.email === cleanEmail);
  if (!user) return { ok: false, error: "No account found for that email." };
  if (user.passHash !== pseudoHash(pass)) return { ok: false, error: "Incorrect password." };
  setSession({ email: cleanEmail, createdAt: nowIso() });
  return { ok: true };
}

export function startPasswordReset({ email }) {
  const cleanEmail = normalizeEmail(email);
  const users = getUsers();
  const user = users.find((u) => u.email === cleanEmail);
  // Always respond OK to avoid account enumeration in real apps.
  if (!user) return { ok: true, message: "If that email exists, you’ll see next steps below." };

  const token = (crypto?.randomUUID?.() ?? `t_${Date.now()}`).replace(/-/g, "");
  user.resetToken = token;
  user.resetTokenCreatedAt = nowIso();
  setUsers(users);
  return {
    ok: true,
    message:
      "Demo mode: copy the reset token shown below and set a new password on this page.",
    token,
  };
}

export function finishPasswordReset({ email, token, newPassword }) {
  const cleanEmail = normalizeEmail(email);
  const cleanToken = normalizeText(token, { maxLen: 80 });
  const pass = String(newPassword ?? "");
  if (pass.length < 8) return { ok: false, error: "New password must be at least 8 characters." };

  const users = getUsers();
  const user = users.find((u) => u.email === cleanEmail);
  if (!user || !user.resetToken) return { ok: false, error: "Reset token not found. Start again." };
  if (user.resetToken !== cleanToken) return { ok: false, error: "Invalid reset token." };

  user.passHash = pseudoHash(pass);
  user.resetToken = null;
  user.resetTokenCreatedAt = null;
  setUsers(users);
  return { ok: true };
}

