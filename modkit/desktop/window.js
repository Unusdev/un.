/**
 * modkit/desktop/window.js
 */
const path = require('path');
const { BrowserWindow: DefaultBrowserWindow } = require('electron');
let TOOLS = [];
let desktopWindow = null;

function registerDesktop(ipcMain, options = {}) {
  TOOLS = options.tools || [];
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
}

function openDesktop(BrowserWindowClass = DefaultBrowserWindow) {
  if (desktopWindow && !desktopWindow.isDestroyed()) {
    desktopWindow.focus();
    return desktopWindow;
  }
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
  desktopWindow.loadFile(path.join(__dirname, 'index.html'));
  desktopWindow.on('closed', () => {
    desktopWindow = null;
  });
  return desktopWindow;
}

module.exports = { registerDesktop, openDesktop };