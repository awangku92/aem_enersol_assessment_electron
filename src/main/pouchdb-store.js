const path = require('path');
const PouchDB = require('pouchdb');
const { app } = require('electron');

let db = null;

function initDb() {
  if (!db) {
    db = new PouchDB(path.join(app.getPath('userData'), 'pouchdb-users'));
  }
  return db;
}

async function getUser(username) {
  try {
    return await initDb().get(username);
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

async function upsertUser(username, passwordHash) {
  const existing = await getUser(username);
  const doc = {
    _id: username,
    passwordHash,
    updatedAt: Date.now(),
    ...(existing ? { _rev: existing._rev } : {})
  };
  return initDb().put(doc);
}

const DASHBOARD_CACHE_ID = 'dashboard-cache';

async function getDashboardCache() {
  try {
    const doc = await initDb().get(DASHBOARD_CACHE_ID);
    return doc.data;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

async function saveDashboardCache(data) {
  let existing = null;
  try {
    existing = await initDb().get(DASHBOARD_CACHE_ID);
  } catch (err) {
    if (err.status !== 404) throw err;
  }

  const doc = {
    _id: DASHBOARD_CACHE_ID,
    data,
    updatedAt: Date.now(),
    ...(existing ? { _rev: existing._rev } : {})
  };
  return initDb().put(doc);
}

module.exports = { initDb, getUser, upsertUser, getDashboardCache, saveDashboardCache };
