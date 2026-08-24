const musicFileName = document.getElementById('musicFileName');
const musicStatus = document.getElementById('musicStatus');
const chooseMusicBtn = document.getElementById('chooseMusicBtn');
const restoreMusicBtn = document.getElementById('restoreMusicBtn');

const colorPicker = document.getElementById('colorPicker');
const colorHex = document.getElementById('colorHex');
const swatchPreview = document.getElementById('swatchPreview');
const applyColorBtn = document.getElementById('applyColorBtn');
const colorStatus = document.getElementById('colorStatus');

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

function applyHexToUI(hex) {
  const normalized = to6Digit(hex).toLowerCase();
  colorPicker.value = normalized;
  colorHex.value = hex.replace('#', '').toUpperCase();
  swatchPreview.style.background = normalized;
  colorHex.classList.remove('invalid');
}

// ---------- Menu music ----------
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

// ---------- Background color ----------
async function loadColor() {
  const res = await window.unconfig.getBackgroundColor();
  if (res.ok && res.hex) {
    applyHexToUI(res.hex);
  } else {
    setStatus(colorStatus, res.error || 'Could not read the current color.', 'err');
  }
}

// Native picker chosen -> sync the text field + preview
colorPicker.addEventListener('input', () => {
  applyHexToUI(colorPicker.value);
});

// Typed hex -> sync the picker + preview live, as long as it's valid
colorHex.addEventListener('input', () => {
  const raw = colorHex.value.trim();
  const hex = raw.startsWith('#') ? raw : `#${raw}`;
  if (HEX_RE.test(hex)) {
    colorHex.classList.remove('invalid');
    const normalized = to6Digit(hex).toLowerCase();
    colorPicker.value = normalized;
    swatchPreview.style.background = normalized;
  } else {
    colorHex.classList.add('invalid');
  }
});

applyColorBtn.addEventListener('click', async () => {
  const raw = colorHex.value.trim();
  const hex = raw.startsWith('#') ? raw : `#${raw}`;
  if (!HEX_RE.test(hex)) {
    setStatus(colorStatus, 'Enter a valid hex color (e.g. 00008B) first.', 'err');
    colorHex.classList.add('invalid');
    return;
  }
  setStatus(colorStatus, '');
  applyColorBtn.disabled = true;
  try {
    const res = await window.unconfig.setBackgroundColor(to6Digit(hex));
    if (res.ok) {
      setStatus(colorStatus, `Background color set to ${res.hex.toUpperCase()}. Restart Incredibox to see it.`, 'ok');
    } else {
      setStatus(colorStatus, res.error || 'Failed to apply the color.', 'err');
    }
  } finally {
    applyColorBtn.disabled = false;
  }
});

refreshMusicInfo();
loadColor();