const HEX_RE = /^#[0-9A-Fa-f]{3}$|^#[0-9A-Fa-f]{6}$/;

function setStatus(el, message, kind) {
  el.textContent = message || '';
  el.classList.remove('ok', 'err');
  if (kind) el.classList.add(kind);
}

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function to6Digit(hex) {
  const h = hex.replace('#', '');
  if (h.length === 3) {
    return '#' + h.split('').map((c) => c + c).join('');
  }
  return '#' + h;
}

const musicFileName = document.getElementById('musicFileName');
const musicStatus = document.getElementById('musicStatus');
const chooseMusicBtn = document.getElementById('chooseMusicBtn');
const restoreMusicBtn = document.getElementById('restoreMusicBtn');

async function refreshMusicInfo() {
  const res = await window.unconfig.getMenuMusicName();
  if (res.ok) {
    musicFileName.textContent = `${res.fileName}${res.bytes != null ? ' · ' + formatBytes(res.bytes) : ''}`;
  } else {
    musicFileName.textContent = 'menumusic.mp3 (not found)';
  }
}

chooseMusicBtn.addEventListener('click', async () => {
  setStatus(musicStatus, '');
  chooseMusicBtn.disabled = true;
  try {
    const res = await window.unconfig.pickMenuMusic();
    if (res.canceled) {
    } else if (res.ok) {
      setStatus(musicStatus, `Menu music updated from "${res.sourceName}".`, 'ok');
      await refreshMusicInfo();
    } else {
      setStatus(musicStatus, res.error || 'Failed to set menu music.', 'err');
    }
  } finally {
    chooseMusicBtn.disabled = false;
  }
});

restoreMusicBtn.addEventListener('click', async () => {
  setStatus(musicStatus, '');
  restoreMusicBtn.disabled = true;
  try {
    const res = await window.unconfig.restoreDefaultMusic();
    if (res.ok) {
      setStatus(musicStatus, 'Restored the original menu music.', 'ok');
      await refreshMusicInfo();
    } else {
      setStatus(musicStatus, res.error || 'Failed to restore default music.', 'err');
    }
  } finally {
    restoreMusicBtn.disabled = false;
  }
});

function wireColorRow({ picker, hexInput, swatch, applyBtn, status, getFn, setFn, label }) {
  function applyHexToUI(hex) {
    const normalized = to6Digit(hex).toLowerCase();
    picker.value = normalized;
    hexInput.value = hex.replace('#', '').toUpperCase();
    swatch.style.background = normalized;
    hexInput.classList.remove('invalid');
  }

  picker.addEventListener('input', () => applyHexToUI(picker.value));

  hexInput.addEventListener('input', () => {
    const raw = hexInput.value.trim();
    const hex = raw.startsWith('#') ? raw : `#${raw}`;
    if (HEX_RE.test(hex)) {
      hexInput.classList.remove('invalid');
      const normalized = to6Digit(hex).toLowerCase();
      picker.value = normalized;
      swatch.style.background = normalized;
    } else {
      hexInput.classList.add('invalid');
    }
  });

  applyBtn.addEventListener('click', async () => {
    const raw = hexInput.value.trim();
    const hex = raw.startsWith('#') ? raw : `#${raw}`;
    if (!HEX_RE.test(hex)) {
      setStatus(status, 'Enter a valid hex color (e.g. 00008B) first.', 'err');
      hexInput.classList.add('invalid');
      return;
    }
    setStatus(status, '');
    applyBtn.disabled = true;
    try {
      const res = await setFn(to6Digit(hex));
      if (res.ok) {
        setStatus(status, `${label} background set to ${res.hex.toUpperCase()}. Restart Incredibox to see it.`, 'ok');
      } else {
        setStatus(status, res.error || `Failed to apply the ${label.toLowerCase()} color.`, 'err');
      }
    } finally {
      applyBtn.disabled = false;
    }
  });

  async function load() {
    const res = await getFn();
    if (res.ok && res.hex) {
      applyHexToUI(res.hex);
    } else {
      setStatus(status, res.error || `Could not read the current ${label.toLowerCase()} color.`, 'err');
    }
  }

  return { load };
}

const darkColorRow = wireColorRow({
  picker: document.getElementById('colorPickerDark'),
  hexInput: document.getElementById('colorHexDark'),
  swatch: document.getElementById('swatchDark'),
  applyBtn: document.getElementById('applyColorDarkBtn'),
  status: document.getElementById('colorStatusDark'),
  getFn: () => window.unconfig.getDarkBackgroundColor(),
  setFn: (hex) => window.unconfig.setDarkBackgroundColor(hex),
  label: 'Dark Mode',
});

