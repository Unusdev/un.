/**
 * modkit/fileviewer/window.js
 *
 * Main-process side of the built-in Game File Viewer.
 * Creates a standalone window with its own sandboxed preload,
 * and registers IPC handlers that only allow browsing/reading
 * inside an explicit whitelist of root folders (e.g. mods/, assets/).
 *
 * Usage from your main.js:
 *
 *   const { registerFileViewer, openFileViewer } = require('./modkit/fileviewer/window');
 *   registerFileViewer(ipcMain, {
 *     roots: {
 *       mods: path.join(__dirname, 'mods'),
 *       assets: path.join(__dirname, 'app', 'asset-v2'),
 *     },
 *   });
 *
 *   // then whenever you want to open it (menu item, button, shortcut, etc):
 *   openFileViewer(BrowserWindow);
 */

const path = require('path');
const fs = require('fs');
const { BrowserWindow, ipcMain: defaultIpcMain, dialog } = require('electron');

let ROOTS = {};
let viewerWindow = null;

/** Prevent path traversal outside the declared root. */
function resolveSafePath(rootKey, relPath = '') {
  const root = ROOTS[rootKey];
  if (!root) throw new Error(`Unknown root: ${rootKey}`);

  const target = path.normalize(path.join(root, relPath));
  const rootResolved = path.resolve(root);
  const targetResolved = path.resolve(target);

  if (!targetResolved.startsWith(rootResolved)) {
    throw new Error('Path traversal blocked');
  }
  return targetResolved;
}

function statEntry(fullPath) {
  const stat = fs.statSync(fullPath);
  return {
    name: path.basename(fullPath),
    isDir: stat.isDirectory(),
    size: stat.size,
    modified: stat.mtimeMs,
  };
}

function classifyExt(name) {
  const ext = path.extname(name).toLowerCase();
  if (['.json'].includes(ext)) return 'json';
  if (['.txt', '.md', '.js', '.css', '.html', '.xml', '.yml', '.yaml'].includes(ext)) return 'text';
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(ext)) return 'image';
  if (['.mp3', '.wav', '.ogg', '.m4a'].includes(ext)) return 'audio';
  return 'binary';
}

function registerFileViewer(ipcMain = defaultIpcMain, options = {}) {
  ROOTS = options.roots || {};

  ipcMain.handle('fileviewer:list-roots', () => Object.keys(ROOTS));

  ipcMain.handle('fileviewer:list', (event, { root, relPath }) => {
    const dirPath = resolveSafePath(root, relPath);
    const names = fs.readdirSync(dirPath);
    const entries = names.map((name) => {
      const full = path.join(dirPath, name);
      const info = statEntry(full);
      return {
        ...info,
        type: info.isDir ? 'dir' : classifyExt(name),
      };
    });
    // dirs first, then alphabetical
    entries.sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1));
    return entries;
  });

  ipcMain.handle('fileviewer:read-text', (event, { root, relPath }) => {
    const filePath = resolveSafePath(root, relPath);
    return fs.readFileSync(filePath, 'utf-8');
  });

  ipcMain.handle('fileviewer:read-binary', (event, { root, relPath }) => {
    const filePath = resolveSafePath(root, relPath);
    const buf = fs.readFileSync(filePath);
    const ext = path.extname(filePath).slice(1).toLowerCase();
    const mimeMap = {
      png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
      gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml',
      mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4',
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    return `data:${mime};base64,${buf.toString('base64')}`;
  });

  ipcMain.handle('fileviewer:write-text', (event, { root, relPath, content }) => {
    const filePath = resolveSafePath(root, relPath);
    fs.writeFileSync(filePath, content, 'utf-8');
    return true;
  });

  ipcMain.handle('fileviewer:replace-file', async (event, { root, relPath }) => {
    const targetPath = resolveSafePath(root, relPath);
    const result = await dialog.showOpenDialog(viewerWindow, {
      title: `Replace ${path.basename(targetPath)}`,
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) return false;
    fs.copyFileSync(result.filePaths[0], targetPath);
    return true;
  });
}

function openFileViewer(BrowserWindowClass = BrowserWindow) {
  if (viewerWindow && !viewerWindow.isDestroyed()) {
    viewerWindow.focus();
    return viewerWindow;
  }

  viewerWindow = new BrowserWindowClass({
    width: 900,
    height: 600,
    title: 'Game File Viewer',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  viewerWindow.loadFile(path.join(__dirname, 'index.html'));
  viewerWindow.on('closed', () => {
    viewerWindow = null;
  });

  return viewerWindow;
}

function isFileViewerOpen() {
  return Boolean(viewerWindow && !viewerWindow.isDestroyed());
}

module.exports = { registerFileViewer, openFileViewer, isFileViewerOpen, resolveSafePath };
