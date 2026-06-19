const path = require('path');
const { app, BrowserWindow, ipcMain } = require('electron');

const auth = require('./src/main/auth');
const dashboard = require('./src/main/dashboard');

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 750,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  win.loadFile(path.join(__dirname, 'src', 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  ipcMain.handle('auth:login', (_event, { username, password }) => auth.login(username, password));
  ipcMain.handle('auth:logout', () => auth.logout());
  ipcMain.handle('dashboard:fetch', () => dashboard.fetchOverview());

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
