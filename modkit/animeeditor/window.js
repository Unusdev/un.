/**
 * modkit/animeeditor/window.js
 *
 * Anime Editor — sprite-sheet / timeline animation tool, converted from
 * the standalone anime-editor app into a modkit tool window.
 *
 * Usage from your main.js:
 *
 *   const { registerAnimeEditor, openAnimeEditor, isAnimeEditorOpen } =
 *     require('./modkit/animeeditor/window');
 *
 *   registerAnimeEditor(ipcMain);
 *
 *   // then add to your desktop tools array:
 *   { id: 'animeeditor', label: 'Anime Editor', icon: '🎞️',
 *     launch: (BW) => openAnimeEditor(BW), isRunning: () => isAnimeEditorOpen() }
 */

const path = require('path');
const fs = require('fs');
const { BrowserWindow: DefaultBrowserWindow, dialog } = require('electron');

let editorWindow = null;

const AUDIO_MIME_BY_EXT = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  flac: 'audio/flac',
};

function registerAnimeEditor(ipcMain) {
  // Open a sprite sheet image, return its file path + base64 data
  ipcMain.handle('animeeditor:open-sprite', async () => {
    const result = await dialog.showOpenDialog(editorWindow, {
      title: 'Open Sprite Sheet',
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg'] }],
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    const filePath = result.filePaths[0];
    try {
      const data = fs.readFileSync(filePath);
      const ext = path.extname(filePath).slice(1);
      const base64 = `data:image/${ext};base64,${data.toString('base64')}`;
      return { filePath, base64 };
    } catch (e) {
      return { error: 'Could not read sprite sheet: ' + e.message };
    }
  });

  // Open an existing anime JSON file
  ipcMain.handle('animeeditor:open-json', async () => {
    const result = await dialog.showOpenDialog(editorWindow, {
      title: 'Open Anime JSON',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    const filePath = result.filePaths[0];
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      const json = JSON.parse(raw);
      return { filePath, json };
    } catch (e) {
      return { error: 'Invalid or unreadable JSON: ' + e.message };
    }
  });

  // Save anime JSON to disk (Save As dialog)
  ipcMain.handle('animeeditor:save-json', async (event, jsonData, suggestedName) => {
    const result = await dialog.showSaveDialog(editorWindow, {
      title: 'Save Anime JSON',
      defaultPath: suggestedName || 'anime.json',
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return null;
    try {
      fs.writeFileSync(result.filePath, JSON.stringify(jsonData, null, '\t'), 'utf8');
      return { filePath: result.filePath };
    } catch (e) {
      return { error: 'Could not save file: ' + e.message };
    }
  });

  // Open an audio file (for the sync-reference waveform track), return its
  // file path + base64 data URL with a correct mime type.
  ipcMain.handle('animeeditor:open-audio', async () => {
    const result = await dialog.showOpenDialog(editorWindow, {
      title: 'Open Audio',
      filters: [{ name: 'Audio', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] }],
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    const filePath = result.filePaths[0];
    try {
      const data = fs.readFileSync(filePath);
      const ext = path.extname(filePath).slice(1).toLowerCase();
      const mime = AUDIO_MIME_BY_EXT[ext] || 'audio/mpeg';
      const base64 = `data:${mime};base64,${data.toString('base64')}`;
      return { filePath, base64 };
    } catch (e) {
      return { error: 'Could not read audio file: ' + e.message };
    }
  });
}

function isAnimeEditorOpen() {
  return Boolean(editorWindow && !editorWindow.isDestroyed());
}

function openAnimeEditor(BrowserWindowClass = DefaultBrowserWindow) {
  if (editorWindow && !editorWindow.isDestroyed()) {
    editorWindow.focus();
    return editorWindow;
  }

  editorWindow = new BrowserWindowClass({
    title: 'Anime Editor',
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  editorWindow.loadFile(path.join(__dirname, 'index.html'));
  editorWindow.on('closed', () => {
    editorWindow = null;
  });

  return editorWindow;
}

module.exports = { registerAnimeEditor, openAnimeEditor, isAnimeEditorOpen };
