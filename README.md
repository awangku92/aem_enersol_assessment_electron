# AEM Enersol Electron Interview Test

Electron desktop app with the same Sign In + Dashboard features as the Angular web app, plus an offline login fallback backed by PouchDB.

## Tech stack

- Electron 28
- PouchDB (offline credential cache)
- bcryptjs (password hashing for the cached credentials)
- Chart.js v3 (donut/bar charts)
- Plain HTML/CSS/JS renderer, no framework

## Prerequisites

Node.js 18.x (same as the Angular project). If using nvm-windows:

```
nvm install 18.20.4
nvm use 18.20.4
```

## Setup

```
npm install
```

## Running locally

```
npm start
```

This opens the Electron window directly to the Sign In screen.

## Test credentials

- Username: `user@aemenersol.com`
- Password: `Test@123`

## How login works

1. The app calls the live login API: `POST http://test-demo.aemenersol.com/api/account/login`.
2. On success, the Bearer token is kept in memory for the session, and the username + a **hashed** password are cached locally in PouchDB.
3. If the API call fails (invalid credentials, or the network/API is unreachable), the app falls back to checking the entered credentials against the cached PouchDB record, so a previously-successful user can still log in offline.
4. Dashboard data (`GET /api/dashboard`) is also cached in PouchDB on every successful fetch. If the dashboard can't be reached live (offline session), the last cached dashboard data is shown instead, with a banner indicating it may be out of date.

PouchDB data is stored under the OS user-data directory, not inside the project folder:

```
%APPDATA%\electron-app\pouchdb-users
```

## Architecture notes

- `main.js` / `preload.js`: Electron main process + a `contextBridge`-based preload that exposes only `login`, `fetchDashboard`, and `logout` to the renderer (`contextIsolation: true`, `nodeIntegration: false`).
- `src/main/`: all Node-side logic (HTTP calls, PouchDB, auth orchestration, session state, dashboard normalization) — none of it is reachable directly from the renderer.
- `src/renderer/`: plain HTML/CSS/JS UI, communicates with the main process only via the `window.api.*` methods exposed by the preload script.

## Testing the offline/PouchDB fallback

1. Log in once while online (this seeds the PouchDB cache).
2. Close the app, disconnect from the network, and run `npm start` again.
3. Log in with the same credentials — the API call will fail, but the cached PouchDB hash should still let you in, and the dashboard will show previously cached data with an "offline" banner.