const lightColorRow = wireColorRow({
  picker: document.getElementById('colorPickerLight'),
  hexInput: document.getElementById('colorHexLight'),
  swatch: document.getElementById('swatchLight'),
  applyBtn: document.getElementById('applyColorLightBtn'),
  status: document.getElementById('colorStatusLight'),
  getFn: () => window.unconfig.getLightBackgroundColor(),
  setFn: (hex) => window.unconfig.setLightBackgroundColor(hex),
  label: 'Light Mode',
});

const buttonColorRow = wireColorRow({
  picker: document.getElementById('colorPickerButton'),
  hexInput: document.getElementById('colorHexButton'),
  swatch: document.getElementById('swatchButton'),
  applyBtn: document.getElementById('applyColorButtonBtn'),
  status: document.getElementById('colorStatusButton'),
  getFn: () => window.unconfig.getButtonColor(),
  setFn: (hex) => window.unconfig.setButtonColor(hex),
  label: 'Button',
});

const buttonSelectedColorRow = wireColorRow({
  picker: document.getElementById('colorPickerButtonSelected'),
  hexInput: document.getElementById('colorHexButtonSelected'),
  swatch: document.getElementById('swatchButtonSelected'),
  applyBtn: document.getElementById('applyColorButtonSelectedBtn'),
  status: document.getElementById('colorStatusButtonSelected'),
  getFn: () => window.unconfig.getButtonSelectedColor(),
  setFn: (hex) => window.unconfig.setButtonSelectedColor(hex),
  label: 'Button Selected',
});

function loadColors() {
  darkColorRow.load();
  lightColorRow.load();
  buttonColorRow.load();
  buttonSelectedColorRow.load();
}

const fontSelect = document.getElementById('fontSelect');
const removeFontBtn = document.getElementById('removeFontBtn');
const fontStatus = document.getElementById('fontStatus');
const fontNameInput = document.getElementById('fontNameInput');
const addFontBtn = document.getElementById('addFontBtn');
const addFontStatus = document.getElementById('addFontStatus');

let fontOptionsCache = [];

async function loadFontInfo() {
  const res = await window.unconfig.getFontInfo();
  if (!res.ok) {
    setStatus(fontStatus, res.error || 'Could not load fonts.', 'err');
    return;
  }
  fontOptionsCache = res.options;

  fontSelect.innerHTML = '';
  for (const opt of res.options) {
    const el = document.createElement('option');
    el.value = opt.family;
    el.textContent = opt.custom ? `${opt.family} (custom)` : opt.family;
    fontSelect.appendChild(el);
  }
  fontSelect.value = res.active;

  const viconFontEl = document.getElementById('viconFont');
  if (viconFontEl) {
    viconFontEl.innerHTML = '';
    for (const opt of res.options) {
      if (opt.family === 'System Default') continue;
      const el = document.createElement('option');
      el.value = opt.family;
      el.textContent = opt.custom ? `${opt.family} (custom)` : opt.family;
      viconFontEl.appendChild(el);
    }
  }
}

fontSelect.addEventListener('change', async () => {
  setStatus(fontStatus, 'Saving\u2026');
  fontSelect.disabled = true;
  try {
    const res = await window.unconfig.setFontFamily(fontSelect.value);
    if (res.ok) {
      setStatus(fontStatus, `Font set to ${res.family}. Restart Incredibox to see it.`, 'ok');
    } else {
      setStatus(fontStatus, res.error || 'Failed to set font.', 'err');
    }
  } finally {
    fontSelect.disabled = false;
  }
});

removeFontBtn.addEventListener('click', async () => {
  setStatus(fontStatus, '');
  removeFontBtn.disabled = true;
  try {
    const res = await window.unconfig.removeFont(fontSelect.value);
    if (res.ok) {
      setStatus(fontStatus, 'Font removed.', 'ok');
      await loadFontInfo();
    } else {
      setStatus(fontStatus, res.error || 'Failed to remove font.', 'err');
    }
  } finally {
    removeFontBtn.disabled = false;
  }
});

