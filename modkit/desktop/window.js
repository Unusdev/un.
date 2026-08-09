/**
 * modkit/desktop/window.js
 *
 * The "Modkit Desktop" — a mac-style dock shell that launches your
 * modding tools. Add new tools by adding one entry to the TOOLS array;
 * the dock UI picks them up automatically.
 *
 * Usage from your main.js:
 *
 *   const { registerDesktop, openDesktop } = require('./modkit/desktop/window');
 *   const { openFileViewer, isFileViewerOpen } = require('./modkit/fileviewer/window');
 *
 *   registerDesktop(ipcMain, {
 *     BrowserWindow,
 *     tools: [
 *       {
 *         id: 'fileviewer',
 *         label: 'File Viewer',
 *         icon: '🗂️',
 *         launch: (BW) => openFileViewer(BW),
 *         isRunning: () => isFileViewerOpen(),
 *       },
 *       // add more tools here later, e.g.:
 *       // { id: 'soundeditor', label: 'Sound Editor', icon: '🎚️', launch: (BW) => openSoundEditor(BW), isRunning: () => isSoundEditorOpen() },
 *     ],
 *   });
 *
 *   openDesktop(BrowserWindow);
 */

const path = require('path');
const { BrowserWindow: DefaultBrowserWindow } = require('electron');

let TOOLS = [];
let desktopWindow = null;

function registerDesktop(ipcMain, options = {}) {
  TOOLS = options.tools || [];
  const BrowserWindowClass = options.BrowserWindow || DefaultBrowserWindow;

  ipcMain.handle('desktop:list-tools', () => {
    return TOOLS.map((tool) => ({
      id: tool.id,
      label: tool.label,
      icon: tool.icon,
      running: tool.isRunning ? Boolean(tool.isRunning()) : false,
    }));
  });

  ipcMain.handle('desktop:launch-tool', (event, id) => {
    const tool = TOOLS.find((t) => t.id === id);
    if (!tool) throw new Error(`Unknown tool: ${id}`);
    tool.launch(BrowserWindowClass);
    return true;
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
    backgroundColor: '#0e0f13',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  desktopWindow.loadFile(path.join(__dirname, 'index.html'));
  desktopWindow.on('closed', () => {
    desktopWindow = null;
  });

  return desktopWindow;
}

module.exports = { registerDesktop, openDesktop };
