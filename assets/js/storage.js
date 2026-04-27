const KEY = {
  session: "cc.session",
  users: "cc.users",
  reviews: "cc.userReviews",
  resources: "cc.userResources",
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSession() {
  return readJson(KEY.session, null);
}

export function setSession(session) {
  if (!session) {
    localStorage.removeItem(KEY.session);
    return;
  }
  writeJson(KEY.session, session);
}

export function getUsers() {
  return readJson(KEY.users, []);
}

export function setUsers(users) {
  writeJson(KEY.users, users);
}

export function getUserReviews() {
  return readJson(KEY.reviews, []);
}

export function setUserReviews(reviews) {
  writeJson(KEY.reviews, reviews);
}

export function getUserResources() {
  return readJson(KEY.resources, []);
}

export function setUserResources(resources) {
  writeJson(KEY.resources, resources);
}

