const path = require('path');

const { BrowserWindow: DefaultBrowserWindow } = require('electron');

let TOOLS = [];

let desktopWindow = null;
let ubmWindow = null;

function registerDesktop(ipcMain, options = {}) {

  TOOLS = options.tools || [];

  const BrowserWindowClass = options.BrowserWindow || DefaultBrowserWindow;

  ipcMain.handle('desktop:list-tools', () => {

    return TOOLS.map((tool) => ({

      id: tool.id,

      label: tool.label,

      icon: tool.icon,

    }));

  });

  ipcMain.handle('desktop:close', () => {

    if (desktopWindow && !desktopWindow.isDestroyed()) {

      desktopWindow.close();

    }

    return true;

  });

  ipcMain.handle('desktop:launch-ubm', () => {

    if (ubmWindow && !ubmWindow.isDestroyed()) {

      ubmWindow.focus();

      return true;

    }

    ubmWindow = new BrowserWindowClass({

      title: 'UBM',

      width: 1980,

      height: 1200,

      frame: false,

      fullscreen: true,

      backgroundColor: '#000000',

      webPreferences: {

        preload: path.join(__dirname, '../../preload.js'),

        contextIsolation: false,

        nodeIntegration: false,

        sandbox: false,

      },

    });

    ubmWindow.loadFile(path.join(__dirname, '../../app/index.html'));

    ubmWindow.on('closed', () => {

      ubmWindow = null;

    });

    return true;

  });

}

function openDesktop(BrowserWindowClass = DefaultBrowserWindow) {

  console.log("[UBM] openDesktop() entered");

  if (desktopWindow && !desktopWindow.isDestroyed()) {

    console.log("[UBM] existing desktopWindow found, focusing");
    desktopWindow.focus();

    return desktopWindow;

  }

  console.log("[UBM] creating new BrowserWindow");

  desktopWindow = new BrowserWindowClass({

    title: 'Modkit Desktop',

    width: 1280,

    height: 800,

    frame: false,

    fullscreen: true,

    backgroundColor: '#0e0f13',

    webPreferences: {

      preload: path.join(__dirname, 'preload.js'),

      contextIsolation: true,

      nodeIntegration: false,

      sandbox: true,

      webviewTag: true,

    },

  });

  console.log("[UBM] BrowserWindow created, id:", desktopWindow.id);

  desktopWindow.loadFile(path.join(__dirname, 'index.html'))
    .then(() => console.log("[UBM] loadFile succeeded"))
    .catch((err) => console.error("[UBM] loadFile FAILED:", err));

  desktopWindow.on('closed', () => {

    desktopWindow = null;

  });

  desktopWindow.webContents.on('did-fail-load', (e, code, desc) => {
    console.error("[UBM] did-fail-load:", code, desc);
  });

  return desktopWindow;

}

module.exports = { registerDesktop, openDesktop };