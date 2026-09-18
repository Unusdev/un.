let spriteImg = null;
let spriteFilePath = null;
let sourceJsonPath = null;

let character = {
  animeName: 'Name Here',
  percentageMax: 0.2,
  width: 164,
  height: 380,
  headHeight: 223,
  bodyX: 164,
  bodyY: 0,
  hdSprite: false
};

let totalFrames = 60;
let pxPerFrame = 12;

let tracks = {
  sprite: [{ frame: 0, x: 0, y: 0 }],
  xy: [{ frame: 0, offsetX: 0, offsetY: 0, ease: 'none' }]
};

let selection = {
  sprite: { indices: new Set(), primary: -1 },
  xy: { indices: new Set(), primary: -1 }
};

let activeTrack = 'xy';

let keyClipboard = null;
let playheadFrame = 0;
let playing = false;
let rafId = null;
let playStartPerf = null;
let playStartFrame = 0;
let zoomLevel = 1;
let scrubbing = false;

let marquee = null;
let gizmoDrag = null;

let audioEl = null;
let audioBuffer = null;
let audioCtx = null;
let audioFilePath = null;

let libraryFrames = [];
let selectedLibraryIndex = -1;

const sheetCanvas = document.getElementById('sheetCanvas');
const sheetCtx = sheetCanvas.getContext('2d');
const sliceOverlayCanvas = document.getElementById('sliceOverlayCanvas');
const sliceOverlayCtx = sliceOverlayCanvas.getContext('2d');
const statusBar = document.getElementById('statusBar');

const animeNameInput = document.getElementById('animeName');
const frameWidthInput = document.getElementById('frameWidth');
const frameHeightInput = document.getElementById('frameHeight');
const headHeightInput = document.getElementById('headHeight');
const percentageMaxInput = document.getElementById('percentageMax');
const totalFramesInput = document.getElementById('totalFramesInput');
const timelineZoomInput = document.getElementById('timelineZoomInput');
const timelineZoomLabel = document.getElementById('timelineZoomLabel');

const bodyXInput = document.getElementById('bodyX');
const bodyYInput = document.getElementById('bodyY');
const hdSpriteInput = document.getElementById('hdSprite');

const propOffsetXInput = document.getElementById('propOffsetX');
const propOffsetYInput = document.getElementById('propOffsetY');
const propEaseInput = document.getElementById('propEase');
const selectedSpriteLabel = document.getElementById('selectedSpriteLabel');
const selectedXyLabel = document.getElementById('selectedXyLabel');
const spriteKfFrameLabel = document.getElementById('spriteKfFrameLabel');
const xyKfFrameLabel = document.getElementById('xyKfFrameLabel');
const imageReplacerBox = document.getElementById('imageReplacerBox');
const imageReplacerCanvas = document.getElementById('imageReplacerCanvas');
const spriteKfXInput = document.getElementById('spriteKfX');
const spriteKfYInput = document.getElementById('spriteKfY');

let keyframeDrag = null;

let undoStack = [];
let redoStack = [];

const spriteKfEmpty = document.getElementById('spriteKfEmpty');
const spriteKfFields = document.getElementById('spriteKfFields');
const xyKfEmpty = document.getElementById('xyKfEmpty');
const xyKfFields = document.getElementById('xyKfFields');

const laneSprite = document.getElementById('laneSprite');
const laneXy = document.getElementById('laneXy');
const laneAudio = document.getElementById('laneAudio');
const trackLabelSprite = document.getElementById('trackLabelSprite');
const trackLabelXy = document.getElementById('trackLabelXy');
const timelineRuler = document.getElementById('timelineRuler');
const waveformCanvas = document.getElementById('waveformCanvas');

const previewCanvas = document.getElementById('previewCanvas');
const previewCtx = previewCanvas.getContext('2d');
const previewWrap = document.getElementById('previewWrap');
const fpsInput = document.getElementById('fpsInput');
const playPauseBtn = document.getElementById('playPauseBtn');

const audioFileLabel = document.getElementById('audioFileLabel');
const audioVolumeInput = document.getElementById('audioVolume');
const clearAudioBtn = document.getElementById('clearAudioBtn');
const updateJsonBtn = document.getElementById('updateJsonBtn');

const filePickerOverlay = document.getElementById('filePickerOverlay');
const filePickerCard = document.getElementById('filePickerCard');
const filePickerTitle = document.getElementById('filePickerTitle');
const filePickerGrid = document.getElementById('filePickerGrid');
const filePicker404 = document.getElementById('filePicker404');
const filePicker404Text = document.getElementById('filePicker404Text');
const filePickerPath = document.getElementById('filePickerPath');
const filePickerClose = document.getElementById('filePickerClose');
const filePickerFallback = document.getElementById('filePickerFallback');
let filePickerMode = null;

const isMac = /Mac|iPod|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
const modKeyLabel = isMac ? 'Cmd' : 'Ctrl';

function isModKey(e) { return e.ctrlKey || e.metaKey; }

const HEAD_OFFSET_CORRECTION_X = 9;
const HEAD_OFFSET_CORRECTION_Y = 27;

function setStatus(msg) { statusBar.textContent = msg; }

function getHdScale() {
  return hdSpriteInput.checked ? 2 : 1;
}

function refreshUpdateJsonBtn() {
  updateJsonBtn.disabled = !sourceJsonPath;
  updateJsonBtn.title = sourceJsonPath
    ? `Overwrite ${sourceJsonPath} directly with the current animation — no dialog.`
    : 'Open or save a JSON file first, then this will overwrite it directly.';
}

function getFps() {
  const v = Number(fpsInput.value);
  return (Number.isFinite(v) && v > 0) ? v : 24;
}

function syncCharacterFromInputs() {
  character.animeName = animeNameInput.value;
  character.width = Number(frameWidthInput.value);
  character.height = Number(frameHeightInput.value);
  character.headHeight = Number(headHeightInput.value);
  character.percentageMax = Number(percentageMaxInput.value);
  character.bodyX = Number(bodyXInput.value) || 0;
  character.bodyY = Number(bodyYInput.value) || 0;
  character.hdSprite = hdSpriteInput.checked;
  totalFrames = Math.max(1, Number(totalFramesInput.value) || 60);
}

function keysFor(track) { return tracks[track]; }
function selFor(track) { return selection[track]; }
function laneElFor(track) { return track === 'sprite' ? laneSprite : laneXy; }
function trackLabelName(track) { return track === 'sprite' ? 'sprite' : 'XY'; }
function defaultKeysFor(track) {
  return track === 'sprite'
    ? [{ frame: 0, x: 0, y: 0 }]
    : [{ frame: 0, offsetX: 0, offsetY: 0, ease: 'none' }];
}
function sortKeysBy(track) { tracks[track].sort((a, b) => a.frame - b.frame); }

function sampleStepIndexIn(keys, frame) {
  if (keys.length === 0) return -1;
  let activeIdx = 0;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].frame <= frame) activeIdx = i; else break;
  }
  return activeIdx;
}

function sampleStep(track, frame) {
  const idx = sampleStepIndexIn(keysFor(track), frame);
  return idx === -1 ? null : keysFor(track)[idx];
}

function lerp(a, b, t) { return a + (b - a) * t; }

function applyEasing(mode, t) {
  switch (mode) {
    case 'linear': return t;
    case 'in': return t * t;
    case 'out': return 1 - (1 - t) * (1 - t);
    case 'inout': return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    default: return t;
  }
}

function resolveSpriteFrame(frame) {
  const idx = sampleStepIndexIn(tracks.sprite, frame);
  if (idx === -1) return { x: 0, y: 0 };
  const active = tracks.sprite[idx];
  return { x: active.x, y: active.y };
}

function resolveXyFrame(frame) {
  const keys = tracks.xy;
  const idx = sampleStepIndexIn(keys, frame);
  if (idx === -1) return { offsetX: 0, offsetY: 0 };
  const active = keys[idx];
  const next = keys[idx + 1];
  if (!next || !active.ease || active.ease === 'none') {
    return { offsetX: active.offsetX, offsetY: active.offsetY };
  }
  const span = next.frame - active.frame;
  if (span <= 0) return { offsetX: active.offsetX, offsetY: active.offsetY };
  const t = Math.max(0, Math.min(1, (frame - active.frame) / span));
  const et = applyEasing(active.ease, t);
  return {
    offsetX: lerp(active.offsetX, next.offsetX, et),
    offsetY: lerp(active.offsetY, next.offsetY, et)
  };
}

function resolveFrame(frame) {
  const sprite = resolveSpriteFrame(frame);
  const xy = resolveXyFrame(frame);
  return { x: sprite.x, y: sprite.y, offsetX: xy.offsetX, offsetY: xy.offsetY };
}

function drawSheet() {
  if (!spriteImg) return;
  sheetCanvas.width = spriteImg.naturalWidth;
  sheetCanvas.height = spriteImg.naturalHeight;
  sheetCtx.clearRect(0, 0, sheetCanvas.width, sheetCanvas.height);
  sheetCtx.drawImage(spriteImg, 0, 0);
  syncOverlaySize();
  drawSliceOverlay();
}

function syncOverlaySize() {
  sliceOverlayCanvas.width = sheetCanvas.width;
  sliceOverlayCanvas.height = sheetCanvas.height;
}

function sheetClientToImagePixel(e) {
  const rect = sliceOverlayCanvas.getBoundingClientRect();
  const scaleX = sliceOverlayCanvas.width / rect.width;
  const scaleY = sliceOverlayCanvas.height / rect.height;
  return {
    x: Math.round((e.clientX - rect.left) * scaleX),
    y: Math.round((e.clientY - rect.top) * scaleY)
  };
}

function laneWidth() { return totalFrames * pxPerFrame; }

function renderRuler() {
  timelineRuler.style.width = laneWidth() + 'px';
  timelineRuler.innerHTML = '';
  let step = 5;
  if (totalFrames > 120) step = 10;
  if (pxPerFrame < 8) step *= 2;
  if (pxPerFrame >= 24) step = Math.max(1, Math.round(step / 2));
  for (let f = 0; f < totalFrames; f += step) {
    const tick = document.createElement('div');
    tick.className = 'rulerTick';
    tick.style.left = (f * pxPerFrame) + 'px';
    tick.textContent = f;
    timelineRuler.appendChild(tick);
  }
  const handle = document.createElement('div');
  handle.id = 'rulerPlayheadHandle';
  handle.style.left = (playheadFrame * pxPerFrame) + 'px';
  timelineRuler.appendChild(handle);
}

