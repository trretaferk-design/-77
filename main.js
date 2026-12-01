const { app, BrowserWindow, Menu, ipcMain, dialog, clipboard, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 820,
    minWidth: 420,
    minHeight: 560,
    title: 'جدول المحاضرات',
    backgroundColor: '#0B1020',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('page-title-updated', (e) => e.preventDefault());
}

ipcMain.handle('set-bg', (_e, color) => {
  if (win && /^#[0-9a-fA-F]{6}$/.test(color)) win.setBackgroundColor(color);
});

ipcMain.handle('copy-image', (_e, b64) => {
  const img = nativeImage.createFromBuffer(Buffer.from(b64, 'base64'));
  clipboard.writeImage(img);
  return true;
});

ipcMain.handle('save-image', async (_e, b64) => {
  const defName = 'jadwal_' + Date.now() + '.png';
  const r = await dialog.showSaveDialog(win, {
    title: 'حفظ صورة الجدول',
    defaultPath: path.join(app.getPath('pictures'), defName),
    filters: [{ name: 'PNG', extensions: ['png'] }]
  });
  if (r.canceled || !r.filePath) return '';
  fs.writeFileSync(r.filePath, Buffer.from(b64, 'base64'));
  return r.filePath;
});

app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
