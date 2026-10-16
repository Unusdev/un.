const path = require('path');
const { BrowserWindow: DefaultBrowserWindow, dialog, ipcMain, app } = require('electron');

let ssWindow = null;
let dirty = false;
let leaving = false;

function registerSsmaker() {}

function isSsmakerOpen() {
  return Boolean(ssWindow && !ssWindow.isDestroyed());
}

function confirmLeave(win) {
  const choice = dialog.showMessageBoxSync(win && !win.isDestroyed() ? win : undefined, {
    type: 'warning',
    buttons: ['Leave', 'Stay'],
    defaultId: 1,
    cancelId: 1,
    noLink: true,
    title: 'Are you sure?',
    message: 'Are you sure?',
    detail: 'You will lose progress!',
  });
  return choice === 0;
}

ipcMain.on('ssmaker:dirty', (event, value) => {
  if (isSsmakerOpen() && event.sender === ssWindow.webContents) dirty = Boolean(value);
});

app.on('before-quit', (event) => {
  if (leaving || !isSsmakerOpen() || !dirty) return;
  event.preventDefault();
  if (confirmLeave(ssWindow)) {
    leaving = true;
    app.quit();
  }
});

function openSsmaker(BrowserWindowClass = DefaultBrowserWindow) {
  if (isSsmakerOpen()) {
    ssWindow.focus();
    return ssWindow;
  }

  dirty = false;
  leaving = false;

  ssWindow = new BrowserWindowClass({
    title: 'Sprite Sheet Maker',
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const win = ssWindow;

  win.on('close', (event) => {
    if (leaving || !dirty) return;
    if (confirmLeave(win)) leaving = true;
    else event.preventDefault();
  });

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || !(input.control || input.meta) || input.alt) return;
    const key = String(input.key).toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    const again = key === 'y' || input.shift;
    win.webContents.executeJavaScript(`window.__ssUndo && window.__ssUndo(${again})`).catch(() => {});
  });

  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('closed', () => {
    ssWindow = null;
    dirty = false;
    leaving = false;
  });

  return win;
}

module.exports = { registerSsmaker, openSsmaker, isSsmakerOpen };