timelineRuler.addEventListener('mousedown', (e) => {
  scrubbing = true;
  seekTo(frameFromRulerEvent(e));
});
window.addEventListener('mousemove', (e) => {
  if (!scrubbing) return;
  seekTo(frameFromRulerEvent(e));
});
window.addEventListener('mouseup', () => { scrubbing = false; });

function frameFromRulerEvent(e) {
  const rect = timelineRuler.getBoundingClientRect();
  const x = e.clientX - rect.left;
  return Math.max(0, Math.min(totalFrames - 1, Math.round(x / pxPerFrame)));
}

function setActiveTrack(track) {
  activeTrack = track;
  trackLabelSprite.classList.toggle('activeTrackLabel', track === 'sprite');
  trackLabelXy.classList.toggle('activeTrackLabel', track === 'xy');
}
trackLabelSprite.addEventListener('click', () => setActiveTrack('sprite'));
trackLabelXy.addEventListener('click', () => setActiveTrack('xy'));

function renderKeyLane(track) {
  const laneEl = laneElFor(track);
  laneEl.style.width = laneWidth() + 'px';
  laneEl.innerHTML = '';
  const keys = keysFor(track);
  const sel = selFor(track);

  if (track === 'xy') {
    keys.forEach((k, idx) => {
      const next = keys[idx + 1];
      if (next && k.ease && k.ease !== 'none') {
        const line = document.createElement('div');
        line.className = 'tweenConnector';
        line.style.left = (k.frame * pxPerFrame) + 'px';
        line.style.width = ((next.frame - k.frame) * pxPerFrame) + 'px';
        laneEl.appendChild(line);
      }
    });
  }

  keys.forEach((k, idx) => {
    const isTweened = track === 'xy' && Boolean(k.ease && k.ease !== 'none');
    const dia = document.createElement('div');
    dia.className = 'keyDiamond ' + (track === 'sprite' ? 'spriteKey' : 'xyKey')
      + (sel.indices.has(idx) ? ' selected' : '')
      + (isTweened ? ' tweened' : '');
    dia.style.left = (k.frame * pxPerFrame) + 'px';
    dia.title = track === 'sprite'
      ? `sprite frame ${k.frame} — (${k.x}, ${k.y})`
      : `xy frame ${k.frame}${isTweened ? ` — tween: ${k.ease}` : ''}`;
    dia.dataset.kfIndex = idx;
    dia.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      setActiveTrack(track);
      const additive = e.shiftKey || e.ctrlKey || e.metaKey;
      if (additive) {
        selectKeyframe(track, idx, true);
      } else if (!sel.indices.has(idx)) {
        selectKeyframe(track, idx, false);
      }
      const items = [];
      ['sprite', 'xy'].forEach(t => {
        selFor(t).indices.forEach(i => {
          items.push({ track: t, idx: i, origFrame: keysFor(t)[i].frame });
        });
      });
      keyframeDrag = {
        items,
        startClientX: e.clientX,
        deltaFrames: 0,
        moved: false,
        clickTrack: track,
        clickIdx: idx,
        additive
      };
      e.preventDefault();
    });
    laneEl.appendChild(dia);
  });

  const ph = document.createElement('div');
  ph.className = 'playhead';
  ph.id = 'playhead-' + track;
  ph.style.left = (playheadFrame * pxPerFrame) + 'px';
  laneEl.appendChild(ph);
}

function previewKeyframeDrag(deltaFrames) {
  keyframeDrag.deltaFrames = deltaFrames;
  keyframeDrag.items.forEach(item => {
    const newFrame = Math.max(0, Math.min(totalFrames - 1, item.origFrame + deltaFrames));
    const laneEl = laneElFor(item.track);
    const dia = laneEl.querySelector(`.keyDiamond[data-kf-index="${item.idx}"]`);
    if (dia) dia.style.left = (newFrame * pxPerFrame) + 'px';
  });
}

window.addEventListener('mousemove', (e) => {
  if (!keyframeDrag) return;
  const dxPx = e.clientX - keyframeDrag.startClientX;
  if (Math.abs(dxPx) > 3) keyframeDrag.moved = true;
  if (!keyframeDrag.moved) return;
  const deltaFrames = Math.round(dxPx / pxPerFrame);
  previewKeyframeDrag(deltaFrames);
});

window.addEventListener('mouseup', () => {
  if (!keyframeDrag) return;
  const drag = keyframeDrag;
  keyframeDrag = null;

  if (!drag.moved) {
    const totalSelected = selFor('sprite').indices.size + selFor('xy').indices.size;
    if (!drag.additive && totalSelected > 1) {
      selectKeyframe(drag.clickTrack, drag.clickIdx, false);
      return;
    }
    renderKeyLane('sprite');
    renderKeyLane('xy');
    return;
  }

  const deltaFrames = drag.deltaFrames;
  if (deltaFrames === 0) { renderKeyLane('sprite'); renderKeyLane('xy'); return; }

  pushUndo();

  const byTrack = { sprite: [], xy: [] };
  drag.items.forEach(item => byTrack[item.track].push(item));

  ['sprite', 'xy'].forEach(track => {
    const items = byTrack[track];
    if (!items.length) return;
    const keys = keysFor(track);
    const movingKeys = items.map(item => keys[item.idx]);
    const newFrames = items.map(item => Math.max(0, Math.min(totalFrames - 1, item.origFrame + deltaFrames)));

    newFrames.forEach(nf => {
      const collideIdx = keys.findIndex(k => k.frame === nf && !movingKeys.includes(k));
      if (collideIdx !== -1) keys.splice(collideIdx, 1);
    });

    movingKeys.forEach((k, i) => { k.frame = newFrames[i]; });
    sortKeysBy(track);

    const sel = selFor(track);
    sel.indices = new Set(movingKeys.map(k => keys.indexOf(k)));
    sel.primary = sel.indices.size ? [...sel.indices][sel.indices.size - 1] : -1;
  });

  refreshSelectionUI();
  drawPreviewFrame(playheadFrame);
  setStatus(`Moved ${drag.items.length} keyframe(s) by ${deltaFrames} frame(s).`);
});

function ensureAudioPlayhead() {
  if (!document.getElementById('playhead-audio')) {
    const ph = document.createElement('div');
    ph.className = 'playhead';
    ph.id = 'playhead-audio';
    laneAudio.appendChild(ph);
  }
}

function layoutAudioLane() {
  laneAudio.style.width = laneWidth() + 'px';
}

function renderTimeline() {
  renderRuler();
  layoutAudioLane();
  drawWaveform();
  renderKeyLane('sprite');
  renderKeyLane('xy');

  updatePlayheadPositions();
}

function updatePlayheadPositions() {
  const left = (playheadFrame * pxPerFrame) + 'px';
  const handle = document.getElementById('rulerPlayheadHandle');
  if (handle) handle.style.left = left;
  ['sprite', 'xy', 'audio'].forEach(t => {
    const el = document.getElementById('playhead-' + t);
    if (el) el.style.left = left;
  });
}

timelineZoomInput.addEventListener('input', (e) => {
  pxPerFrame = Math.max(2, Number(e.target.value) || 12);
  timelineZoomLabel.textContent = pxPerFrame + 'px';
  renderTimeline();
});

document.getElementById('timelineWrap').addEventListener('wheel', (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  pxPerFrame = Math.max(2, Math.min(64, pxPerFrame + (e.deltaY < 0 ? 2 : -2)));
  timelineZoomInput.value = pxPerFrame;
  timelineZoomLabel.textContent = pxPerFrame + 'px';
  renderTimeline();
}, { passive: false });

function drawWaveform() {
  const width = Math.max(1, laneWidth());
  const height = 38;
  waveformCanvas.width = width;
  waveformCanvas.height = height;
  const ctx = waveformCanvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  if (!audioBuffer) {
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#3d3d43';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    return;
  }

  const fps = getFps();
  const sampleRate = audioBuffer.sampleRate;
  const channels = [];
  for (let c = 0; c < audioBuffer.numberOfChannels; c++) channels.push(audioBuffer.getChannelData(c));
  const totalSamples = channels[0].length;
  const secondsPerPixel = (1 / fps) / pxPerFrame;
  const mid = height / 2;
  const waveColor = getComputedStyle(document.documentElement).getPropertyValue('--audio-color').trim() || '#e8c15a';

  ctx.strokeStyle = waveColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < width; x++) {
    const sStart = Math.floor(x * secondsPerPixel * sampleRate);
    if (sStart >= totalSamples) break;
    const sEnd = Math.min(totalSamples, Math.max(sStart + 1, Math.floor((x + 1) * secondsPerPixel * sampleRate)));
    let min = 1, max = -1;
    for (let s = sStart; s < sEnd; s++) {
      let v = 0;
      for (let c = 0; c < channels.length; c++) v += channels[c][s];
      v /= channels.length;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    if (min > max) { min = 0; max = 0; }
    ctx.moveTo(x + 0.5, mid - max * mid * 0.9);
    ctx.lineTo(x + 0.5, mid - min * mid * 0.9);
  }
  ctx.stroke();
}

function currentFieldValues() {
  const spriteSel = selFor('sprite');
  const xySel = selFor('xy');
  const spritePart = (spriteSel.primary >= 0 && tracks.sprite[spriteSel.primary])
    ? { x: tracks.sprite[spriteSel.primary].x, y: tracks.sprite[spriteSel.primary].y }
    : resolveSpriteFrame(playheadFrame);
  const xyPart = (xySel.primary >= 0 && tracks.xy[xySel.primary])
    ? { offsetX: Number(propOffsetXInput.value) || 0, offsetY: Number(propOffsetYInput.value) || 0 }
    : resolveXyFrame(playheadFrame);
  return { x: spritePart.x, y: spritePart.y, offsetX: xyPart.offsetX, offsetY: xyPart.offsetY };
}

function renderImageReplacerPreview() {
  const w = Number(frameWidthInput.value) || 164;
  const h = Number(headHeightInput.value) || 223;
  imageReplacerCanvas.width = w;
  imageReplacerCanvas.height = h;
  const ctx = imageReplacerCanvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  if (!spriteImg) return;
  const hd = getHdScale();
  const spriteSel = selFor('sprite');
  const src = (spriteSel.primary >= 0 && tracks.sprite[spriteSel.primary])
    ? tracks.sprite[spriteSel.primary]
    : resolveSpriteFrame(playheadFrame);
  ctx.drawImage(spriteImg, src.x * hd, src.y * hd, w * hd, h * hd, 0, 0, w, h);
}

