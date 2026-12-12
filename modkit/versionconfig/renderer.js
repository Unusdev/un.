const state = {
  navStack: ['versions'],
  versions: [],
  selectedVersion: null,
  versionDetail: null,
  currentPoloIndex: null,
  hvtSegments: [],
  hvtFonts: [],
};

let hasWarnedBeatRemoval = false;

const els = {
  backBtn: document.getElementById('backBtn'),
  screens: {
    versions: document.getElementById('screen-versions'),
    orbit: document.getElementById('screen-orbit'),
    polos: document.getElementById('screen-polos'),
    poloEditor: document.getElementById('screen-polo-editor'),
    misc: document.getElementById('screen-misc'),
    config: document.getElementById('screen-config'),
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

  editorLoopStepper: document.getElementById('editorLoopStepper'),
  editorLoopStatus: document.getElementById('editorLoopStatus'),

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
  hvtSegments: document.getElementById('hvtSegments'),
  hvtAddSegmentBtn: document.getElementById('hvtAddSegmentBtn'),
  hvtPreview: document.getElementById('hvtPreview'),
  hvtSaveBtn: document.getElementById('hvtSaveBtn'),
  hvtStatus: document.getElementById('hvtStatus'),
  appIconPreview: document.getElementById('appIconPreview'),
  appIconMeta: document.getElementById('appIconMeta'),
  appIconReplaceBtn: document.getElementById('appIconReplaceBtn'),
  appIconStatus: document.getElementById('appIconStatus'),

  configVersionLabel: document.getElementById('configVersionLabel'),
  configIdentityFields: document.getElementById('configIdentityFields'),
  configTimingFields: document.getElementById('configTimingFields'),
  configColorFields: document.getElementById('configColorFields'),
  configRosterFields: document.getElementById('configRosterFields'),
  configBonusFields: document.getElementById('configBonusFields'),
};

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

function stripHash(v) {
  return String(v || '').replace(/^#/, '');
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
}
els.backBtn.addEventListener('click', goBack);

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
    addVersionActions(card, v);
    els.versionGrid.appendChild(card);
  });
}

document.getElementById('addVersionBtn').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const statusEl = document.getElementById('addVersionStatus');
  btn.disabled = true;
  setStatus(statusEl, 'Adding\u2026');
  try {
    const res = await window.versionmaker.addVersion();
    if (!res.ok) {
      setStatus(statusEl, res.error || 'Failed to add version.', 'err');
      return;
    }
    state.versions = await window.versionmaker.listVersions();
    renderVersionList();
    setStatus(statusEl, 'Added Version ' + res.number + ' \u2713', 'ok');
  } catch (err) {
    setStatus(statusEl, String(err.message || err), 'err');
  } finally {
    btn.disabled = false;
  }
});

