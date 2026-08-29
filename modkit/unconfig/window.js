const fs = require('fs');
const path = require('path');
const { dialog, BrowserWindow } = require('electron');

const DARK_COLOR_VAR = '--darkmode-bck';
const HEX_RE = /^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$/;

// The five in-game strings unconfig is allowed to edit. All of them
// live under trad.txt in the language JSON.
const LANG_KEYS = ['baseline', 'useHeadphones', 'selectVersion', 'enjoyVersion', 'modeDark'];

// --- tiny helpers -----------------------------------------------------

// Escape a string so it's safe to drop into an XML attribute value.
// Leaves already-valid entities (e.g. "&#128523;", "&amp;") untouched.
function escapeXmlAttr(str) {
  return String(str)
    .replace(/&(?!#\d+;|#x[0-9A-Fa-f]+;|[a-zA-Z]+;)/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getAttr(block, name, fallback = '') {
  const re = new RegExp(`${name}\\s*=\\s*"([^"]*)"`);
  const m = block.match(re);
  return m ? m[1] : fallback;
}

// Finds the bare `body { ... }` rule - i.e. the one true selector for the
// light-mode page background. Deliberately does NOT match `body.fluid {`,
// `body,\nhtml {`, or any button/panel rule, so it can never touch an
// unrelated color the way a blanket "any background-color in the file"
// search would.
function findBodyBlock(css) {
  const re = /(^|[^.\w,])\bbody\s*\{([\s\S]*?)\}/;
  const m = css.match(re);
  if (!m) return null;
  const block = m[2];
  const blockStart = m.index + m[0].indexOf(block);
  return { block, blockStart, blockEnd: blockStart + block.length };
}

// Grabs the first <page ... /> element out of credits.xml (that's the
// only page unconfig lets the user touch).
function findFirstPageBlock(xml) {
  const match = xml.match(/[ \t]*<page\b[\s\S]*?\/>/);
  return match ? match[0] : null;
}

function parsePage1(creditsFile) {
  const xml = fs.readFileSync(creditsFile, 'utf8');
  const block = findFirstPageBlock(xml);
  if (!block) return null;
  return {
    title: getAttr(block, 'title'),
    text: getAttr(block, 'text'),
    image: getAttr(block, 'image'),
    noImage: getAttr(block, 'noImage') === 'true'
  };
}

// Rewrites the first <page> block's attributes, preserving indentation
// and only touching the keys passed in `updates`.
function updatePage1Attributes(creditsFile, updates) {
  const xml = fs.readFileSync(creditsFile, 'utf8');
  const original = findFirstPageBlock(xml);
  if (!original) {
    throw new Error('Could not find the first <page> entry in credits.xml');
  }

  const indentMatch = original.match(/^([ \t]*)/);
  const indent = indentMatch ? indentMatch[1] : '    ';
  const attrIndent = indent + '    ';

  const noImage = updates.noImage !== undefined ? updates.noImage : getAttr(original, 'noImage', 'true');
  const image = updates.image !== undefined ? updates.image : getAttr(original, 'image', '');
  const title = updates.title !== undefined ? escapeXmlAttr(updates.title) : getAttr(original, 'title', '');
  const text = updates.text !== undefined ? escapeXmlAttr(updates.text) : getAttr(original, 'text', '');

  const rebuilt =
    `${indent}<page\n` +
    `${attrIndent}noImage="${noImage}"\n` +
    `${attrIndent}image="${image}"\n` +
    `${attrIndent}title="${title}"\n` +
    `${attrIndent}text="${text}"\n` +
    `${indent}/>`;

  const updatedXml = xml.replace(original, rebuilt);
  fs.writeFileSync(creditsFile, updatedXml, 'utf8');
}

// `image` is stored the same way the shipped pages do it, e.g.
// "mod-credits/unus.png" - relative to the app root, one level above
// the mod-credits folder itself.
function resolvePreviewSrc(creditsFile, image) {
  if (!image) return null;
  const appRoot = path.dirname(path.dirname(creditsFile));
  const abs = path.join(appRoot, image);
  if (!fs.existsSync(abs)) return null;
  return 'file://' + abs.replace(/\\/g, '/');
}

function clearCustomCreditsImages(creditsDir) {
  let entries = [];
  try {
    entries = fs.readdirSync(creditsDir);
  } catch (_) {
    return;
  }
  for (const f of entries) {
    if (/^page1-custom\./i.test(f)) {
      try { fs.unlinkSync(path.join(creditsDir, f)); } catch (_) { /* ignore */ }
    }
  }
}

function registerUnconfig(ipcMain, options = {}) {
  const sndDir = options.sndDir;
  const cssFile = options.cssFile;
  const langFile = options.langFile;
  const creditsFile = options.creditsFile;

  if (!sndDir || !cssFile || !langFile || !creditsFile) {
    throw new Error('registerUnconfig requires { sndDir, cssFile, langFile, creditsFile } in options');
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

  // ---------------------------------------------------------------
  // Menu music
  // ---------------------------------------------------------------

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

  // ---------------------------------------------------------------
  // Background color - Dark Mode (single CSS custom property)
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-background-color', () => {
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const match = css.match(new RegExp(`${DARK_COLOR_VAR}\\s*:\\s*(#[0-9A-Fa-f]{3,6})`, 'i'));
      return { ok: true, hex: match ? match[1] : null };
    } catch (err) {
      console.error('[unconfig] failed to read dark background color:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-background-color', (event, { hex } = {}) => {
    if (typeof hex !== 'string' || !HEX_RE.test(hex)) {
      return { ok: false, error: 'Not a valid hex color (use #rgb or #rrggbb).' };
    }
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const re = new RegExp(`(${DARK_COLOR_VAR}\\s*:\\s*)(#[0-9A-Fa-f]{3,6})`, 'i');
      if (!re.test(css)) {
        return { ok: false, error: `Couldn't find ${DARK_COLOR_VAR} in ${path.basename(cssFile)}.` };
      }
      const updated = css.replace(re, `$1${hex}`);
      fs.writeFileSync(cssFile, updated, 'utf8');
      return { ok: true, hex };
    } catch (err) {
      console.error('[unconfig] failed to set dark background color:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Background color - Light Mode
  // (there's no CSS var for this one - it's the same literal hex
  // repeated across every "background-color: #hex;" declaration, so
  // reading grabs the first occurrence and writing replaces all of them)
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-light-background-color', () => {
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const bodyBlock = findBodyBlock(css);
      if (!bodyBlock) {
        return { ok: false, error: 'Could not find the "body" rule in the stylesheet.' };
      }
      const match = bodyBlock.block.match(/background-color\s*:\s*(#[0-9A-Fa-f]{3,6})/i);
      return { ok: true, hex: match ? match[1] : null };
    } catch (err) {
      console.error('[unconfig] failed to read light background color:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-light-background-color', (event, { hex } = {}) => {
    if (typeof hex !== 'string' || !HEX_RE.test(hex)) {
      return { ok: false, error: 'Not a valid hex color (use #rgb or #rrggbb).' };
    }
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const bodyBlock = findBodyBlock(css);
      if (!bodyBlock) {
        return { ok: false, error: 'Could not find the "body" rule in the stylesheet.' };
      }
      // No trailing `;` requirement here on purpose - this stylesheet
      // often omits the semicolon on a block's last property, and
      // background-color is exactly that inside `body { ... }`.
      const propRe = /(background-color\s*:\s*)(#[0-9A-Fa-f]{3,6})/i;
      if (!propRe.test(bodyBlock.block)) {
        return { ok: false, error: 'Could not find a background-color in the "body" rule.' };
      }
      const newBlock = bodyBlock.block.replace(propRe, `$1${hex}`);
      const updated = css.slice(0, bodyBlock.blockStart) + newBlock + css.slice(bodyBlock.blockEnd);
      fs.writeFileSync(cssFile, updated, 'utf8');
      return { ok: true, hex };
    } catch (err) {
      console.error('[unconfig] failed to set light background color:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Text & labels (baseline, tagline, version headline/joy, dark mode label)
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-lang-text', () => {
    try {
      const raw = fs.readFileSync(langFile, 'utf8');
      const data = JSON.parse(raw);
      const txt = (data.trad && data.trad.txt) || {};
      const values = {};
      for (const key of LANG_KEYS) values[key] = txt[key] ?? '';
      return { ok: true, values };
    } catch (err) {
      console.error('[unconfig] failed to read lang text:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-lang-text', (event, values = {}) => {
    try {
      const raw = fs.readFileSync(langFile, 'utf8');
      const data = JSON.parse(raw);
      if (!data.trad) data.trad = {};
      if (!data.trad.txt) data.trad.txt = {};
      for (const key of Object.keys(values)) {
        if (!LANG_KEYS.includes(key)) continue;
        if (typeof values[key] !== 'string') continue;
        data.trad.txt[key] = values[key];
      }
      fs.writeFileSync(langFile, JSON.stringify(data, null, 4), 'utf8');
      return { ok: true };
    } catch (err) {
      console.error('[unconfig] failed to save lang text:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Credits - page 1 only
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-credits-page1', () => {
    try {
      const page = parsePage1(creditsFile);
      if (!page) return { ok: false, error: 'No credit pages found.' };
      return { ok: true, ...page, previewSrc: resolvePreviewSrc(creditsFile, page.image) };
    } catch (err) {
      console.error('[unconfig] failed to read credits page 1:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-credits-page1', (event, { title, text } = {}) => {
    try {
      updatePage1Attributes(creditsFile, {
        title: typeof title === 'string' ? title : '',
        text: typeof text === 'string' ? text : ''
      });
      const page = parsePage1(creditsFile);
      return { ok: true, ...page, previewSrc: resolvePreviewSrc(creditsFile, page.image) };
    } catch (err) {
      console.error('[unconfig] failed to save credits page 1:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:pick-credits-image', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win, {
      title: 'Choose Credits Image',
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }]
    });
    if (result.canceled || !result.filePaths[0]) {
      return { ok: false, canceled: true };
    }
    try {
      const creditsDir = path.dirname(creditsFile);
      // Wipe any previous custom image so the folder doesn't collect
      // orphaned files every time the user swaps pictures.
      clearCustomCreditsImages(creditsDir);

      const ext = path.extname(result.filePaths[0]) || '.png';
      const destName = `page1-custom${ext}`;
      const destPath = path.join(creditsDir, destName);
      fs.copyFileSync(result.filePaths[0], destPath);

      // Store the path the same way the shipped pages do
      // ("mod-credits/xxx.png") so it's a real, shippable asset and
      // not a local-only path other players can't see.
      const relImage = `${path.basename(creditsDir)}/${destName}`;
      updatePage1Attributes(creditsFile, { image: relImage, noImage: 'false' });

      const page = parsePage1(creditsFile);
      return { ok: true, ...page, previewSrc: resolvePreviewSrc(creditsFile, page.image) };
    } catch (err) {
      console.error('[unconfig] failed to set credits image:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:remove-credits-image', () => {
    try {
      const creditsDir = path.dirname(creditsFile);
      clearCustomCreditsImages(creditsDir);
      updatePage1Attributes(creditsFile, { image: '', noImage: 'true' });
      const page = parsePage1(creditsFile);
      return { ok: true, ...page, previewSrc: null };
    } catch (err) {
      console.error('[unconfig] failed to remove credits image:', err);
      return { ok: false, error: String(err) };
    }
  });
}

module.exports = { registerUnconfig };