function paintCanvas(r) {
  const hd = getHdScale();
  const w = Number(frameWidthInput.value) || 164;
  const headH = Number(headHeightInput.value) || 223;
  const fullH = Number(frameHeightInput.value) || 380;
  const bodyX = Number(bodyXInput.value) || 0;
  const bodyY = Number(bodyYInput.value) || 0;

  previewCanvas.width = w * hd;
  previewCanvas.height = fullH * hd;
  previewCanvas.style.width = w + 'px';
  previewCanvas.style.height = fullH + 'px';
  previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

  if (spriteImg) {
    try {
      previewCtx.drawImage(
        spriteImg,
        bodyX * hd, bodyY * hd, w * hd, fullH * hd,
        0, 0, w * hd, fullH * hd
      );
    } catch (e) {
      console.error('Error rendering body background:', e);
    }

    try {
      previewCtx.drawImage(
        spriteImg,
        r.x * hd, r.y * hd, w * hd, headH * hd,
        (r.offsetX + HEAD_OFFSET_CORRECTION_X) * hd, (r.offsetY + HEAD_OFFSET_CORRECTION_Y) * hd, w * hd, headH * hd
      );
    } catch (e) {
      console.error('Error rendering head:', e);
    }
  }

  previewCtx.strokeStyle = 'rgba(255,255,255,0.15)';
  previewCtx.strokeRect(
    (r.offsetX + HEAD_OFFSET_CORRECTION_X) * hd, (r.offsetY + HEAD_OFFSET_CORRECTION_Y) * hd,
    w * hd, headH * hd
  );
}

function renderPreview() {
  paintCanvas(currentFieldValues());
}

function pushUndo() {
  undoStack.push(JSON.parse(JSON.stringify(tracks)));
  if (undoStack.length > 100) undoStack.shift();
  redoStack = [];
}

function performUndo() {
  if (undoStack.length === 0) { setStatus('Nothing to undo.'); return; }
  redoStack.push(JSON.parse(JSON.stringify(tracks)));
  tracks = undoStack.pop();
  clearAllSelections();
  drawPreviewFrame(playheadFrame);
  setStatus('Undid last change.');
}

function performRedo() {
  if (redoStack.length === 0) { setStatus('Nothing to redo.'); return; }
  undoStack.push(JSON.parse(JSON.stringify(tracks)));
  tracks = redoStack.pop();
  clearAllSelections();
  drawPreviewFrame(playheadFrame);
  setStatus('Redid last change.');
}

function addKeyframeAtPlayhead() {
  const track = activeTrack;
  const frame = playheadFrame;
  const keys = keysFor(track);
  const existingIdx = keys.findIndex(k => k.frame === frame);

  if (existingIdx !== -1) {
    selectKeyframe(track, existingIdx);
    setStatus(`A ${trackLabelName(track)} keyframe already exists at frame ${frame} — selected it.`);
    return;
  }

  pushUndo();
  const held = sampleStep(track, frame);
  if (track === 'sprite') {
    keys.push({ frame, x: held ? held.x : 0, y: held ? held.y : 0 });
  } else {
    keys.push({ frame, offsetX: held ? held.offsetX : 0, offsetY: held ? held.offsetY : 0, ease: 'none' });
  }
  sortKeysBy(track);
  const idx = keys.findIndex(k => k.frame === frame);
  selectKeyframe(track, idx);
  setStatus(`Added ${trackLabelName(track)} keyframe at frame ${frame}.`);
}

function switchPanelTab(name) {
  document.querySelectorAll('.panelTab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.panelTabContent').forEach(c => {
    const show = c.dataset.tabContent === name;
    if (show) {
      c.style.display = '';
      c.classList.remove('tabFadeIn');
      void c.offsetWidth;
      c.classList.add('tabFadeIn');
    } else {
      c.style.display = 'none';
    }
  });
  positionSidePanelPill();
}

function positionSidePanelPill() {
  const container = document.getElementById('sidePanelTabs');
  const pill = document.getElementById('sidePanelPill');
  const active = container && container.querySelector('.panelTab.active');
  if (!container || !pill || !active) return;
  const cRect = container.getBoundingClientRect();
  const aRect = active.getBoundingClientRect();
  pill.style.width = aRect.width + 'px';
  pill.style.transform = `translateX(${aRect.left - cRect.left}px)`;
}
window.addEventListener('resize', positionSidePanelPill);

function pulseIcon(el) {
  if (!el) return;
  el.classList.remove('iconPulse');
  void el.offsetWidth;
  el.classList.add('iconPulse');
}

function selectKeyframe(track, idx, additive = false) {
  setActiveTrack(track);
  if (!additive) {
    const other = track === 'sprite' ? 'xy' : 'sprite';
    const otherSel = selFor(other);
    otherSel.indices = new Set();
    otherSel.primary = -1;
  }
  const sel = selFor(track);
  if (additive) {
    if (sel.indices.has(idx)) sel.indices.delete(idx);
    else sel.indices.add(idx);
    sel.primary = sel.indices.has(idx) ? idx : ([...sel.indices].pop() ?? -1);
  } else {
    sel.indices = new Set([idx]);
    sel.primary = idx;
  }
  refreshSelectionUI();
}

function clearSelection(track) {
  const sel = selFor(track);
  sel.indices = new Set();
  sel.primary = -1;
  refreshSelectionUI();
}

function clearAllSelections() {
  ['sprite', 'xy'].forEach(t => { const s = selFor(t); s.indices = new Set(); s.primary = -1; });
  refreshSelectionUI();
}

function refreshSelectionUI() {
  const spriteSel = selFor('sprite');
  if (spriteSel.primary >= 0 && tracks.sprite[spriteSel.primary]) {
    const k = tracks.sprite[spriteSel.primary];
    spriteKfXInput.value = k.x;
    spriteKfYInput.value = k.y;
    const label = spriteSel.indices.size > 1
      ? `${spriteSel.indices.size} sprite keyframes selected (editing frame ${k.frame})`
      : `sprite keyframe @ frame ${k.frame}`;
    selectedSpriteLabel.textContent = label;
    spriteKfFrameLabel.textContent = label;
    spriteKfEmpty.style.display = 'none';
    spriteKfFields.style.display = '';
  } else {
    selectedSpriteLabel.textContent = 'none';
    spriteKfEmpty.style.display = '';
    spriteKfFields.style.display = 'none';
  }

  const xySel = selFor('xy');
  if (xySel.primary >= 0 && tracks.xy[xySel.primary]) {
    const k = tracks.xy[xySel.primary];
    propOffsetXInput.value = k.offsetX;
    propOffsetYInput.value = k.offsetY;
    propEaseInput.value = k.ease || 'none';
    const label = xySel.indices.size > 1
      ? `${xySel.indices.size} XY keyframes selected (editing frame ${k.frame})`
      : `XY keyframe @ frame ${k.frame}`;
    selectedXyLabel.textContent = label;
    xyKfFrameLabel.textContent = label;
    xyKfEmpty.style.display = 'none';
    xyKfFields.style.display = '';
  } else {
    selectedXyLabel.textContent = 'none';
    xyKfEmpty.style.display = '';
    xyKfFields.style.display = 'none';
  }

  renderKeyLane('sprite');
  renderKeyLane('xy');
  renderPreview();
  renderImageReplacerPreview();
  if (spriteSel.primary >= 0 || xySel.primary >= 0) {
    switchPanelTab('keyframes');
  }
}

let offsetEditUndoPushed = false;
let offsetEditBase = null;

function selSignature(track) {
  const sel = selFor(track);
  return track + ':' + [...sel.indices].sort((a, b) => a - b).join(',') + '#' + sel.primary;
}

function captureXyBase() {
  const sel = selFor('xy');
  const indices = new Set(sel.indices);
  if (sel.primary >= 0) indices.add(sel.primary);
  const entries = [];
  indices.forEach(i => {
    const k = tracks.xy[i];
    if (k) entries.push({ idx: i, offsetX: k.offsetX, offsetY: k.offsetY });
  });
  const p = tracks.xy[sel.primary];
  return { sig: selSignature('xy'), entries, baseX: p ? p.offsetX : 0, baseY: p ? p.offsetY : 0 };
}

[propOffsetXInput, propOffsetYInput].forEach(inp => {
  inp.addEventListener('focus', () => { offsetEditUndoPushed = false; offsetEditBase = null; });
  inp.addEventListener('blur', () => { offsetEditUndoPushed = false; offsetEditBase = null; });
  inp.addEventListener('input', () => {
    const sel = selFor('xy');
    if (sel.primary >= 0 && tracks.xy[sel.primary]) {
      if (!offsetEditBase || offsetEditBase.sig !== selSignature('xy')) offsetEditBase = captureXyBase();
      if (!offsetEditUndoPushed) { pushUndo(); offsetEditUndoPushed = true; }
      const newX = Number(propOffsetXInput.value) || 0;
      const newY = Number(propOffsetYInput.value) || 0;
      const dx = newX - offsetEditBase.baseX;
      const dy = newY - offsetEditBase.baseY;
      offsetEditBase.entries.forEach(e => {
        const k = tracks.xy[e.idx];
        if (!k) return;
        k.offsetX = e.idx === sel.primary ? newX : e.offsetX + dx;
        k.offsetY = e.idx === sel.primary ? newY : e.offsetY + dy;
      });
      renderKeyLane('xy');
      if (offsetEditBase.entries.length > 1) {
        setStatus(`Offset nudged by (${dx}, ${dy}) across ${offsetEditBase.entries.length} XY keyframe(s).`);
      }
    }
    renderPreview();
  });
});

let spriteEditUndoPushed = false;
let spriteEditBase = null;

function captureSpriteBase() {
  const sel = selFor('sprite');
  const indices = new Set(sel.indices);
  if (sel.primary >= 0) indices.add(sel.primary);
  const entries = [];
  indices.forEach(i => {
    const k = tracks.sprite[i];
    if (k) entries.push({ idx: i, x: k.x, y: k.y });
  });
  const p = tracks.sprite[sel.primary];
  return { sig: selSignature('sprite'), entries, baseX: p ? p.x : 0, baseY: p ? p.y : 0 };
}

