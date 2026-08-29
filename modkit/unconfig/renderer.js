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

// Normalize #abc -> #aabbcc so the native <input type="color"> (which
// only understands 6-digit hex) always gets a value it can display.
function to6Digit(hex) {
  const h = hex.replace('#', '');
  if (h.length === 3) {
    return '#' + h.split('').map((c) => c + c).join('');
  }
  return '#' + h;
}

// ---------- Menu music ----------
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
      // user backed out of the file picker — nothing to report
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

// ---------- Background color (dark & light) ----------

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

function loadColors() {
  darkColorRow.load();
  lightColorRow.load();
}

// ---------- Text & labels ----------
const LANG_FIELDS = {
  baseline: document.getElementById('fieldBaseline'),
  useHeadphones: document.getElementById('fieldTagline'),
  selectVersion: document.getElementById('fieldVersionHeadline'),
  enjoyVersion: document.getElementById('fieldVersionJoy'),
  modeDark: document.getElementById('fieldDarkModeLabel'),
};
const saveTextBtn = document.getElementById('saveTextBtn');
const textStatus = document.getElementById('textStatus');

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

saveTextBtn.addEventListener('click', async () => {
  const values = {};
  for (const key of Object.keys(LANG_FIELDS)) values[key] = LANG_FIELDS[key].value;
  setStatus(textStatus, '');
  saveTextBtn.disabled = true;
  try {
    const res = await window.unconfig.setLangText(values);
    if (res.ok) {
      setStatus(textStatus, 'Text updated. Restart Incredibox to see it.', 'ok');
    } else {
      setStatus(textStatus, res.error || 'Failed to save text.', 'err');
    }
  } finally {
    saveTextBtn.disabled = false;
  }
});

// ---------- Credits (page 1) ----------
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
      // nothing to do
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

// ---------- Init ----------
refreshMusicInfo();
loadColors();
loadLangText();
loadCredits();