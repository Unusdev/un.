/**
 * modkit/fileviewer/window.js
 *
 * Main-process side of the "Version Maker" tool.
 *
 * Phase 1/2: version discovery + orbit menu.
 * Phase 3 (this one): the Polo grid + per-polo editor —
 *   - app.js is READ by running it in a sandboxed vm context (it's a
 *     hand-written JS object literal, not JSON, and formatting varies
 *     between modders — a real JS eval is far more robust than regex).
 *   - app.js is WRITTEN by locating a specific entry's `name:` string
 *     in the raw source and patching only the field that changed, so
 *     everything else in the file (comments, custom fields, spacing)
 *     is left completely untouched.
 *   - Renaming a polo renames its files on disk FIRST; only if every
 *     rename succeeds does app.js get patched. Any partial failure is
 *     rolled back automatically.
 *   - Importing an HD sprite sheet also auto-generates the SD sprite
 *     at exactly half resolution via Electron's built-in nativeImage.
 */

const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { BrowserWindow, ipcMain: defaultIpcMain, dialog, nativeImage } = require('electron');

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
  if (['.mp4', '.mov', '.webm'].includes(ext)) return 'video';
  return 'binary';
}

// ---------- Version Maker: version discovery ----------
const VERSION_DIR_RE = /^asset-v(\d+)$/i;

function listVersions() {
  const appRoot = ROOTS.app;
  if (!appRoot || !fs.existsSync(appRoot)) return [];

  const entries = fs.readdirSync(appRoot, { withFileTypes: true });
  const versions = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const match = entry.name.match(VERSION_DIR_RE);
    if (!match) continue;

    const number = parseInt(match[1], 10);
    const appJsPath = path.join(appRoot, entry.name, 'app.js');

    versions.push({
      id: entry.name,
      number,
      label: `Version ${number}`,
      hasAppJs: fs.existsSync(appJsPath),
    });
  }

  versions.sort((a, b) => a.number - b.number);
  return versions;
}