[spriteKfXInput, spriteKfYInput].forEach(inp => {
  inp.addEventListener('focus', () => { spriteEditUndoPushed = false; spriteEditBase = null; });
  inp.addEventListener('blur', () => { spriteEditUndoPushed = false; spriteEditBase = null; });
  inp.addEventListener('input', () => {
    const sel = selFor('sprite');
    if (sel.primary >= 0 && tracks.sprite[sel.primary]) {
      if (!spriteEditBase || spriteEditBase.sig !== selSignature('sprite')) spriteEditBase = captureSpriteBase();
      if (!spriteEditUndoPushed) { pushUndo(); spriteEditUndoPushed = true; }
      const newX = Number(spriteKfXInput.value) || 0;
      const newY = Number(spriteKfYInput.value) || 0;
      const dx = newX - spriteEditBase.baseX;
      const dy = newY - spriteEditBase.baseY;
      spriteEditBase.entries.forEach(e => {
        const k = tracks.sprite[e.idx];
        if (!k) return;
        k.x = e.idx === sel.primary ? newX : e.x + dx;
        k.y = e.idx === sel.primary ? newY : e.y + dy;
      });
      renderKeyLane('sprite');
      renderPreview();
      renderImageReplacerPreview();
      if (spriteEditBase.entries.length > 1) {
        setStatus(`Source X/Y shifted by (${dx}, ${dy}) across ${spriteEditBase.entries.length} sprite keyframe(s).`);
      }
    }
  });
});

propEaseInput.addEventListener('change', () => {
  const sel = selFor('xy');
  if (sel.primary < 0 || !tracks.xy[sel.primary]) return;
  pushUndo();
  const val = propEaseInput.value;
  const targets = new Set(sel.indices);
  targets.add(sel.primary);
  let count = 0;
  targets.forEach(i => { if (tracks.xy[i]) { tracks.xy[i].ease = val; count++; } });
  const k = tracks.xy[sel.primary];
  renderKeyLane('xy');
  drawPreviewFrame(playheadFrame);
  if (count > 1) {
    setStatus(val === 'none'
      ? `Tweening disabled on ${count} XY keyframe(s).`
      : `Tween set to "${val}" on ${count} XY keyframe(s).`);
  } else {
    setStatus(val === 'none'
      ? `Tweening disabled for XY keyframe at frame ${k.frame}.`
      : `Tween set to "${val}" for XY keyframe at frame ${k.frame} → next XY keyframe.`);
  }
});

function deleteSelectedKeys() {
  const spriteSel = selFor('sprite');
  const xySel = selFor('xy');
  if (spriteSel.indices.size === 0 && xySel.indices.size === 0) {
    setStatus('No keyframe selected.');
    return;
  }
  pushUndo();
  const parts = [];

  ['sprite', 'xy'].forEach(track => {
    const sel = selFor(track);
    if (sel.indices.size === 0) return;
    const keys = keysFor(track);
    const count = sel.indices.size;
    const remaining = keys.length - count;

    if (remaining < 1) {
      tracks[track] = defaultKeysFor(track);
    } else {
      const sortedDesc = [...sel.indices].sort((a, b) => b - a);
      sortedDesc.forEach(i => keys.splice(i, 1));
    }
    sel.indices = new Set();
    sel.primary = -1;
    parts.push(`${count} ${trackLabelName(track)}`);
  });

  refreshSelectionUI();
  drawPreviewFrame(playheadFrame);
  setStatus(`Deleted ${parts.join(' + ')} keyframe(s).`);
}

function copySelectedKeys() {
  const spriteSel = selFor('sprite');
  const xySel = selFor('xy');
  const clip = {};
  const parts = [];

  if (spriteSel.indices.size > 0) {
    const keys = [...spriteSel.indices].map(i => tracks.sprite[i]).sort((a, b) => a.frame - b.frame);
    const baseFrame = keys[0].frame;
    clip.sprite = keys.map(k => ({ frameOffset: k.frame - baseFrame, x: k.x, y: k.y }));
    parts.push(`${clip.sprite.length} sprite`);
  }
  if (xySel.indices.size > 0) {
    const keys = [...xySel.indices].map(i => tracks.xy[i]).sort((a, b) => a.frame - b.frame);
    const baseFrame = keys[0].frame;
    clip.xy = keys.map(k => ({ frameOffset: k.frame - baseFrame, offsetX: k.offsetX, offsetY: k.offsetY, ease: k.ease || 'none' }));
    parts.push(`${clip.xy.length} XY`);
  }

  if (!parts.length) { setStatus('No keyframe(s) selected to copy.'); return; }
  keyClipboard = clip;
  setStatus(`Copied ${parts.join(' + ')} keyframe(s). Move the playhead and press ${modKeyLabel}+V to paste.`);
}

function pasteKeysAtPlayhead() {
  if (!keyClipboard || (!keyClipboard.sprite && !keyClipboard.xy)) {
    setStatus(`Clipboard is empty — copy keyframe(s) first (${modKeyLabel}+C).`);
    return;
  }
  pushUndo();
  const parts = [];

  ['sprite', 'xy'].forEach(track => {
    const entries = keyClipboard[track];
    if (!entries || !entries.length) return;
    const keys = keysFor(track);
    const pastedFrames = new Set();

    entries.forEach(c => {
      const frame = Math.max(0, Math.min(totalFrames - 1, playheadFrame + c.frameOffset));
      pastedFrames.add(frame);
      const idx = keys.findIndex(k => k.frame === frame);
      const entry = track === 'sprite'
        ? { frame, x: c.x, y: c.y }
        : { frame, offsetX: c.offsetX, offsetY: c.offsetY, ease: c.ease || 'none' };
      if (idx === -1) keys.push(entry); else keys[idx] = entry;
    });
    sortKeysBy(track);

    const sel = selFor(track);
    sel.indices = new Set();
    keys.forEach((k, i) => { if (pastedFrames.has(k.frame)) sel.indices.add(i); });
    sel.primary = sel.indices.size ? [...sel.indices][0] : -1;
    parts.push(`${entries.length} ${trackLabelName(track)}`);
  });

  refreshSelectionUI();
  drawPreviewFrame(playheadFrame);
  setStatus(`Pasted ${parts.join(' + ')} keyframe(s) at frame ${playheadFrame}.`);
}

totalFramesInput.addEventListener('change', () => {
  totalFrames = Math.max(1, Number(totalFramesInput.value) || 60);
  renderTimeline();
});

function attachMarqueeHandlers(laneEl, track) {
  laneEl.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('keyDiamond')) return;
    setActiveTrack(track);
    marquee = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      curClientX: e.clientX,
      curClientY: e.clientY,
      additive: e.shiftKey || e.ctrlKey || e.metaKey
    };
    updateMarqueeVisual();
    e.preventDefault();
  });
}
attachMarqueeHandlers(laneSprite, 'sprite');
attachMarqueeHandlers(laneXy, 'xy');

function laneVerticalOverlap(m, track) {
  const rect = laneElFor(track).getBoundingClientRect();
  const y1 = Math.min(m.startClientY, m.curClientY);
  const y2 = Math.max(m.startClientY, m.curClientY);
  return y2 >= rect.top && y1 <= rect.bottom;
}

function updateMarqueeVisual() {
  ['sprite', 'xy'].forEach(track => {
    const laneEl = laneElFor(track);
    let box = laneEl.querySelector('.marqueeBox');
    if (!laneVerticalOverlap(marquee, track)) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.className = 'marqueeBox';
      laneEl.appendChild(box);
    }
    const rect = laneEl.getBoundingClientRect();
    const x1 = Math.min(marquee.startClientX, marquee.curClientX) - rect.left;
    const x2 = Math.max(marquee.startClientX, marquee.curClientX) - rect.left;
    box.style.left = x1 + 'px';
    box.style.width = (x2 - x1) + 'px';
  });
}

window.addEventListener('mousemove', (e) => {
  if (!marquee) return;
  marquee.curClientX = e.clientX;
  marquee.curClientY = e.clientY;
  updateMarqueeVisual();
});

window.addEventListener('mouseup', () => {
  if (!marquee) return;
  const m = marquee;
  marquee = null;

  const dragged = Math.abs(m.curClientX - m.startClientX) > 2 || Math.abs(m.curClientY - m.startClientY) > 2;
  const additive = m.additive;
  const spriteOverlap = laneVerticalOverlap(m, 'sprite');
  const xyOverlap = laneVerticalOverlap(m, 'xy');

  if (!additive) {
    selFor('sprite').indices = new Set(); selFor('sprite').primary = -1;
    selFor('xy').indices = new Set(); selFor('xy').primary = -1;
  }

  if (!dragged) {
    refreshSelectionUI();
    return;
  }

  const rect = laneElFor('sprite').getBoundingClientRect();
  const fx1 = (Math.min(m.startClientX, m.curClientX) - rect.left) / pxPerFrame;
  const fx2 = (Math.max(m.startClientX, m.curClientX) - rect.left) / pxPerFrame;

  let totalHits = 0;
  let tracksHit = [];
  [['sprite', spriteOverlap], ['xy', xyOverlap]].forEach(([track, overlap]) => {
    if (!overlap) return;
    const sel = selFor(track);
    const hits = [];
    keysFor(track).forEach((k, i) => {
      if (k.frame >= fx1 - 0.001 && k.frame <= fx2 + 0.001) hits.push(i);
    });
    hits.forEach(i => sel.indices.add(i));
    sel.primary = sel.indices.size ? [...sel.indices][sel.indices.size - 1] : -1;
    totalHits += hits.length;
    if (hits.length) tracksHit.push(trackLabelName(track));
  });

  refreshSelectionUI();
  if (totalHits) {
    setStatus(`Selected ${totalHits} keyframe(s) via marquee${tracksHit.length > 1 ? ' across both tracks' : ''}.`);
  }
});

function applyZoom() {
  previewCanvas.style.transform = `scale(${zoomLevel})`;
}
previewWrap.addEventListener('wheel', (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  zoomLevel = Math.max(0.25, Math.min(6, zoomLevel + (e.deltaY < 0 ? 0.25 : -0.25)));
  applyZoom();
}, { passive: false });

function previewToCanvasPixel(e) {
  const rect = previewCanvas.getBoundingClientRect();
  const scaleX = previewCanvas.width / rect.width;
  const scaleY = previewCanvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
    scaleX, scaleY
  };
}

