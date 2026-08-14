/**
 * modkit/ssmaker/window.js
 * Opens the Sprite Sheet Maker tool window.
 */
const path = require('path');
const { BrowserWindow: DefaultBrowserWindow } = require('electron');

let ssmakerWindow = null;

function openSSMaker(BrowserWindowClass = DefaultBrowserWindow) {
  if (ssmakerWindow && !ssmakerWindow.isDestroyed()) {
    ssmakerWindow.focus();
    return ssmakerWindow;
  }
  ssmakerWindow = new BrowserWindowClass({
    title: 'Sprite Sheet Maker',
    width: 1000,
    height: 700,
    backgroundColor: '#1c1c1e',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  ssmakerWindow.loadFile(path.join(__dirname, 'index.html'));
  ssmakerWindow.on('closed', () => {
    ssmakerWindow = null;
  });
  return ssmakerWindow;
}

function isSSMakerOpen() {
  return Boolean(ssmakerWindow && !ssmakerWindow.isDestroyed());
}

module.exports = { openSSMaker, isSSMakerOpen };