const path = require('path');
const fs = require('fs');
const vm = require('vm');
const { BrowserWindow, ipcMain: defaultIpcMain, dialog, nativeImage } = require('electron');

let ROOTS = {};
const TEMPLATE_DIR = path.join(__dirname, 'template');

function ensureFromTemplateOrBlank(targetPath, templateFileName) {
  if (fs.existsSync(targetPath)) return false;
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const templatePath = templateFileName ? path.join(TEMPLATE_DIR, templateFileName) : null;
  if (templatePath && fs.existsSync(templatePath)) {
    fs.copyFileSync(templatePath, targetPath);
  } else {
    fs.writeFileSync(targetPath, Buffer.alloc(0));
  }
  return true;
}
let viewerWindow = null;
const undoStore = new Map();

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

const FONT_FILE_RE = /\.(woff2?|ttf|otf)$/i;

function listAvailableFonts() {
  const appRoot = ROOTS.app;
  if (!appRoot) return [];
  const fontDir = path.join(appRoot, 'font');
  let entries = [];
  try {
    entries = fs.readdirSync(fontDir);
  } catch (_) {
    return [];
  }
  const files = entries.filter((f) => FONT_FILE_RE.test(f));
  const seen = new Set();
  const families = [];
  for (const file of files) {
    const ext = path.extname(file);
    const base = path.basename(file, ext)
      .replace(/-webfont$/i, '')
      .replace(/-(black|bold|medium|regular|thin|italic|light)$/i, '');
    const family = base
      .split(/[-_]/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    if (seen.has(family)) continue;
    seen.add(family);
    families.push(family);
  }
  families.sort((a, b) => a.localeCompare(b));
  return families;
}

const HOME_VERSION_TEXT_DEFAULT = [{ text: 'VERSION 1', color: 'FFFFFF', bold: false, italic: false, font: '' }];

function normalizeHomeVersionSegments(raw) {
  const arr = Array.isArray(raw) && raw.length ? raw : HOME_VERSION_TEXT_DEFAULT;
  return arr.map((seg) => {
    const hex = String((seg && seg.color) || '').replace(/^#/, '');
    return {
      text: seg && typeof seg.text === 'string' ? seg.text : '',
      color: /^[0-9A-Fa-f]{6}$/.test(hex) ? hex.toUpperCase() : 'FFFFFF',
      bold: Boolean(seg && seg.bold),
      italic: Boolean(seg && seg.italic),
      font: seg && typeof seg.font === 'string' ? seg.font : '',
    };
  });
}

function formatHomeVersionArrayLiteral(segments) {
  const items = segments.map((s) => {
    const lines = [
      `text: ${JSON.stringify(s.text)}`,
      `color: ${JSON.stringify(s.color)}`,
      `bold: ${s.bold ? '!0' : '!1'}`,
      `italic: ${s.italic ? '!0' : '!1'}`,
      `font: ${JSON.stringify(s.font || '')}`,
    ].join(', ');
    return `        { ${lines} }`;
  }).join(',\n');
  return `[\n${items}\n    ]`;
}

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

function registerVersion(appRoot, id, number) {
  const xmlPath = path.join(appRoot, 'versions.xml');
  const xml = fs.readFileSync(xmlPath, 'utf8');
  if (xml.includes('customIcon="' + id + '/')) return; // already listed
  if (xml.includes(' ID="' + number + '"')) {
    throw new Error('versions.xml already uses ID ' + number + '.');
  }

  const end = xml.lastIndexOf('</line>');
  if (end === -1) throw new Error('No </line> found in versions.xml.');

  const entry = '  <icon name="Template' + number + '" ID="' + number + '" color="#9E9E9E" textColor="#FFFFFF"'
    + ' textFont="Sf Mono" textSize="24" outlineColor="#000000" outlineWidth="1" locked="false"'
    + ' customIcon="' + id + '/icon.png"></icon>\n  ';
  fs.writeFileSync(xmlPath, xml.slice(0, end) + entry + xml.slice(end), 'utf8');
}

function moveVersionFolder(appRoot, oldId, n) {
  const newId = 'asset-v' + n;
  const from = path.join(appRoot, oldId);
  const to = path.join(appRoot, newId);
  if (fs.existsSync(to)) throw new Error(newId + ' already exists.');

  const xmlPath = path.join(appRoot, 'versions.xml');
  const xml = fs.existsSync(xmlPath) ? fs.readFileSync(xmlPath, 'utf8') : null;
  if (xml && xml.includes(' ID="' + n + '"')) throw new Error('versions.xml already uses ID ' + n + '.');

  const appJsOld = path.join(from, 'app.js');
  const appJsSrc = fs.existsSync(appJsOld) ? fs.readFileSync(appJsOld, 'utf8') : null;

  fs.renameSync(from, to);
  try {
    if (appJsSrc !== null) {
      const folderRe = /(this\.folder\s*=\s*)(["'])[^"']*\2/;
      fs.writeFileSync(
        path.join(to, 'app.js'),
        appJsSrc.replace(folderRe, (full, pre, q) => pre + q + newId + '/' + q),
        'utf8'
      );
    }
    if (xml !== null) fs.writeFileSync(xmlPath, renumberXmlEntry(xml, oldId, newId, n), 'utf8');
  } catch (err) {
    fs.renameSync(to, from);
    if (appJsSrc !== null) fs.writeFileSync(appJsOld, appJsSrc, 'utf8');
    throw err;
  }

  for (const key of undoStore.keys()) {
    if (key.split(':')[1] === oldId) undoStore.delete(key);
  }
}

// 2, 5, 7 become 1, 2, 3. Going in ascending order means each target number is already free.
function compactVersions() {
  const appRoot = ROOTS.app;
  if (!appRoot || !fs.existsSync(appRoot)) return;
  const found = fs.readdirSync(appRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({ name: e.name, m: e.name.match(VERSION_DIR_RE) }))
    .filter((x) => x.m)
    .map((x) => ({ name: x.name, number: parseInt(x.m[1], 10) }))
    .sort((a, b) => a.number - b.number);

  found.forEach((v, i) => {
    if (v.number !== i + 1) moveVersionFolder(appRoot, v.name, i + 1);
  });
}

function pruneVersionsXml() {
  const appRoot = ROOTS.app;
  if (!appRoot || !fs.existsSync(appRoot)) return;
  const xmlPath = path.join(appRoot, 'versions.xml');
  if (!fs.existsSync(xmlPath)) return;

  const xml = fs.readFileSync(xmlPath, 'utf8');
  const entryRe = /[ \t]*<icon\b[^<>]*?customIcon="(asset-v\d+)\/[^<>]*?(?:\/>|>\s*<\/icon>)\n?/gi;
  const pruned = xml.replace(entryRe, (whole, id) => (fs.existsSync(path.join(appRoot, id)) ? whole : ''));
  if (pruned !== xml) fs.writeFileSync(xmlPath, pruned, 'utf8');
}

function renumberXmlEntry(xml, oldId, newId, newNumber) {
  const m = xml.match(new RegExp('<icon\\b[^<>]*customIcon="' + oldId + '/[^<>]*>', 'i'));
  if (!m) return xml;
  const tag = m[0]
    .replace(/\bID="\d+"/, 'ID="' + newNumber + '"')
    .replace('customIcon="' + oldId + '/', 'customIcon="' + newId + '/')
    // Only auto-renames names like "Template" / "Template3" / "Version 3"; custom names are kept
    .replace(/\bname="(?:Template|Version ?)\d*"/, 'name="Template' + (newNumber === 1 ? '' : newNumber) + '"');
  return xml.replace(m[0], () => tag);
}

function createVersion() {
  const appRoot = ROOTS.app;
  if (!appRoot || !fs.existsSync(appRoot)) throw new Error('app folder not found.');

  const source = path.join(TEMPLATE_DIR, 'asset-v');
  if (!fs.existsSync(path.join(source, 'app.js'))) {
    throw new Error('template/asset-v/app.js not found.');
  }

  // Highest existing number + 1 (v1 if there are none)
  const numbers = fs.readdirSync(appRoot)
    .map((name) => name.match(VERSION_DIR_RE))
    .filter(Boolean)
    .map((m) => parseInt(m[1], 10));
  const number = Math.max(0, ...numbers) + 1;
  const id = 'asset-v' + number;
  const target = path.join(appRoot, id);
  if (fs.existsSync(target)) throw new Error(id + ' already exists.');

  try {
    fs.cpSync(source, target, {
      recursive: true,
      filter: (src) => path.basename(src) !== '.DS_Store',
    });

    // Git drops empty folders, so make sure they all exist
    ['anime', 'img', 'sound/ogg', 'splash', 'video'].forEach((dir) => {
      fs.mkdirSync(path.join(target, dir), { recursive: true });
    });

    // Point this.folder at the new directory
    const appJsPath = path.join(target, 'app.js');
    const src = fs.readFileSync(appJsPath, 'utf8');
    const folderRe = /(this\.folder\s*=\s*)(["'])[^"']*\2/;
    if (!folderRe.test(src)) throw new Error('this.folder not found in template app.js.');
    fs.writeFileSync(appJsPath, src.replace(folderRe, (full, pre, q) => pre + q + id + '/' + q), 'utf8');

    // Fill in missing polo files, otherwise the disk sync removes the polo from app.js
    const app = loadAppJsObject(id);
    for (const entry of app.animearray || []) {
      const anime = (file) => path.join(target, 'anime', file);
      ensureFromTemplateOrBlank(anime(poloHdSpriteFileName(entry)), 'polo_temp-sprite-hd.png');
      ensureFromTemplateOrBlank(anime(poloSpriteFileName(entry)), 'polo_temp-sprite.png');
      ensureFromTemplateOrBlank(anime(poloJsonFileName(entry)), 'polo_temp.json');
      ensureFromTemplateOrBlank(path.join(target, 'sound', 'ogg', poloSoundAFileName(entry)), 'polo_temp_a.ogg');
    }

    registerVersion(appRoot, id, number);
  } catch (err) {
    // Don't leave a half-made version behind
    fs.rmSync(target, { recursive: true, force: true });
    throw err;
  }

  return { id, number };
}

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

function humanizeSlug(fullName) {
  const match = fullName.match(/^\d+_(.+)$/);
  const slug = match ? match[1] : fullName;
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function slugify(input) {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function loadAppJsObject(versionId) {
  const appJsPath = resolveVersionPath(versionId, 'app.js');
  const src = fs.readFileSync(appJsPath, 'utf8');
  const sandbox = { Math, console: { log() { }, warn() { }, error() { } } };
  vm.createContext(sandbox);
  new vm.Script(src, { filename: 'app.js' }).runInContext(sandbox, { timeout: 2000 });
  if (!sandbox.app) throw new Error('app.js did not define a global `app`');
  return sandbox.app;
}

function snapshotFiles(paths) {
  return paths.map((p) => ({
    path: p,
    existed: fs.existsSync(p),
    buffer: fs.existsSync(p) ? fs.readFileSync(p) : null,
  }));
}

function restoreSnapshot(snapshot) {
  for (const f of snapshot) {
    if (f.existed) {
      fs.writeFileSync(f.path, f.buffer);
    } else if (fs.existsSync(f.path)) {
      fs.unlinkSync(f.path);
    }
  }
}

const MISC_FOLDERS = { img: 'img', splash: 'splash', video: 'video' };

function miscDirFor(versionId, folder) {
  const sub = MISC_FOLDERS[folder];
  if (!sub) throw new Error(`Invalid misc folder: ${folder}`);
  return path.join(resolveVersionPath(versionId), sub);
}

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
    if (/^home-version$/i.test(rootBase)) continue;
    const key = rootBase + ext;
    if (!groups.has(key)) groups.set(key, { id: key, ext: ext.slice(1).toLowerCase(), kind, hdFile: null, sdFile: null });
    const g = groups.get(key);
    if (isHd) g.hdFile = f;
    else g.sdFile = f;
  }

  return Array.from(groups.values()).map((g) => ({ ...g, hasHd: !!g.hdFile, hasSd: !!g.sdFile }));
}

function findArrayLiteralSpan(src, fieldName) {
  const declRe = new RegExp(`this\\.${fieldName}\\s*=\\s*`);
  const m = src.match(declRe);
  if (!m) return null;
  const startBracket = src.indexOf('[', m.index + m[0].length);
  if (startBracket === -1) return null;

  let depth = 0;
  let inStr = null;
  for (let i = startBracket; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') { i++; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) {
        let end = i + 1;
        while (src[end] === ' ') end++;
        if (src[end] === ';') end++;
        return { start: m.index, end, arrayStart: startBracket, arrayEnd: i };
      }
    }
  }
  return null;
}

function findAssignmentValueSpan(src, fieldName) {
  const declRe = new RegExp(`this\\.${escapeRegex(fieldName)}\\s*=\\s*`);
  const m = src.match(declRe);
  if (!m) return null;
  const valueStart = m.index + m[0].length;

  let depth = 0;
  let inStr = null;
  for (let i = valueStart; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') { i++; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '[' || ch === '{' || ch === '(') { depth++; continue; }
    if (ch === ']' || ch === '}' || ch === ')') { depth--; continue; }
    if (depth === 0 && (ch === ',' || ch === ';')) {
      return { valueStart, valueEnd: i, terminator: ch, declStart: m.index };
    }
  }
  return null;
}

function splitArrayEntries(body) {
  const entries = [];
  let depth = 0;
  let inStr = null;
  let start = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (inStr) {
      if (ch === '\\') { i++; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
      continue;
    }
    if (ch === '}') {
      depth--;
      if (depth === 0 && start !== null) {
        entries.push(body.slice(start, i + 1));
        start = null;
      }
      continue;
    }
  }
  return entries;
}

function formatBonusArrayLiteral(entries) {
  if (!entries.length) return 'this.bonusarray = []';
  const items = entries.map((e) => {
    const lines = Object.entries(e).map(([k, v]) => {
      let valLiteral;
      if (typeof v === 'string') valLiteral = JSON.stringify(v);
      else if (typeof v === 'boolean') valLiteral = v ? '!0' : '!1';
      else valLiteral = String(v);
      return `      ${k}: ${valLiteral},`;
    }).join('\n');
    return `    {\n${lines}\n    }`;
  }).join(',\n');
  return `this.bonusarray = [\n${items}\n  ]`;
}

function stripHashHex(v) {
  return String(v || '').replace(/^#/, '');
}

function ensureHashHex(v) {
  const s = String(v || '');
  return s.startsWith('#') ? s : `#${s}`;
}

function bonusVideoFileName(src) {
  return path.extname(src) ? src : `${src}.mp4`;
}

function bonusAudioFileName(name) {
  return path.extname(name) ? name : `${name}.ogg`;
}

function bonusFilePaths(versionRoot, entry) {
  const videoDir = path.join(versionRoot, 'video');
  const soundDir = path.join(versionRoot, 'sound', 'ogg');
  return {
    video: entry.src ? path.join(videoDir, bonusVideoFileName(entry.src)) : null,
    sound: entry.sound ? path.join(soundDir, bonusAudioFileName(entry.sound)) : null,
  };
}

function poloJsonFileName(entry) {
  return entry.animeData || `${entry.name}.json`;
}

function poloSpriteFileName(entry) {
  return entry.anime || `${entry.name}-sprite.png`;
}

function poloHdSpriteFileName(entry) {
  return `${entry.name}-sprite-hd.png`;
}

function poloSoundAFileName(entry) {
  return entry.soundA ? `${entry.soundA}.ogg` : `${entry.name}_a.ogg`;
}

function poloSoundBFileName(entry) {
  return entry.soundB ? `${entry.soundB}.ogg` : `${entry.name}_b.ogg`;
}

function poloHasAnyFile(versionRoot, entry) {
  const animeDir = path.join(versionRoot, 'anime');
  const soundDir = path.join(versionRoot, 'sound', 'ogg');
  return (
    fs.existsSync(path.join(animeDir, poloJsonFileName(entry))) ||
    fs.existsSync(path.join(animeDir, poloSpriteFileName(entry))) ||
    fs.existsSync(path.join(animeDir, poloHdSpriteFileName(entry))) ||
    fs.existsSync(path.join(soundDir, poloSoundAFileName(entry))) ||
    fs.existsSync(path.join(soundDir, poloSoundBFileName(entry)))
  );
}

function syncAnimearrayWithDisk(versionId) {
  const app = loadAppJsObject(versionId);
  const arr = Array.isArray(app.animearray) ? app.animearray : [];
  if (!arr.length) return { changed: false, removed: [] };

  const versionRoot = resolveVersionPath(versionId);
  const keepFlags = arr.map((entry) => poloHasAnyFile(versionRoot, entry));
  if (keepFlags.every(Boolean)) return { changed: false, removed: [] };

  const appJsPath = resolveVersionPath(versionId, 'app.js');
  const src = fs.readFileSync(appJsPath, 'utf8');
  const span = findArrayLiteralSpan(src, 'animearray');
  if (!span) return { changed: false, removed: [] };

  const body = src.slice(span.arrayStart + 1, span.arrayEnd);
  const entryTexts = splitArrayEntries(body);

  if (entryTexts.length !== arr.length) return { changed: false, removed: [] };

  const removed = [];
  const kept = [];
  entryTexts.forEach((text, i) => {
    if (keepFlags[i]) {
      kept.push(text);
    } else {
      removed.push(arr[i].name);
    }
  });

  if (!removed.length) return { changed: false, removed: [] };

  const newBody = kept.length ? `\n        ${kept.join(',\n        ')}\n    ` : '';
  const patchedSrc = src.slice(0, span.arrayStart + 1) + newBody + src.slice(span.arrayEnd);
  fs.writeFileSync(appJsPath, patchedSrc, 'utf8');

  return { changed: true, removed };
}

function scanPoloFileNames(versionRoot) {
  const animeDir = path.join(versionRoot, 'anime');
  const soundDir = path.join(versionRoot, 'sound', 'ogg');
  const names = new Set();

  if (fs.existsSync(animeDir)) {
    for (const f of fs.readdirSync(animeDir)) {
      const m = f.match(/^(\d+_.+?)(-sprite-hd\.png|-sprite\.png|\.json)$/);
      if (m) names.add(m[1]);
    }
  }
  if (fs.existsSync(soundDir)) {
    for (const f of fs.readdirSync(soundDir)) {
      const m = f.match(/^(\d+_.+?)_[ab]\.ogg$/);
      if (m) names.add(m[1]);
    }
  }
  return names;
}

function ensureBonusFiles(versionRoot, bonusarray) {
  const created = [];
  for (const entry of bonusarray) {
    const paths = bonusFilePaths(versionRoot, entry);
    if (paths.video && ensureFromTemplateOrBlank(paths.video, null)) {
      created.push(path.relative(versionRoot, paths.video));
    }
    if (paths.sound && ensureFromTemplateOrBlank(paths.sound, 'bonus-blank.ogg')) {
      created.push(path.relative(versionRoot, paths.sound));
    }
  }
  return created;
}

const CONFIG_FIELD_SPECS = {
  name: { type: 'string' },
  version: { type: 'string' },
  date: { type: 'string' },
  looptime: { type: 'number', min: 1 },
  totalframe: { type: 'number', min: 1 },
  nbpolo: { type: 'number', min: 1 },
  nbloopbonus: { type: 'number', min: 1 },
  colBck: { type: 'hexcolor' },
  col0: { type: 'hexcolor' },
  col1: { type: 'hexcolor' },
  col2: { type: 'hexcolor' },
  col3: { type: 'hexcolor' },
  col4: { type: 'hexcolor' },
  pictoRows: { type: 'intarray' },
};

function registerFileViewer(ipcMain = defaultIpcMain, options = {}) {
  ROOTS = options.roots || {};

  ipcMain.handle('versionmaker:list-versions', () => {
    try { pruneVersionsXml(); } catch (err) { console.error('[versionmaker] prune failed:', err); }
    try { compactVersions(); } catch (err) { console.error('[versionmaker] renumber failed:', err); }
    return listVersions();
  });

  ipcMain.handle('versionmaker:add-version', () => {
    try {
      return { ok: true, ...createVersion() };
    } catch (err) {
      console.error('[versionmaker] add-version failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:delete-version', async (event, { versionId }) => {
    try {
      const dir = resolveVersionPath(versionId);
      if (!fs.existsSync(dir)) return { ok: false, error: versionId + ' not found.' };

      const choice = await dialog.showMessageBox(BrowserWindow.fromWebContents(event.sender), {
        type: 'warning',
        message: 'are you sure',
        detail: 'YOU MIGHT WANT TO SAVE YOUR VERSION INCASE?\n\n' + versionId + ' will be moved to the Trash.',
        buttons: ['Cancel', 'Delete'],
        defaultId: 0,
        cancelId: 0,
      });
      if (choice.response !== 1) return { ok: false, canceled: true };

      // Remove it from versions.xml, putting the file back if trashing fails
      const xmlPath = path.join(ROOTS.app, 'versions.xml');
      const xml = fs.readFileSync(xmlPath, 'utf8');
      const entryRe = new RegExp('[ \\t]*<icon\\b[^<>]*customIcon="' + versionId + '/[^<>]*?(/>|>\\s*</icon>)\\n?', 'g');
      fs.writeFileSync(xmlPath, xml.replace(entryRe, ''), 'utf8');
      try {
        await require('electron').shell.trashItem(dir);
      } catch (err) {
        fs.writeFileSync(xmlPath, xml, 'utf8');
        throw err;
      }

      // Forget old undo data so it can't be written into a later version
      for (const key of undoStore.keys()) {
        if (key.split(':')[1] === versionId) undoStore.delete(key);
      }
      return { ok: true };
    } catch (err) {
      console.error('[versionmaker] delete-version failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:gather-version', (event, { versionId }) => {
    try {
      const { app: electronApp, shell } = require('electron');
      const source = resolveVersionPath(versionId);
      const downloads = electronApp.getPath('downloads');

      // Never overwrite an earlier copy
      let name = versionId;
      for (let n = 2; fs.existsSync(path.join(downloads, name)); n++) name = versionId + ' (' + n + ')';
      const target = path.join(downloads, name);

      fs.cpSync(source, target, { recursive: true, filter: (src) => path.basename(src) !== '.DS_Store' });
      shell.showItemInFolder(target);
      return { ok: true, name };
    } catch (err) {
      console.error('[versionmaker] gather-version failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:renumber-version', (event, { versionId, newNumber }) => {
    try {
      const n = Number(newNumber);
      if (!Number.isInteger(n) || n < 1) return { ok: false, error: 'Enter a whole number, 1 or higher.' };
      const newId = 'asset-v' + n;
      if (newId === versionId) return { ok: false, error: 'It already has that number.' };

      const from = resolveVersionPath(versionId);
      const to = path.join(ROOTS.app, newId);
      if (!fs.existsSync(from)) return { ok: false, error: versionId + ' not found.' };
      if (fs.existsSync(to)) return { ok: false, error: newId + ' already exists.' };

      const xmlPath = path.join(ROOTS.app, 'versions.xml');
      const xml = fs.existsSync(xmlPath) ? fs.readFileSync(xmlPath, 'utf8') : null;
      if (xml && xml.includes(' ID="' + n + '"')) {
        return { ok: false, error: 'versions.xml already uses ID ' + n + '.' };
      }

      const appJsOld = path.join(from, 'app.js');
      const appJsSrc = fs.existsSync(appJsOld) ? fs.readFileSync(appJsOld, 'utf8') : null;

      fs.renameSync(from, to);
      try {
        if (appJsSrc !== null) {
          const folderRe = /(this\.folder\s*=\s*)(["'])[^"']*\2/;
          fs.writeFileSync(
            path.join(to, 'app.js'),
            appJsSrc.replace(folderRe, (full, pre, q) => pre + q + newId + '/' + q),
            'utf8'
          );
        }
        if (xml !== null) fs.writeFileSync(xmlPath, renumberXmlEntry(xml, versionId, newId, n), 'utf8');
      } catch (err) {
        fs.renameSync(to, from);
        if (appJsSrc !== null) fs.writeFileSync(appJsOld, appJsSrc, 'utf8');
        throw err;
      }

      for (const key of undoStore.keys()) {
        if (key.split(':')[1] === versionId) undoStore.delete(key);
      }
      return { ok: true, id: newId };
    } catch (err) {
      console.error('[versionmaker] renumber-version failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:list-fonts', () => listAvailableFonts());

  ipcMain.handle('versionmaker:get-home-version-text', (event, { versionId }) => {
    try {
      const app = loadAppJsObject(versionId);
      return { ok: true, segments: normalizeHomeVersionSegments(app.homeVersionText) };
    } catch (err) {
      console.error('[versionmaker] get-home-version-text failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:set-home-version-text', (event, { versionId, segments }) => {
    try {
      if (!Array.isArray(segments) || !segments.length) {
        return { ok: false, error: 'Add at least one text segment.' };
      }
      for (const seg of segments) {
        const hex = String((seg && seg.color) || '').replace(/^#/, '');
        if (!/^[0-9A-Fa-f]{6}$/.test(hex)) {
          return { ok: false, error: `"${(seg && seg.text) || ''}" has an invalid color.` };
        }
      }
      const normalized = normalizeHomeVersionSegments(segments);
      const valueLiteral = formatHomeVersionArrayLiteral(normalized);

      const appJsPath = resolveVersionPath(versionId, 'app.js');
      const src = fs.readFileSync(appJsPath, 'utf8');
      const span = findAssignmentValueSpan(src, 'homeVersionText');

      let patched;
      if (span) {
        patched = src.slice(0, span.valueStart) + valueLiteral + src.slice(span.valueEnd);
      } else {
        const anchorRe = /this\.pictoRowMax\s*=\s*[^,;]+[,;]/;
        const anchorMatch = src.match(anchorRe);
        const insertText = `\n    this.homeVersionText=${valueLiteral},`;
        if (anchorMatch) {
          const insertAt = anchorMatch.index + anchorMatch[0].length;
          patched = src.slice(0, insertAt) + insertText + src.slice(insertAt);
        } else {
          const ctorRe = /var\s+app\s*=\s*new\s+function\s*\(\)\s*\{/;
          const ctorMatch = src.match(ctorRe);
          if (!ctorMatch) return { ok: false, error: 'Could not find an insertion point in app.js.' };
          const insertAt = ctorMatch.index + ctorMatch[0].length;
          patched = src.slice(0, insertAt) + insertText + src.slice(insertAt);
        }
      }

      fs.writeFileSync(appJsPath, patched, 'utf8');
      return { ok: true, segments: normalized };
    } catch (err) {
      console.error('[versionmaker] set-home-version-text failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-version-detail', (event, { versionId }) => {
    try {
      let syncResult = { changed: false, removed: [] };
      try {
        syncResult = syncAnimearrayWithDisk(versionId);
      } catch (syncErr) {
        console.error('[versionmaker] animearray/disk sync failed:', syncErr);
      }

      const app = loadAppJsObject(versionId);
      const versionRoot = resolveVersionPath(versionId);
      const animeDir = path.join(versionRoot, 'anime');
      const soundDir = path.join(versionRoot, 'sound', 'ogg');

      const polos = (app.animearray || []).map((entry, index) => ({
        index,
        name: entry.name,
        displayName: humanizeSlug(entry.name),
        color: stripHashHex(entry.color),
        uniqsnd: Boolean(entry.uniqsnd),
        files: {
          hasSpriteHd: fs.existsSync(path.join(animeDir, poloHdSpriteFileName(entry))),
          hasSprite: fs.existsSync(path.join(animeDir, poloSpriteFileName(entry))),
          hasJson: fs.existsSync(path.join(animeDir, poloJsonFileName(entry))),
          hasSoundA: fs.existsSync(path.join(soundDir, poloSoundAFileName(entry))),
          hasSoundB: fs.existsSync(path.join(soundDir, poloSoundBFileName(entry))),
        },
      }));

      const bonuses = (app.bonusarray || []).map((entry, index) => {
        const paths = bonusFilePaths(versionRoot, entry);
        return {
          index,
          name: entry.name || `Bonus ${index + 1}`,
          files: {
            hasVideo: paths.video ? fs.existsSync(paths.video) : false,
            hasSound: paths.sound ? fs.existsSync(paths.sound) : false,
          },
        };
      });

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
          colBck: ensureHashHex(app.colBck),
          col0: ensureHashHex(app.col0),
          col1: ensureHashHex(app.col1),
          col2: ensureHashHex(app.col2),
          col3: ensureHashHex(app.col3),
          col4: ensureHashHex(app.col4),
          nbBeatsActual: (app.animearray || []).length,
          nbBonusesActual: (app.bonusarray || []).length,
          pictoRows: Array.isArray(app.pictoRows) && app.pictoRows.length
            ? app.pictoRows
            : [app.pictoRowMax || 10],
        },
        polos,
        bonuses,
        sync: syncResult,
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

      const oldJsonFile = poloJsonFileName(entry);
      const oldSpriteFile = poloSpriteFileName(entry);
      const oldHdSpriteFile = poloHdSpriteFileName(entry);
      const oldSoundAFile = poloSoundAFileName(entry);
      const oldSoundBFile = poloSoundBFileName(entry);

      const newJsonFile = oldJsonFile === `${oldName}.json` ? `${newName}.json` : oldJsonFile;
      const newSpriteFile = oldSpriteFile === `${oldName}-sprite.png` ? `${newName}-sprite.png` : oldSpriteFile;
      const newHdSpriteFile = `${newName}-sprite-hd.png`;
      const newSoundAFile = oldSoundAFile === `${oldName}_a.ogg` ? `${newName}_a.ogg` : oldSoundAFile;
      const newSoundBFile = oldSoundBFile === `${oldName}_b.ogg` ? `${newName}_b.ogg` : oldSoundBFile;

      const renames = [];
      const queueIfExists = (fromFile, toFile) => {
        if (fs.existsSync(fromFile)) renames.push([fromFile, toFile]);
      };
      queueIfExists(path.join(animeDir, oldHdSpriteFile), path.join(animeDir, newHdSpriteFile));
      queueIfExists(path.join(animeDir, oldSpriteFile), path.join(animeDir, newSpriteFile));
      queueIfExists(path.join(animeDir, oldJsonFile), path.join(animeDir, newJsonFile));
      queueIfExists(path.join(soundDir, oldSoundAFile), path.join(soundDir, newSoundAFile));
      queueIfExists(path.join(soundDir, oldSoundBFile), path.join(soundDir, newSoundBFile));

      const blocked = renames.find(([from, to]) => from !== to && fs.existsSync(to));
      if (blocked) {
        return {
          ok: false,
          error: `A file already exists at "${path.relative(versionRoot, blocked[1])}". This name may belong to a previously removed polo — choose a different name, or manually delete/move that file first.`,
        };
      }

      const done = [];
      try {
        for (const [from, to] of renames) {
          if (from === to) continue;
          fs.renameSync(from, to);
          done.push([from, to]);
        }
      } catch (err) {
        for (const [from, to] of done.reverse()) {
          try { fs.renameSync(to, from); } catch { }
        }
        throw err;
      }

      const appJsPath = resolveVersionPath(versionId, 'app.js');
      let src = fs.readFileSync(appJsPath, 'utf8');
      const namePattern = new RegExp(`(name:\\s*)(["'])${escapeRegex(oldName)}\\2`);
      const globalCount = (src.match(new RegExp(namePattern.source, 'g')) || []).length;

      if (globalCount !== 1) {
        for (const [from, to] of done.reverse()) {
          try { fs.renameSync(to, from); } catch { }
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
      hex = stripHashHex(hex);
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

  ipcMain.handle('versionmaker:set-polo-loops', (event, { versionId, index, loops }) => {
    try {
      const loopCount = Number(loops);
      if (loopCount !== 1 && loopCount !== 2) return { ok: false, error: 'Loops must be 1 or 2.' };
      const uniqsnd = loopCount === 1;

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

      const uniqsndPattern = /(uniqsnd:\s*)(!0|!1|true|false)/;
      if (!uniqsndPattern.test(objectSlice)) {
        return { ok: false, error: `Couldn't find a uniqsnd field for "${entry.name}".` };
      }
      const literal = uniqsnd ? '!0' : '!1';
      const patchedSlice = objectSlice.replace(uniqsndPattern, (full, pre) => `${pre}${literal}`);

      fs.writeFileSync(appJsPath, before + patchedSlice + after, 'utf8');
      return { ok: true, uniqsnd, loops: loopCount };
    } catch (err) {
      console.error('[versionmaker] set-polo-loops failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:set-config-field', (event, { versionId, field, value }) => {
    try {
      const spec = CONFIG_FIELD_SPECS[field];
      if (!spec) return { ok: false, error: `Unknown config field: ${field}` };

      let literal;
      let normalized;

      if (spec.type === 'string') {
        normalized = String(value).trim();
        if (!normalized) return { ok: false, error: 'Value cannot be empty.' };
        literal = JSON.stringify(normalized);
      } else if (spec.type === 'number') {
        const n = Math.round(Number(value));
        if (!Number.isFinite(n)) return { ok: false, error: 'Enter a valid number.' };
        if (spec.min !== undefined && n < spec.min) return { ok: false, error: `Must be at least ${spec.min}.` };
        if (spec.max !== undefined && n > spec.max) return { ok: false, error: `Must be at most ${spec.max}.` };
        normalized = n;
        literal = String(n);
      } else if (spec.type === 'hexcolor') {
        const hex = String(value).trim();
        if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) return { ok: false, error: 'Expected a hex color like #E1AFD2.' };
        normalized = hex;
        literal = JSON.stringify(hex);
      } else if (spec.type === 'intarray') {
        const arr = Array.isArray(value) ? value : JSON.parse(value);
        if (!Array.isArray(arr) || !arr.length || !arr.every(n => Number.isInteger(n) && n > 0)) {
          return { ok: false, error: 'Expected a list of positive whole numbers.' };
        }
        normalized = arr;
        literal = `[${arr.join(', ')}]`;
      } else {
        return { ok: false, error: 'Unsupported field type.' };
      }


      const appJsPath = resolveVersionPath(versionId, 'app.js');
      const src = fs.readFileSync(appJsPath, 'utf8');

      const span = findAssignmentValueSpan(src, field);
      let patched;
      if (!span) {
        // Field doesn't exist yet — insert a new "this.<field> = <literal>," line
        // right after "this.pictoRowMax = ...," if present, otherwise right after
        // the opening "var app=new function(){" so it's always inside the constructor.
        const anchorRe = /this\.pictoRowMax\s*=\s*[^,;]+[,;]/;
        const anchorMatch = src.match(anchorRe);
        if (anchorMatch) {
          const insertAt = anchorMatch.index + anchorMatch[0].length;
          patched = src.slice(0, insertAt) + `\n    this.${field}=${literal},` + src.slice(insertAt);
        } else {
          const ctorRe = /var\s+app\s*=\s*new\s+function\s*\(\)\s*\{/;
          const ctorMatch = src.match(ctorRe);
          if (!ctorMatch) return { ok: false, error: `Couldn't find "this.${field}" in app.js, and no insertion point was found.` };
          const insertAt = ctorMatch.index + ctorMatch[0].length;
          patched = src.slice(0, insertAt) + `\n    this.${field}=${literal},` + src.slice(insertAt);
        }
      } else {
        patched = src.slice(0, span.valueStart) + literal + src.slice(span.valueEnd);
      }
      fs.writeFileSync(appJsPath, patched, 'utf8');

      return { ok: true, value: normalized };
    } catch (err) {
      console.error('[versionmaker] set-config-field failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:set-bonus-count', (event, { versionId, count }) => {
    try {
      const n = Math.round(Number(count));
      if (!Number.isFinite(n) || n < 0 || n > 3) return { ok: false, error: 'Must be between 0 and 3.' };

      const app = loadAppJsObject(versionId);
      const current = Array.isArray(app.bonusarray) ? app.bonusarray : [];
      const templateShape = current[0] || {
        name: 'bonus1', src: 'b1-v1-bonus1-hb', code: '1,2,3,4,5', sound: 'bonus1-sound', aspire: 'bonus1-aspire', loop: 1,
      };

      let next;
      if (n <= current.length) {
        next = current.slice(0, n);
      } else {
        next = current.slice();
        for (let i = current.length; i < n; i++) {
          const idx = i + 1;
          const clone = { ...templateShape };
          clone.name = `bonus${idx}`;
          if ('src' in clone) clone.src = `b${idx}-v1-bonus${idx}-hb`;
          if ('sound' in clone) clone.sound = `bonus${idx}-sound`;
          next.push(clone);
        }
      }

      const appJsPath = resolveVersionPath(versionId, 'app.js');
      const src = fs.readFileSync(appJsPath, 'utf8');
      const span = findArrayLiteralSpan(src, 'bonusarray');
      if (!span) return { ok: false, error: "Couldn't find this.bonusarray in app.js." };

      const literal = formatBonusArrayLiteral(next);
      const patched = src.slice(0, span.start) + literal + src.slice(span.end);
      fs.writeFileSync(appJsPath, patched, 'utf8');

      const versionRoot = resolveVersionPath(versionId);
      const createdFiles = ensureBonusFiles(versionRoot, next);

      return { ok: true, count: next.length, addedPlaceholders: n > current.length, createdFiles };
    } catch (err) {
      console.error('[versionmaker] set-bonus-count failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:ensure-bonus-files', (event, { versionId }) => {
    try {
      const app = loadAppJsObject(versionId);
      const versionRoot = resolveVersionPath(versionId);
      const created = ensureBonusFiles(versionRoot, app.bonusarray || []);
      return { ok: true, created };
    } catch (err) {
      console.error('[versionmaker] ensure-bonus-files failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-bonus-file', (event, { versionId, index, kind }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.bonusarray && app.bonusarray[index];
      if (!entry) return { ok: false, error: 'Bonus not found.' };

      const versionRoot = resolveVersionPath(versionId);
      const paths = bonusFilePaths(versionRoot, entry);
      const filePath = paths[kind];
      if (!filePath) return { ok: false, error: `No ${kind} configured for this bonus.` };
      if (!fs.existsSync(filePath)) return { ok: false, error: 'File not found.' };

      const buf = fs.readFileSync(filePath);
      if (buf.length === 0) return { ok: false, error: 'This is a blank placeholder file.' };

      const ext = path.extname(filePath).slice(1).toLowerCase();
      const mimeMap = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', ogg: 'audio/ogg' };
      const mime = mimeMap[ext] || 'application/octet-stream';
      return { ok: true, dataUrl: `data:${mime};base64,${buf.toString('base64')}` };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:replace-bonus-file', async (event, { versionId, index, kind }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.bonusarray && app.bonusarray[index];
      if (!entry) return { ok: false, error: 'Bonus not found.' };

      const versionRoot = resolveVersionPath(versionId);
      const paths = bonusFilePaths(versionRoot, entry);
      const targetPath = paths[kind];
      if (!targetPath) return { ok: false, error: `No ${kind} configured for this bonus.` };

      const win = BrowserWindow.fromWebContents(event.sender);
      const filters = kind === 'video'
        ? [{ name: 'Video', extensions: ['mp4', 'mov', 'webm'] }]
        : [{ name: 'OGG Audio', extensions: ['ogg'] }];
      const result = await dialog.showOpenDialog(win, { title: 'Choose Replacement', properties: ['openFile'], filters });
      if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };

      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      const key = `bonus:${versionId}:${index}:${kind}`;
      const snapshot = snapshotFiles([targetPath]);
      fs.copyFileSync(result.filePaths[0], targetPath);
      undoStore.set(key, snapshot);

      return { ok: true, undoable: true };
    } catch (err) {
      console.error('[versionmaker] replace-bonus-file failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:undo-bonus-file', (event, { versionId, index, kind }) => {
    const key = `bonus:${versionId}:${index}:${kind}`;
    const snapshot = undoStore.get(key);
    if (!snapshot) return { ok: false, error: 'Nothing to undo.' };
    try {
      restoreSnapshot(snapshot);
      undoStore.delete(key);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:add-beat', (event, { versionId }) => {
    try {
      const app = loadAppJsObject(versionId);
      const arr = Array.isArray(app.animearray) ? app.animearray : [];
      const versionRoot = resolveVersionPath(versionId);
      const animeDir = path.join(versionRoot, 'anime');
      const soundDir = path.join(versionRoot, 'sound', 'ogg');

      const acknowledged = new Set(arr.map((e) => e.name));
      const onDisk = scanPoloFileNames(versionRoot);
      const orphans = Array.from(onDisk).filter((n) => !acknowledged.has(n));

      let targetName;
      let restored = false;

      if (orphans.length > 0) {
        orphans.sort((a, b) => {
          const na = parseInt((a.match(/^(\d+)_/) || [0, '0'])[1], 10);
          const nb = parseInt((b.match(/^(\d+)_/) || [0, '0'])[1], 10);
          return na - nb;
        });
        targetName = orphans[0];
        restored = true;
      } else {
        let maxNum = 0;
        for (const n of new Set([...acknowledged, ...onDisk])) {
          const m = String(n).match(/^(\d+)_/);
          if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
        }
        targetName = `${maxNum + 1}_polo_temp`;
      }

      if (acknowledged.has(targetName)) {
        return { ok: false, error: `"${targetName}" already exists.` };
      }

      const appJsPath = resolveVersionPath(versionId, 'app.js');
      const src = fs.readFileSync(appJsPath, 'utf8');
      const span = findArrayLiteralSpan(src, 'animearray');
      if (!span) return { ok: false, error: "Couldn't find this.animearray in app.js." };

      const body = src.slice(span.arrayStart + 1, span.arrayEnd);
      const trimmedBody = body.replace(/\s+$/, '');
      const needsComma = trimmedBody.length > 0 && !/,\s*$/.test(trimmedBody);
      const entryText = `{\n            name: "${targetName}",\n            color: "FFFFFF",\n            uniqsnd: !0\n        }`;
      const newBody = `${trimmedBody}${needsComma ? ',' : ''}\n        ${entryText}\n    `;
      const patchedSrc = src.slice(0, span.arrayStart + 1) + newBody + src.slice(span.arrayEnd);
      fs.writeFileSync(appJsPath, patchedSrc, 'utf8');

      const createdFiles = [];
      const record = (p, created) => { if (created) createdFiles.push(path.relative(versionRoot, p)); };

      const hdPath = path.join(animeDir, `${targetName}-sprite-hd.png`);
      const sdPath = path.join(animeDir, `${targetName}-sprite.png`);
      const jsonPath = path.join(animeDir, `${targetName}.json`);
      const soundPath = path.join(soundDir, `${targetName}_a.ogg`);

      record(hdPath, ensureFromTemplateOrBlank(hdPath, 'polo_temp-sprite-hd.png'));
      record(sdPath, ensureFromTemplateOrBlank(sdPath, 'polo_temp-sprite.png'));
      record(jsonPath, ensureFromTemplateOrBlank(jsonPath, 'polo_temp.json'));
      record(soundPath, ensureFromTemplateOrBlank(soundPath, 'polo_temp_a.ogg'));

      return { ok: true, name: targetName, displayName: humanizeSlug(targetName), restored, createdFiles };
    } catch (err) {
      console.error('[versionmaker] add-beat failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:remove-beat', (event, { versionId }) => {
    try {
      const app = loadAppJsObject(versionId);
      const arr = Array.isArray(app.animearray) ? app.animearray : [];
      if (!arr.length) return { ok: false, error: 'No polos to remove.' };
      const last = arr[arr.length - 1];

      const appJsPath = resolveVersionPath(versionId, 'app.js');
      const src = fs.readFileSync(appJsPath, 'utf8');
      const span = findArrayLiteralSpan(src, 'animearray');
      if (!span) return { ok: false, error: "Couldn't find this.animearray in app.js." };

      const body = src.slice(span.arrayStart + 1, span.arrayEnd);
      const lastClose = body.lastIndexOf('}');
      if (lastClose === -1) return { ok: false, error: 'Malformed animearray.' };
      const lastOpen = body.lastIndexOf('{', lastClose);
      if (lastOpen === -1) return { ok: false, error: 'Malformed animearray.' };

      const rawBefore = body.slice(0, lastOpen);
      const before = rawBefore.replace(/,(\s*)$/, '$1');
      const after = body.slice(lastClose + 1);
      const newBody = before + after;

      const patchedSrc = src.slice(0, span.arrayStart + 1) + newBody + src.slice(span.arrayEnd);
      fs.writeFileSync(appJsPath, patchedSrc, 'utf8');

      return { ok: true, name: last.name, displayName: humanizeSlug(last.name) };
    } catch (err) {
      console.error('[versionmaker] remove-beat failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-polo-sprite', (event, { versionId, index }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const filePath = path.join(resolveVersionPath(versionId), 'anime', poloHdSpriteFileName(entry));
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
      const hdTarget = path.join(animeDir, poloHdSpriteFileName(entry));
      const sdTarget = path.join(animeDir, poloSpriteFileName(entry));

      const key = `polo:${versionId}:${index}`;
      const snapshot = snapshotFiles([hdTarget, sdTarget]);

      fs.copyFileSync(result.filePaths[0], hdTarget);

      const img = nativeImage.createFromPath(hdTarget);
      const { width, height } = img.getSize();
      if (!width || !height) {
        restoreSnapshot(snapshot);
        return { ok: false, error: 'Could not read the image dimensions.' };
      }

      const sdWidth = Math.max(1, Math.round(width / 2));
      const sdHeight = Math.max(1, Math.round(height / 2));
      const resized = img.resize({ width: sdWidth, height: sdHeight, quality: 'best' });
      fs.writeFileSync(sdTarget, resized.toPNG());

      undoStore.set(key, snapshot);

      return { ok: true, hd: { width, height }, sd: { width: sdWidth, height: sdHeight }, undoable: true };
    } catch (err) {
      console.error('[versionmaker] replace-polo-sprite failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:undo-polo-sprite', (event, { versionId, index }) => {
    const key = `polo:${versionId}:${index}`;
    const snapshot = undoStore.get(key);
    if (!snapshot) return { ok: false, error: 'Nothing to undo.' };
    try {
      restoreSnapshot(snapshot);
      undoStore.delete(key);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-polo-sound', (event, { versionId, index, slot }) => {
    try {
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const soundDir = path.join(resolveVersionPath(versionId), 'sound', 'ogg');
      const fileName = slot === 'b' ? poloSoundBFileName(entry) : poloSoundAFileName(entry);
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
      const fileName = slot === 'b' ? poloSoundBFileName(entry) : poloSoundAFileName(entry);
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

      const fileName = poloJsonFileName(entry);
      const filePath = path.join(resolveVersionPath(versionId), 'anime', fileName);
      if (!fs.existsSync(filePath)) return { ok: false, error: `${fileName} not found.` };
      return { ok: true, content: fs.readFileSync(filePath, 'utf8') };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:write-polo-json', (event, { versionId, index, content }) => {
    try {
      JSON.parse(content);
      const app = loadAppJsObject(versionId);
      const entry = app.animearray && app.animearray[index];
      if (!entry) return { ok: false, error: 'Polo not found.' };

      const fileName = poloJsonFileName(entry);
      const filePath = path.join(resolveVersionPath(versionId), 'anime', fileName);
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

      const fileName = poloJsonFileName(entry);
      const target = path.join(resolveVersionPath(versionId), 'anime', fileName);
      fs.copyFileSync(result.filePaths[0], target);
      return { ok: true, content: chosenContent };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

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

      const key = `misc:${versionId}:${folder}:${groupId}`;

      if (group.hasHd) {
        const hdTarget = path.join(dir, group.hdFile);
        const sdFileName = group.sdFile || group.hdFile.replace(/-hd(\.[^.]+)$/i, '$1');
        const sdTarget = path.join(dir, sdFileName);
        const snapshot = snapshotFiles([hdTarget, sdTarget]);

        fs.copyFileSync(result.filePaths[0], hdTarget);

        if (kind === 'image') {
          const img = nativeImage.createFromPath(hdTarget);
          const { width, height } = img.getSize();
          if (!width || !height) {
            restoreSnapshot(snapshot);
            return { ok: false, error: 'Could not read the image dimensions.' };
          }

          const sdWidth = Math.max(1, Math.round(width / 2));
          const sdHeight = Math.max(1, Math.round(height / 2));
          const resized = img.resize({ width: sdWidth, height: sdHeight, quality: 'best' });
          const buf = group.ext === 'png' ? resized.toPNG() : resized.toJPEG(92);
          fs.writeFileSync(sdTarget, buf);

          undoStore.set(key, snapshot);
          return { ok: true, hd: { width, height }, sd: { width: sdWidth, height: sdHeight }, undoable: true };
        }

        undoStore.set(key, snapshot);
        return { ok: true, undoable: true };
      }

      if (group.sdFile) {
        const target = path.join(dir, group.sdFile);
        const snapshot = snapshotFiles([target]);
        fs.copyFileSync(result.filePaths[0], target);
        undoStore.set(key, snapshot);
        return { ok: true, undoable: true };
      }

      return { ok: false, error: 'No file to replace.' };
    } catch (err) {
      console.error('[versionmaker] replace-misc-asset failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:undo-misc-asset', (event, { versionId, folder, groupId }) => {
    const key = `misc:${versionId}:${folder}:${groupId}`;
    const snapshot = undoStore.get(key);
    if (!snapshot) return { ok: false, error: 'Nothing to undo.' };
    try {
      restoreSnapshot(snapshot);
      undoStore.delete(key);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:get-app-icon', (event, { versionId }) => {
    try {
      const iconPath = resolveVersionPath(versionId, 'icon.png');
      if (!fs.existsSync(iconPath)) return { ok: false, error: 'No icon.png found for this version.' };
      const buf = fs.readFileSync(iconPath);
      const img = nativeImage.createFromBuffer(buf);
      const size = img.getSize();
      return { ok: true, dataUrl: `data:image/png;base64,${buf.toString('base64')}`, width: size.width, height: size.height };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:replace-app-icon', async (event, { versionId }) => {
    try {
      const iconPath = resolveVersionPath(versionId, 'icon.png');
      let targetWidth = 512;
      let targetHeight = 512;
      if (fs.existsSync(iconPath)) {
        const existing = nativeImage.createFromPath(iconPath);
        const size = existing.getSize();
        if (size.width && size.height) {
          targetWidth = size.width;
          targetHeight = size.height;
        }
      }

      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showOpenDialog(win, {
        title: 'Choose App Icon',
        properties: ['openFile'],
        filters: [{ name: 'Image', extensions: ['png', 'jpg', 'jpeg'] }],
      });
      if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };

      const key = `icon:${versionId}`;
      const snapshot = snapshotFiles([iconPath]);

      const picked = nativeImage.createFromPath(result.filePaths[0]);
      const resized = picked.resize({ width: targetWidth, height: targetHeight, quality: 'best' });
      fs.mkdirSync(path.dirname(iconPath), { recursive: true });
      fs.writeFileSync(iconPath, resized.toPNG());

      undoStore.set(key, snapshot);
      const buf = fs.readFileSync(iconPath);
      return {
        ok: true,
        undoable: true,
        width: targetWidth,
        height: targetHeight,
        dataUrl: `data:image/png;base64,${buf.toString('base64')}`,
      };
    } catch (err) {
      console.error('[versionmaker] replace-app-icon failed:', err);
      return { ok: false, error: String(err.message || err) };
    }
  });

  ipcMain.handle('versionmaker:undo-app-icon', (event, { versionId }) => {
    const key = `icon:${versionId}`;
    const snapshot = undoStore.get(key);
    if (!snapshot) return { ok: false, error: 'Nothing to undo.' };
    try {
      restoreSnapshot(snapshot);
      undoStore.delete(key);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err.message || err) };
    }
  });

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
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 14 },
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