previewCanvas.addEventListener('mousedown', (e) => {
  if (!spriteImg) return;
  let xySel = selFor('xy');
  if (xySel.primary < 0 || !tracks.xy[xySel.primary]) {
    const keys = tracks.xy;
    let idx = keys.findIndex(k => k.frame === playheadFrame);
    if (idx === -1) {
      pushUndo();
      const held = resolveXyFrame(playheadFrame);
      keys.push({ frame: playheadFrame, offsetX: held.offsetX, offsetY: held.offsetY, ease: 'none' });
      sortKeysBy('xy');
      idx = keys.findIndex(k => k.frame === playheadFrame);
    }
    selectKeyframe('xy', idx);
    xySel = selFor('xy');
  }
  const hd = getHdScale();
  const w = Number(frameWidthInput.value) || 164;
  const headH = Number(headHeightInput.value) || 223;
  const r = currentFieldValues();
  const p = previewToCanvasPixel(e);

  if (p.x < (r.offsetX + HEAD_OFFSET_CORRECTION_X) * hd || p.x > (r.offsetX + HEAD_OFFSET_CORRECTION_X + w) * hd
    || p.y < (r.offsetY + HEAD_OFFSET_CORRECTION_Y) * hd || p.y > (r.offsetY + HEAD_OFFSET_CORRECTION_Y + headH) * hd) return;

  gizmoDrag = {
    startClientX: e.clientX,
    startClientY: e.clientY,
    startOffsetX: r.offsetX,
    startOffsetY: r.offsetY,
    scaleX: p.scaleX / hd,
    scaleY: p.scaleY / hd,
    pushedUndo: false
  };
  previewCanvas.classList.add('dragging');
  e.preventDefault();
});

window.addEventListener('mousemove', (e) => {
  if (!gizmoDrag) return;
  const dx = (e.clientX - gizmoDrag.startClientX) * gizmoDrag.scaleX;
  const dy = (e.clientY - gizmoDrag.startClientY) * gizmoDrag.scaleY;
  const newOffsetX = Math.round(gizmoDrag.startOffsetX + dx);
  const newOffsetY = Math.round(gizmoDrag.startOffsetY + dy);
  if (!gizmoDrag.pushedUndo && (newOffsetX !== gizmoDrag.startOffsetX || newOffsetY !== gizmoDrag.startOffsetY)) {
    pushUndo();
    gizmoDrag.pushedUndo = true;
  }
  applyGizmoOffset(newOffsetX, newOffsetY);
});

window.addEventListener('mouseup', () => {
  if (!gizmoDrag) return;
  gizmoDrag = null;
  previewCanvas.classList.remove('dragging');
  setStatus('Updated offset via viewport drag.');
});

function applyGizmoOffset(offsetX, offsetY) {
  const sel = selFor('xy');
  const primary = tracks.xy[sel.primary];
  if (!primary) return;

  if (gizmoDrag && !gizmoDrag.base) {
    const indices = new Set(sel.indices);
    indices.add(sel.primary);
    gizmoDrag.base = [];
    indices.forEach(i => {
      const k = tracks.xy[i];
      if (k) gizmoDrag.base.push({ idx: i, offsetX: k.offsetX, offsetY: k.offsetY });
    });
    gizmoDrag.baseX = primary.offsetX;
    gizmoDrag.baseY = primary.offsetY;
  }

  if (gizmoDrag && gizmoDrag.base) {
    const dx = offsetX - gizmoDrag.baseX;
    const dy = offsetY - gizmoDrag.baseY;
    gizmoDrag.base.forEach(b => {
      const k = tracks.xy[b.idx];
      if (!k) return;
      k.offsetX = b.idx === sel.primary ? offsetX : b.offsetX + dx;
      k.offsetY = b.idx === sel.primary ? offsetY : b.offsetY + dy;
    });
  } else {
    primary.offsetX = offsetX;
    primary.offsetY = offsetY;
  }

  propOffsetXInput.value = offsetX;
  propOffsetYInput.value = offsetY;
  renderPreview();
}

function seekTo(frame) {
  stopPlaying();
  playheadFrame = Math.max(0, Math.min(totalFrames - 1, frame));
  if (audioEl) audioEl.currentTime = playheadFrame / getFps();
  drawPreviewFrame(playheadFrame);
  renderKeyLane('sprite');
  renderKeyLane('xy');
}

function drawPreviewFrame(frame) {
  playheadFrame = frame;
  const r = resolveFrame(frame);
  paintCanvas(r);
  updatePlayheadPositions();
}