function addVersionActions(card, v) {
  const row = document.createElement('div');
  row.className = 'beats-btn-row version-actions';
  row.innerHTML = '<button class="btn btn-ghost">Gather Version</button>'
    + '<button class="btn btn-ghost">Delete</button>';
  row.addEventListener('click', (e) => e.stopPropagation()); // don't open the version
  card.appendChild(row);

  const [gatherBtn, deleteBtn] = row.querySelectorAll('button');
  const statusEl = document.getElementById('addVersionStatus');

  gatherBtn.addEventListener('click', async () => {
    gatherBtn.disabled = true;
    setStatus(statusEl, 'Copying\u2026');
    const res = await window.versionmaker.gatherVersion(v.id);
    gatherBtn.disabled = false;
    if (res.ok) setStatus(statusEl, 'Saved to Downloads/' + res.name + ' \u2713', 'ok');
    else setStatus(statusEl, res.error || 'Failed to gather.', 'err');
  });

  deleteBtn.addEventListener('click', async () => {
    deleteBtn.disabled = true;
    const res = await window.versionmaker.deleteVersion(v.id);
    deleteBtn.disabled = false;
    if (res.canceled) return;
    if (!res.ok) {
      setStatus(statusEl, res.error || 'Failed to delete.', 'err');
      return;
    }
    state.versions = await window.versionmaker.listVersions();
    renderVersionList();
    setStatus(statusEl, v.label + ' moved to Trash \u2713', 'ok');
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
els.orbitIcons.config.addEventListener('click', () => openConfig());


function renderPolosGrid() {
  els.polosVersionLabel.textContent = state.selectedVersion.label;
  els.polosGrid.innerHTML = '';
  state.versionDetail.polos.forEach((p) => {
    const tile = document.createElement('div');
    tile.className = 'polo-tile';
    tile.innerHTML = `
      <div class="polo-tile-swatch" style="background:#${stripHash(p.color)}"></div>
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

  applyLoopsToEditorUI(p.uniqsnd);
  setStatus(els.editorLoopStatus, '');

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
  const full = to6Digit(`#${stripHash(hex)}`);
  els.editorColorPicker.value = full.toLowerCase();
  els.editorColorHex.value = stripHash(hex).toUpperCase();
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

function applyLoopsToEditorUI(uniqsnd) {
  const loops = uniqsnd ? 1 : 2;
  els.editorLoopStepper.querySelectorAll('.loop-step-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.loops) === loops);
  });
}
els.editorLoopStepper.querySelectorAll('.loop-step-btn').forEach((btn) => {
  btn.addEventListener('click', () => commitLoops(Number(btn.dataset.loops)));
});

async function commitLoops(loops) {
  const p = state.versionDetail.polos[state.currentPoloIndex];
  if ((p.uniqsnd ? 1 : 2) === loops) return;

  setStatus(els.editorLoopStatus, 'Saving\u2026');
  const res = await window.versionmaker.setPoloLoops(state.selectedVersion.id, state.currentPoloIndex, loops);
  if (res.ok) {
    p.uniqsnd = res.uniqsnd;
    applyLoopsToEditorUI(p.uniqsnd);
    setStatus(els.editorLoopStatus, 'Saved \u2713', 'ok');
    renderSoundSlots(p);
  } else {
    setStatus(els.editorLoopStatus, res.error || 'Failed to save.', 'err');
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
  setStatus(els.miscStatus, 'Loading\u2026');

  const res = await window.versionmaker.listMisc(state.selectedVersion.id);
  if (!res.ok) {
    setStatus(els.miscStatus, res.error || 'Failed to load misc assets.', 'err');
    return;
  }
  setStatus(els.miscStatus, '');

  renderMiscGroup('img', els.miscImgGrid, res.groups.img);
  renderMiscGroup('splash', els.miscSplashGrid, res.groups.splash);

  loadHomeVersionText();
  loadAppIcon();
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

async function loadHomeVersionText() {
  const [fonts, textRes] = await Promise.all([
    window.versionmaker.listFonts(),
    window.versionmaker.getHomeVersionText(state.selectedVersion.id),
  ]);
  state.hvtFonts = Array.isArray(fonts) ? fonts : [];
  state.hvtSegments = (textRes && textRes.ok && textRes.segments.length)
    ? textRes.segments
    : [{ text: '', color: 'FFFFFF', bold: false, italic: false, font: '' }];
  setStatus(els.hvtStatus, '');
  renderHvtSegments();
  renderHvtPreview();
}

function renderHvtSegments() {
  els.hvtSegments.innerHTML = '';
  state.hvtSegments.forEach((seg, i) => {
    const row = document.createElement('div');
    row.className = 'hvt-segment-row';
    const fontOptions = ['<option value="">System Default</option>']
      .concat(state.hvtFonts.map((f) => `<option value="${f}"${seg.font === f ? ' selected' : ''}>${f}</option>`))
      .join('');
    row.innerHTML = `
      <input type="text" class="config-input hvt-text-input" placeholder="Text" value="${(seg.text || '').replace(/"/g, '&quot;')}">
      <select class="config-input hvt-font-select">${fontOptions}</select>
      <button type="button" class="hvt-style-btn hvt-bold-btn${seg.bold ? ' active' : ''}" title="Bold"><b>B</b></button>
      <button type="button" class="hvt-style-btn hvt-italic-btn${seg.italic ? ' active' : ''}" title="Italic"><i>I</i></button>
      <input type="color" class="hvt-color-picker" value="#${seg.color.toLowerCase()}">
      <div class="hex-field hvt-hex-field">
        <span class="hex-prefix">#</span>
        <input type="text" class="hvt-color-hex" maxlength="6" value="${seg.color.toUpperCase()}" spellcheck="false" autocomplete="off">
      </div>
      <button type="button" class="btn btn-ghost hvt-remove-btn"${state.hvtSegments.length <= 1 ? ' disabled' : ''}>&times;</button>
    `;
    els.hvtSegments.appendChild(row);

    row.querySelector('.hvt-text-input').addEventListener('input', (e) => {
      state.hvtSegments[i].text = e.target.value;
      renderHvtPreview();
    });
    row.querySelector('.hvt-font-select').addEventListener('change', (e) => {
      state.hvtSegments[i].font = e.target.value;
      renderHvtPreview();
    });
    row.querySelector('.hvt-bold-btn').addEventListener('click', (e) => {
      state.hvtSegments[i].bold = !state.hvtSegments[i].bold;
      e.currentTarget.classList.toggle('active', state.hvtSegments[i].bold);
      renderHvtPreview();
    });
    row.querySelector('.hvt-italic-btn').addEventListener('click', (e) => {
      state.hvtSegments[i].italic = !state.hvtSegments[i].italic;
      e.currentTarget.classList.toggle('active', state.hvtSegments[i].italic);
      renderHvtPreview();
    });
    const colorPicker = row.querySelector('.hvt-color-picker');
    const colorHex = row.querySelector('.hvt-color-hex');
    colorPicker.addEventListener('input', () => {
      colorHex.value = colorPicker.value.replace('#', '').toUpperCase();
      state.hvtSegments[i].color = colorHex.value;
      renderHvtPreview();
    });
    colorHex.addEventListener('input', () => {
      const raw = colorHex.value.trim().replace('#', '').toUpperCase();
      if (/^[0-9A-F]{6}$/.test(raw)) {
        colorHex.classList.remove('invalid');
        colorPicker.value = `#${raw.toLowerCase()}`;
        state.hvtSegments[i].color = raw;
        renderHvtPreview();
      } else {
        colorHex.classList.add('invalid');
      }
    });
    row.querySelector('.hvt-remove-btn').addEventListener('click', () => {
      if (state.hvtSegments.length <= 1) return;
      state.hvtSegments.splice(i, 1);
      renderHvtSegments();
      renderHvtPreview();
    });
  });
}

function renderHvtPreview() {
  els.hvtPreview.innerHTML = '';
  state.hvtSegments.forEach((seg) => {
    const span = document.createElement('span');
    span.textContent = seg.text;
    span.style.color = `#${seg.color}`;
    if (seg.bold) span.style.fontWeight = '800';
    if (seg.italic) span.style.fontStyle = 'italic';
    if (seg.font) span.style.fontFamily = `"${seg.font}", sans-serif`;
    els.hvtPreview.appendChild(span);
  });
}

async function loadAppIcon() {
  setStatus(els.appIconStatus, '');
  els.appIconMeta.textContent = '';
  els.appIconPreview.removeAttribute('src');
  const res = await window.versionmaker.getAppIcon(state.selectedVersion.id);
  if (res.ok) {
    els.appIconPreview.src = res.dataUrl;
    els.appIconMeta.textContent = `${res.width} \u00d7 ${res.height}`;
  } else {
    els.appIconMeta.textContent = res.error || 'No icon found.';
  }
}

els.appIconReplaceBtn.addEventListener('click', async () => {
  setStatus(els.appIconStatus, '');
  els.appIconReplaceBtn.disabled = true;
  const res = await window.versionmaker.replaceAppIcon(state.selectedVersion.id);
  els.appIconReplaceBtn.disabled = false;

  if (res.canceled) return;
  if (res.ok) {
    els.appIconPreview.src = res.dataUrl;
    els.appIconMeta.textContent = `${res.width} \u00d7 ${res.height}`;
    setStatusWithUndo(els.appIconStatus, 'Replaced \u2713 (scaled to fit)', 'ok', async () => {
      const undoRes = await window.versionmaker.undoAppIcon(state.selectedVersion.id);
      if (undoRes.ok) {
        setStatus(els.appIconStatus, 'Reverted \u2713', 'ok');
        loadAppIcon();
      } else {
        setStatus(els.appIconStatus, undoRes.error || 'Could not undo.', 'err');
      }
    });
  } else {
    setStatus(els.appIconStatus, res.error || 'Failed to replace.', 'err');
  }
});

els.hvtAddSegmentBtn.addEventListener('click', () => {
  state.hvtSegments.push({ text: '', color: 'FFFFFF', bold: false, italic: false, font: '' });
  renderHvtSegments();
  renderHvtPreview();
});

els.hvtSaveBtn.addEventListener('click', async () => {
  setStatus(els.hvtStatus, 'Saving\u2026');
  els.hvtSaveBtn.disabled = true;
  const res = await window.versionmaker.setHomeVersionText(state.selectedVersion.id, state.hvtSegments);
  els.hvtSaveBtn.disabled = false;
  if (res.ok) {
    state.hvtSegments = res.segments;
    renderHvtSegments();
    renderHvtPreview();
    setStatus(els.hvtStatus, 'Saved \u2713', 'ok');
  } else {
    setStatus(els.hvtStatus, res.error || 'Failed to save.', 'err');
  }
});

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

const CONFIG_TEXT_FIELDS = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'version', label: 'Version', type: 'text' },
  { key: 'date', label: 'Date', type: 'text' },
];
const TIMING_FPS = 24;
const TIMING_LOOPS = 2;

function renderTimingConverter(container, meta) {
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="config-field">
      <label class="config-field-label">Total Frames<span class="config-field-hint">frames</span></label>
      <input type="number" class="config-input timing-frames-input" step="1" min="1" autocomplete="off">
      <span class="status timing-frames-status"></span>
    </div>
    <div class="config-field">
      <label class="config-field-label">Loop Time<span class="config-field-hint">ms</span></label>
      <input type="number" class="config-input timing-looptime-input" step="1" min="1" autocomplete="off">
      <span class="status timing-looptime-status"></span>
    </div>
    <p class="timing-note">Linked at ${TIMING_FPS} FPS \u00d7 ${TIMING_LOOPS} loops \u2014 editing one recalculates and saves the other.</p>
  `;
  container.appendChild(wrap);

  const framesInput = wrap.querySelector('.timing-frames-input');
  const looptimeInput = wrap.querySelector('.timing-looptime-input');
  const framesStatus = wrap.querySelector('.timing-frames-status');
  const looptimeStatus = wrap.querySelector('.timing-looptime-status');

  let currentFrames = meta.totalframe;
  let currentLooptime = meta.looptime;
  framesInput.value = currentFrames;
  looptimeInput.value = currentLooptime;

  async function saveField(key, value, statusEl) {
    const res = await window.versionmaker.setConfigField(state.selectedVersion.id, key, value);
    if (res.ok) {
      state.versionDetail.meta[key] = res.value;
      setStatus(statusEl, 'Saved \u2713', 'ok');
      return res.value;
    }
    setStatus(statusEl, res.error || 'Failed to save.', 'err');
    return null;
  }

  async function commitFrames() {
    const n = Math.round(Number(framesInput.value));
    if (!Number.isFinite(n) || n < 1 || n === currentFrames) { framesInput.value = currentFrames; return; }
    setStatus(framesStatus, 'Saving\u2026');
    setStatus(looptimeStatus, 'Saving\u2026');

    const savedFrames = await saveField('totalframe', n, framesStatus);
    if (savedFrames === null) { framesInput.value = currentFrames; setStatus(looptimeStatus, ''); return; }
    currentFrames = savedFrames;
    framesInput.value = currentFrames;

    const perLoopFrames = currentFrames / TIMING_LOOPS;
    const ms = Math.round((perLoopFrames / TIMING_FPS) * 1000);
    const savedMs = await saveField('looptime', ms, looptimeStatus);
    if (savedMs !== null) { currentLooptime = savedMs; looptimeInput.value = currentLooptime; }
  }

  async function commitLooptime() {
    const n = Math.round(Number(looptimeInput.value));
    if (!Number.isFinite(n) || n < 1 || n === currentLooptime) { looptimeInput.value = currentLooptime; return; }
    setStatus(looptimeStatus, 'Saving\u2026');
    setStatus(framesStatus, 'Saving\u2026');

    const savedMs = await saveField('looptime', n, looptimeStatus);
    if (savedMs === null) { looptimeInput.value = currentLooptime; setStatus(framesStatus, ''); return; }
    currentLooptime = savedMs;
    looptimeInput.value = currentLooptime;

    const seconds = currentLooptime / 1000;
    const frames = Math.round(seconds * TIMING_FPS * TIMING_LOOPS);
    const savedFrames = await saveField('totalframe', frames, framesStatus);
    if (savedFrames !== null) { currentFrames = savedFrames; framesInput.value = currentFrames; }
  }

  framesInput.addEventListener('blur', commitFrames);
  framesInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') framesInput.blur(); });
  looptimeInput.addEventListener('blur', commitLooptime);
  looptimeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') looptimeInput.blur(); });
}
const CONFIG_COLOR_FIELDS = [
  { key: 'colBck', label: 'Background' },
  { key: 'col0', label: 'Color 0' },
  { key: 'col1', label: 'Color 1' },
  { key: 'col2', label: 'Color 2' },
  { key: 'col3', label: 'Color 3' },
  { key: 'col4', label: 'Color 4' },
];

async function openConfig() {
  await loadVersionDetail();
  if (!state.versionDetail) {
    alert("Couldn't read this version's app.js. Check that it's valid JavaScript.");
    return;
  }
  goTo('config');
  els.configVersionLabel.textContent = state.selectedVersion.label;
  renderConfigScreen();
}

function renderConfigScreen() {
  const meta = state.versionDetail.meta;

  els.configIdentityFields.innerHTML = '';
  CONFIG_TEXT_FIELDS.forEach((f) => renderTextConfigField(els.configIdentityFields, f, meta[f.key]));

  renderTimingConverter(els.configTimingFields, meta);

  els.configColorFields.innerHTML = '';
  CONFIG_COLOR_FIELDS.forEach((f) => renderColorConfigField(els.configColorFields, f, meta[f.key]));

  els.configRosterFields.innerHTML = '';
  renderTextConfigField(
    els.configRosterFields,
    { key: 'nbpolo', label: 'Number Of Polos', hint: 'default 7', type: 'number', min: 1 },
    meta.nbpolo
  );
  renderBeatsRow(els.configRosterFields, meta.nbBeatsActual);

  renderBonusSection(els.configBonusFields, meta);

  renderPictoRowsSection(els.configRosterFields, meta);
}

function renderBeatsRow(container, count) {
  const row = document.createElement('div');
  row.className = 'config-readonly';
  row.innerHTML = `
    <span class="config-readonly-label">Number Of Beats</span>
    <span class="config-readonly-value"></span>
    <span class="config-readonly-note">Removing only unlists the last polo from the game \u2014 its files stay on disk untouched, and it can come back later.</span>
    <div class="beats-btn-row">
      <button class="btn btn-ghost remove-beat-btn">Remove Last</button>
      <button class="btn btn-ghost add-beat-btn">Add Beat</button>
    </div>
    <span class="status"></span>
  `;
  container.appendChild(row);

  const valueEl = row.querySelector('.config-readonly-value');
  const addBtn = row.querySelector('.add-beat-btn');
  const removeBtn = row.querySelector('.remove-beat-btn');
  const statusEl = row.querySelector('.status');
  let currentCount = count;
  valueEl.textContent = currentCount;
  removeBtn.disabled = currentCount <= 0;

  addBtn.addEventListener('click', async () => {
    addBtn.disabled = true;
    setStatus(statusEl, 'Adding\u2026');
    const res = await window.versionmaker.addBeat(state.selectedVersion.id);
    if (res.ok) {
      currentCount += 1;
      valueEl.textContent = currentCount;
      removeBtn.disabled = currentCount <= 0;
      setStatus(
        statusEl,
        res.restored
          ? `Restored "${res.displayName}" \u2014 its existing files were reused as-is, nothing was overwritten.`
          : `Added "${res.displayName}" \u2014 open it from Polos to finish setting it up.`,
        'ok'
      );
      await loadVersionDetail();
    } else {
      setStatus(statusEl, res.error || 'Failed to add.', 'err');
    }
    addBtn.disabled = false;
  });

  removeBtn.addEventListener('click', async () => {
    if (currentCount <= 0) return;
    if (!hasWarnedBeatRemoval) {
      const proceed = confirm(
        "Remove the last polo from the game? Its files stay on disk exactly as they are \u2014 only the reference in app.js is removed.\n\nThis won't ask again this session."
      );
      if (!proceed) return;
      hasWarnedBeatRemoval = true;
    }
    removeBtn.disabled = true;
    setStatus(statusEl, 'Removing\u2026');
    const res = await window.versionmaker.removeBeat(state.selectedVersion.id);
    if (res.ok) {
      currentCount -= 1;
      valueEl.textContent = currentCount;
      setStatus(statusEl, `Removed "${res.displayName}" from the game \u2014 its files are untouched.`, 'ok');
      await loadVersionDetail();
    } else {
      setStatus(statusEl, res.error || 'Failed to remove.', 'err');
    }
    removeBtn.disabled = currentCount <= 0;
  });
}

async function renderBonusSection(container, meta) {
  container.innerHTML = '<span class="status">Checking bonus files\u2026</span>';

  const ensureRes = await window.versionmaker.ensureBonusFiles(state.selectedVersion.id);
  await loadVersionDetail();
  const freshMeta = state.versionDetail.meta;
  const bonuses = state.versionDetail.bonuses || [];

  container.innerHTML = '';

  const stepperRow = document.createElement('div');
  stepperRow.className = 'config-field';
  stepperRow.innerHTML = `
    <label class="config-field-label">How Many Bonuses<span class="config-field-hint">max 3</span></label>
    <div class="bonus-stepper"></div>
    <span class="status"></span>
  `;
  container.appendChild(stepperRow);
  const stepper = stepperRow.querySelector('.bonus-stepper');
  const stepperStatus = stepperRow.querySelector('.status');

  [0, 1, 2, 3].forEach((n) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bonus-step-btn' + (n === freshMeta.nbBonusesActual ? ' active' : '');
    btn.textContent = n;
    btn.addEventListener('click', async () => {
      if (n === freshMeta.nbBonusesActual) return;
      setStatus(stepperStatus, 'Saving\u2026');
      const res = await window.versionmaker.setBonusCount(state.selectedVersion.id, n);
      if (res.ok) {
        await renderBonusSection(container, meta);
      } else {
        setStatus(stepperStatus, res.error || 'Failed to save.', 'err');
      }
    });
    stepper.appendChild(btn);
  });

  if (ensureRes.ok && ensureRes.created && ensureRes.created.length) {
    const note = document.createElement('p');
    note.className = 'status ok';
    note.textContent = `Created ${ensureRes.created.length} missing placeholder file(s) below \u2014 replace them when you're ready.`;
    container.appendChild(note);
  }

  const filesWrap = document.createElement('div');
  filesWrap.className = 'bonus-files-list';
  bonuses.forEach((b) => renderBonusFileCard(filesWrap, b));
  container.appendChild(filesWrap);

  renderTextConfigField(
    container,
    { key: 'nbloopbonus', label: 'Loops Before It Ends', hint: 'This calculates how long the bonus would be by using the runtime, for example if the looptime is 5 seconds and you set it to 3, it multiplies it and gives the bonus runtime to 15 seconds! ', type: 'number', min: 1, max: 3 },
    freshMeta.nbloopbonus
  );
}

function renderPictoRowsSection(container, meta) {
  const totalBeats = meta.nbBeatsActual;
  let rows = Array.isArray(meta.pictoRows) && meta.pictoRows.length ? meta.pictoRows.slice() : [Math.min(10, totalBeats)];

  const wrap = document.createElement('div');
  wrap.className = 'editor-card editor-card-wide';
  wrap.innerHTML = `
    <h3>Picto Rows</h3>
    <div class="picto-rows-list"></div>
    <div class="beats-btn-row">
      <button class="btn btn-ghost picto-row-add-btn">Add Row</button>
      <button class="btn btn-ghost picto-row-remove-btn">Remove Row</button>
    </div>
    <div class="picto-rows-preview"></div>
    <span class="status"></span>
    <button class="btn btn-primary picto-row-save-btn" style="margin-top:10px;">Save</button>
  `;
  container.appendChild(wrap);

  const listEl = wrap.querySelector('.picto-rows-list');
  const previewEl = wrap.querySelector('.picto-rows-preview');
  const statusEl = wrap.querySelector('.status');

  function renderRowsList() {
    listEl.innerHTML = '';
    rows.forEach((count, i) => {
      const row = document.createElement('div');
      row.className = 'picto-row-item';
      row.innerHTML = `
        <span class="picto-row-label">Row ${i + 1}</span>
        <input type="number" class="config-input picto-row-input" min="1" value="${count}">
        <span class="picto-row-beats-hint">beats</span>
      `;
      listEl.appendChild(row);
      row.querySelector('.picto-row-input').addEventListener('change', (e) => {
        rows[i] = Math.max(1, Math.round(Number(e.target.value)) || 1);
        e.target.value = rows[i];
        renderPreview();
      });
    });
    wrap.querySelector('.picto-row-remove-btn').disabled = rows.length <= 1;
  }

  function renderPreview() {
    previewEl.innerHTML = '';
    let cursor = 0;
    rows.forEach((count) => {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'picto-preview-row';
      for (let i = 0; i < count; i++, cursor++) {
        const dot = document.createElement('span');
        dot.className = 'picto-preview-dot' + (cursor >= totalBeats ? ' overflow' : '');
        rowDiv.appendChild(dot);
      }
      previewEl.appendChild(rowDiv);
    });
    if (cursor < totalBeats) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'picto-preview-row unassigned';
      for (let i = cursor; i < totalBeats; i++) {
        const dot = document.createElement('span');
        dot.className = 'picto-preview-dot unassigned';
        rowDiv.appendChild(dot);
      }
      previewEl.appendChild(rowDiv);
    }
    const assigned = rows.reduce((a, b) => a + b, 0);
    setStatus(statusEl,
      assigned === totalBeats ? `All ${totalBeats} beats assigned \u2713`
      : assigned < totalBeats ? `${totalBeats - assigned} beat(s) will overflow into an extra row.`
      : `Assigned ${assigned - totalBeats} more than exist (${totalBeats} total).`,
      assigned === totalBeats ? 'ok' : null
    );
  }

  wrap.querySelector('.picto-row-add-btn').addEventListener('click', () => {
    rows.push(1);
    renderRowsList(); renderPreview();
  });
  wrap.querySelector('.picto-row-remove-btn').addEventListener('click', () => {
    if (rows.length > 1) { rows.pop(); renderRowsList(); renderPreview(); }
  });
  wrap.querySelector('.picto-row-save-btn').addEventListener('click', async () => {
    setStatus(statusEl, 'Saving\u2026');
    const res = await window.versionmaker.setConfigField(state.selectedVersion.id, 'pictoRows', rows);
    if (res.ok) { setStatus(statusEl, 'Saved \u2713', 'ok'); meta.pictoRows = res.value; }
    else setStatus(statusEl, res.error || 'Failed to save.', 'err');
  });

  renderRowsList();
  renderPreview();
}

function renderBonusFileCard(container, b) {
  const card = document.createElement('div');
  card.className = 'bonus-file-card';
  card.innerHTML = `
    <div class="bonus-file-card-title">${b.name}</div>
    <div class="bonus-file-rows"></div>
  `;
  container.appendChild(card);
  const rows = card.querySelector('.bonus-file-rows');

  [
    { kind: 'video', label: 'Video', has: b.files.hasVideo },
    { kind: 'sound', label: 'Sound', has: b.files.hasSound },
  ].forEach(({ kind, label, has }) => {
    const row = document.createElement('div');
    row.className = 'bonus-file-row';
    row.innerHTML = `
      <span class="bonus-file-label">${label}</span>
      <span class="bonus-file-state ${has ? 'has' : 'missing'}">${has ? 'Present' : 'Blank'}</span>
      <button class="btn btn-ghost bonus-file-replace-btn">Replace&hellip;</button>
      <span class="status"></span>
    `;
    rows.appendChild(row);
    const statusEl = row.querySelector('.status');
    const stateEl = row.querySelector('.bonus-file-state');

    row.querySelector('.bonus-file-replace-btn').addEventListener('click', async () => {
      setStatus(statusEl, '');
      const res = await window.versionmaker.replaceBonusFile(state.selectedVersion.id, b.index, kind);
      if (res.canceled) return;
      if (res.ok) {
        stateEl.textContent = 'Present';
        stateEl.classList.remove('missing');
        stateEl.classList.add('has');
        setStatusWithUndo(statusEl, 'Replaced \u2713', 'ok', async () => {
          const undoRes = await window.versionmaker.undoBonusFile(state.selectedVersion.id, b.index, kind);
          if (undoRes.ok) {
            setStatus(statusEl, 'Reverted \u2713', 'ok');
          } else {
            setStatus(statusEl, undoRes.error || 'Could not undo.', 'err');
          }
        });
      } else {
        setStatus(statusEl, res.error || 'Failed to replace.', 'err');
      }
    });
  });
}

function renderTextConfigField(container, field, initialValue) {
  const row = document.createElement('div');
  row.className = 'config-field';
  const numAttrs = field.type === 'number'
    ? `step="1"${field.min !== undefined ? ` min="${field.min}"` : ''}${field.max !== undefined ? ` max="${field.max}"` : ''}`
    : '';
  row.innerHTML = `
    <label class="config-field-label">${field.label}${field.hint ? `<span class="config-field-hint">${field.hint}</span>` : ''}</label>
    <input type="${field.type === 'number' ? 'number' : 'text'}" class="config-input" ${numAttrs} autocomplete="off" spellcheck="false">
    <span class="status"></span>
  `;
  container.appendChild(row);

  const input = row.querySelector('.config-input');
  const statusEl = row.querySelector('.status');
  let currentValue = initialValue;
  input.value = currentValue;

  const commit = async () => {
    if (String(input.value) === String(currentValue)) return;
    setStatus(statusEl, 'Saving\u2026');
    const res = await window.versionmaker.setConfigField(state.selectedVersion.id, field.key, input.value);
    if (res.ok) {
      currentValue = res.value;
      input.value = currentValue;
      state.versionDetail.meta[field.key] = currentValue;
      setStatus(statusEl, 'Saved \u2713', 'ok');
    } else {
      setStatus(statusEl, res.error || 'Failed to save.', 'err');
      input.value = currentValue;
    }
  };

  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur();
  });
}

function renderReadonlyConfigRow(container, label, value, note) {
  const row = document.createElement('div');
  row.className = 'config-readonly';
  row.innerHTML = `
    <span class="config-readonly-label">${label}</span>
    <span class="config-readonly-value">${value}</span>
    ${note ? `<span class="config-readonly-note">${note}</span>` : ''}
  `;
  container.appendChild(row);
}

function renderColorConfigField(container, field, initialHex) {
  const wrap = document.createElement('div');
  wrap.className = 'config-color-field';
  wrap.innerHTML = `
    <label class="config-field-label">${field.label}</label>
    <div class="color-row">
      <span class="swatch-preview"></span>
      <input type="color" class="config-color-picker">
      <div class="hex-field">
        <span class="hex-prefix">#</span>
        <input type="text" class="config-color-hex" maxlength="6" spellcheck="false" autocomplete="off">
      </div>
    </div>
    <span class="status"></span>
  `;
  container.appendChild(wrap);

  const swatch = wrap.querySelector('.swatch-preview');
  const picker = wrap.querySelector('.config-color-picker');
  const hexInput = wrap.querySelector('.config-color-hex');
  const statusEl = wrap.querySelector('.status');

  const applyHex = (hex) => {
    const full = to6Digit(`#${stripHash(hex)}`);
    picker.value = full.toLowerCase();
    hexInput.value = stripHash(full).toUpperCase();
    hexInput.classList.remove('invalid');
    swatch.style.background = full.toLowerCase();
  };
  applyHex(initialHex || '#000000');

  picker.addEventListener('input', () => {
    hexInput.value = picker.value.replace('#', '').toUpperCase();
  });
  picker.addEventListener('change', () => commitColorConfigField(field.key, picker.value, statusEl, applyHex));

  hexInput.addEventListener('input', () => {
    const raw = hexInput.value.trim().replace('#', '');
    const valid = /^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/.test(raw);
    hexInput.classList.toggle('invalid', raw.length > 0 && !valid);
    if (valid) swatch.style.background = to6Digit(`#${raw}`).toLowerCase();
  });
  hexInput.addEventListener('change', () => {
    const raw = hexInput.value.trim().replace('#', '');
    if (/^[0-9A-Fa-f]{6}$/.test(raw)) {
      commitColorConfigField(field.key, `#${raw}`, statusEl, applyHex);
    } else if (/^[0-9A-Fa-f]{3}$/.test(raw)) {
      commitColorConfigField(field.key, to6Digit(`#${raw}`), statusEl, applyHex);
    } else {
      setStatus(statusEl, 'Enter a valid hex color.', 'err');
    }
  });
}

async function commitColorConfigField(key, hexWithHash, statusEl, applyHex) {
  setStatus(statusEl, 'Saving\u2026');
  const res = await window.versionmaker.setConfigField(state.selectedVersion.id, key, hexWithHash);
  if (res.ok) {
    setStatus(statusEl, 'Saved \u2713', 'ok');
    applyHex(res.value);
    state.versionDetail.meta[key] = res.value;
  } else {
    setStatus(statusEl, res.error || 'Failed to save.', 'err');
  }
}

init();