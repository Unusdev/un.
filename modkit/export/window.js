'use strict';
const path = require('path');
const { app, dialog, shell, BrowserWindow } = require('electron');
const { exportBuild, exportModbox, listAssetVersions } = require('./exporter');

const ROOT = path.join(__dirname, '..', '..');
let running = false;

function detectRuntime() {
  if (process.platform === 'win32' && app.isPackaged) {
    return {
      type: 'copy',
      dir: path.dirname(process.execPath),
      exe: path.basename(process.execPath),
      label: 'bundled'
    };
  }
  try {
    require.resolve('@electron/packager');
    return { type: 'packager', electronVersion: process.versions.electron, label: 'packager' };
  } catch (_) {
    return {
      type: 'none',
      label: 'unavailable',
      reason: 'Run from the Windows build, or: npm i -D @electron/packager'
    };
  }
}

async function pickFile(event, defaultName) {
  const host = event.sender.hostWebContents || event.sender;
  const win = BrowserWindow.fromWebContents(host);
  const options = {
    title: 'Export',
    defaultPath: path.join(app.getPath('documents'), defaultName),
    filters: [{ name: 'Zip', extensions: ['zip'] }]
  };
  const pick = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options);
  return pick.canceled || !pick.filePath ? null : pick.filePath;
}

function registerExport(ipcMain) {
  ipcMain.handle('export:info', async () => {
    const rt = detectRuntime();
    const versions = await listAssetVersions(ROOT);
    return {
      defaultName: app.name || 'Incredibox',
      mode: rt.type,
      label: rt.label,
      reason: rt.reason || '',
      versions
    };
  });

  ipcMain.handle('export:run', async (event, opts = {}) => {
    if (running) return { ok: false, error: 'An export is already running.' };

    const onProgress = (p) => {
      if (!event.sender.isDestroyed()) event.sender.send('export:progress', p);
    };

    try {
      let res;
      if (opts.type === 'modbox') {
        const version = String(opts.version || '');
        const versions = await listAssetVersions(ROOT);
        if (!versions.includes(version)) return { ok: false, error: 'Asset folder not found: ' + version };
        const outFile = await pickFile(event, version + '.zip');
        if (!outFile) return { ok: false, canceled: true };
        running = true;
        res = await exportModbox({ root: ROOT, version, outFile, onProgress });
      } else {
        const rt = detectRuntime();
        if (rt.type === 'none') return { ok: false, error: rt.reason };
        const name = String(opts.name || '').trim() || app.name || 'Incredibox';
        const outFile = await pickFile(event, name + '-win.zip');
        if (!outFile) return { ok: false, canceled: true };
        running = true;
        res = await exportBuild({ root: ROOT, name, outFile, runtime: rt, onProgress });
      }
      shell.showItemInFolder(res.file);
      return { ok: true, ...res };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    } finally {
      running = false;
    }
  });
}

module.exports = { registerExport };