function startPlaying() {
  if (playing) return;
  playing = true;
  clearAllSelections();
  playPauseBtn.textContent = '⏸';
  pulseIcon(playPauseBtn);

  if (audioEl) {
    audioEl.currentTime = playheadFrame / getFps();
    audioEl.play().catch(() => {});
  }
  playStartPerf = performance.now();
  playStartFrame = playheadFrame;

  const loop = () => {
    if (!playing) return;
    const fps = getFps();
    let frame;
    if (audioEl && !audioEl.paused) {
      frame = Math.floor(audioEl.currentTime * fps);
    } else {
      const elapsed = (performance.now() - playStartPerf) / 1000;
      frame = playStartFrame + Math.floor(elapsed * fps);
    }
    if (frame >= totalFrames) {
      playStartPerf = performance.now();
      playStartFrame = 0;
      if (audioEl) { audioEl.currentTime = 0; audioEl.play().catch(() => {}); }
      frame = 0;
    }
    drawPreviewFrame(frame);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
}

function stopPlaying() {
  const wasPlaying = playing;
  playing = false;
  playPauseBtn.textContent = '▶';
  if (wasPlaying) pulseIcon(playPauseBtn);
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  if (audioEl) audioEl.pause();
}

document.getElementById('restartBtn').addEventListener('click', () => seekTo(0));
playPauseBtn.addEventListener('click', () => {
  if (playing) stopPlaying(); else startPlaying();
});

function drawWaveformSafely() {
  try { drawWaveform(); } catch (e) { setStatus('Could not draw waveform: ' + e.message); }
}

async function loadAudio(base64DataUrl) {
  stopPlaying();
  if (audioEl) { audioEl.pause(); audioEl.src = ''; }
  audioEl = new Audio(base64DataUrl);
  audioEl.preload = 'auto';
  audioEl.volume = Number(audioVolumeInput.value);
  audioBuffer = null;

  try {
    const resp = await fetch(base64DataUrl);
    const arrayBuf = await resp.arrayBuffer();
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioBuffer = await audioCtx.decodeAudioData(arrayBuf);
    audioFileLabel.textContent = audioFilePath.split(/[\\/]/).pop();
    clearAudioBtn.style.display = '';
    drawWaveformSafely();
    setStatus(`Audio loaded: ${audioFilePath} (${audioBuffer.duration.toFixed(2)}s @ ${audioBuffer.sampleRate}Hz).`);
  } catch (err) {
    audioFileLabel.textContent = audioFilePath.split(/[\\/]/).pop();
    clearAudioBtn.style.display = '';
    drawWaveformSafely();
    setStatus('Audio loaded for playback, but the waveform could not be decoded: ' + err.message);
  }
}

let filePickerClosing = false;

function closeFilePicker() {
  if (!filePickerOverlay.classList.contains('open') || filePickerClosing) return;
  filePickerClosing = true;
  filePickerMode = null;
  filePickerOverlay.classList.remove('visible');
  filePickerOverlay.classList.add('closing');

  const finish = () => {
    filePickerOverlay.classList.remove('open', 'closing');
    filePickerCard.removeEventListener('animationend', finish);
    filePickerClosing = false;
  };
  filePickerCard.addEventListener('animationend', finish);
  setTimeout(finish, 260);
}

filePickerClose.addEventListener('click', closeFilePicker);
filePickerOverlay.addEventListener('mousedown', (e) => {
  if (e.target === filePickerOverlay) closeFilePicker();
});

filePickerFallback.addEventListener('click', async () => {
  const mode = filePickerMode;
  closeFilePicker();
  if (mode === 'sprite') await runNativeSpriteOpen();
  else if (mode === 'audio') await runNativeAudioOpen();
});

function applySpriteResult(result) {
  spriteFilePath = result.filePath;
  spriteImg = new Image();
  spriteImg.onload = () => {
    const baseName = spriteFilePath.split(/[\\/]/).pop() || '';
    const isHdNamed = /-hd\.[a-z0-9]+$/i.test(baseName);
    if (isHdNamed && !hdSpriteInput.checked) {
      hdSpriteInput.checked = true;
      character.hdSprite = true;
    }
    const slot2X = Number(frameWidthInput.value) || 164;
    bodyXInput.value = slot2X;
    bodyYInput.value = 0;
    character.bodyX = slot2X;
    character.bodyY = 0;
    drawSheet();
    renderFrameLibrary();
    renderImageReplacerPreview();
    drawPreviewFrame(playheadFrame);
    runAutoDetect(true);
    setStatus(`Sprite sheet loaded: ${spriteFilePath} (${spriteImg.naturalWidth}x${spriteImg.naturalHeight})`
      + (isHdNamed ? ' — filename ends in "-hd", HD Sprite enabled automatically.' : ''));
  };
  spriteImg.onerror = () => setStatus('Could not decode that image — it may be corrupted or an unsupported format.');
  spriteImg.src = result.base64;
}

async function runNativeSpriteOpen() {
  const result = await window.electronAPI.openSprite();
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  applySpriteResult(result);
}

async function runNativeAudioOpen() {
  const result = await window.electronAPI.openAudio();
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  audioFilePath = result.filePath;
  await loadAudio(result.base64);
}

async function openFilePicker(mode) {
  filePickerMode = mode;
  filePickerTitle.textContent = mode === 'sprite' ? 'Sprite Sheets' : 'Audio Files';
  filePickerGrid.innerHTML = '';
  filePicker404Text.textContent = "404: Your Version Doesn't Exist :(";
  filePicker404.style.display = 'none';
  filePickerGrid.style.display = '';
  filePickerPath.textContent = '';

  filePickerOverlay.classList.remove('closing');
  filePickerOverlay.classList.remove('visible');
  filePickerOverlay.classList.add('open');
  filePickerCard.style.animation = 'none';
  void filePickerOverlay.offsetWidth;
  filePickerCard.style.animation = '';
  filePickerOverlay.classList.add('visible');

  const result = mode === 'sprite'
    ? await window.electronAPI.listSpriteAssets(selectedVersionDir)
    : await window.electronAPI.listAudioAssets(selectedVersionDir);

  if (filePickerMode !== mode) return;

  if (!result || result.notFound) {
    filePickerGrid.style.display = 'none';
    filePicker404.style.display = 'flex';
    return;
  }

  filePickerPath.textContent = result.versionDir || '';

  if (!result.items || result.items.length === 0) {
    filePickerGrid.style.display = 'none';
    filePicker404Text.textContent = 'No files found here.';
    filePicker404.style.display = 'flex';
    return;
  }

  result.items.forEach(item => {
    const cell = document.createElement('div');
    cell.className = 'filePickerItem';

    const thumb = document.createElement('div');
    thumb.className = 'filePickerThumb';
    if (mode === 'sprite' && item.thumb) {
      const img = document.createElement('img');
      img.src = item.thumb;
      thumb.appendChild(img);
    } else {
      thumb.classList.add('audioIcon');
      thumb.textContent = '♪';
    }

    const name = document.createElement('div');
    name.className = 'filePickerName';
    name.textContent = item.name;

    cell.appendChild(thumb);
    cell.appendChild(name);
    cell.addEventListener('click', () => selectFilePickerItem(mode, item));
    filePickerGrid.appendChild(cell);
  });
}

async function selectFilePickerItem(mode, item) {
  if (mode === 'sprite') {
    const result = await window.electronAPI.readSpriteFile(item.filePath);
    if (!result || result.error) { setStatus(result ? result.error : 'Could not read file.'); closeFilePicker(); return; }
    applySpriteResult(result);
  } else {
    const result = await window.electronAPI.readAudioFile(item.filePath);
    if (!result || result.error) { setStatus(result ? result.error : 'Could not read file.'); closeFilePicker(); return; }
    audioFilePath = result.filePath;
    await loadAudio(result.base64);
  }
  closeFilePicker();
}

document.getElementById('openSpriteBtn').addEventListener('click', () => openFilePicker('sprite'));
document.getElementById('openAudioBtn').addEventListener('click', () => openFilePicker('audio'));

clearAudioBtn.addEventListener('click', () => {
  if (audioEl) { audioEl.pause(); audioEl.src = ''; }
  audioEl = null;
  audioBuffer = null;
  audioFilePath = null;
  audioFileLabel.textContent = 'No audio loaded';
  clearAudioBtn.style.display = 'none';
  drawWaveformSafely();
  setStatus('Audio cleared.');
});

audioVolumeInput.addEventListener('input', (e) => {
  if (audioEl) audioEl.volume = Number(e.target.value);
});

fpsInput.addEventListener('input', () => { drawWaveformSafely(); });

function drawSliceOverlay() {
  sliceOverlayCtx.clearRect(0, 0, sliceOverlayCanvas.width, sliceOverlayCanvas.height);
  if (!spriteImg) return;

  libraryFrames.forEach((f, i) => {
    sliceOverlayCtx.strokeStyle = i === selectedLibraryIndex
      ? '#ff7a5c'
      : '#5b9dff';
    sliceOverlayCtx.lineWidth = i === selectedLibraryIndex ? 3 : 1.5;
    sliceOverlayCtx.strokeRect(f.x + 0.5, f.y + 0.5, f.w, f.h);
  });
}

function setLibraryFrames(frames) {
  libraryFrames = frames.map(f => ({ x: f.x, y: f.y, w: f.w, h: f.h, source: f.source }));
  selectedLibraryIndex = -1;
  renderFrameLibrary();
  drawSliceOverlay();
}

function addLibraryFrame(frame) {
  libraryFrames.push(frame);
  selectedLibraryIndex = libraryFrames.length - 1;
  renderFrameLibrary();
  drawSliceOverlay();
}

function removeLibraryFrame(idx) {
  libraryFrames.splice(idx, 1);
  if (selectedLibraryIndex === idx) selectedLibraryIndex = -1;
  else if (selectedLibraryIndex > idx) selectedLibraryIndex--;
  renderFrameLibrary();
  drawSliceOverlay();
}

function selectLibraryFrame(idx) {
  selectedLibraryIndex = idx;
  renderFrameLibrary();
  drawSliceOverlay();
}

function setBodyFromLibraryFrame(idx) {
  const f = libraryFrames[idx];
  if (!f) return;
  const hd = getHdScale();
  const logicalX = Math.round(f.x / hd);
  const logicalY = Math.round(f.y / hd);
  bodyXInput.value = logicalX;
  bodyYInput.value = logicalY;
  character.bodyX = logicalX;
  character.bodyY = logicalY;
  renderPreview();
  setStatus(`Body background set from frame #${idx} → (${logicalX}, ${logicalY}).`);
}

function renderFrameLibrary() {
  const strip = document.getElementById('frameLibraryStrip');
  const empty = document.getElementById('frameLibraryEmpty');
  const countLabel = document.getElementById('frameLibraryCount');
  const placeBtn = document.getElementById('placeAtPlayheadBtn');

  countLabel.textContent = `${libraryFrames.length} frame(s)`;
  placeBtn.disabled = selectedLibraryIndex < 0;

  strip.innerHTML = '';
  if (libraryFrames.length === 0) {
    strip.appendChild(empty);
    return;
  }

  const hd = getHdScale();
  const targetW = (Number(frameWidthInput.value) || 164) * hd;
  const targetH = (Number(headHeightInput.value) || 223) * hd;

  libraryFrames.forEach((f, i) => {
    const el = document.createElement('div');
    el.className = 'libFrame' + (i === selectedLibraryIndex ? ' selected' : '');
    el.draggable = true;
    el.title = `#${i} — (${f.x}, ${f.y}) ${f.w}×${f.h}, source: ${f.source}\n`
      + `Click to select, drag onto the Sprite track, or use the × to delete. Use the B button to set as the Body background.`;

    const c = document.createElement('canvas');
    c.width = f.w; c.height = f.h;
    const cctx = c.getContext('2d');
    if (spriteImg) cctx.drawImage(spriteImg, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    el.appendChild(c);

    const idxLabel = document.createElement('div');
    idxLabel.className = 'libFrameIdx';
    idxLabel.textContent = i;
    el.appendChild(idxLabel);

    if (Math.abs(f.w - targetW) > 1 || Math.abs(f.h - targetH) > 1) {
      const warn = document.createElement('div');
      warn.className = 'libFrameWarn';
      warn.title = `Size ${f.w}×${f.h} differs from the configured ${targetW}×${targetH}${hd > 1 ? ' (HD-scaled)' : ''}. `
        + `Only its (x, y) origin is used when placed — the engine always crops at the configured Width × Head Height.`;
      el.appendChild(warn);
    }

    const del = document.createElement('button');
    del.textContent = '×';
    del.title = 'Delete this frame';
    del.style.cssText = 'position:absolute; top:2px; left:2px; width:16px; height:16px; padding:0; '
      + 'line-height:14px; font-size:12px; display:none; border-radius:4px;';
    del.addEventListener('click', (e) => { e.stopPropagation(); removeLibraryFrame(i); });
    el.appendChild(del);

    const useBody = document.createElement('button');
    useBody.textContent = 'B';
    useBody.title = 'Use this frame\'s position as the Body Background (Character tab)';
    useBody.style.cssText = 'position:absolute; top:2px; right:2px; width:16px; height:16px; padding:0; '
      + 'line-height:14px; font-size:10px; display:none; border-radius:4px;';
    useBody.addEventListener('click', (e) => { e.stopPropagation(); setBodyFromLibraryFrame(i); });
    el.appendChild(useBody);

    el.addEventListener('mouseenter', () => { del.style.display = ''; useBody.style.display = ''; });
    el.addEventListener('mouseleave', () => { del.style.display = 'none'; useBody.style.display = 'none'; });

    el.addEventListener('click', () => selectLibraryFrame(i));
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', String(i));
      e.dataTransfer.effectAllowed = 'copy';
    });

    strip.appendChild(el);
  });
}

document.getElementById('clearLibraryBtn').addEventListener('click', () => {
  if (libraryFrames.length && !confirm('Clear the entire frame library?')) return;
  setLibraryFrames([]);
  setStatus('Frame library cleared.');
});

function placeLibraryFrameAtFrame(libIdx, targetFrame) {
  const f = libraryFrames[libIdx];
  if (!f) return;
  pushUndo();
  const hd = getHdScale();
  const frame = Math.max(0, Math.min(totalFrames - 1, targetFrame));
  const keys = tracks.sprite;
  let idx = keys.findIndex(k => k.frame === frame);
  const logicalX = Math.round(f.x / hd);
  const logicalY = Math.round(f.y / hd);

  if (idx === -1) {
    keys.push({ frame, x: logicalX, y: logicalY });
    sortKeysBy('sprite');
    idx = keys.findIndex(k => k.frame === frame);
  } else {
    keys[idx] = { ...keys[idx], x: logicalX, y: logicalY };
  }

  selectKeyframe('sprite', idx);
  setStatus(`Placed frame #${libIdx} at frame ${frame}.`);
}

function placeLibraryFrameOnActive(libIdx) {
  const f = libraryFrames[libIdx];
  if (!f) return;
  const hd = getHdScale();
  const sel = selFor('sprite');
  const targets = [...sel.indices].filter(i => tracks.sprite[i]);
  if (!targets.length && sel.primary >= 0 && tracks.sprite[sel.primary]) targets.push(sel.primary);

  if (targets.length) {
    pushUndo();
    const x = Math.round(f.x / hd);
    const y = Math.round(f.y / hd);
    targets.forEach(i => { tracks.sprite[i].x = x; tracks.sprite[i].y = y; });
    refreshSelectionUI();
    setStatus(targets.length > 1
      ? `Placed library frame #${libIdx} onto ${targets.length} selected sprite keyframe(s).`
      : `Placed library frame #${libIdx} onto the selected sprite keyframe (frame ${tracks.sprite[targets[0]].frame}).`);
    return;
  }

  placeLibraryFrameAtFrame(libIdx, playheadFrame);
}

document.getElementById('placeAtPlayheadBtn').addEventListener('click', () => {
  if (selectedLibraryIndex < 0) return;
  placeLibraryFrameOnActive(selectedLibraryIndex);
});