addFontBtn.addEventListener('click', async () => {
  setStatus(addFontStatus, '');
  addFontBtn.disabled = true;
  try {
    const res = await window.unconfig.addFontFile(fontNameInput.value);
    if (res.canceled) {
    } else if (res.ok) {
      setStatus(addFontStatus, `Added "${res.family}". Select it above and hit Apply.`, 'ok');
      fontNameInput.value = '';
      await loadFontInfo();
      fontSelect.value = res.family;
    } else {
      setStatus(addFontStatus, res.error || 'Failed to add font.', 'err');
    }
  } finally {
    addFontBtn.disabled = false;
  }
});

const LANG_FIELDS = {
  baseline: document.getElementById('fieldBaseline'),
  useHeadphones: document.getElementById('fieldTagline'),
  selectVersion: document.getElementById('fieldVersionHeadline'),
  enjoyVersion: document.getElementById('fieldVersionJoy'),
  modeDark: document.getElementById('fieldDarkModeLabel'),
};
const textStatus = document.getElementById('textStatus');

let textSaveTimer = null;

function scheduleTextSave() {
  setStatus(textStatus, 'Saving…');
  clearTimeout(textSaveTimer);
  textSaveTimer = setTimeout(async () => {
    const values = {};
    for (const key of Object.keys(LANG_FIELDS)) values[key] = LANG_FIELDS[key].value;
    try {
      const res = await window.unconfig.setLangText(values);
      if (res.ok) {
        setStatus(textStatus, 'Saved · restart Incredibox to see it.', 'ok');
      } else {
        setStatus(textStatus, res.error || 'Failed to save text.', 'err');
      }
    } catch (err) {
      setStatus(textStatus, String(err), 'err');
    }
  }, 700);
}

for (const key of Object.keys(LANG_FIELDS)) {
  LANG_FIELDS[key].addEventListener('input', scheduleTextSave);
}

async function loadLangText() {
  const res = await window.unconfig.getLangText();
  if (res.ok) {
    for (const key of Object.keys(LANG_FIELDS)) {
      LANG_FIELDS[key].value = res.values[key] ?? '';
    }
  } else {
    setStatus(textStatus, res.error || 'Could not load the current text.', 'err');
  }
}

const creditsTitle = document.getElementById('creditsTitle');
const creditsText = document.getElementById('creditsText');
const creditsPreview = document.getElementById('creditsPreview');
const chooseCreditsImageBtn = document.getElementById('chooseCreditsImageBtn');
const removeCreditsImageBtn = document.getElementById('removeCreditsImageBtn');
const saveCreditsBtn = document.getElementById('saveCreditsBtn');
const creditsStatus = document.getElementById('creditsStatus');

function renderCreditsPreview(previewSrc) {
  if (previewSrc) {
    creditsPreview.innerHTML = `<img src="${previewSrc}" alt="Credits page 1 image">`;
  } else {
    creditsPreview.textContent = 'No image';
  }
}

async function loadCredits() {
  const res = await window.unconfig.getCreditsPage1();
  if (res.ok) {
    creditsTitle.value = res.title || '';
    creditsText.value = res.text || '';
    renderCreditsPreview(res.previewSrc);
  } else {
    setStatus(creditsStatus, res.error || 'Could not load credits.', 'err');
  }
}

saveCreditsBtn.addEventListener('click', async () => {
  setStatus(creditsStatus, '');
  saveCreditsBtn.disabled = true;
  try {
    const res = await window.unconfig.setCreditsPage1({
      title: creditsTitle.value,
      text: creditsText.value,
    });
    if (res.ok) {
      setStatus(creditsStatus, 'Credits page 1 updated.', 'ok');
    } else {
      setStatus(creditsStatus, res.error || 'Failed to save credits.', 'err');
    }
  } finally {
    saveCreditsBtn.disabled = false;
  }
});

chooseCreditsImageBtn.addEventListener('click', async () => {
  setStatus(creditsStatus, '');
  chooseCreditsImageBtn.disabled = true;
  try {
    const res = await window.unconfig.pickCreditsImage();
    if (res.canceled) {
    } else if (res.ok) {
      renderCreditsPreview(res.previewSrc);
      setStatus(creditsStatus, 'Image updated and copied into mod-credits/.', 'ok');
    } else {
      setStatus(creditsStatus, res.error || 'Failed to set the image.', 'err');
    }
  } finally {
    chooseCreditsImageBtn.disabled = false;
  }
});