/** Resolve a path inside a specific version's folder, traversal-safe. */
function resolveVersionPath(versionId, ...relParts) {
  if (!VERSION_DIR_RE.test(versionId)) throw new Error('Invalid version id');
  const appRoot = ROOTS.app;
  if (!appRoot) throw new Error('app root not configured');

  const versionRoot = path.join(appRoot, versionId);
  const target = path.normalize(path.join(versionRoot, ...relParts));
  const versionRootResolved = path.resolve(versionRoot);
  const targetResolved = path.resolve(target);

  if (!targetResolved.startsWith(versionRootResolved)) {
    throw new Error('Path traversal blocked');
  }
  return targetResolved;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** "11_flakey-flake" -> "Flakey Flake" */
function humanizeSlug(fullName) {
  const match = fullName.match(/^\d+_(.+)$/);
  const slug = match ? match[1] : fullName;
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** "Jackson!!" -> "jackson", "TJ Weirdo" -> "tj-weirdo" */
function slugify(input) {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Executes a version's app.js in a sandboxed vm context and returns the
 * resulting `app` object. This is a real JS file (not JSON) — running
 * it is far more robust than trying to regex-parse hand-written object
 * literals whose formatting varies between modders.
 */
function loadAppJsObject(versionId) {
  const appJsPath = resolveVersionPath(versionId, 'app.js');
  const src = fs.readFileSync(appJsPath, 'utf8');
  const sandbox = { Math, console: { log() {}, warn() {}, error() {} } };
  vm.createContext(sandbox);
  new vm.Script(src, { filename: 'app.js' }).runInContext(sandbox, { timeout: 2000 });
  if (!sandbox.app) throw new Error('app.js did not define a global `app`');
  return sandbox.app;
}

// ---------- Version Maker: Misc (img / splash / video) ----------
const MISC_FOLDERS = { img: 'img', splash: 'splash', video: 'video' };

function miscDirFor(versionId, folder) {
  const sub = MISC_FOLDERS[folder];
  if (!sub) throw new Error(`Invalid misc folder: ${folder}`);
  return path.join(resolveVersionPath(versionId), sub);
}

/**
 * Groups files in a folder into HD/SD pairs by stripping a trailing
 * "-hd" from the basename. A file with no matching pair is still
 * returned as its own group (just with only one side filled in).
 */
function scanMiscGroup(dirPath, kind) {
  if (!fs.existsSync(dirPath)) return [];
  const imageExts = ['.jpg', '.jpeg', '.png'];
  const videoExts = ['.mp4', '.mov', '.webm'];
  const wanted = kind === 'video' ? videoExts : imageExts;

  const files = fs.readdirSync(dirPath).filter((f) => wanted.includes(path.extname(f).toLowerCase()));
  const groups = new Map();

  for (const f of files) {
    const ext = path.extname(f);
    const base = path.basename(f, ext);
    const isHd = /-hd$/i.test(base);
    const rootBase = isHd ? base.replace(/-hd$/i, '') : base;
    const key = rootBase + ext;
    if (!groups.has(key)) groups.set(key, { id: key, ext: ext.slice(1).toLowerCase(), kind, hdFile: null, sdFile: null });
    const g = groups.get(key);
    if (isHd) g.hdFile = f;
    else g.sdFile = f;
  }

  return Array.from(groups.values()).map((g) => ({ ...g, hasHd: !!g.hdFile, hasSd: !!g.sdFile }));
}

function registerFileViewer(ipcMain = defaultIpcMain, options = {}) {
  ROOTS = options.roots || {};

  // ================= Version Maker =================

  ipcMain.handle('versionmaker:list-versions', () => listVersions());

  ipcMain.handle('versionmaker:get-version-detail', (event, { versionId }) => {
    try {
      const app = loadAppJsObject(versionId);
      const versionRoot = resolveVersionPath(versionId);
      const animeDir = path.join(versionRoot, 'anime');
      const soundDir = path.join(versionRoot, 'sound', 'ogg');

      const polos = (app.animearray || []).map((entry, index) => ({
        index,
        name: entry.name,
        displayName: humanizeSlug(entry.name),
        color: entry.color,
        uniqsnd: Boolean(entry.uniqsnd),
        files: {
          hasSpriteHd: fs.existsSync(path.join(animeDir, `${entry.name}-sprite-hd.png`)),
          hasSprite: fs.existsSync(path.join(animeDir, `${entry.name}-sprite.png`)),
          hasJson: fs.existsSync(path.join(animeDir, `${entry.name}.json`)),
          hasSoundA: fs.existsSync(path.join(soundDir, `${entry.name}_a.ogg`)),
          hasSoundB: fs.existsSync(path.join(soundDir, `${entry.name}_b.ogg`)),
        },
      }));

      return {
        ok: true,
        versionId,
        meta: {
          name: app.name,
          version: app.version,
          date: app.date,
          looptime: app.looptime,
          bpm: app.bpm,
          totalframe: app.totalframe,
          nbpolo: app.nbpolo,
          nbloopbonus: app.nbloopbonus,
          colBck: app.colBck,
          col0: app.col0,
          col1: app.col1,
          col2: app.col2,
          col3: app.col3,
          col4: app.col4,
        },
        polos,
      };
    } catch (err) {
      console.error('[versionmaker] get-version-detail failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:rename-polo', (event, { versionId, index, newDisplayName }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const oldName = entry.name;
      const prefixMatch = oldName.match(/^(\d+)_(.+)$/);
      if (!prefixMatch) return { ok: false, error: `Unexpected polo name format: "${oldName}"` };
      const prefix = prefixMatch[1];

      const newSlug = slugify(newDisplayName);
      if (!newSlug) return { ok: false, error: 'Name is empty after removing special characters.' };
      const newName = `${prefix}_${newSlug}`;

      if (newName === oldName) {
        return { ok: true, unchanged: true, name: oldName, displayName: humanizeSlug(oldName) };
      }

      const collision = app.animearray.some((e, i) => i !== index && e.name === newName);
      if (collision) return { ok: false, error: `"${newName}" is already used by another polo.` };

      const versionRoot = resolveVersionPath(versionId);
      const animeDir = path.join(versionRoot, 'anime');
      const soundDir = path.join(versionRoot, 'sound', 'ogg');

      const renames = [];
      const queueIfExists = (fromFile, toFile) => {
        if (fs.existsSync(fromFile)) renames.push([fromFile, toFile]);
      };
      queueIfExists(path.join(animeDir, `${oldName}-sprite-hd.png`), path.join(animeDir, `${newName}-sprite-hd.png`));
      queueIfExists(path.join(animeDir, `${oldName}-sprite.png`), path.join(animeDir, `${newName}-sprite.png`));
      queueIfExists(path.join(animeDir, `${oldName}.json`), path.join(animeDir, `${newName}.json`));
      queueIfExists(path.join(soundDir, `${oldName}_a.ogg`), path.join(soundDir, `${newName}_a.ogg`));
      queueIfExists(path.join(soundDir, `${oldName}_b.ogg`), path.join(soundDir, `${newName}_b.ogg`));

      const done = [];
      try {
        for (const [from, to] of renames) {
          fs.renameSync(from, to);
          done.push([from, to]);
        }
      } catch (err) {
        for (const [from, to] of done.reverse()) {
          try { fs.renameSync(to, from); } catch {}
        }
        throw err;
      }

      // Patch only the `name:` field for this entry — locate the single
      // quoted occurrence of the old name and swap its value in place.
      const appJsPath = resolveVersionPath(versionId, 'app.js');
      let src = fs.readFileSync(appJsPath, 'utf8');
      const namePattern = new RegExp(`(name:\\s*)(["'])${escapeRegex(oldName)}\\2`);
      const globalCount = (src.match(new RegExp(namePattern.source, 'g')) || []).length;

      if (globalCount !== 1) {
        for (const [from, to] of done.reverse()) {
          try { fs.renameSync(to, from); } catch {}
        }
        return { ok: false, error: `Expected exactly one "${oldName}" entry in app.js, found ${globalCount}. Files were not renamed.` };
      }

      src = src.replace(namePattern, (full, pre, quote) => `${pre}${quote}${newName}${quote}`);
      fs.writeFileSync(appJsPath, src, 'utf8');

      return { ok: true, name: newName, displayName: humanizeSlug(newName) };
    } catch (err) {
      console.error('[versionmaker] rename-polo failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:set-polo-color', (event, { versionId, index, hex }) => {
    try {
      if (!/^[0-9A-Fa-f]{6}$/.test(hex)) return { ok: false, error: 'Expected a 6-digit hex color.' };
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const appJsPath = resolveVersionPath(versionId, 'app.js');
      const src = fs.readFileSync(appJsPath, 'utf8');

      const nameNeedle = new RegExp(`name:\\s*["']${escapeRegex(entry.name)}["']`);
      const nameMatch = src.match(nameNeedle);
      if (!nameMatch) return { ok: false, error: `Couldn't locate "${entry.name}" in app.js.` };

      const objStart = nameMatch.index;
      const closeIdx = src.indexOf('}', objStart);
      if (closeIdx === -1) return { ok: false, error: 'Malformed animearray entry.' };

      const before = src.slice(0, objStart);
      const objectSlice = src.slice(objStart, closeIdx + 1);
      const after = src.slice(closeIdx + 1);

      const colorPattern = /(color:\s*)(["'])[0-9A-Fa-f]{3,8}\2/;
      if (!colorPattern.test(objectSlice)) {
        return { ok: false, error: `Couldn't find a color field for "${entry.name}".` };
      }
      const patchedSlice = objectSlice.replace(colorPattern, (full, pre, quote) => `${pre}${quote}${hex}${quote}`);

      fs.writeFileSync(appJsPath, before + patchedSlice + after, 'utf8');
      return { ok: true, hex };
    } catch (err) {
      console.error('[versionmaker] set-polo-color failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-polo-sprite', (event, { versionId, index }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const filePath = path.join(resolveVersionPath(versionId), 'anime', `${entry.name}-sprite-hd.png`);
      if (!fs.existsSync(filePath)) return { ok: false, error: 'No HD sprite sheet found for this polo.' };

      const buf = fs.readFileSync(filePath);
      const img = nativeImage.createFromBuffer(buf);
      const size = img.getSize();
      return { ok: true, dataUrl: `data:image/png;base64,${buf.toString('base64')}`, width: size.width, height: size.height };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:replace-polo-sprite', async (event, { versionId, index }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showOpenDialog(win, {
        title: 'Choose HD Sprite Sheet',
        properties: ['openFile'],
        filters: [{ name: 'PNG Image', extensions: ['png'] }],
      });
      if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };

      const animeDir = path.join(resolveVersionPath(versionId), 'anime');
      const hdTarget = path.join(animeDir, `${entry.name}-sprite-hd.png`);
      const sdTarget = path.join(animeDir, `${entry.name}-sprite.png`);

      fs.copyFileSync(result.filePaths[0], hdTarget);

      const img = nativeImage.createFromPath(hdTarget);
      const { width, height } = img.getSize();
      if (!width || !height) return { ok: false, error: 'Could not read the image dimensions.' };

      const sdWidth = Math.max(1, Math.round(width / 2));
      const sdHeight = Math.max(1, Math.round(height / 2));
      const resized = img.resize({ width: sdWidth, height: sdHeight, quality: 'best' });
      fs.writeFileSync(sdTarget, resized.toPNG());

      return { ok: true, hd: { width, height }, sd: { width: sdWidth, height: sdHeight } };
    } catch (err) {
      console.error('[versionmaker] replace-polo-sprite failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-polo-sound', (event, { versionId, index, slot }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const soundDir = path.join(resolveVersionPath(versionId), 'sound', 'ogg');
      const fileName = `${entry.name}_${slot === 'b' ? 'b' : 'a'}.ogg`;
      const filePath = path.join(soundDir, fileName);
      if (!fs.existsSync(filePath)) return { ok: false, error: `${fileName} not found.` };

      const buf = fs.readFileSync(filePath);
      return { ok: true, dataUrl: `data:audio/ogg;base64,${buf.toString('base64')}`, fileName };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:replace-polo-sound', async (event, { versionId, index, slot }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showOpenDialog(win, {
        title: 'Choose Sound',
        properties: ['openFile'],
        filters: [{ name: 'OGG Audio', extensions: ['ogg'] }],
      });
      if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };

      const soundDir = path.join(resolveVersionPath(versionId), 'sound', 'ogg');
      const fileName = `${entry.name}_${slot === 'b' ? 'b' : 'a'}.ogg`;
      fs.copyFileSync(result.filePaths[0], path.join(soundDir, fileName));

      return { ok: true, fileName };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-polo-json', (event, { versionId, index }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const filePath = path.join(resolveVersionPath(versionId), 'anime', `${entry.name}.json`);
      if (!fs.existsSync(filePath)) return { ok: false, error: 'JSON file not found.' };
      return { ok: true, content: fs.readFileSync(filePath, 'utf8') };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:write-polo-json', (event, { versionId, index, content }) => {
    try {
      JSON.parse(content); // validate before writing
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const filePath = path.join(resolveVersionPath(versionId), 'anime', `${entry.name}.json`);
      fs.writeFileSync(filePath, content, 'utf8');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:replace-polo-json', async (event, { versionId, index }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showOpenDialog(win, {
        title: 'Choose JSON File',
        properties: ['openFile'],
        filters: [{ name: 'JSON', extensions: ['json'] }],
      });
      if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };

      const chosenContent = fs.readFileSync(result.filePaths[0], 'utf8');
      try {
        JSON.parse(chosenContent);
      } catch (e) {
        return { ok: false, error: `Selected file isn't valid JSON: ${e.message}` };
      }

      const target = path.join(resolveVersionPath(versionId), 'anime', `${entry.name}.json`);
      fs.copyFileSync(result.filePaths[0], target);
      return { ok: true, content: chosenContent };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  // ---- Misc (img / splash / video) ----

  ipcMain.handle('versionmaker:list-misc', (event, { versionId }) => {
    try {
      return {
        ok: true,
        groups: {
          img: scanMiscGroup(miscDirFor(versionId, 'img'), 'image'),
          splash: scanMiscGroup(miscDirFor(versionId, 'splash'), 'image'),
          video: scanMiscGroup(miscDirFor(versionId, 'video'), 'video'),
        },
      };
    } catch (err) {
      console.error('[versionmaker] list-misc failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-misc-file', (event, { versionId, folder, fileName }) => {
    try {
      if (!fileName || fileName.includes('/') || fileName.includes('\\')) {
        throw new Error('Invalid file name');
      }
      const filePath = path.join(miscDirFor(versionId, folder), fileName);
      if (!fs.existsSync(filePath)) return { ok: false, error: 'File not found.' };

      const buf = fs.readFileSync(filePath);
      const ext = path.extname(filePath).slice(1).toLowerCase();
      const mimeMap = {
        png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
        mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm',
      };
      const mime = mimeMap[ext] || 'application/octet-stream';
      return { ok: true, dataUrl: `data:${mime};base64,${buf.toString('base64')}` };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:replace-misc-asset', async (event, { versionId, folder, groupId }) => {
    try {
      const dir = miscDirFor(versionId, folder);
      const kind = folder === 'video' ? 'video' : 'image';
      const groups = scanMiscGroup(dir, kind);
      const group = groups.find((g) => g.id === groupId);
      if (!group) return { ok: false, error: 'Asset not found.' };

      const win = BrowserWindow.fromWebContents(event.sender);
      const filters = kind === 'video'
        ? [{ name: 'Video', extensions: ['mp4', 'mov', 'webm'] }]
        : [{ name: 'Image', extensions: [group.ext] }];
      const result = await dialog.showOpenDialog(win, { title: 'Choose Replacement', properties: ['openFile'], filters });
      if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };

      if (group.hasHd) {
        const hdTarget = path.join(dir, group.hdFile);
        fs.copyFileSync(result.filePaths[0], hdTarget);

        if (kind === 'image') {
          const sdFileName = group.sdFile || group.hdFile.replace(/-hd(\.[^.]+)$/i, '$1');
          const sdTarget = path.join(dir, sdFileName);
          const img = nativeImage.createFromPath(hdTarget);
          const { width, height } = img.getSize();
          if (!width || !height) return { ok: false, error: 'Could not read the image dimensions.' };

          const sdWidth = Math.max(1, Math.round(width / 2));
          const sdHeight = Math.max(1, Math.round(height / 2));
          const resized = img.resize({ width: sdWidth, height: sdHeight, quality: 'best' });
          const buf = group.ext === 'png' ? resized.toPNG() : resized.toJPEG(92);
          fs.writeFileSync(sdTarget, buf);

          return { ok: true, hd: { width, height }, sd: { width: sdWidth, height: sdHeight } };
        }
        return { ok: true }; // video HD swap — no resize
      }

      if (group.sdFile) {
        fs.copyFileSync(result.filePaths[0], path.join(dir, group.sdFile));
        return { ok: true };
      }

      return { ok: false, error: 'No file to replace.' };
    } catch (err) {
      console.error('[versionmaker] replace-misc-asset failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  // ================= Low-level file primitives =================
  // (used internally; the Misc/Config screens will build on these next)

  ipcMain.handle('fileviewer:list-roots', () => Object.keys(ROOTS));

  ipcMain.handle('fileviewer:list', (event, { root, relPath }) => {
    const dirPath = resolveSafePath(root, relPath);
    const names = fs.readdirSync(dirPath);
    const entries = names.map((name) => {
      const full = path.join(dirPath, name);
      const info = statEntry(full);
      return { ...info, type: info.isDir ? 'dir' : classifyExt(name) };
    });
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
      mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm',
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
    width: 1120,
    height: 760,
    minWidth: 820,
    minHeight: 600,
    title: 'Version Maker',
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