imageReplacerBox.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  imageReplacerBox.classList.add('dropTarget');
});
imageReplacerBox.addEventListener('dragleave', () => imageReplacerBox.classList.remove('dropTarget'));
imageReplacerBox.addEventListener('drop', (e) => {
  e.preventDefault();
  imageReplacerBox.classList.remove('dropTarget');
  const libIdx = Number(e.dataTransfer.getData('text/plain'));
  if (Number.isNaN(libIdx)) return;
  placeLibraryFrameOnActive(libIdx);
});

laneSprite.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  laneSprite.classList.add('dropTarget');
});
laneSprite.addEventListener('dragleave', () => laneSprite.classList.remove('dropTarget'));
laneSprite.addEventListener('drop', (e) => {
  e.preventDefault();
  laneSprite.classList.remove('dropTarget');
  const libIdx = Number(e.dataTransfer.getData('text/plain'));
  if (Number.isNaN(libIdx)) return;
  placeLibraryFrameOnActive(libIdx);
});

frameWidthInput.addEventListener('input', () => { renderFrameLibrary(); renderImageReplacerPreview(); });
headHeightInput.addEventListener('input', () => { renderFrameLibrary(); renderImageReplacerPreview(); });

document.getElementById('autoTolerance').addEventListener('input', (e) => {
  document.getElementById('autoToleranceVal').textContent = e.target.value;
});
document.getElementById('autoMergeGap').addEventListener('input', (e) => {
  document.getElementById('autoMergeGapVal').textContent = e.target.value + 'px';
});

function runAutoDetect(isAutoTriggered) {
  if (!spriteImg) { setStatus('Load a sprite sheet first.'); return; }
  const statusEl = document.getElementById('autoDetectStatus');
  statusEl.textContent = 'Detecting…';
  setStatus('Detecting frames — this can take a moment on large sheets…');

  requestAnimationFrame(() => requestAnimationFrame(() => {
    try {
      const tolerance = Number(document.getElementById('autoTolerance').value);
      const mergeGap = Number(document.getElementById('autoMergeGap').value);
      let frames = detectFramesFromImage(spriteImg, tolerance, mergeGap);

      if (frames.length === 0) {
        statusEl.textContent = 'No frames found — try raising Tolerance.';
        setStatus('Automatic detection found nothing. Try a higher tolerance.');
        return;
      }

      frames = sortReadingOrder(frames).map(f => ({ x: f.x, y: f.y, w: f.w, h: f.h, source: 'auto' }));

      if (libraryFrames.length > 0 && !isAutoTriggered &&
          !confirm(`Replace the ${libraryFrames.length} frame(s) already in the library with these ${frames.length} detected frame(s)?`)) {
        statusEl.textContent = `Found ${frames.length} frame(s) (not applied).`;
        return;
      }

      setLibraryFrames(frames);
      statusEl.textContent = `Found ${frames.length} frame(s).`;
      setStatus(`Automatic detection found ${frames.length} frame(s)${isAutoTriggered ? ' on load' : ''}. Check the size-mismatch dot before placing any onto the timeline.`);
    } catch (err) {
      statusEl.textContent = 'Detection failed: ' + err.message;
      setStatus('Automatic detection failed: ' + err.message);
    }
  }));
}

document.getElementById('autoDetectBtn').addEventListener('click', () => runAutoDetect(false));

function detectFramesFromImage(img, tolerance, mergeGap) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const off = document.createElement('canvas');
  off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(img, 0, 0);
  const data = octx.getImageData(0, 0, w, h).data;

  let hasAlpha = false;
  for (let i = 3; i < data.length; i += 4 * 977) {
    if (data[i] < 250) { hasAlpha = true; break; }
  }
  const bgR = data[0], bgG = data[1], bgB = data[2];
  const tolSq = tolerance * tolerance;

  function isBackground(p) {
    if (hasAlpha) return data[p + 3] <= tolerance * 2;
    const dr = data[p] - bgR, dg = data[p + 1] - bgG, db = data[p + 2] - bgB;
    return (dr * dr + dg * dg + db * db) <= tolSq;
  }

  const visited = new Uint8Array(w * h);
  const boxes = [];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      if (isBackground(idx * 4)) { visited[idx] = 1; continue; }

      let minX = x, maxX = x, minY = y, maxY = y;
      const stack = [idx];
      visited[idx] = 1;
      while (stack.length) {
        const cur = stack.pop();
        const cx = cur % w, cy = (cur / w) | 0;
        if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const nidx = ny * w + nx;
            if (visited[nidx]) continue;
            visited[nidx] = 1;
            if (!isBackground(nidx * 4)) stack.push(nidx);
          }
        }
      }
      boxes.push({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 });
    }
  }

  return mergeCloseBoxes(boxes, mergeGap);
}

function mergeCloseBoxes(boxes, gap) {
  function expand(b) { return { x: b.x - gap, y: b.y - gap, w: b.w + 2 * gap, h: b.h + 2 * gap }; }
  function overlaps(a, b) { return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y); }
  function merge(a, b) {
    const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
    const x2 = Math.max(a.x + a.w, b.x + b.w), y2 = Math.max(a.y + a.h, b.y + b.h);
    return { x, y, w: x2 - x, h: y2 - y };
  }
  let changed = true;
  while (changed) {
    changed = false;
    outer: for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        if (overlaps(expand(boxes[i]), expand(boxes[j]))) {
          boxes[i] = merge(boxes[i], boxes[j]);
          boxes.splice(j, 1);
          changed = true;
          break outer;
        }
      }
    }
  }
  return boxes;
}

function sortReadingOrder(boxes) {
  const byY = [...boxes].sort((a, b) => a.y - b.y);
  const rows = [];
  byY.forEach(b => {
    const cy = b.y + b.h / 2;
    let row = rows.find(r => Math.abs(r.cy - cy) < r.thresh);
    if (!row) { row = { cy, thresh: Math.max(b.h * 0.6, 4), items: [] }; rows.push(row); }
    row.items.push(b);
  });
  rows.sort((a, b) => a.cy - b.cy);
  const result = [];
  rows.forEach(r => { r.items.sort((a, b) => a.x - b.x); result.push(...r.items); });
  return result;
}

sliceOverlayCanvas.addEventListener('dblclick', (e) => {
  if (!spriteImg) return;
  const p = sheetClientToImagePixel(e);
  for (let i = libraryFrames.length - 1; i >= 0; i--) {
    const f = libraryFrames[i];
    if (p.x >= f.x && p.x <= f.x + f.w && p.y >= f.y && p.y <= f.y + f.h) {
      removeLibraryFrame(i);
      setStatus(`Removed frame #${i}.`);
      return;
    }
  }
});

hdSpriteInput.addEventListener('change', () => {
  character.hdSprite = hdSpriteInput.checked;
  renderFrameLibrary();
  renderImageReplacerPreview();
  drawPreviewFrame(playheadFrame);
  setStatus(`HD Sprite ${hdSpriteInput.checked ? 'on' : 'off'}. Your exported file doesn't change either way.`);
});

[bodyXInput, bodyYInput].forEach(inp => {
  inp.addEventListener('input', () => {
    character.bodyX = Number(bodyXInput.value) || 0;
    character.bodyY = Number(bodyYInput.value) || 0;
    renderPreview();
  });
});

document.addEventListener('keydown', (e) => {
  if (filePickerOverlay.classList.contains('open')) {
    if (e.key === 'Escape') { e.preventDefault(); closeFilePicker(); }
    return;
  }

  const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

  if (e.code === 'Space' && !typing) {
    e.preventDefault();
    if (playing) stopPlaying(); else startPlaying();
  } else if (e.key === 'ArrowLeft' && !typing) {
    e.preventDefault();
    seekTo(playheadFrame - (e.shiftKey ? 10 : 1));
  } else if (e.key === 'ArrowRight' && !typing) {
    e.preventDefault();
    seekTo(playheadFrame + (e.shiftKey ? 10 : 1));
  } else if (e.key === 'Home' && !typing) {
    e.preventDefault();
    seekTo(0);
  } else if ((e.key === 'k' || e.key === 'K') && !typing) {
    e.preventDefault();
    addKeyframeAtPlayhead();
  } else if (e.key === 'Escape' && !typing) {
    e.preventDefault();
    clearAllSelections();
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && !typing) {
    e.preventDefault();
    deleteSelectedKeys();
  } else if (isModKey(e) && (e.key === 'z' || e.key === 'Z') && e.shiftKey && !typing) {
    e.preventDefault();
    performRedo();
  } else if (isModKey(e) && (e.key === 'z' || e.key === 'Z') && !typing) {
    e.preventDefault();
    performUndo();
  } else if (isModKey(e) && (e.key === 'y' || e.key === 'Y') && !typing) {
    e.preventDefault();
    performRedo();
  } else if (isModKey(e) && (e.key === 'a' || e.key === 'A') && !typing) {
    e.preventDefault();
    const sel = selFor(activeTrack);
    sel.indices = new Set(keysFor(activeTrack).map((_, i) => i));
    sel.primary = sel.indices.size ? keysFor(activeTrack).length - 1 : -1;
    refreshSelectionUI();
  } else if ((e.key === 'p' || e.key === 'P') && !typing) {
    e.preventDefault();
    if (selectedLibraryIndex >= 0) placeLibraryFrameOnActive(selectedLibraryIndex);
  } else if (isModKey(e) && (e.key === 'c' || e.key === 'C') && !typing) {
    e.preventDefault();
    copySelectedKeys();
  } else if (isModKey(e) && (e.key === 'v' || e.key === 'V') && !typing) {
    e.preventDefault();
    pasteKeysAtPlayhead();
  } else if (isModKey(e) && e.key === 's') {
    e.preventDefault();
    document.getElementById('saveJsonBtn').click();
  } else if (isModKey(e) && e.key === 'o') {
    e.preventDefault();
    document.getElementById('openJsonBtn').click();
  }
});

document.querySelectorAll('.panelTab').forEach(tab => {
  tab.addEventListener('click', () => switchPanelTab(tab.dataset.tab));
});