removeCreditsImageBtn.addEventListener('click', async () => {
  setStatus(creditsStatus, '');
  removeCreditsImageBtn.disabled = true;
  try {
    const res = await window.unconfig.removeCreditsImage();
    if (res.ok) {
      renderCreditsPreview(null);
      setStatus(creditsStatus, 'Image removed.', 'ok');
    } else {
      setStatus(creditsStatus, res.error || 'Failed to remove the image.', 'err');
    }
  } finally {
    removeCreditsImageBtn.disabled = false;
  }
});

refreshMusicInfo();
loadColors();
loadFontInfo().then(() => loadVersionIcons());
loadLangText();
loadCredits();
// ---------------------------------------------------------------
// Version icons
// ---------------------------------------------------------------

const viconSelect = document.getElementById('viconSelect');
const viconName = document.getElementById('viconName');
const viconColorPicker = document.getElementById('viconColorPicker');
const viconColorHex = document.getElementById('viconColorHex');
const viconColorSwatch = document.getElementById('viconColorSwatch');
const viconTextColorPicker = document.getElementById('viconTextColorPicker');
const viconTextColorHex = document.getElementById('viconTextColorHex');
const viconTextColorSwatch = document.getElementById('viconTextColorSwatch');
const viconFont = document.getElementById('viconFont');
const viconTextSize = document.getElementById('viconTextSize');
const viconOutlineColorPicker = document.getElementById('viconOutlineColorPicker');
const viconOutlineColorHex = document.getElementById('viconOutlineColorHex');
const viconOutlineColorSwatch = document.getElementById('viconOutlineColorSwatch');
const viconOutlineWidth = document.getElementById('viconOutlineWidth');
const applyViconBtn = document.getElementById('applyViconBtn');
const viconStatus = document.getElementById('viconStatus');

let versionIcons = [];

function wireHexPair(picker, hexInput, swatch) {
  function applyHex(hex) {
    const norm = to6Digit(hex).toLowerCase();
    picker.value = norm;
    hexInput.value = hex.replace('#', '').toUpperCase();
    swatch.style.background = norm;
    hexInput.classList.remove('invalid');
  }
  picker.addEventListener('input', () => applyHex(picker.value));
  hexInput.addEventListener('input', () => {
    const raw = hexInput.value.trim();
    const hex = raw.startsWith('#') ? raw : `#${raw}`;
    if (HEX_RE.test(hex)) {
      hexInput.classList.remove('invalid');
      picker.value = to6Digit(hex).toLowerCase();
      swatch.style.background = to6Digit(hex).toLowerCase();
    } else {
      hexInput.classList.add('invalid');
    }
  });
  return applyHex;
}

const applyViconColor = wireHexPair(viconColorPicker, viconColorHex, viconColorSwatch);
const applyViconTextColor = wireHexPair(viconTextColorPicker, viconTextColorHex, viconTextColorSwatch);
const applyViconOutlineColor = wireHexPair(viconOutlineColorPicker, viconOutlineColorHex, viconOutlineColorSwatch);

function populateViconFields(icon) {
  viconName.value = icon.name || '';
  applyViconColor(icon.color || '#666666');
  applyViconTextColor(icon.textColor || '#ffffff');
  viconFont.value = icon.textFont || 'Raleway';
  viconTextSize.value = icon.textSize || '13';
  applyViconOutlineColor(icon.outlineColor || '#000000');
  viconOutlineWidth.value = icon.outlineWidth || '0';
}

async function loadVersionIcons() {
  const res = await window.unconfig.getVersionIcons();
  if (!res.ok) {
    setStatus(viconStatus, res.error || 'Could not load version icons.', 'err');
    return;
  }
  versionIcons = res.icons;
  viconSelect.innerHTML = '';
  for (const icon of versionIcons) {
    const el = document.createElement('option');
    el.value = icon.id;
    el.textContent = icon.name || `Version ${icon.id}`;
    viconSelect.appendChild(el);
  }
  if (versionIcons.length) {
    viconSelect.value = versionIcons[0].id;
    populateViconFields(versionIcons[0]);
  }
}

viconSelect.addEventListener('change', () => {
  const icon = versionIcons.find((v) => String(v.id) === viconSelect.value);
  if (icon) populateViconFields(icon);
  setStatus(viconStatus, '');
});

