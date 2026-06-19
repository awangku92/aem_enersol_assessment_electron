const httpClient = require('./http-client');
const session = require('./session');
const store = require('./pouchdb-store');

function toLabelValuePairs(items) {
  return (items || []).map((item, index) => {
    if (typeof item === 'number') return { label: `Item ${index + 1}`, value: item };
    if (item && typeof item === 'object') {
      const label = item.label ?? item.name ?? item.category ?? item.key ?? `Item ${index + 1}`;
      const value = item.value ?? item.count ?? item.data ?? item.y ?? 0;
      return { label: String(label), value: Number(value) };
    }
    return { label: `Item ${index + 1}`, value: 0 };
  });
}

function toUsers(items) {
  return (items || []).map((item) => {
    const obj = item || {};
    const firstName = obj.firstName ?? obj.first_name ?? obj.FirstName ?? '';
    const lastName = obj.lastName ?? obj.last_name ?? obj.LastName ?? '';
    const userName = obj.userName ?? obj.username ?? obj.user_name ?? obj.UserName ?? '';
    return { firstName: String(firstName), lastName: String(lastName), userName: String(userName) };
  });
}

function normalize(res) {
  const donut = toLabelValuePairs(res?.chartDonut || []);
  const bar = toLabelValuePairs(res?.chartBar || res?.chartbar || []);
  return {
    donutLabels: donut.map((p) => p.label),
    donutData: donut.map((p) => p.value),
    barLabels: bar.map((p) => p.label),
    barData: bar.map((p) => p.value),
    users: toUsers(res?.tableUsers || [])
  };
}

async function useCacheFallback(noDataMessage) {
  const cached = await store.getDashboardCache();
  if (cached) {
    return { ok: true, cached: true, message: 'Using cached data (offline). Some information may be out of date.', ...cached };
  }
  return { ok: false, message: noDataMessage };
}

async function fetchOverview() {
  const current = session.get();
  if (!current) {
    return { ok: false, message: 'Not authenticated.' };
  }

  if (!current.token) {
    return useCacheFallback('Dashboard unavailable offline and no cached data found yet.');
  }

  try {
    const res = await httpClient.getDashboard(current.token);
    const overview = normalize(res);
    await store.saveDashboardCache(overview);
    return { ok: true, cached: false, ...overview };
  } catch {
    return useCacheFallback('Failed to load dashboard data and no cached data found.');
  }
}

module.exports = { fetchOverview };
