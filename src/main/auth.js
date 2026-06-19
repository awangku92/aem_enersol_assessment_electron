const bcrypt = require('bcryptjs');
const httpClient = require('./http-client');
const store = require('./pouchdb-store');
const session = require('./session');

function extractToken(raw) {
  if (raw == null) return null;

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return parsed;
    if (parsed && typeof parsed === 'object') {
      return parsed.token || parsed.accessToken || parsed.access_token || parsed.bearerToken || null;
    }
  } catch {
    // not JSON, fall through to raw-text handling
  }

  return String(raw).trim().replace(/^"+|"+$/g, '') || null;
}

async function pouchdbFallbackCheck(username, password) {
  const record = await store.getUser(normalizeUsername(username));
  if (!record) return false;
  return bcrypt.compareSync(password, record.passwordHash);
}

function normalizeUsername(username) {
  return String(username).trim().toLowerCase();
}

async function login(username, password) {
  try {
    const raw = await httpClient.postLogin(username, password);
    const token = extractToken(raw);

    if (token) {
      session.set({ token, offline: false });
      const hash = bcrypt.hashSync(password, 10);
      await store.upsertUser(normalizeUsername(username), hash);
      return { ok: true, token };
    }

    return await fallback(username, password);
  } catch {
    return await fallback(username, password);
  }
}

async function fallback(username, password) {
  const matched = await pouchdbFallbackCheck(username, password);
  if (matched) {
    session.set({ token: null, offline: true });
    return { ok: true, offline: true };
  }
  return { ok: false, message: 'Invalid username or password.' };
}

function logout() {
  session.clear();
}

module.exports = { login, logout, extractToken };