applyViconBtn.addEventListener('click', async () => {
  const id = viconSelect.value;
  const colorHex = viconColorHex.value.trim();
  const textColorHex = viconTextColorHex.value.trim();
  const outlineColorHex = viconOutlineColorHex.value.trim();

  const color = colorHex.startsWith('#') ? colorHex : `#${colorHex}`;
  const textColor = textColorHex.startsWith('#') ? textColorHex : `#${textColorHex}`;
  const outlineColor = outlineColorHex.startsWith('#') ? outlineColorHex : `#${outlineColorHex}`;

  if (![color, textColor, outlineColor].every((h) => HEX_RE.test(h))) {
    setStatus(viconStatus, 'One of the colors is not a valid hex value.', 'err');
    return;
  }

  setStatus(viconStatus, '');
  applyViconBtn.disabled = true;
  try {
    const res = await window.unconfig.setVersionIcon(id, {
      name: viconName.value,
      color: to6Digit(color),
      textColor: to6Digit(textColor),
      textFont: viconFont.value || 'Raleway',
      textSize: viconTextSize.value || '13',
      outlineColor: to6Digit(outlineColor),
      outlineWidth: viconOutlineWidth.value || '0',
    });
    if (res.ok) {
      versionIcons = res.icons;
      setStatus(viconStatus, 'Saved · restart Incredibox to see it.', 'ok');
      const opt = viconSelect.querySelector(`option[value="${id}"]`);
      if (opt) opt.textContent = viconName.value || `Version ${id}`;
    } else {
      setStatus(viconStatus, res.error || 'Failed to save.', 'err');
    }
  } finally {
    applyViconBtn.disabled = false;
  }
});


// ---------------------------------------------------------------
// Menu music toggle
// ---------------------------------------------------------------

const musicToggleLabel = document.getElementById('musicToggleLabel');
const musicToggleBtn = document.getElementById('musicToggleBtn');
let menuMusicEnabled = true;

function renderMusicToggleLabel() {
  musicToggleLabel.textContent = menuMusicEnabled ? 'Enabled' : 'Disabled (hidden in-game)';
  musicToggleBtn.textContent = menuMusicEnabled ? 'Disable' : 'Enable';
}

async function loadMusicToggle() {
  const res = await window.unconfig.getMenuMusicEnabled();
  if (res.ok) {
    menuMusicEnabled = res.enabled;
    renderMusicToggleLabel();
  } else {
    musicToggleLabel.textContent = 'Could not read state.';
  }
}

musicToggleBtn.addEventListener('click', async () => {
  musicToggleBtn.disabled = true;
  try {
    const res = await window.unconfig.setMenuMusicEnabled(!menuMusicEnabled);
    if (res.ok) {
      menuMusicEnabled = res.enabled;
      renderMusicToggleLabel();
      setStatus(musicStatus, `Menu music button ${menuMusicEnabled ? 'enabled' : 'disabled'}. Restart Incredibox to see it.`, 'ok');
    } else {
      setStatus(musicStatus, res.error || 'Failed to toggle.', 'err');
    }
  } finally {
    musicToggleBtn.disabled = false;
  }
});

// ---------------------------------------------------------------
// Image assets
// ---------------------------------------------------------------

const imageAssetsGrid = document.getElementById('imageAssetsGrid');

function renderImageAssetRow(item) {
  const row = document.createElement('div');
  row.className = 'image-asset-row';
  row.innerHTML = `
    <div class="image-asset-preview" id="preview-${item.key}"></div>
    <div class="image-asset-info">
      <span class="image-asset-label">${item.label}</span>
      <span class="image-asset-status" id="status-${item.key}"></span>
    </div>
    <div class="file-actions">
      <button class="btn btn-primary" data-key="${item.key}" data-action="choose">Choose Image…</button>
      <button class="btn btn-ghost" data-key="${item.key}" data-action="export">Export…</button>
      <button class="btn btn-ghost" data-key="${item.key}" data-action="restore">Restore Default</button>
    </div>
  `;
  imageAssetsGrid.appendChild(row);
  updateImageAssetPreview(item.key, item.previewSrc);
}

function updateImageAssetPreview(key, previewSrc) {
  const el = document.getElementById(`preview-${key}`);
  if (!el) return;
  el.innerHTML = previewSrc ? `<img src="${previewSrc}" alt="">` : 'No file';
}

async function loadImageAssets() {
  const res = await window.unconfig.getImageAssets();
  if (!res.ok) {
    imageAssetsGrid.textContent = res.error || 'Could not load images.';
    return;
  }
  imageAssetsGrid.innerHTML = '';
  res.items.forEach(renderImageAssetRow);
}