function importFromArrayFrame(arrayFrame) {
  const spriteKeys = [];
  const xyKeys = [];
  let prevX = 0, prevY = 0, prevOX = 0, prevOY = 0;
  let firstSprite = true, firstXy = true;

  arrayFrame.forEach((entry, i) => {
    let x = prevX, y = prevY, ox = prevOX, oy = prevOY;
    try {
      const parts = String(entry.prop).split(',').map(Number);
      if (parts.length < 4 || parts.some(n => Number.isNaN(n))) throw new Error('bad prop');
      [x, y, ox, oy] = parts;
    } catch (e) {}

    if (firstSprite || x !== prevX || y !== prevY) {
      spriteKeys.push({ frame: i, x, y });
    }
    if (firstXy || ox !== prevOX || oy !== prevOY) {
      xyKeys.push({
        frame: i,
        offsetX: ox - HEAD_OFFSET_CORRECTION_X,
        offsetY: oy - HEAD_OFFSET_CORRECTION_Y,
        ease: 'none'
      });
    }
    prevX = x; prevY = y; prevOX = ox; prevOY = oy;
    firstSprite = false; firstXy = false;
  });

  if (spriteKeys.length === 0) spriteKeys.push({ frame: 0, x: 0, y: 0 });
  if (xyKeys.length === 0) xyKeys.push({ frame: 0, offsetX: 0, offsetY: 0, ease: 'none' });

  return { sprite: spriteKeys, xy: xyKeys };
}

document.getElementById('openJsonBtn').addEventListener('click', async () => {
  const result = await window.electronAPI.openJson();
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }

  try {
    sourceJsonPath = result.filePath;
    const json = result.json;

    character.animeName = json.animeName || 'Name Here';
    character.percentageMax = Number(json.percentageMax) || 0.2;
    character.width = Number(json.width) || 164;
    character.height = Number(json.height) || 380;
    character.headHeight = Number(json.headHeight) || 223;
    character.bodyX = character.width;
    character.bodyY = 0;
    character.hdSprite = false;

    const arrayFrame = Array.isArray(json.arrayFrame) ? json.arrayFrame : [];
    totalFrames = arrayFrame.length || 60;

    tracks = importFromArrayFrame(arrayFrame);

    animeNameInput.value = character.animeName;
    frameWidthInput.value = character.width;
    frameHeightInput.value = character.height;
    headHeightInput.value = character.headHeight;
    percentageMaxInput.value = character.percentageMax;
    totalFramesInput.value = totalFrames;
    bodyXInput.value = character.bodyX;
    bodyYInput.value = character.bodyY;
    hdSpriteInput.checked = character.hdSprite;

    selection = { sprite: { indices: new Set(), primary: -1 }, xy: { indices: new Set(), primary: -1 } };
    keyClipboard = null;
    undoStack = [];
    redoStack = [];
    playheadFrame = 0;
    renderTimeline();
    renderFrameLibrary();
    drawPreviewFrame(0);
    refreshSelectionUI();
    refreshUpdateJsonBtn();
    setStatus(`Loaded JSON: ${sourceJsonPath} -- compressed ${arrayFrame.length} frames into ` +
      `${tracks.sprite.length} sprite keyframe(s) and ${tracks.xy.length} XY keyframe(s). ` +
      `Note: tweening is not auto-detected from raw JSON — re-apply Tween settings if needed.`);
  } catch (e) {
    setStatus('Failed to read animation data from this JSON: ' + e.message);
  }
});

function bakeArrayFrame() {
  const arrayFrame = [];
  for (let f = 0; f < totalFrames; f++) {
    const r = resolveFrame(f);
    arrayFrame.push({
      prop: [
        r.x, r.y,
        Math.round(r.offsetX) + HEAD_OFFSET_CORRECTION_X,
        Math.round(r.offsetY) + HEAD_OFFSET_CORRECTION_Y
      ].join(',')
    });
  }
  return arrayFrame;
}

function buildOutputJson() {
  syncCharacterFromInputs();
  return {
    animeName: character.animeName,
    percentageMax: String(character.percentageMax),
    totalFrame: String(totalFrames),
    width: String(character.width),
    height: String(character.height),
    headHeight: String(character.headHeight),
    arrayFrame: bakeArrayFrame()
  };
}

document.getElementById('saveJsonBtn').addEventListener('click', async () => {
  const output = buildOutputJson();
  const suggestedName = (character.animeName || 'anime').replace(/[^a-z0-9_-]/gi, '_') + '.json';
  const result = await window.electronAPI.saveJson(output, suggestedName);
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  sourceJsonPath = result.filePath;
  refreshUpdateJsonBtn();
  setStatus(`Baked ${totalFrames} frames from keyframes -> saved to: ${result.filePath}`);
});

updateJsonBtn.addEventListener('click', async () => {
  if (!sourceJsonPath) {
    setStatus('No JSON file to update yet — use Save JSON first, or open an existing JSON.');
    return;
  }
  if (!confirm(`Overwrite this file with the current animation?\n\n${sourceJsonPath}`)) return;
  const output = buildOutputJson();
  const result = await window.electronAPI.overwriteJson(output, sourceJsonPath);
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  setStatus(`Updated ${result.filePath} with ${totalFrames} baked frame(s).`);
});

document.getElementById('replaceJsonBtn').addEventListener('click', async () => {
  const picked = await window.electronAPI.pickJsonPath();
  if (!picked) return;
  if (picked.error) { setStatus(picked.error); return; }
  if (!confirm(`Replace the contents of this file with the current animation?\n\n${picked.filePath}`)) return;
  const output = buildOutputJson();
  const result = await window.electronAPI.overwriteJson(output, picked.filePath);
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  sourceJsonPath = result.filePath;
  refreshUpdateJsonBtn();
  setStatus(`Replaced ${result.filePath} with ${totalFrames} baked frame(s) — filename kept as-is.`);
});

document.getElementById('newBtn').addEventListener('click', () => {
  character = {
    animeName: 'Name Here', percentageMax: 0.2, width: 164, height: 380, headHeight: 223,
    bodyX: 164, bodyY: 0, hdSprite: false
  };
  totalFrames = 60;
  tracks = { sprite: [{ frame: 0, x: 0, y: 0 }], xy: [{ frame: 0, offsetX: 0, offsetY: 0, ease: 'none' }] };
  selection = { sprite: { indices: new Set(), primary: -1 }, xy: { indices: new Set(), primary: -1 } };
  keyClipboard = null;
  undoStack = [];
  redoStack = [];
  playheadFrame = 0;
  sourceJsonPath = null;
  setLibraryFrames([]);

  animeNameInput.value = character.animeName;
  frameWidthInput.value = character.width;
  frameHeightInput.value = character.height;
  headHeightInput.value = character.headHeight;
  percentageMaxInput.value = character.percentageMax;
  totalFramesInput.value = totalFrames;
  bodyXInput.value = character.bodyX;
  bodyYInput.value = character.bodyY;
  hdSpriteInput.checked = character.hdSprite;

  renderTimeline();
  drawPreviewFrame(0);
  refreshSelectionUI();
  refreshUpdateJsonBtn();
  setStatus('New character started. Open a sprite sheet to begin.');
});

function attachRowResize(handle, targetEl, { min = 80, max = 600 } = {}) {
  if (!handle || !targetEl) return;
  let dragging = false;
  let startY = 0, startHeight = 0;

  handle.addEventListener('mousedown', (e) => {
    dragging = true;
    startY = e.clientY;
    startHeight = targetEl.getBoundingClientRect().height;
    handle.classList.add('active');
    document.body.style.cursor = 'row-resize';
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dy = e.clientY - startY;
    const newHeight = Math.max(min, Math.min(max, startHeight - dy));
    targetEl.style.height = newHeight + 'px';
  });
  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove('active');
    document.body.style.cursor = '';
  });
}

function attachColResize(handle, targetEl, { min = 200, max = 560, onResize } = {}) {
  if (!handle || !targetEl) return;
  let dragging = false;
  let startX = 0, startWidth = 0;

  handle.addEventListener('mousedown', (e) => {
    dragging = true;
    startX = e.clientX;
    startWidth = targetEl.getBoundingClientRect().width;
    handle.classList.add('active');
    document.body.style.cursor = 'col-resize';
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const newWidth = Math.max(min, Math.min(max, startWidth - dx));
    targetEl.style.width = newWidth + 'px';
    if (onResize) onResize();
  });
  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove('active');
    document.body.style.cursor = '';
    if (onResize) onResize();
  });
}

attachRowResize(document.getElementById('resizeFrameLibrary'), document.getElementById('frameLibraryDock'), { min: 90, max: 500 });
attachRowResize(document.getElementById('resizeTimeline'), document.getElementById('timelineDock'), { min: 140, max: 680 });
attachColResize(document.getElementById('resizeSidePanel'), document.getElementById('sidePanel'), { min: 220, max: 560, onResize: positionSidePanelPill });

document.getElementById('saveJsonBtn').title = `Save JSON (${modKeyLabel}+S)`;
document.getElementById('openJsonBtn').title = `Open JSON (${modKeyLabel}+O)`;

ensureAudioPlayhead();
applyZoom();
setActiveTrack('xy');
renderTimeline();
renderFrameLibrary();
refreshSelectionUI();
refreshUpdateJsonBtn();
positionSidePanelPill();
// ---------------------------------------------------------------
// Version switcher (asset-v1, asset-v2, ...)
// ---------------------------------------------------------------

let selectedVersionDir = null;
const versionSelect = document.getElementById('versionSelect');

async function loadVersionList() {
  const res = await window.electronAPI.listVersions();
  if (!res || res.notFound || !res.versions || !res.versions.length) {
    versionSelect.innerHTML = '<option value="">(none found)</option>';
    versionSelect.disabled = true;
    return;
  }
  versionSelect.disabled = false;
  versionSelect.innerHTML = '';
  res.versions.forEach((v) => {
    const opt = document.createElement('option');
    opt.value = v.dir;
    opt.textContent = v.name;
    versionSelect.appendChild(opt);
  });
  selectedVersionDir = res.defaultDir || res.versions[res.versions.length - 1].dir;
  versionSelect.value = selectedVersionDir;
}

async function applyTotalFrameFromVersion(versionDir) {
  const res = await window.electronAPI.getVersionTotalFrame(versionDir);
  if (res && !res.notFound && Number.isFinite(res.totalFrame) && res.totalFrame > 0) {
    totalFrames = res.totalFrame;
    totalFramesInput.value = totalFrames;
    renderTimeline();
    setStatus(`Switched to ${versionDir.split(/[\\/]/).pop()} — Total Frames auto-set to ${totalFrames} from its app.js.`);
  }
}

versionSelect.addEventListener('change', async () => {
  selectedVersionDir = versionSelect.value;
  await applyTotalFrameFromVersion(selectedVersionDir);
});

loadVersionList().then(() => {
  if (selectedVersionDir) applyTotalFrameFromVersion(selectedVersionDir);
});
