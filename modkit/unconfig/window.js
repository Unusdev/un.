const fs = require('fs');
const path = require('path');
const { dialog, BrowserWindow, nativeImage } = require('electron');

const DARK_COLOR_VAR = '--darkmode-bck';
const HEX_RE = /^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$/;

// The five in-game strings unconfig is allowed to edit. All of them
// live under trad.txt in the language JSON.
const LANG_KEYS = ['baseline', 'useHeadphones', 'selectVersion', 'enjoyVersion', 'modeDark'];

const FONT_FILE_RE = /\.(woff2?|ttf|otf)$/i;
const FONT_OVERRIDE_RE = /(font-family\s*:\s*)([^;]+?)(\s*!important\s*;)/;
const FALLBACK_STACK = '-apple-system, BlinkMacSystemFont, sans-serif';
const CUSTOM_FONT_MARKER = '/* unconfig:custom-font */';
const AUTO_FONT_MARKER = '/* unconfig:auto-font */';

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

// --- font helpers (pure, no ipcMain/cssFile/fontDir closure needed) ---

function getActiveFontFamily(css) {
  const m = css.match(FONT_OVERRIDE_RE);
  if (!m) return null;
  return m[2].split(',')[0].trim().replace(/^['"]|['"]$/g, '');
}

function setActiveFontFamilyInCss(css, familyName) {
  if (!FONT_OVERRIDE_RE.test(css)) return null;
  const value = familyName === 'System Default' ? FALLBACK_STACK : `${familyName}, ${FALLBACK_STACK}`;
  return css.replace(FONT_OVERRIDE_RE, `$1${value}$3`);
}

// Reads every @font-face block and tags which ones unconfig itself
// registered (custom uploads vs. auto-discovered vs. shipped defaults)
// so "remove" only ever touches fonts added through this tool.
function parseFontFaces(css) {
  const re = /(\/\* unconfig:(custom|auto)-font \*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  const blocks = [];
  let m;
  while ((m = re.exec(css))) {
    const body = m[3];
    const familyMatch = body.match(/font-family\s*:\s*([^;]+);/);
    if (!familyMatch) continue;
    blocks.push({
      family: familyMatch[1].trim().replace(/^['"]|['"]$/g, ''),
      custom: m[2] === 'custom'
    });
  }
  return blocks;
}

function bustCursorCacheInCss(cssFile, file) {
  try {
    let css = fs.readFileSync(cssFile, 'utf8');
    const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\function slugifyFamilyName(name) {');
    const re = new RegExp(`url\\('\\.\\./img/${escaped}(?:\\?v=\\d+)?'\\)`, 'g');
    if (!re.test(css)) return;
    const updated = css.replace(re, `url('../img/${file}?v=${Date.now()}')`);
    fs.writeFileSync(cssFile, updated, 'utf8');
  } catch (err) {
    console.error('[unconfig] failed to bust cursor cache for', file, err);
  }
}

function slugifyFamilyName(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'customfont';
}

function titleCaseFromSlug(base) {
  return base
    .split(/[-_]/)
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
}

function registerUnconfig(ipcMain, options = {}) {
  const sndDir = options.sndDir;
  const cssFile = options.cssFile;
  const langFile = options.langFile;
  const creditsFile = options.creditsFile;
  const fontDir = options.fontDir;
  const versionsFile = options.versionsFile;
  const imgDir = options.imgDir;

  if (!sndDir || !cssFile || !langFile || !creditsFile || !fontDir || !versionsFile || !imgDir) {
    throw new Error('registerUnconfig requires { sndDir, cssFile, langFile, creditsFile, fontDir, versionsFile, imgDir } in options');
  }

  const IMAGE_ASSETS = [
    { key: 'title', file: 'title.svg', label: 'Title Logo' },
    { key: 'titleDark', file: 'title-darkmode.svg', label: 'Title Logo (Dark Mode)' },
    { key: 'switchCasque', file: 'switch-casque.svg', label: 'Headphone Icon' },
    { key: 'btBonus', file: 'bt-bonus.svg', label: 'Bonus Button Icon' },
    { key: 'gameOmbre', file: 'game-ombre.svg', label: 'Picto Row Shadow' },
    { key: 'clickCursor', file: 'clickcursor.png', label: 'Click Cursor', size: { width: 20, height: 21 } },
    { key: 'holdingCursor', file: 'holdingcursor.png', label: 'Holding Cursor', size: { width: 20, height: 18 } },
    { key: 'idleCursor', file: 'idlecursor.png', label: 'Idle Cursor', size: { width: 18, height: 26 } },
  ];

  function imageAssetPaths(file) {
    const main = path.join(imgDir, file);
    const ext = path.extname(file);
    const backup = path.join(imgDir, file.slice(0, -ext.length) + '.default' + ext);
    return { main, backup };
  }

  function ensureImageBackup(file) {
    const { main, backup } = imageAssetPaths(file);
    try {
      if (fs.existsSync(main) && !fs.existsSync(backup)) {
        fs.copyFileSync(main, backup);
      }
    } catch (err) {
      console.error('[unconfig] failed to back up image asset', file, err);
    }
  }
  IMAGE_ASSETS.forEach((a) => ensureImageBackup(a.file));

  const MUSIC_TOGGLE_MARKER = '/* unconfig:music-disabled */';
  const MUSIC_TOGGLE_RULE = `${MUSIC_TOGGLE_MARKER}\n#home-bt-music { display: none !important; }\n`;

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

  function getCssVarColor(varName) {
    const css = fs.readFileSync(cssFile, 'utf8');
    const match = css.match(new RegExp(`${varName}\\s*:\\s*(#[0-9A-Fa-f]{3,6})`, 'i'));
    return match ? match[1] : null;
  }

  function setCssVarColor(varName, hex) {
    const css = fs.readFileSync(cssFile, 'utf8');
    const re = new RegExp(`(${varName}\\s*:\\s*)(#[0-9A-Fa-f]{3,6})`, 'i');
    if (!re.test(css)) {
      throw new Error(`Couldn't find ${varName} in ${path.basename(cssFile)}.`);
    }
    const updated = css.replace(re, `$1${hex}`);
    fs.writeFileSync(cssFile, updated, 'utf8');
  }

  ipcMain.handle('unconfig:get-button-color', () => {
    try {
      return { ok: true, hex: getCssVarColor('--col1') };
    } catch (err) {
      console.error('[unconfig] failed to read button color:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-button-color', (event, { hex } = {}) => {
    if (typeof hex !== 'string' || !HEX_RE.test(hex)) {
      return { ok: false, error: 'Not a valid hex color (use #rgb or #rrggbb).' };
    }
    try {
      setCssVarColor('--col1', hex);
      return { ok: true, hex };
    } catch (err) {
      console.error('[unconfig] failed to set button color:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:get-button-selected-color', () => {
    try {
      return { ok: true, hex: getCssVarColor('--col3') };
    } catch (err) {
      console.error('[unconfig] failed to read button selected color:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-button-selected-color', (event, { hex } = {}) => {
    if (typeof hex !== 'string' || !HEX_RE.test(hex)) {
      return { ok: false, error: 'Not a valid hex color (use #rgb or #rrggbb).' };
    }
    try {
      setCssVarColor('--col3', hex);
      return { ok: true, hex };
    } catch (err) {
      console.error('[unconfig] failed to set button selected color:', err);
      return { ok: false, error: String(err) };
    }
  });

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
  // Frosted glass blur intensity
  // ---------------------------------------------------------------

  const GLASS_BLUR_RE = /(--glass-blur:\s*blur\()(\d+)(px\))/;
  const GLASS_BLUR_MAX = 25;

  ipcMain.handle('unconfig:get-glass-blur', () => {
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const match = css.match(GLASS_BLUR_RE);
      return { ok: true, px: match ? parseInt(match[2], 10) : 18 };
    } catch (err) {
      console.error('[unconfig] failed to read glass blur:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-glass-blur', (event, { px } = {}) => {
    const n = Math.round(Number(px));
    if (!Number.isFinite(n) || n < 0 || n > GLASS_BLUR_MAX) {
      return { ok: false, error: `Enter a value between 0 and ${GLASS_BLUR_MAX}.` };
    }
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      if (!GLASS_BLUR_RE.test(css)) {
        return { ok: false, error: 'Could not find --glass-blur in the stylesheet.' };
      }
      const updated = css.replace(GLASS_BLUR_RE, `$1${n}$3`);
      fs.writeFileSync(cssFile, updated, 'utf8');
      return { ok: true, px: n };
    } catch (err) {
      console.error('[unconfig] failed to set glass blur:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Frosted glass transparency
  // ---------------------------------------------------------------

  const GLASS_ALPHA_KEYS = {
    lightBac: '--glass-light-bac',
    lightPop: '--glass-light-pop',
    darkBac: '--glass-dark-bac',
    darkPop: '--glass-dark-pop'
  };

  const GLASS_ALPHA_DEFAULTS = {
    lightBac: 0.42,
    lightPop: 0.50,
    darkBac: 0.60,
    darkPop: 0.78
  };

  const GLASS_TRANSPARENCY_RE = {
    lightBac: /(--glass-light-bac:\s*rgba\(\s*250\s*,\s*250\s*,\s*250\s*,\s*)[0-9.]+(\s*\))/,
    lightPop: /(--glass-light-pop:\s*rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*)[0-9.]+(\s*\))/,
    darkBac: /(--glass-dark-bac:\s*rgba\(\s*24\s*,\s*24\s*,\s*24\s*,\s*)[0-9.]+(\s*\))/,
    darkPop: /(--glass-dark-pop:\s*rgba\(\s*30\s*,\s*30\s*,\s*30\s*,\s*)[0-9.]+(\s*\))/
  };

  ipcMain.handle('unconfig:get-glass-transparency', () => {
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const match = css.match(GLASS_TRANSPARENCY_RE.lightBac);
      const defaultAlpha = GLASS_ALPHA_DEFAULTS.lightBac;
      const alpha = match
        ? parseFloat(match[0].match(/[0-9.]+(?=\s*\))/)[0])
        : defaultAlpha;

      // Inverse of the mapping used in set-glass-transparency below:
      // alpha = 1 - (t/100) * (1 - defaultAlpha)
      const denom = 1 - defaultAlpha;
      const transparency = denom > 0 ? Math.round(((1 - alpha) / denom) * 100) : 0;

      return {
        ok: true,
        transparency: Math.max(0, Math.min(100, transparency))
      };
    } catch (err) {
      console.error('[unconfig] failed to read glass transparency:', err);
      return { ok: false, error: String(err) };
    }
  });

  // 0 = fully opaque (alpha 1) for every glass variable, so the panel
  // completely covers whatever's behind it. 100 = each variable's own
  // shipped default alpha, so the original frosted-glass look (and the
  // intentional layering between backdrop vs card, light vs dark) is
  // fully restored at max transparency rather than flattened to one
  // shared value. Values in between interpolate linearly per variable.
  ipcMain.handle('unconfig:set-glass-transparency', (event, { transparency } = {}) => {
    const t = Math.round(Number(transparency));

    if (!Number.isFinite(t) || t < 0 || t > 100) {
      return { ok: false, error: 'Enter a transparency value between 0 and 100.' };
    }

    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const ratio = t / 100;

      let updated = css;

      for (const [key, re] of Object.entries(GLASS_TRANSPARENCY_RE)) {
        if (!re.test(updated)) {
          return { ok: false, error: `Could not find ${GLASS_ALPHA_KEYS[key]} in the stylesheet.` };
        }
        const defaultAlpha = GLASS_ALPHA_DEFAULTS[key];
        const alpha = (1 - ratio * (1 - defaultAlpha)).toFixed(2);
        updated = updated.replace(re, `$1${alpha}$2`);
      }

      fs.writeFileSync(cssFile, updated, 'utf8');

      return { ok: true, transparency: t };
    } catch (err) {
      console.error('[unconfig] failed to set glass transparency:', err);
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

      // Store the path the same way the shipped pages do it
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

  // ---------------------------------------------------------------
  // Fonts
  // ---------------------------------------------------------------

  // Scans the font/ folder for files that aren't wired into the CSS yet
  // (e.g. sf-mono, or anything dropped in manually) and registers them
  // with a synthetic @font-face so they become selectable. Different
  // weight files that share a base name (raleway-bold, raleway-regular...)
  // collapse into separate families, same as the shipped raleway ones do.
  function discoverAndRegisterFonts() {
    let css = fs.readFileSync(cssFile, 'utf8');
    let entries = [];
    try {
      entries = fs.readdirSync(fontDir);
    } catch (_) {
      return css;
    }

    const registeredFiles = new Set(
      [...css.matchAll(/url\(\.\.\/font\/([^)]+)\)/g)].map((m) => m[1])
    );
    const unregistered = entries.filter((f) => FONT_FILE_RE.test(f) && !registeredFiles.has(f));
    if (!unregistered.length) return css;

    const groups = new Map();
    for (const file of unregistered) {
      const ext = path.extname(file);
      const base = path.basename(file, ext)
        .replace(/-webfont$/i, '')
        .replace(/-(black|bold|medium|regular|thin|italic|light)$/i, '');
      if (!groups.has(base)) groups.set(base, []);
      groups.get(base).push({ file, ext: ext.toLowerCase() });
    }

    let additions = '';
    for (const [base, files] of groups) {
      const pick =
        files.find((f) => f.ext === '.woff2') ||
        files.find((f) => f.ext === '.woff') ||
        files[0];
      const familyName = titleCaseFromSlug(base);
      const formatName = { '.woff2': 'woff2', '.woff': 'woff', '.ttf': 'truetype', '.otf': 'opentype' }[pick.ext];
      additions +=
        `${AUTO_FONT_MARKER}\n` +
        `@font-face {\n` +
        `    font-family: ${familyName};\n` +
        `    src: url(../font/${pick.file}) format("${formatName}");\n` +
        `    font-weight: 400;\n` +
        `    font-style: normal\n` +
        `}\n\n`;
    }

    if (additions) {
      css += additions;
      fs.writeFileSync(cssFile, css, 'utf8');
    }
    return css;
  }

  ipcMain.handle('unconfig:get-font-info', () => {
    try {
      const css = discoverAndRegisterFonts();
      const active = getActiveFontFamily(css);
      const faces = parseFontFaces(css);
      const seen = new Set();
      const options = [{ family: 'System Default', custom: false }];
      for (const f of faces) {
        if (seen.has(f.family)) continue;
        seen.add(f.family);
        options.push(f);
      }
      return { ok: true, active: active || 'System Default', options };
    } catch (err) {
      console.error('[unconfig] failed to read font info:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-font-family', (event, { family } = {}) => {
    if (typeof family !== 'string' || !family.trim()) {
      return { ok: false, error: 'No font selected.' };
    }
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      const updated = setActiveFontFamilyInCss(css, family.trim());
      if (!updated) {
        return { ok: false, error: 'Could not find the font-family override rule in the stylesheet.' };
      }
      fs.writeFileSync(cssFile, updated, 'utf8');
      return { ok: true, family: family.trim() };
    } catch (err) {
      console.error('[unconfig] failed to set font family:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:add-font-file', async (event, { familyName } = {}) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const result = await dialog.showOpenDialog(win, {
      title: 'Choose Font File',
      properties: ['openFile'],
      filters: [{ name: 'Fonts', extensions: ['woff2', 'woff', 'ttf', 'otf'] }]
    });
    if (result.canceled || !result.filePaths[0]) {
      return { ok: false, canceled: true };
    }
    try {
      const srcPath = result.filePaths[0];
      const ext = path.extname(srcPath).toLowerCase();
      if (!FONT_FILE_RE.test(srcPath)) {
        return { ok: false, error: 'Choose a .woff2, .woff, .ttf, or .otf file.' };
      }
      const baseName = familyName && familyName.trim() ? familyName.trim() : path.basename(srcPath, ext);
      const slug = slugifyFamilyName(baseName);
      const destName = `custom-${slug}${ext}`;
      const destPath = path.join(fontDir, destName);
      fs.copyFileSync(srcPath, destPath);

      const formatName = { '.woff2': 'woff2', '.woff': 'woff', '.ttf': 'truetype', '.otf': 'opentype' }[ext];
      const block =
        `${CUSTOM_FONT_MARKER}\n` +
        `@font-face {\n` +
        `    font-family: ${baseName};\n` +
        `    src: url(../font/${destName}) format("${formatName}");\n` +
        `    font-weight: 400;\n` +
        `    font-style: normal\n` +
        `}\n\n`;

      const css = fs.readFileSync(cssFile, 'utf8');
      fs.writeFileSync(cssFile, css + block, 'utf8');

      return { ok: true, family: baseName };
    } catch (err) {
      console.error('[unconfig] failed to add font file:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:remove-font', (event, { family } = {}) => {
    if (typeof family !== 'string' || !family.trim()) {
      return { ok: false, error: 'No font specified.' };
    }
    try {
      let css = fs.readFileSync(cssFile, 'utf8');
      const re = /\/\* unconfig:custom-font \*\/\s*@font-face\s*\{[^}]*\}\s*/g;
      let removedFile = null;
      css = css.replace(re, (block) => {
        const familyMatch = block.match(/font-family\s*:\s*([^;]+);/);
        const srcMatch = block.match(/url\(\.\.\/font\/([^)]+)\)/);
        if (familyMatch && familyMatch[1].trim() === family.trim()) {
          if (srcMatch) removedFile = srcMatch[1];
          return '';
        }
        return block;
      });

      if (!removedFile) {
        return { ok: false, error: "That font wasn't uploaded through unconfig, so it can't be removed here." };
      }

      if (getActiveFontFamily(css) === family.trim()) {
        css = setActiveFontFamilyInCss(css, 'System Default') || css;
      }

      fs.writeFileSync(cssFile, css, 'utf8');
      try { fs.unlinkSync(path.join(fontDir, removedFile)); } catch (_) { /* already gone */ }

      return { ok: true };
    } catch (err) {
      console.error('[unconfig] failed to remove font:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Image assets (SVG previews with restore-to-default)
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-image-assets', () => {
    try {
      const items = IMAGE_ASSETS.map((a) => {
        const { main } = imageAssetPaths(a.file);
        const exists = fs.existsSync(main);
        return {
          key: a.key,
          label: a.label,
          file: a.file,
          previewSrc: exists ? 'file://' + main.replace(/\\/g, '/') + '?t=' + Date.now() : null,
        };
      });
      return { ok: true, items };
    } catch (err) {
      console.error('[unconfig] failed to read image assets:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:pick-image-asset', async (event, { key } = {}) => {
    const asset = IMAGE_ASSETS.find((a) => a.key === key);
    if (!asset) return { ok: false, error: 'Unknown image asset.' };
    const win = BrowserWindow.fromWebContents(event.sender);
    const isCursor = !!asset.size;
    const result = await dialog.showOpenDialog(win, {
      title: `Choose ${asset.label}`,
      properties: ['openFile'],
      filters: isCursor
        ? [{ name: 'Cursor Image', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp'] }]
        : [{ name: 'SVG Image', extensions: ['svg'] }],
    });
    if (result.canceled || !result.filePaths[0]) return { ok: false, canceled: true };
    try {
      ensureImageBackup(asset.file);
      const { main } = imageAssetPaths(asset.file);

      if (isCursor) {
        // Force the picked image into the cursor's native box - small
        // source images scale up, big ones scale down, non-uniformly
        // if needed, same as nativeImage.resize({width,height}) does
        // when both dimensions are given.
        const img = nativeImage.createFromPath(result.filePaths[0]);
        const resized = img.resize({
          width: asset.size.width,
          height: asset.size.height,
          quality: 'best',
        });
        fs.writeFileSync(main, resized.toPNG());
        bustCursorCacheInCss(cssFile, asset.file);
      } else {
        fs.copyFileSync(result.filePaths[0], main);
      }

      return { ok: true, previewSrc: 'file://' + main.replace(/\\/g, '/') + '?t=' + Date.now() };
    } catch (err) {
      console.error('[unconfig] failed to set image asset:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:export-image-asset', async (event, { key } = {}) => {
    const asset = IMAGE_ASSETS.find((a) => a.key === key);
    if (!asset) return { ok: false, error: 'Unknown image asset.' };
    try {
      const { main } = imageAssetPaths(asset.file);
      if (!fs.existsSync(main)) return { ok: false, error: 'No file to export yet.' };
      const win = BrowserWindow.fromWebContents(event.sender);
      const result = await dialog.showSaveDialog(win, {
        title: `Export ${asset.label}`,
        defaultPath: asset.file,
        filters: [{ name: 'SVG Image', extensions: ['svg'] }],
      });
      if (result.canceled || !result.filePath) return { ok: false, canceled: true };
      fs.copyFileSync(main, result.filePath);
      return { ok: true, exportedTo: result.filePath };
    } catch (err) {
      console.error('[unconfig] failed to export image asset:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:restore-image-asset', (event, { key } = {}) => {
    const asset = IMAGE_ASSETS.find((a) => a.key === key);
    if (!asset) return { ok: false, error: 'Unknown image asset.' };
    try {
      const { main, backup } = imageAssetPaths(asset.file);
      if (!fs.existsSync(backup)) return { ok: false, error: 'No original was saved yet.' };
      fs.copyFileSync(backup, main);
      if (asset.size) bustCursorCacheInCss(cssFile, asset.file);
      return { ok: true, previewSrc: 'file://' + main.replace(/\\/g, '/') + '?t=' + Date.now() };
    } catch (err) {
      console.error('[unconfig] failed to restore image asset:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Menu music on/off toggle
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-menu-music-enabled', () => {
    try {
      const css = fs.readFileSync(cssFile, 'utf8');
      return { ok: true, enabled: !css.includes(MUSIC_TOGGLE_MARKER) };
    } catch (err) {
      console.error('[unconfig] failed to read menu music toggle:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-menu-music-enabled', (event, { enabled } = {}) => {
    try {
      let css = fs.readFileSync(cssFile, 'utf8');
      if (enabled) {
        css = css.split(MUSIC_TOGGLE_RULE).join('');
      } else if (!css.includes(MUSIC_TOGGLE_MARKER)) {
        css += `\n${MUSIC_TOGGLE_RULE}`;
      }
      fs.writeFileSync(cssFile, css, 'utf8');
      return { ok: true, enabled: Boolean(enabled) };
    } catch (err) {
      console.error('[unconfig] failed to set menu music toggle:', err);
      return { ok: false, error: String(err) };
    }
  });

  // ---------------------------------------------------------------
  // Version icons (versions.xml)
  // ---------------------------------------------------------------

  ipcMain.handle('unconfig:get-version-icons', () => {
    try {
      const icons = parseVersionIcons(versionsFile);
      return { ok: true, icons };
    } catch (err) {
      console.error('[unconfig] failed to read version icons:', err);
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('unconfig:set-version-icon', (event, { id, updates } = {}) => {
    if (id === undefined) return { ok: false, error: 'No icon ID given.' };
    updates = updates || {};
    try {
      if (updates.color && !HEX_RE.test(updates.color)) return { ok: false, error: 'Invalid fill color.' };
      if (updates.textColor && !HEX_RE.test(updates.textColor)) return { ok: false, error: 'Invalid text color.' };
      if (updates.outlineColor && !HEX_RE.test(updates.outlineColor)) return { ok: false, error: 'Invalid outline color.' };
      if (updates.textSize !== undefined && (isNaN(Number(updates.textSize)) || Number(updates.textSize) <= 0)) {
        return { ok: false, error: 'Text size must be a positive number.' };
      }
      if (updates.outlineWidth !== undefined && (isNaN(Number(updates.outlineWidth)) || Number(updates.outlineWidth) < 0)) {
        return { ok: false, error: 'Outline width must be zero or a positive number.' };
      }
      updateVersionIcon(versionsFile, id, updates);
      const icons = parseVersionIcons(versionsFile);
      return { ok: true, icons };
    } catch (err) {
      console.error('[unconfig] failed to save version icon:', err);
      return { ok: false, error: String(err) };
    }
  });
}

const VERSIONS_ATTR_DEFAULTS = {
  color: '#666666',
  textColor: '#ffffff',
  textFont: 'Raleway',
  textSize: '13',
  outlineColor: '#000000',
  outlineWidth: '0',
};

function parseVersionIcons(versionsFile) {
  const xml = fs.readFileSync(versionsFile, 'utf8');
  const re = /<icon\b([^>]*?)\/?>(?:\s*<\/icon>)?/g;
  const icons = [];
  let m;
  let idx = 0;
  while ((m = re.exec(xml))) {
    const block = m[0];
    const id = getAttr(block, 'ID', getAttr(block, 'id', String(idx + 1)));
    icons.push({
      index: idx,
      id,
      name: getAttr(block, 'name', ''),
      color: getAttr(block, 'color', VERSIONS_ATTR_DEFAULTS.color),
      textColor: getAttr(block, 'textColor', VERSIONS_ATTR_DEFAULTS.textColor),
      textFont: getAttr(block, 'textFont', VERSIONS_ATTR_DEFAULTS.textFont),
      textSize: getAttr(block, 'textSize', VERSIONS_ATTR_DEFAULTS.textSize),
      outlineColor: getAttr(block, 'outlineColor', VERSIONS_ATTR_DEFAULTS.outlineColor),
      outlineWidth: getAttr(block, 'outlineWidth', VERSIONS_ATTR_DEFAULTS.outlineWidth),
      locked: getAttr(block, 'locked', 'false') === 'true',
      hidden: getAttr(block, 'hidden', 'false') === 'true',
      customIcon: getAttr(block, 'customIcon', ''),
    });
    idx++;
  }
  return icons;
}

function updateVersionIcon(versionsFile, id, updates) {
  const xml = fs.readFileSync(versionsFile, 'utf8');
  const re = /<icon\b([^>]*?)\/?>(?:\s*<\/icon>)?/g;
  let found = false;

  const updatedXml = xml.replace(re, (block) => {
    const blockId = getAttr(block, 'ID', getAttr(block, 'id', ''));
    if (blockId !== String(id)) return block;
    found = true;

    const merge = (key, fallback) =>
      updates[key] !== undefined ? String(updates[key]) : getAttr(block, key, fallback);

    const name = escapeXmlAttr(merge('name', ''));
    const color = merge('color', VERSIONS_ATTR_DEFAULTS.color);
    const textColor = merge('textColor', VERSIONS_ATTR_DEFAULTS.textColor);
    const textFont = escapeXmlAttr(merge('textFont', VERSIONS_ATTR_DEFAULTS.textFont));
    const textSize = merge('textSize', VERSIONS_ATTR_DEFAULTS.textSize);
    const outlineColor = merge('outlineColor', VERSIONS_ATTR_DEFAULTS.outlineColor);
    const outlineWidth = merge('outlineWidth', VERSIONS_ATTR_DEFAULTS.outlineWidth);
    const locked = merge('locked', 'false');
    const customIcon = escapeXmlAttr(merge('customIcon', ''));

    return `<icon name="${name}" ID="${blockId}" color="${color}" textColor="${textColor}" textFont="${textFont}" textSize="${textSize}" outlineColor="${outlineColor}" outlineWidth="${outlineWidth}" locked="${locked}" customIcon="${customIcon}"></icon>`;
  });

  if (!found) throw new Error(`Could not find a version icon with ID "${id}".`);
  fs.writeFileSync(versionsFile, updatedXml, 'utf8');
}

module.exports = { registerUnconfig };