imageAssetsGrid.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const key = btn.dataset.key;
  const action = btn.dataset.action;
  const statusEl = document.getElementById(`status-${key}`);
  setStatus(statusEl, '');
  btn.disabled = true;
  try {
    if (action === 'export') {
      const res = await window.unconfig.exportImageAsset(key);
      if (res.canceled) {
      } else if (res.ok) {
        setStatus(statusEl, `Exported to ${res.exportedTo}`, 'ok');
      } else {
        setStatus(statusEl, res.error || 'Export failed.', 'err');
      }
    } else {
      const res = action === 'choose'
        ? await window.unconfig.pickImageAsset(key)
        : await window.unconfig.restoreImageAsset(key);
      if (res.canceled) {
      } else if (res.ok) {
        updateImageAssetPreview(key, res.previewSrc);
        setStatus(statusEl, action === 'choose' ? 'Updated.' : 'Restored.', 'ok');
      } else {
        setStatus(statusEl, res.error || 'Failed.', 'err');
      }
    }
  } finally {
    btn.disabled = false;
  }
});

const glassBlurSlider = document.getElementById('glassBlurSlider');
const glassBlurValue = document.getElementById('glassBlurValue');
const glassBlurWarning = document.getElementById('glassBlurWarning');
const glassPreviewPanel = document.getElementById('glassPreviewPanel');
const glassTransparencySlider = document.getElementById('glassTransparencySlider');
const glassTransparencyValue = document.getElementById('glassTransparencyValue');
const applyGlassBtn = document.getElementById('applyGlassBtn');
const glassStatus = document.getElementById('glassStatus');

const GLASS_BLUR_LAG_THRESHOLD = 24; // px - above this, warn about possible lag

function updateGlassPreview(px) {
  glassBlurValue.textContent = px;
  glassPreviewPanel.style.backdropFilter = `blur(${px}px)`;
  glassPreviewPanel.style.webkitBackdropFilter = `blur(${px}px)`;
  glassBlurWarning.classList.toggle('show', px > GLASS_BLUR_LAG_THRESHOLD);
}

// Matches the panel's own shipped default (style.css: rgba(0,0,0,.35))
// so 100% on this preview lines up with what 100% actually produces
// in-game, same as window.js's per-variable default interpolation.
const GLASS_PREVIEW_DEFAULT_ALPHA = 0.35;

function updateTransparencyPreview(t) {
  glassTransparencyValue.textContent = t;
  const ratio = t / 100;
  const alpha = (1 - ratio * (1 - GLASS_PREVIEW_DEFAULT_ALPHA)).toFixed(2);
  glassPreviewPanel.style.backgroundColor = `rgba(0, 0, 0, ${alpha})`;
}

glassBlurSlider.addEventListener('input', () => {
  updateGlassPreview(Number(glassBlurSlider.value));
});

glassTransparencySlider.addEventListener('input', () => {
  updateTransparencyPreview(Number(glassTransparencySlider.value));
});

applyGlassBtn.addEventListener('click', async () => {
  setStatus(glassStatus, '');
  applyGlassBtn.disabled = true;
  try {
    const [blurRes, transparencyRes] = await Promise.all([
      window.unconfig.setGlassBlur(Number(glassBlurSlider.value)),
      window.unconfig.setGlassTransparency(Number(glassTransparencySlider.value)),
    ]);
    if (blurRes.ok && transparencyRes.ok) {
      setStatus(glassStatus, 'Frosted glass updated. Restart Incredibox to see it.', 'ok');
    } else {
      setStatus(glassStatus, blurRes.error || transparencyRes.error || 'Failed to apply.', 'err');
    }
  } finally {
    applyGlassBtn.disabled = false;
  }
});

async function loadGlassBlur() {
  const res = await window.unconfig.getGlassBlur();
  if (res.ok) {
    glassBlurSlider.value = res.px;
    updateGlassPreview(res.px);
  } else {
    setStatus(glassStatus, res.error || 'Could not read current blur.', 'err');
  }
}

async function loadGlassTransparency() {
  const res = await window.unconfig.getGlassTransparency();
  if (res.ok) {
    glassTransparencySlider.value = res.transparency;
    updateTransparencyPreview(res.transparency);
  } else {
    setStatus(glassStatus, res.error || 'Could not read current transparency.', 'err');
  }
}

loadMusicToggle();
loadImageAssets();
loadGlassBlur();
loadGlassTransparency();
