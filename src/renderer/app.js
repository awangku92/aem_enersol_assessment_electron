const DONUT_COLORS = ['#cfcfcf', '#b0b0b0', '#909090', '#787878', '#a0a0a0', '#606060'];
const BAR_COLOR = '#9e9e9e';

const signinView = document.getElementById('view-signin');
const dashboardView = document.getElementById('view-dashboard');
const signinForm = document.getElementById('signin-form');
const signinButton = document.getElementById('signin-button');
const signinError = document.getElementById('signin-error');
const dashboardError = document.getElementById('dashboard-error');
const dashboardInfo = document.getElementById('dashboard-info');
const signoutLink = document.getElementById('signout-link');
const userTableBody = document.getElementById('user-table-body');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');

function updateSigninButtonState() {
  signinButton.disabled = !usernameInput.value.trim() || !passwordInput.value;
}

usernameInput.addEventListener('input', updateSigninButtonState);
passwordInput.addEventListener('input', updateSigninButtonState);

let donutChart = null;
let barChart = null;

function showSignin() {
  dashboardView.hidden = true;
  signinView.hidden = false;
  signinForm.reset();
  updateSigninButtonState();
  hideError(signinError);
}

function showDashboard() {
  signinView.hidden = true;
  dashboardView.hidden = false;
}

function showError(el, message) {
  el.textContent = message;
  el.hidden = false;
}

function hideError(el) {
  el.hidden = true;
}

signinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideError(signinError);

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  signinButton.disabled = true;
  signinButton.textContent = 'SIGNING IN...';

  try {
    const result = await window.api.login(username, password);

    if (result.ok) {
      showDashboard();
      await loadDashboard();
    } else {
      showError(signinError, result.message || 'Invalid username or password.');
    }
  } catch {
    showError(signinError, 'Unexpected error. Please try again.');
  } finally {
    signinButton.disabled = false;
    signinButton.textContent = 'SIGN IN';
  }
});

signoutLink.addEventListener('click', async (event) => {
  event.preventDefault();
  await window.api.logout();
  showSignin();
});

async function loadDashboard() {
  hideError(dashboardError);
  hideError(dashboardInfo);

  const result = await window.api.fetchDashboard();

  if (!result.ok) {
    showError(dashboardError, result.message || 'Failed to load dashboard data.');
    renderDonut([], []);
    renderBar([], []);
    renderUsers([]);
    return;
  }

  if (result.cached) {
    showError(dashboardInfo, result.message || 'Using cached data (offline).');
  }

  renderDonut(result.donutLabels, result.donutData);
  renderBar(result.barLabels, result.barData);
  renderUsers(result.users);
}

function renderDonut(labels, data) {
  const ctx = document.getElementById('donut-chart');
  if (donutChart) donutChart.destroy();
  donutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data, backgroundColor: DONUT_COLORS }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } }
    }
  });
}

function renderBar(labels, data) {
  const ctx = document.getElementById('bar-chart');
  if (barChart) barChart.destroy();
  barChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{ label: 'Value', data, backgroundColor: BAR_COLOR }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } }
    }
  });
}

function renderUsers(users) {
  userTableBody.innerHTML = '';
  users.forEach((user, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${user.firstName}</td>
      <td>${user.lastName}</td>
      <td>${user.userName}</td>
    `;
    userTableBody.appendChild(row);
  });
}
