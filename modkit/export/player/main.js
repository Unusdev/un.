const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const pkg = require('./package.json');

app.name = pkg.productName || pkg.name;

ipcMain.on('get-locale', (event) => {
  event.returnValue = app.getLocale();
});

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    title: app.name,
    width: 1980,
    height: 1200,
    minWidth: 1074,
    minHeight: 768,
    titleBarStyle: 'hidden',
    backgroundColor: '#000000',
    show: false,
    fullscreen: true,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: false,
      sandbox: false,
      devTools: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: 'window', submenu: [{ role: 'zoom' }, { role: 'togglefullscreen' }, { type: 'separator' }, { role: 'minimize' }, { role: 'close' }] },
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'delete' }, { role: 'selectall' }] }
  ]));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
