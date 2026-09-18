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

const IMAGE_MIME_BY_EXT = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

function findAppRoot() {
  const candidates = [
    path.join(__dirname, '..', '..', 'app'),
    path.join(__dirname, '..', '..', '..', 'app'),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return dir;
  }
  return candidates[0];
}

function listAssetVersionDirs() {
  const appRoot = findAppRoot();
  if (!fs.existsSync(appRoot)) return [];
  const entries = fs.readdirSync(appRoot, { withFileTypes: true });
  return entries
    .filter(e => e.isDirectory() && /^asset-v\d+$/i.test(e.name))
    .map(e => ({ name: e.name, num: parseInt(e.name.match(/\d+/)[0], 10), dir: path.join(appRoot, e.name) }))
    .sort((a, b) => a.num - b.num);
}

function findAssetVersionDir() {
  const versionDirs = listAssetVersionDirs().sort((a, b) => b.num - a.num);
  if (versionDirs.length === 0) return null;
  return versionDirs[0].dir;
}

function readTotalFrameFromVersion(versionDir) {
  try {
    const appJsPath = path.join(versionDir, 'app.js');
    const src = fs.readFileSync(appJsPath, 'utf8');
    const m = src.match(/this\.totalframe\s*=\s*(\d+)/);
    return m ? parseInt(m[1], 10) : null;
  } catch (e) {
    return null;
  }
}

function readImageThumb(filePath) {
  try {
    const data = fs.readFileSync(filePath);
    const ext = path.extname(filePath).slice(1).toLowerCase();
    const mime = IMAGE_MIME_BY_EXT[ext] || 'image/png';
    return `data:${mime};base64,${data.toString('base64')}`;
  } catch (e) {
    return null;
  }
}

function registerAnimeEditor(ipcMain) {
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

  ipcMain.handle('animeeditor:overwrite-json', async (event, jsonData, filePath) => {
    if (!filePath) return { error: 'No file path to update.' };
    try {
      fs.writeFileSync(filePath, JSON.stringify(jsonData, null, '\t'), 'utf8');
      return { filePath };
    } catch (e) {
      return { error: 'Could not update file: ' + e.message };
    }
  });

  ipcMain.handle('animeeditor:pick-json-path', async () => {
    const result = await dialog.showOpenDialog(editorWindow, {
      title: 'Choose JSON File to Replace',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return { filePath: result.filePaths[0] };
  });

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

  ipcMain.handle('animeeditor:list-versions', async () => {
    const versions = listAssetVersionDirs();
    if (!versions.length) return { notFound: true };
    return { versions: versions.map(v => ({ name: v.name, dir: v.dir })), defaultDir: versions[versions.length - 1].dir };
  });

  ipcMain.handle('animeeditor:get-version-total-frame', async (event, versionDir) => {
    if (!versionDir) return { notFound: true };
    const totalFrame = readTotalFrameFromVersion(versionDir);
    if (totalFrame === null) return { notFound: true };
    return { totalFrame };
  });

  ipcMain.handle('animeeditor:list-sprite-assets', async (event, versionDir) => {
    versionDir = versionDir || findAssetVersionDir();
    if (!versionDir) return { notFound: true };
    const animeDir = path.join(versionDir, 'anime');
    if (!fs.existsSync(animeDir)) return { notFound: true };
    const files = fs.readdirSync(animeDir).filter(f => /\.(png|jpe?g)$/i.test(f));
    const items = files.sort().map(f => {
      const filePath = path.join(animeDir, f);
      return { name: f, filePath, thumb: readImageThumb(filePath) };
    });
    return { versionDir, items };
  });

  ipcMain.handle('animeeditor:list-audio-assets', async (event, versionDir) => {
    versionDir = versionDir || findAssetVersionDir();
    if (!versionDir) return { notFound: true };
    const audioDir = path.join(versionDir, 'sound', 'ogg');
    if (!fs.existsSync(audioDir)) return { notFound: true };
    const files = fs.readdirSync(audioDir).filter(f => /\.(mp3|wav|ogg|m4a|flac)$/i.test(f));
    const items = files.sort().map(f => ({ name: f, filePath: path.join(audioDir, f) }));
    return { versionDir, items };
  });

  ipcMain.handle('animeeditor:read-sprite-file', async (event, filePath) => {
    try {
      const data = fs.readFileSync(filePath);
      const ext = path.extname(filePath).slice(1).toLowerCase();
      const mime = IMAGE_MIME_BY_EXT[ext] || 'image/png';
      const base64 = `data:${mime};base64,${data.toString('base64')}`;
      return { filePath, base64 };
    } catch (e) {
      return { error: 'Could not read sprite sheet: ' + e.message };
    }
  });

  ipcMain.handle('animeeditor:read-audio-file', async (event, filePath) => {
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