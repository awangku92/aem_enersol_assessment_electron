const http = require('http');

const BASE_HOST = 'test-demo.aemenersol.com';
const TIMEOUT_MS = 8000;

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: BASE_HOST, timeout: TIMEOUT_MS, ...options },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject({ status: res.statusCode, body: data });
          }
        });
      }
    );

    req.on('timeout', () => req.destroy(new Error('Request timed out')));
    req.on('error', (err) => reject({ networkError: true, message: err.message }));

    if (body) req.write(body);
    req.end();
  });
}

function postLogin(username, password) {
  const body = JSON.stringify({ username, password });
  return request(
    {
      path: '/api/account/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    },
    body
  );
}

function getDashboard(token) {
  return request({
    path: '/api/dashboard',
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  }).then((text) => JSON.parse(text));
}

module.exports = { postLogin, getDashboard };
