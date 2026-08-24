const state = {
  navStack: ['versions'],
  versions: [],
  selectedVersion: null,
  versionDetail: null,
  currentPoloIndex: null,
};

const els = {
  backBtn: document.getElementById('backBtn'),
  screens: {
    versions: document.getElementById('screen-versions'),
    orbit: document.getElementById('screen-orbit'),
    polos: document.getElementById('screen-polos'),
    poloEditor: document.getElementById('screen-polo-editor'),
    misc: document.getElementById('screen-misc'),
    section: document.getElementById('screen-section'),
  },

  versionGrid: document.getElementById('versionGrid'),
  versionEmpty: document.getElementById('versionEmpty'),

  orbitVersionLabel: document.getElementById('orbitVersionLabel'),
  orbitIcons: {
    polos: document.getElementById('orbitPolo'),
    misc: document.getElementById('orbitMisc'),
    config: document.getElementById('orbitConfig'),
  },

  polosVersionLabel: document.getElementById('polosVersionLabel'),
  polosGrid: document.getElementById('polosGrid'),

  editorIndexBadge: document.getElementById('editorIndexBadge'),
  editorNameInput: document.getElementById('editorNameInput'),
  editorFilenamePreview: document.getElementById('editorFilenamePreview'),
  editorRenameBtn: document.getElementById('editorRenameBtn'),
  editorRenameStatus: document.getElementById('editorRenameStatus'),

  editorColorPicker: document.getElementById('editorColorPicker'),
  editorColorHex: document.getElementById('editorColorHex'),
  editorColorStatus: document.getElementById('editorColorStatus'),

  editorSpritePreview: document.getElementById('editorSpritePreview'),
  editorSpriteMeta: document.getElementById('editorSpriteMeta'),
  editorSpriteBtn: document.getElementById('editorSpriteBtn'),
  editorSpriteStatus: document.getElementById('editorSpriteStatus'),

  editorSoundSlots: document.getElementById('editorSoundSlots'),

  editorJsonTextarea: document.getElementById('editorJsonTextarea'),
  editorJsonSaveBtn: document.getElementById('editorJsonSaveBtn'),
  editorJsonReplaceBtn: document.getElementById('editorJsonReplaceBtn'),
  editorJsonStatus: document.getElementById('editorJsonStatus'),

  miscVersionLabel: document.getElementById('miscVersionLabel'),
  miscStatus: document.getElementById('miscStatus'),
  miscImgGrid: document.getElementById('miscImgGrid'),
  miscSplashGrid: document.getElementById('miscSplashGrid'),
  miscVideoGrid: document.getElementById('miscVideoGrid'),

  sectionPlaceholderTitle: document.getElementById('sectionPlaceholderTitle'),
  sectionBackBtn: document.getElementById('sectionBackBtn'),
};

const SECTION_LABELS = { polos: 'Polos', misc: 'Misc', config: 'Config' };

function setStatus(el, message, kind) {
  if (!el) return;
  el.innerHTML = '';
  el.classList.remove('ok', 'err');
  if (kind) el.classList.add(kind);
  el.textContent = message || '';
}

function setStatusWithUndo(el, message, kind, onUndo) {
  if (!el) return;
  el.innerHTML = '';
  el.classList.remove('ok', 'err');
  if (kind) el.classList.add(kind);
  el.appendChild(document.createTextNode(message || ''));
  if (onUndo) {
    const btn = document.createElement('button');
    btn.className = 'undo-link';
    btn.textContent = 'Undo';
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = 'Undoing\u2026';
      await onUndo();
    };
    el.appendChild(btn);
  }
}

