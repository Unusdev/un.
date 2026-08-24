const fs = require('fs');
const path = require('path');
const { dialog, BrowserWindow } = require('electron');

const COLOR_VAR = '--darkmode-bck';
const HEX_RE = /^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$/;

function registerUnconfig(ipcMain, options = {}) {
  const sndDir = options.sndDir;
  const cssFile = options.cssFile;

  if (!sndDir || !cssFile) {
    throw new Error('registerUnconfig requires { sndDir, cssFile } in options');
  }

  const musicFile = path.join(sndDir, 'menumusic.mp3');
  const musicBackup = path.join(sndDir, 'menumusic.default.mp3');

  // Keep a one-time backup of whatever menu music shipped with the
  // build, so "Restore Default" has something to go back to.
  function ensureBackup() {
    try {
      if (fs.existsSync(musicFile) && !fs.existsSync(musicBackup)) {
        fs.copyFileSync(musicFile, musicBackup);
      }
    } catch (err) {
      console.error('[unconfig] failed to back up default menu music:', err);
    }
  }
  ensureBackup();

  ipcMain.handle('unconfig:get-menu-music-name', () => {
    try {
      const stat = fs.statSync(musicFile);
      return { ok: true, fileName: 'menumusic.mp3', bytes: stat.size };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:pick-menu-music', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win, {
      title: 'Choose Menu Music',
      properties: ['openFile'],
      filters: [{ name: 'MP3 Audio', extensions: ['mp3'] }]
    });
    if (result.canceled || !result.filePaths[0]) {
      return { ok: false, canceled: true };
    }
    try {
      ensureBackup();
      fs.copyFileSync(result.filePaths[0], musicFile);
      const stat = fs.statSync(musicFile);
      return { ok: true, sourceName: path.basename(result.filePaths[0]), bytes: stat.size };
    } catch (err) {
      console.error('[unconfig] failed to set menu music:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:restore-default-music', () => {
    try {
      if (!fs.existsSync(musicBackup)) {
        return { ok: false, error: 'No original menu music was saved yet.' };
      }
      fs.copyFileSync(musicBackup, musicFile);
      return { ok: true };
    } catch (err) {
      console.error('[unconfig] failed to restore default menu music:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:get-background-color', () => {
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const match = css.match(new RegExp(`${COLOR_VAR}\\s*:\\s*(#[0-9A-Fa-f]{3,6})`, 'i'));
      return { ok: true, hex: match ? match[1] : null };
    } catch (err) {
      console.error('[unconfig] failed to read background color:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-background-color', (event, { hex } = {}) => {
    if (typeof hex !== 'string' || !HEX_RE.test(hex)) {
      return { ok: false, error: 'Not a valid hex color (use #rgb or #rrggbb).' };
    }
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const re = new RegExp(`(${COLOR_VAR}\\s*:\\s*)(#[0-9A-Fa-f]{3,6})`, 'i');
      if (!re.test(css)) {
        return { ok: false, error: `Couldn't find ${COLOR_VAR} in ${path.basename(cssFile)}.` };
      }
      const updated = css.replace(re, `$1${hex}`);
      fs.writeFileSync(cssFile, updated, 'utf8');
      return { ok: true, hex };
    } catch (err) {
      console.error('[unconfig] failed to set background color:', err);
      return { ok: false, error: String(err) };
    }
  });
}

module.exports = { registerUnconfig };