function to6Digit(hex) {
  const h = hex.replace('#', '');
  if (h.length === 3) return '#' + h.split('').map((c) => c + c).join('');
  return '#' + h;
}
function slugifyClient(input) {
  return String(input).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function poloNumber(name) {
  const m = (name || '').match(/^(\d+)_/);
  return m ? m[1].padStart(2, '0') : '';
}
function titleCaseKey(key) {
  const base = key.replace(/\.[^.]+$/, '');
  return base.split(/[-_]/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function currentScreen() {
  return state.navStack[state.navStack.length - 1];
}
function goTo(screen) {
  state.navStack.push(screen);
  renderScreen();
}
function goBack() {
  if (state.navStack.length > 1) state.navStack.pop();
  renderScreen();
}
function renderScreen() {
  const name = currentScreen();
  Object.entries(els.screens).forEach(([key, el]) => el.classList.toggle('active', key === name));
  els.backBtn.classList.toggle('hidden', state.navStack.length <= 1);
  if (name === 'orbit') startOrbit();
  else stopOrbit();
}
els.backBtn.addEventListener('click', goBack);
els.sectionBackBtn.addEventListener('click', goBack);

async function init() {
  state.versions = await window.versionmaker.listVersions();
  renderVersionList();
}

function renderVersionList() {
  els.versionGrid.innerHTML = '';
  if (!state.versions.length) {
    els.versionEmpty.classList.remove('hidden');
    return;
  }
  els.versionEmpty.classList.add('hidden');

  state.versions.forEach((v) => {
    const card = document.createElement('div');
    card.className = 'version-card';
    card.innerHTML = `
      <div class="version-card-badge">V${v.number}</div>
      <div class="version-card-label">${v.label}</div>
      <div class="version-card-sub">${v.id}${v.hasAppJs ? '' : ' &middot; missing app.js'}</div>
    `;
    card.addEventListener('click', () => openVersion(v));
    els.versionGrid.appendChild(card);
  });
}

function openVersion(v) {
  state.selectedVersion = v;
  state.versionDetail = null;
  els.orbitVersionLabel.textContent = v.label;
  state.navStack = ['versions', 'orbit'];
  renderScreen();
  loadVersionDetail();
}

async function loadVersionDetail() {
  if (!state.selectedVersion) return null;
  const res = await window.versionmaker.getVersionDetail(state.selectedVersion.id);
  state.versionDetail = res.ok ? res : null;
  if (!res.ok) console.error('Failed to load version detail:', res.error);
  return state.versionDetail;
}

els.orbitIcons.polos.addEventListener('click', async () => {
  if (!state.versionDetail) await loadVersionDetail();
  if (!state.versionDetail) {
    alert("Couldn't read this version's app.js. Check that it's valid JavaScript.");
    return;
  }
  goTo('polos');
  renderPolosGrid();
});
els.orbitIcons.misc.addEventListener('click', () => openMisc());
els.orbitIcons.config.addEventListener('click', () => openPlaceholder('config'));

function openPlaceholder(key) {
  const versionLabel = state.selectedVersion ? state.selectedVersion.label : '';
  els.sectionPlaceholderTitle.textContent = `${SECTION_LABELS[key]} \u2014 ${versionLabel}`;
  goTo('section');
}

const ORBIT_RADIUS = 150;
const ORBIT_PERIOD_MS = 42000;
const ORBIT_MEMBERS = [
  { el: els.orbitIcons.polos, angleOffset: 0 },
  { el: els.orbitIcons.config, angleOffset: 120 },
  { el: els.orbitIcons.misc, angleOffset: 240 },
];
let orbitRAF = null;
let orbitStartTime = null;

function startOrbit() {
  stopOrbit();
  orbitStartTime = null;
  orbitRAF = requestAnimationFrame(tickOrbit);
}
function stopOrbit() {
  if (orbitRAF) cancelAnimationFrame(orbitRAF);
  orbitRAF = null;
}
function tickOrbit(timestamp) {
  if (orbitStartTime === null) orbitStartTime = timestamp;
  const elapsed = timestamp - orbitStartTime;
  const baseAngle = (elapsed / ORBIT_PERIOD_MS) * 360;
  ORBIT_MEMBERS.forEach(({ el, angleOffset }) => {
    const theta = ((baseAngle + angleOffset) % 360) * (Math.PI / 180);
    const dx = ORBIT_RADIUS * Math.sin(theta);
    const dy = -ORBIT_RADIUS * Math.cos(theta);
    el.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px)`;
  });
  orbitRAF = requestAnimationFrame(tickOrbit);
}

function renderPolosGrid() {
  els.polosVersionLabel.textContent = state.selectedVersion.label;
  els.polosGrid.innerHTML = '';
  state.versionDetail.polos.forEach((p) => {
    const tile = document.createElement('div');
    tile.className = 'polo-tile';
    tile.innerHTML = `
      <div class="polo-tile-swatch" style="background:#${p.color}"></div>
      <div class="polo-tile-index">${poloNumber(p.name)}</div>
      <div class="polo-tile-name">${p.displayName}</div>
    `;
    tile.addEventListener('click', () => openPoloEditor(p.index));
    els.polosGrid.appendChild(tile);
  });
}

async function openPoloEditor(index) {
  state.currentPoloIndex = index;
  goTo('poloEditor');
  await populatePoloEditor(index);
}

async function populatePoloEditor(index) {
  const p = state.versionDetail.polos[index];

  els.editorIndexBadge.textContent = poloNumber(p.name);
  els.editorNameInput.value = p.displayName;
  updateFilenamePreview(p.name);
  els.editorRenameBtn.disabled = true;
  setStatus(els.editorRenameStatus, '');

  applyColorToEditorUI(p.color);
  setStatus(els.editorColorStatus, '');

  setStatus(els.editorSpriteStatus, '');
  els.editorSpriteMeta.textContent = '';
  els.editorSpritePreview.removeAttribute('src');

  els.editorJsonTextarea.value = 'Loading\u2026';
  els.editorJsonSaveBtn.disabled = true;
  setStatus(els.editorJsonStatus, '');

  renderSoundSlots(p);

  const [spriteRes, jsonRes] = await Promise.all([
    window.versionmaker.getPoloSprite(state.selectedVersion.id, index),
    window.versionmaker.getPoloJson(state.selectedVersion.id, index),
  ]);

  if (spriteRes.ok) {
    els.editorSpritePreview.src = spriteRes.dataUrl;
    els.editorSpriteMeta.textContent = `${spriteRes.width} \u00d7 ${spriteRes.height} (HD)`;
  } else {
    els.editorSpriteMeta.textContent = spriteRes.error || 'No sprite found.';
  }

  if (jsonRes.ok) {
    let display = jsonRes.content;
    try { display = JSON.stringify(JSON.parse(jsonRes.content), null, 2); } catch {}
    els.editorJsonTextarea.value = display;
  } else {
    els.editorJsonTextarea.value = '';
    setStatus(els.editorJsonStatus, jsonRes.error || 'No JSON found.', 'err');
  }
}

function updateFilenamePreview(currentFullName, overrideSlug) {
  const prefixMatch = currentFullName.match(/^(\d+)_/);
  const prefix = prefixMatch ? prefixMatch[1] : '';
  const slug = overrideSlug !== undefined ? overrideSlug : currentFullName.replace(/^\d+_/, '');
  els.editorFilenamePreview.textContent = `Files will be: ${prefix}_${slug || '\u2026'}*`;
}

els.editorNameInput.addEventListener('input', () => {
  const p = state.versionDetail.polos[state.currentPoloIndex];
  const slug = slugifyClient(els.editorNameInput.value);
  updateFilenamePreview(p.name, slug);
  els.editorRenameBtn.disabled = !els.editorNameInput.value.trim();
});

els.editorRenameBtn.addEventListener('click', async () => {
  const newDisplayName = els.editorNameInput.value.trim();
  if (!newDisplayName) return;

  els.editorRenameBtn.disabled = true;
  setStatus(els.editorRenameStatus, 'Renaming\u2026');

  const res = await window.versionmaker.renamePolo(state.selectedVersion.id, state.currentPoloIndex, newDisplayName);
  if (res.ok) {
    const p = state.versionDetail.polos[state.currentPoloIndex];
    p.name = res.name;
    p.displayName = res.displayName;
    setStatus(els.editorRenameStatus, res.unchanged ? 'No change.' : 'Renamed \u2713', 'ok');
    await populatePoloEditor(state.currentPoloIndex);
  } else {
    setStatus(els.editorRenameStatus, res.error || 'Rename failed.', 'err');
    els.editorRenameBtn.disabled = false;
  }
});

function applyColorToEditorUI(hex) {
  const full = to6Digit(`#${hex}`);
  els.editorColorPicker.value = full.toLowerCase();
  els.editorColorHex.value = hex.toUpperCase();
  els.editorColorHex.classList.remove('invalid');
}
els.editorColorPicker.addEventListener('input', () => {
  els.editorColorHex.value = els.editorColorPicker.value.replace('#', '').toUpperCase();
});
els.editorColorPicker.addEventListener('change', () => {
  commitColor(els.editorColorPicker.value.replace('#', ''));
});
els.editorColorHex.addEventListener('input', () => {
  const raw = els.editorColorHex.value.trim().replace('#', '');
  const valid = /^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/.test(raw);
  els.editorColorHex.classList.toggle('invalid', raw.length > 0 && !valid);
});
els.editorColorHex.addEventListener('change', () => {
  const raw = els.editorColorHex.value.trim().replace('#', '');
  if (/^[0-9A-Fa-f]{6}$/.test(raw)) {
    commitColor(raw);
  } else if (/^[0-9A-Fa-f]{3}$/.test(raw)) {
    commitColor(to6Digit(`#${raw}`).replace('#', ''));
  } else {
    setStatus(els.editorColorStatus, 'Enter a valid hex color.', 'err');
  }
});

async function commitColor(hex) {
  setStatus(els.editorColorStatus, 'Saving\u2026');
  const res = await window.versionmaker.setPoloColor(state.selectedVersion.id, state.currentPoloIndex, hex);
  if (res.ok) {
    setStatus(els.editorColorStatus, 'Saved \u2713', 'ok');
    applyColorToEditorUI(res.hex);
    state.versionDetail.polos[state.currentPoloIndex].color = res.hex;
  } else {
    setStatus(els.editorColorStatus, res.error || 'Failed to save color.', 'err');
  }
}

els.editorSpriteBtn.addEventListener('click', async () => {
  setStatus(els.editorSpriteStatus, '');
  els.editorSpriteBtn.disabled = true;
  const poloIndex = state.currentPoloIndex;
  const res = await window.versionmaker.replacePoloSprite(state.selectedVersion.id, poloIndex);
  els.editorSpriteBtn.disabled = false;

  if (res.canceled) return;
  if (res.ok) {
    setStatusWithUndo(
      els.editorSpriteStatus,
      `Imported ${res.hd.width}\u00d7${res.hd.height} \u2192 SD auto-generated at ${res.sd.width}\u00d7${res.sd.height}.`,
      'ok',
      async () => {
        const undoRes = await window.versionmaker.undoPoloSprite(state.selectedVersion.id, poloIndex);
        if (undoRes.ok) {
          setStatus(els.editorSpriteStatus, 'Reverted \u2713', 'ok');
          const spriteRes = await window.versionmaker.getPoloSprite(state.selectedVersion.id, poloIndex);
          if (spriteRes.ok && state.currentPoloIndex === poloIndex) {
            els.editorSpritePreview.src = spriteRes.dataUrl;
            els.editorSpriteMeta.textContent = `${spriteRes.width} \u00d7 ${spriteRes.height} (HD)`;
          }
        } else {
          setStatus(els.editorSpriteStatus, undoRes.error || 'Could not undo.', 'err');
        }
      }
    );
    const spriteRes = await window.versionmaker.getPoloSprite(state.selectedVersion.id, poloIndex);
    if (spriteRes.ok && state.currentPoloIndex === poloIndex) {
      els.editorSpritePreview.src = spriteRes.dataUrl;
      els.editorSpriteMeta.textContent = `${spriteRes.width} \u00d7 ${spriteRes.height} (HD)`;
    }
  } else {
    setStatus(els.editorSpriteStatus, res.error || 'Failed to import sprite.', 'err');
  }
});

function renderSoundSlots(p) {
  els.editorSoundSlots.innerHTML = '';
  const slots = p.uniqsnd
    ? [{ slot: 'a', label: 'Sound (shared)' }]
    : [{ slot: 'a', label: 'Sound A' }, { slot: 'b', label: 'Sound B' }];

  slots.forEach(({ slot, label }) => {
    const row = document.createElement('div');
    row.className = 'sound-slot-row';
    row.innerHTML = `
      <div class="sound-slot-label">${label}</div>
      <audio controls id="soundAudio-${slot}"></audio>
      <button class="btn btn-ghost sound-replace-btn" data-slot="${slot}">Replace&hellip;</button>
      <span class="status" data-slot-status="${slot}"></span>
    `;
    els.editorSoundSlots.appendChild(row);
    loadSoundSlot(slot);
  });

  els.editorSoundSlots.querySelectorAll('.sound-replace-btn').forEach((btn) => {
    btn.addEventListener('click', () => replaceSoundSlot(btn.dataset.slot));
  });
}

async function loadSoundSlot(slot) {
  const res = await window.versionmaker.getPoloSound(state.selectedVersion.id, state.currentPoloIndex, slot);
  const audioEl = document.getElementById(`soundAudio-${slot}`);
  const statusEl = els.editorSoundSlots.querySelector(`[data-slot-status="${slot}"]`);
  if (res.ok && audioEl) {
    audioEl.src = res.dataUrl;
  } else if (statusEl) {
    setStatus(statusEl, res.error, 'err');
  }
}

async function replaceSoundSlot(slot) {
  const statusEl = els.editorSoundSlots.querySelector(`[data-slot-status="${slot}"]`);
  setStatus(statusEl, '');
  const res = await window.versionmaker.replacePoloSound(state.selectedVersion.id, state.currentPoloIndex, slot);
  if (res.canceled) return;
  if (res.ok) {
    setStatus(statusEl, 'Replaced \u2713', 'ok');
    loadSoundSlot(slot);
  } else {
    setStatus(statusEl, res.error || 'Failed to replace.', 'err');
  }
}

els.editorJsonTextarea.addEventListener('input', () => {
  els.editorJsonSaveBtn.disabled = false;
  setStatus(els.editorJsonStatus, 'Unsaved changes');
});

els.editorJsonSaveBtn.addEventListener('click', async () => {
  try {
    JSON.parse(els.editorJsonTextarea.value);
  } catch (e) {
    setStatus(els.editorJsonStatus, `Invalid JSON: ${e.message}`, 'err');
    return;
  }
  const res = await window.versionmaker.writePoloJson(state.selectedVersion.id, state.currentPoloIndex, els.editorJsonTextarea.value);
  if (res.ok) {
    els.editorJsonSaveBtn.disabled = true;
    setStatus(els.editorJsonStatus, 'Saved \u2713', 'ok');
  } else {
    setStatus(els.editorJsonStatus, res.error || 'Failed to save.', 'err');
  }
});

els.editorJsonReplaceBtn.addEventListener('click', async () => {
  const res = await window.versionmaker.replacePoloJson(state.selectedVersion.id, state.currentPoloIndex);
  if (res.canceled) return;
  if (res.ok) {
    let display = res.content;
    try { display = JSON.stringify(JSON.parse(res.content), null, 2); } catch {}
    els.editorJsonTextarea.value = display;
    els.editorJsonSaveBtn.disabled = true;
    setStatus(els.editorJsonStatus, 'Replaced \u2713', 'ok');
  } else {
    setStatus(els.editorJsonStatus, res.error || 'Failed to replace.', 'err');
  }
});

async function openMisc() {
  goTo('misc');
  els.miscVersionLabel.textContent = state.selectedVersion.label;
  els.miscImgGrid.innerHTML = '';
  els.miscSplashGrid.innerHTML = '';
  els.miscVideoGrid.innerHTML = '';
  setStatus(els.miscStatus, 'Loading\u2026');

  const res = await window.versionmaker.listMisc(state.selectedVersion.id);
  if (!res.ok) {
    setStatus(els.miscStatus, res.error || 'Failed to load misc assets.', 'err');
    return;
  }
  setStatus(els.miscStatus, '');

  renderMiscGroup('img', els.miscImgGrid, res.groups.img);
  renderMiscGroup('splash', els.miscSplashGrid, res.groups.splash);
  renderMiscGroup('video', els.miscVideoGrid, res.groups.video);
}

function miscPreviewId(folder, groupId) {
  return `miscPreview-${folder}-${groupId}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function renderMiscGroup(folder, gridEl, groups) {
  gridEl.innerHTML = '';
  if (!groups || !groups.length) {
    gridEl.innerHTML = '<div class="misc-empty">Nothing found here.</div>';
    return;
  }

  groups.forEach((g) => {
    const previewId = miscPreviewId(folder, g.id);
    const card = document.createElement('div');
    card.className = 'misc-card';
    card.innerHTML = `
      <div class="misc-card-preview" id="${previewId}"></div>
      <div class="misc-card-label">${titleCaseKey(g.id)}</div>
      <div class="misc-card-badges">
        ${g.hasHd ? '<span class="badge">HD</span>' : ''}
        ${g.hasSd ? '<span class="badge">SD</span>' : ''}
      </div>
      <button class="btn btn-ghost misc-replace-btn">Replace&hellip;</button>
      <span class="status misc-card-status"></span>
    `;
    gridEl.appendChild(card);
    loadMiscPreview(folder, g, previewId);
    card.querySelector('.misc-replace-btn').addEventListener('click', () => replaceMiscAsset(folder, g, card));
  });
}

async function loadMiscPreview(folder, g, previewId) {
  const el = document.getElementById(previewId);
  if (!el) return;
  const fileName = g.hdFile || g.sdFile;
  if (!fileName) return;

  const res = await window.versionmaker.getMiscFile(state.selectedVersion.id, folder, fileName);
  if (!res.ok) {
    el.innerHTML = '<span class="misc-preview-fallback">&#9888;</span>';
    return;
  }
  el.innerHTML = g.kind === 'video'
    ? `<video src="${res.dataUrl}" muted></video>`
    : `<img src="${res.dataUrl}" alt="">`;
}

async function replaceMiscAsset(folder, g, card) {
  const statusEl = card.querySelector('.misc-card-status');
  setStatus(statusEl, '');
  const res = await window.versionmaker.replaceMiscAsset(state.selectedVersion.id, folder, g.id);
  if (res.canceled) return;

  if (res.ok) {
    setStatusWithUndo(
      statusEl,
      res.sd ? `Replaced \u2713 SD ${res.sd.width}\u00d7${res.sd.height}` : 'Replaced \u2713',
      'ok',
      async () => {
        const undoRes = await window.versionmaker.undoMiscAsset(state.selectedVersion.id, folder, g.id);
        if (undoRes.ok) {
          setStatus(statusEl, 'Reverted \u2713', 'ok');
          loadMiscPreview(folder, g, miscPreviewId(folder, g.id));
        } else {
          setStatus(statusEl, undoRes.error || 'Could not undo.', 'err');
        }
      }
    );
    loadMiscPreview(folder, g, miscPreviewId(folder, g.id));
  } else {
    setStatus(statusEl, res.error || 'Failed to replace.', 'err');
  }
}

init();