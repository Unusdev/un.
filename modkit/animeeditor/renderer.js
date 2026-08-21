let spriteImg = null;
let spriteFilePath = null;
let sourceJsonPath = null;

let character = {
  animeName: 'Name Here',
  percentageMax: 0.2,
  width: 164,
  height: 380,
  headHeight: 223
};

let totalFrames = 60;
let pxPerFrame = 12;

let tracks = {
  keyframes: [{ frame: 0, x: 0, y: 0, offsetX: 0, offsetY: 0, ease: 'none' }]
};

let selectedIndices = new Set();
let primaryIndex = -1;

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

let sliceMode = 'auto';
let libraryFrames = [];
let selectedLibraryIndex = -1;
let manualBoxMode = 'fixed';
let manualDrag = null;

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

const propOffsetXInput = document.getElementById('propOffsetX');
const propOffsetYInput = document.getElementById('propOffsetY');
const propEaseInput = document.getElementById('propEase');
const selectedFrameLabel = document.getElementById('selectedFrameLabel');
const spriteEditFrameLabel = document.getElementById('spriteEditFrameLabel');
const imageReplacerBox = document.getElementById('imageReplacerBox');
const imageReplacerCanvas = document.getElementById('imageReplacerCanvas');

let editingSpriteX = 0;
let editingSpriteY = 0;
let keyframeDrag = null;

let undoStack = [];
let redoStack = [];

const spriteEditEmpty = document.getElementById('spriteEditEmpty');
const spriteEditFields = document.getElementById('spriteEditFields');

const laneKeyframes = document.getElementById('laneKeyframes');
const laneAudio = document.getElementById('laneAudio');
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

function setStatus(msg) { statusBar.textContent = msg; }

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
  totalFrames = Math.max(1, Number(totalFramesInput.value) || 60);
}

function sortKeyframes() {
  tracks.keyframes.sort((a, b) => a.frame - b.frame);
}

function sampleStepIndex(frame) {
  const keys = tracks.keyframes;
  if (keys.length === 0) return -1;
  let activeIdx = 0;
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].frame <= frame) activeIdx = i; else break;
  }
  return activeIdx;
}

function sampleStep(frame) {
  const idx = sampleStepIndex(frame);
  return idx === -1 ? null : tracks.keyframes[idx];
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

function resolveFrame(frame) {
  const keys = tracks.keyframes;
  const idx = sampleStepIndex(frame);
  if (idx === -1) return { x: 0, y: 0, offsetX: 0, offsetY: 0 };
  const active = keys[idx];
  const next = keys[idx + 1];
  if (!next || !active.ease || active.ease === 'none') {
    return { x: active.x, y: active.y, offsetX: active.offsetX, offsetY: active.offsetY };
  }
  const span = next.frame - active.frame;
  if (span <= 0) {
    return { x: active.x, y: active.y, offsetX: active.offsetX, offsetY: active.offsetY };
  }
  const t = Math.max(0, Math.min(1, (frame - active.frame) / span));
  const et = applyEasing(active.ease, t);
  return {
    x: active.x,
    y: active.y,
    offsetX: lerp(active.offsetX, next.offsetX, et),
    offsetY: lerp(active.offsetY, next.offsetY, et)
  };
}

function drawSheet() {
  if (!spriteImg) return;
  sheetCanvas.width = spriteImg.naturalWidth;
  sheetCanvas.height = spriteImg.naturalHeight;
  sheetCtx.clearRect(0, 0, sheetCanvas.width, sheetCanvas.height);
  sheetCtx.drawImage(spriteImg, 0, 0);
  syncOverlaySize();
  updateGridSummary();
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

function renderKeyframeLane() {
  laneKeyframes.style.width = laneWidth() + 'px';
  laneKeyframes.innerHTML = '';
  const keys = tracks.keyframes;

  // Tween connectors (drawn first, so diamonds sit above them)
  keys.forEach((k, idx) => {
    const next = keys[idx + 1];
    if (next && k.ease && k.ease !== 'none') {
      const line = document.createElement('div');
      line.className = 'tweenConnector';
      line.style.left = (k.frame * pxPerFrame) + 'px';
      line.style.width = ((next.frame - k.frame) * pxPerFrame) + 'px';
      laneKeyframes.appendChild(line);
    }
  });

  keys.forEach((k, idx) => {
    const isTweened = Boolean(k.ease && k.ease !== 'none');
    const dia = document.createElement('div');
    dia.className = 'keyDiamond'
      + (selectedIndices.has(idx) ? ' selected' : '')
      + (isTweened ? ' tweened' : '');
    dia.style.left = (k.frame * pxPerFrame) + 'px';
    dia.title = `frame ${k.frame}${isTweened ? ` — tween: ${k.ease}` : ''}`;
    dia.dataset.kfIndex = idx;
    dia.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      const additive = e.shiftKey || e.ctrlKey || e.metaKey;
      if (additive) {
        selectKeyframe(idx, true);
      } else if (!selectedIndices.has(idx)) {
        selectKeyframe(idx, false);
      }
      const dragIndices = [...selectedIndices];
      const dragKeys = dragIndices.map(i => tracks.keyframes[i]);
      keyframeDrag = {
        keys: dragKeys,
        startIndices: dragIndices,
        originalFrames: dragKeys.map(k2 => k2.frame),
        startClientX: e.clientX,
        deltaFrames: 0,
        moved: false,
        clickIdx: idx,
        additive
      };
      e.preventDefault();
    });
    laneKeyframes.appendChild(dia);
  });

  const ph = document.createElement('div');
  ph.className = 'playhead';
  ph.id = 'playhead-keyframes';
  ph.style.left = (playheadFrame * pxPerFrame) + 'px';
  laneKeyframes.appendChild(ph);
}

function previewKeyframeDrag(deltaFrames) {
  keyframeDrag.deltaFrames = deltaFrames;
  keyframeDrag.startIndices.forEach((idx, i) => {
    const origFrame = keyframeDrag.originalFrames[i];
    const newFrame = Math.max(0, Math.min(totalFrames - 1, origFrame + deltaFrames));
    const dia = laneKeyframes.querySelector(`.keyDiamond[data-kf-index="${idx}"]`);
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
    if (!drag.additive && selectedIndices.size > 1) {
      selectKeyframe(drag.clickIdx, false);
    }
    renderKeyframeLane();
    return;
  }

  const deltaFrames = drag.deltaFrames;
  if (deltaFrames === 0) { renderKeyframeLane(); return; }

  pushUndo();
  const keys = tracks.keyframes;
  const newFrames = drag.keys.map((k, i) => Math.max(0, Math.min(totalFrames - 1, drag.originalFrames[i] + deltaFrames)));

  newFrames.forEach(nf => {
    const collideIdx = keys.findIndex(k => k.frame === nf && !drag.keys.includes(k));
    if (collideIdx !== -1) keys.splice(collideIdx, 1);
  });

  drag.keys.forEach((k, i) => { k.frame = newFrames[i]; });
  sortKeyframes();

  selectedIndices = new Set(drag.keys.map(k => keys.indexOf(k)));
  primaryIndex = selectedIndices.size ? [...selectedIndices][selectedIndices.size - 1] : -1;
  refreshSelectionUI();
  drawPreviewFrame(playheadFrame);
  setStatus(`Moved ${drag.keys.length} keyframe(s) by ${deltaFrames} frame(s).`);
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
  renderKeyframeLane();
}

function updatePlayheadPositions() {
  const left = (playheadFrame * pxPerFrame) + 'px';
  const handle = document.getElementById('rulerPlayheadHandle');
  if (handle) handle.style.left = left;
  ['keyframes', 'audio'].forEach(t => {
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
  return {
    x: editingSpriteX,
    y: editingSpriteY,
    offsetX: Number(propOffsetXInput.value) || 0,
    offsetY: Number(propOffsetYInput.value) || 0
  };
}

function renderImageReplacerPreview() {
  const w = Number(frameWidthInput.value) || 164;
  const h = Number(headHeightInput.value) || 223;
  imageReplacerCanvas.width = w;
  imageReplacerCanvas.height = h;
  const ctx = imageReplacerCanvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  if (spriteImg) {
    ctx.drawImage(spriteImg, editingSpriteX, editingSpriteY, w, h, 0, 0, w, h);
  }
}

function paintCanvas(r) {
  const w = Number(frameWidthInput.value) || 164;
  const headH = Number(headHeightInput.value) || 223;
  const fullH = Number(frameHeightInput.value) || 380;

  previewCanvas.width = w;
  previewCanvas.height = fullH;
  previewCtx.clearRect(0, 0, w, fullH);

  if (spriteImg) {
    previewCtx.drawImage(spriteImg, r.x, r.y, w, headH, r.offsetX, r.offsetY, w, headH);
  }

  previewCtx.strokeStyle = 'rgba(255,255,255,0.15)';
  previewCtx.strokeRect(0, 0, w, headH);
}

function renderPreview() {
  paintCanvas(currentFieldValues());
}

function pushUndo() {
  undoStack.push(JSON.parse(JSON.stringify(tracks.keyframes)));
  if (undoStack.length > 100) undoStack.shift();
  redoStack = [];
}

function performUndo() {
  if (undoStack.length === 0) { setStatus('Nothing to undo.'); return; }
  redoStack.push(JSON.parse(JSON.stringify(tracks.keyframes)));
  tracks.keyframes = undoStack.pop();
  clearSelection();
  drawPreviewFrame(playheadFrame);
  setStatus('Undid last change.');
}

function performRedo() {
  if (redoStack.length === 0) { setStatus('Nothing to redo.'); return; }
  undoStack.push(JSON.parse(JSON.stringify(tracks.keyframes)));
  tracks.keyframes = redoStack.pop();
  clearSelection();
  drawPreviewFrame(playheadFrame);
  setStatus('Redid last change.');
}

function addKeyframeAtPlayhead() {
  const frame = playheadFrame;
  const keys = tracks.keyframes;
  const existingIdx = keys.findIndex(k => k.frame === frame);

  if (existingIdx !== -1) {
    selectKeyframe(existingIdx);
    setStatus(`A keyframe already exists at frame ${frame} — selected it.`);
    return;
  }

  pushUndo();
  const held = sampleStep(frame);
  keys.push({
    frame,
    x: held ? held.x : 0,
    y: held ? held.y : 0,
    offsetX: held ? held.offsetX : 0,
    offsetY: held ? held.offsetY : 0,
    ease: 'none'
  });
  sortKeyframes();
  const idx = keys.findIndex(k => k.frame === frame);
  selectKeyframe(idx);
  setStatus(`Added keyframe at frame ${frame}.`);
}

function commitKeyframeEdit() {
  if (primaryIndex < 0 || !tracks.keyframes[primaryIndex]) {
    setStatus('No keyframe selected — press K to add one at the playhead.');
    return;
  }
  const k = tracks.keyframes[primaryIndex];
  const offsetX = Number(propOffsetXInput.value) || 0;
  const offsetY = Number(propOffsetYInput.value) || 0;
  if (k.offsetX === offsetX && k.offsetY === offsetY && k.x === editingSpriteX && k.y === editingSpriteY) {
    setStatus(`No changes to commit for frame ${k.frame}.`);
    return;
  }
  pushUndo();
  k.x = editingSpriteX;
  k.y = editingSpriteY;
  k.offsetX = offsetX;
  k.offsetY = offsetY;
  setStatus(`Updated keyframe at frame ${k.frame}.`);
  renderKeyframeLane();
  renderPreview();
}

function switchPanelTab(name) {
  document.querySelectorAll('.panelTab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.panelTabContent').forEach(c => {
    c.style.display = (c.dataset.tabContent === name) ? '' : 'none';
  });
}

function selectKeyframe(idx, additive = false) {
  if (additive) {
    if (selectedIndices.has(idx)) selectedIndices.delete(idx);
    else selectedIndices.add(idx);
    primaryIndex = selectedIndices.has(idx) ? idx : ([...selectedIndices].pop() ?? -1);
  } else {
    selectedIndices = new Set([idx]);
    primaryIndex = idx;
  }
  refreshSelectionUI();
}

function clearSelection() {
  selectedIndices = new Set();
  primaryIndex = -1;
  refreshSelectionUI();
}

function refreshSelectionUI() {
  if (primaryIndex >= 0 && tracks.keyframes[primaryIndex]) {
    const k = tracks.keyframes[primaryIndex];
    editingSpriteX = k.x;
    editingSpriteY = k.y;
    propOffsetXInput.value = k.offsetX;
    propOffsetYInput.value = k.offsetY;
    propEaseInput.value = k.ease || 'none';
    const label = selectedIndices.size > 1
      ? `${selectedIndices.size} keyframes selected (editing frame ${k.frame})`
      : `keyframe @ frame ${k.frame}`;
    selectedFrameLabel.textContent = label;
    spriteEditFrameLabel.textContent = label;
    spriteEditEmpty.style.display = 'none';
    spriteEditFields.style.display = '';
    renderKeyframeLane();
    renderPreview();
    renderImageReplacerPreview();
    switchPanelTab('spriteEdit');
  } else {
    selectedFrameLabel.textContent = 'none';
    spriteEditEmpty.style.display = '';
    spriteEditFields.style.display = 'none';
    renderKeyframeLane();
    drawPreviewFrame(playheadFrame);
  }
}

[propOffsetXInput, propOffsetYInput].forEach(inp => {
  inp.addEventListener('input', () => renderPreview());
});

propEaseInput.addEventListener('change', () => {
  if (primaryIndex < 0 || !tracks.keyframes[primaryIndex]) return;
  pushUndo();
  tracks.keyframes[primaryIndex].ease = propEaseInput.value;
  const k = tracks.keyframes[primaryIndex];
  renderKeyframeLane();
  drawPreviewFrame(playheadFrame);
  setStatus(propEaseInput.value === 'none'
    ? `Tweening disabled for keyframe at frame ${k.frame}.`
    : `Tween set to "${propEaseInput.value}" for keyframe at frame ${k.frame} → next keyframe.`);
});

function deleteSelectedKeys() {
  if (selectedIndices.size === 0) { setStatus('No keyframe selected.'); return; }
  pushUndo();
  const keys = tracks.keyframes;
  const count = selectedIndices.size;
  const remaining = keys.length - count;

  if (remaining < 1) {
    tracks.keyframes = [{ frame: 0, x: 0, y: 0, offsetX: 0, offsetY: 0, ease: 'none' }];
  } else {
    const sortedDesc = [...selectedIndices].sort((a, b) => b - a);
    sortedDesc.forEach(i => keys.splice(i, 1));
  }
  selectedIndices = new Set();
  primaryIndex = -1;
  refreshSelectionUI();
  drawPreviewFrame(playheadFrame);
  setStatus(remaining < 1
    ? 'Deleted all keyframes — reset to a single default keyframe at frame 0.'
    : `Deleted ${count} keyframe(s).`);
}

function copySelectedKeys() {
  if (selectedIndices.size === 0) { setStatus('No keyframe(s) selected to copy.'); return; }
  const keys = [...selectedIndices].map(i => tracks.keyframes[i]).sort((a, b) => a.frame - b.frame);
  const baseFrame = keys[0].frame;
  keyClipboard = keys.map(k => ({
    frameOffset: k.frame - baseFrame, x: k.x, y: k.y, offsetX: k.offsetX, offsetY: k.offsetY, ease: k.ease || 'none'
  }));
  setStatus(`Copied ${keyClipboard.length} keyframe(s). Move the playhead and press Ctrl+V to paste.`);
}

function pasteKeysAtPlayhead() {
  if (!keyClipboard || keyClipboard.length === 0) { setStatus('Clipboard is empty — copy keyframe(s) first (Ctrl+C).'); return; }
  pushUndo();
  const keys = tracks.keyframes;
  const pastedFrames = new Set();

  keyClipboard.forEach(c => {
    const frame = Math.max(0, Math.min(totalFrames - 1, playheadFrame + c.frameOffset));
    pastedFrames.add(frame);
    let idx = keys.findIndex(k => k.frame === frame);
    const entry = { frame, x: c.x, y: c.y, offsetX: c.offsetX, offsetY: c.offsetY, ease: c.ease || 'none' };
    if (idx === -1) keys.push(entry); else keys[idx] = entry;
  });
  sortKeyframes();

  selectedIndices = new Set();
  keys.forEach((k, i) => { if (pastedFrames.has(k.frame)) selectedIndices.add(i); });
  primaryIndex = selectedIndices.size ? [...selectedIndices][0] : -1;
  refreshSelectionUI();
  drawPreviewFrame(playheadFrame);
  setStatus(`Pasted ${keyClipboard.length} keyframe(s) at frame ${playheadFrame}.`);
}

totalFramesInput.addEventListener('change', () => {
  totalFrames = Math.max(1, Number(totalFramesInput.value) || 60);
  renderTimeline();
});

laneKeyframes.addEventListener('mousedown', (e) => {
  if (e.target.classList.contains('keyDiamond')) return;
  const rect = laneKeyframes.getBoundingClientRect();
  const startX = e.clientX - rect.left;
  marquee = { startX, curX: startX, additive: e.shiftKey || e.ctrlKey || e.metaKey };
  renderMarqueeBox();
  e.preventDefault();
});

window.addEventListener('mousemove', (e) => {
  if (!marquee) return;
  const rect = laneKeyframes.getBoundingClientRect();
  marquee.curX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
  renderMarqueeBox();
});

window.addEventListener('mouseup', () => {
  if (!marquee) return;
  const x1 = Math.min(marquee.startX, marquee.curX);
  const x2 = Math.max(marquee.startX, marquee.curX);
  const f1 = x1 / pxPerFrame;
  const f2 = x2 / pxPerFrame;
  const additive = marquee.additive;
  const dragged = Math.abs(marquee.curX - marquee.startX) > 2;
  marquee = null;

  if (!dragged) {
    if (!additive) { selectedIndices = new Set(); primaryIndex = -1; refreshSelectionUI(); }
    return;
  }

  const hits = [];
  tracks.keyframes.forEach((k, i) => {
    if (k.frame >= f1 - 0.001 && k.frame <= f2 + 0.001) hits.push(i);
  });
  if (!additive) selectedIndices = new Set();
  hits.forEach(i => selectedIndices.add(i));
  primaryIndex = selectedIndices.size ? [...selectedIndices][selectedIndices.size - 1] : -1;
  refreshSelectionUI();
  if (hits.length) setStatus(`Selected ${hits.length} keyframe(s) via marquee.`);
});

function renderMarqueeBox() {
  let box = document.getElementById('marqueeBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'marqueeBox';
    box.className = 'marqueeBox';
    laneKeyframes.appendChild(box);
  }
  const x = Math.min(marquee.startX, marquee.curX);
  const w = Math.abs(marquee.curX - marquee.startX);
  box.style.left = x + 'px';
  box.style.width = w + 'px';
}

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
  if (!spriteImg || primaryIndex < 0 || !tracks.keyframes[primaryIndex]) return;
  const w = Number(frameWidthInput.value) || 164;
  const headH = Number(headHeightInput.value) || 223;
  const r = currentFieldValues();
  const p = previewToCanvasPixel(e);

  if (p.x < r.offsetX || p.x > r.offsetX + w || p.y < r.offsetY || p.y > r.offsetY + headH) return;

  gizmoDrag = {
    startClientX: e.clientX,
    startClientY: e.clientY,
    startOffsetX: r.offsetX,
    startOffsetY: r.offsetY,
    scaleX: p.scaleX,
    scaleY: p.scaleY,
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
  const k = tracks.keyframes[primaryIndex];
  if (!k) return;
  k.offsetX = offsetX;
  k.offsetY = offsetY;
  propOffsetXInput.value = offsetX;
  propOffsetYInput.value = offsetY;
  renderPreview();
}

function seekTo(frame) {
  stopPlaying();
  playheadFrame = Math.max(0, Math.min(totalFrames - 1, frame));
  if (audioEl) audioEl.currentTime = playheadFrame / getFps();
  drawPreviewFrame(playheadFrame);
  renderKeyframeLane();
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
  playPauseBtn.textContent = '⏸';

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
  playing = false;
  playPauseBtn.textContent = '▶';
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

document.getElementById('openAudioBtn').addEventListener('click', async () => {
  const result = await window.electronAPI.openAudio();
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  audioFilePath = result.filePath;
  await loadAudio(result.base64);
});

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

document.querySelectorAll('.sliceModeTab').forEach(tab => {
  tab.addEventListener('click', () => setSliceMode(tab.dataset.mode));
});

function setSliceMode(mode) {
  sliceMode = mode;
  document.querySelectorAll('.sliceModeTab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
  document.getElementById('sliceModeAuto').style.display = mode === 'auto' ? '' : 'none';
  document.getElementById('sliceModeGrid').style.display = mode === 'grid' ? '' : 'none';
  document.getElementById('sliceModeManual').style.display = mode === 'manual' ? '' : 'none';
  drawSliceOverlay();
}

function drawSliceOverlay() {
  sliceOverlayCtx.clearRect(0, 0, sliceOverlayCanvas.width, sliceOverlayCanvas.height);
  if (!spriteImg) return;

  libraryFrames.forEach((f, i) => {
    sliceOverlayCtx.strokeStyle = i === selectedLibraryIndex
      ? '#ff7a5c'
      : (f.source === 'auto' ? '#5b9dff' : f.source === 'grid' ? '#6fcf7a' : '#c095f5');
    sliceOverlayCtx.lineWidth = i === selectedLibraryIndex ? 3 : 1.5;
    sliceOverlayCtx.strokeRect(f.x + 0.5, f.y + 0.5, f.w, f.h);
  });

  if (sliceMode === 'grid') {
    const preview = computeGridFrames();
    sliceOverlayCtx.strokeStyle = 'rgba(111, 207, 122, 0.55)';
    sliceOverlayCtx.lineWidth = 1;
    preview.forEach(f => sliceOverlayCtx.strokeRect(f.x + 0.5, f.y + 0.5, f.w, f.h));
  }

  if (manualDrag) {
    const x = Math.min(manualDrag.startX, manualDrag.curX);
    const y = Math.min(manualDrag.startY, manualDrag.curY);
    const w = Math.abs(manualDrag.curX - manualDrag.startX);
    const h = Math.abs(manualDrag.curY - manualDrag.startY);
    sliceOverlayCtx.setLineDash([4, 3]);
    sliceOverlayCtx.strokeStyle = '#ff7a5c';
    sliceOverlayCtx.lineWidth = 2;
    sliceOverlayCtx.strokeRect(x, y, w, h);
    sliceOverlayCtx.setLineDash([]);
  }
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

  const targetW = Number(frameWidthInput.value) || 164;
  const targetH = Number(headHeightInput.value) || 223;

  libraryFrames.forEach((f, i) => {
    const el = document.createElement('div');
    el.className = 'libFrame' + (i === selectedLibraryIndex ? ' selected' : '');
    el.draggable = true;
    el.title = `#${i} — (${f.x}, ${f.y}) ${f.w}×${f.h}, source: ${f.source}\n`
      + `Click to select, drag onto the Keyframes track, or use the × to delete.`;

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
      warn.title = `Size ${f.w}×${f.h} differs from the configured ${targetW}×${targetH}. `
        + `Only its (x, y) origin is used when placed — the engine always crops at the configured Width × Head Height.`;
      el.appendChild(warn);
    }

    const del = document.createElement('button');
    del.textContent = '×';
    del.title = 'Delete this frame';
    del.style.cssText = 'position:absolute; top:2px; left:2px; width:16px; height:16px; padding:0; '
      + 'line-height:14px; font-size:12px; display:none; border-radius:4px;';
    del.addEventListener('click', (e) => { e.stopPropagation(); removeLibraryFrame(i); });
    el.addEventListener('mouseenter', () => { del.style.display = ''; });
    el.addEventListener('mouseleave', () => { del.style.display = 'none'; });
    el.appendChild(del);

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
  const frame = Math.max(0, Math.min(totalFrames - 1, targetFrame));
  const keys = tracks.keyframes;
  let idx = keys.findIndex(k => k.frame === frame);

  if (idx === -1) {
    const held = sampleStep(frame) || { x: 0, y: 0, offsetX: 0, offsetY: 0, ease: 'none' };
    keys.push({ frame, x: f.x, y: f.y, offsetX: held.offsetX, offsetY: held.offsetY, ease: 'none' });
    sortKeyframes();
    idx = keys.findIndex(k => k.frame === frame);
  } else {
    keys[idx] = { ...keys[idx], x: f.x, y: f.y };
  }

  selectedIndices = new Set([idx]);
  primaryIndex = idx;
  refreshSelectionUI();
  setStatus(`Placed library frame #${libIdx} onto the timeline at frame ${frame}.`);
}

function placeLibraryFrameOnActive(libIdx) {
  const f = libraryFrames[libIdx];
  if (!f) return;

  if (primaryIndex >= 0 && tracks.keyframes[primaryIndex]) {
    pushUndo();
    const k = tracks.keyframes[primaryIndex];
    k.x = f.x;
    k.y = f.y;
    editingSpriteX = f.x;
    editingSpriteY = f.y;
    renderKeyframeLane();
    renderPreview();
    renderImageReplacerPreview();
    setStatus(`Placed library frame #${libIdx} onto the selected keyframe (frame ${k.frame}).`);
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

laneKeyframes.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  laneKeyframes.classList.add('dropTarget');
});
laneKeyframes.addEventListener('dragleave', () => laneKeyframes.classList.remove('dropTarget'));
laneKeyframes.addEventListener('drop', (e) => {
  e.preventDefault();
  laneKeyframes.classList.remove('dropTarget');
  const libIdx = Number(e.dataTransfer.getData('text/plain'));
  if (Number.isNaN(libIdx)) return;
  placeLibraryFrameAtFrame(libIdx, frameFromRulerEvent(e));
});

frameWidthInput.addEventListener('input', () => { renderFrameLibrary(); renderImageReplacerPreview(); });
headHeightInput.addEventListener('input', () => { renderFrameLibrary(); renderImageReplacerPreview(); });

function computeGridFrames() {
  if (!spriteImg) return Object.assign([], { _cols: 0, _rows: 0 });
  const fw = Math.max(1, Number(document.getElementById('gridFrameW').value) || 1);
  const fh = Math.max(1, Number(document.getElementById('gridFrameH').value) || 1);
  const sx = Math.max(0, Number(document.getElementById('gridSpacingX').value) || 0);
  const sy = Math.max(0, Number(document.getElementById('gridSpacingY').value) || 0);
  const ox = Math.max(0, Number(document.getElementById('gridOffsetX').value) || 0);
  const oy = Math.max(0, Number(document.getElementById('gridOffsetY').value) || 0);
  const w = spriteImg.naturalWidth, h = spriteImg.naturalHeight;
  const cols = Math.max(0, Math.floor((w - ox + sx) / (fw + sx)));
  const rows = Math.max(0, Math.floor((h - oy + sy) / (fh + sy)));

  const frames = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      frames.push({ x: ox + c * (fw + sx), y: oy + r * (fh + sy), w: fw, h: fh, source: 'grid' });
    }
  }
  frames._cols = cols;
  frames._rows = rows;
  return frames;
}

function updateGridSummary() {
  const summary = document.getElementById('gridSummary');
  if (!spriteImg) { summary.textContent = 'Load a sprite sheet to preview the grid.'; return; }
  const frames = computeGridFrames();
  summary.textContent = `${frames._cols} col(s) × ${frames._rows} row(s) = ${frames.length} frame(s).`;
}

['gridFrameW', 'gridFrameH', 'gridSpacingX', 'gridSpacingY', 'gridOffsetX', 'gridOffsetY'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    updateGridSummary();
    drawSliceOverlay();
  });
});

document.getElementById('gridApplyBtn').addEventListener('click', () => {
  if (!spriteImg) { setStatus('Load a sprite sheet first.'); return; }
  const frames = computeGridFrames();
  if (frames.length === 0) { setStatus('Grid produced no frames — check Frame W/H against the sheet size.'); return; }
  if (libraryFrames.length > 0 &&
      !confirm(`Replace the ${libraryFrames.length} frame(s) already in the library with this ${frames.length}-frame grid?`)) return;
  setLibraryFrames(frames);
  setStatus(`Grid applied: ${frames.length} frame(s) (${frames._cols}×${frames._rows}) added to the library.`);
});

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

document.getElementById('manualBoxMode').addEventListener('change', (e) => {
  manualBoxMode = e.target.value;
});
document.getElementById('manualClearBtn').addEventListener('click', () => {
  if (libraryFrames.length && !confirm('Clear all frames in the library?')) return;
  setLibraryFrames([]);
  setStatus('Frame library cleared.');
});

sliceOverlayCanvas.addEventListener('mousedown', (e) => {
  if (!spriteImg || sliceMode !== 'manual' || manualBoxMode !== 'freeform') return;
  const p = sheetClientToImagePixel(e);
  manualDrag = { startX: p.x, startY: p.y, curX: p.x, curY: p.y };
  drawSliceOverlay();
});
sliceOverlayCanvas.addEventListener('mousemove', (e) => {
  if (!manualDrag) return;
  const p = sheetClientToImagePixel(e);
  manualDrag.curX = p.x; manualDrag.curY = p.y;
  drawSliceOverlay();
});
window.addEventListener('mouseup', () => {
  if (!manualDrag) return;
  const x = Math.min(manualDrag.startX, manualDrag.curX);
  const y = Math.min(manualDrag.startY, manualDrag.curY);
  const w = Math.abs(manualDrag.curX - manualDrag.startX);
  const h = Math.abs(manualDrag.curY - manualDrag.startY);
  manualDrag = null;
  if (w >= 2 && h >= 2) {
    addLibraryFrame({ x, y, w, h, source: 'manual' });
    setStatus(`Manual frame added at (${x}, ${y}), ${w}×${h}.`);
  } else {
    drawSliceOverlay();
  }
});

sliceOverlayCanvas.addEventListener('click', (e) => {
  if (!spriteImg || sliceMode !== 'manual' || manualBoxMode !== 'fixed') return;
  const p = sheetClientToImagePixel(e);
  const fw = Number(frameWidthInput.value) || 164;
  const fh = Number(headHeightInput.value) || 223;
  addLibraryFrame({ x: p.x, y: p.y, w: fw, h: fh, source: 'manual' });
  setStatus(`Manual frame added at (${p.x}, ${p.y}).`);
});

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

const propFieldEls = [propOffsetXInput, propOffsetYInput];

document.addEventListener('keydown', (e) => {
  const typing = document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
  const typingInPropField = document.activeElement && propFieldEls.includes(document.activeElement);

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
  } else if (e.key === 'Enter' && (!typing || typingInPropField)) {
    e.preventDefault();
    commitKeyframeEdit();
  } else if (e.key === 'Escape' && !typing) {
    e.preventDefault();
    clearSelection();
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && !typing) {
    e.preventDefault();
    deleteSelectedKeys();
  } else if (e.ctrlKey && (e.key === 'z' || e.key === 'Z') && e.shiftKey && !typing) {
    e.preventDefault();
    performRedo();
  } else if (e.ctrlKey && (e.key === 'z' || e.key === 'Z') && !typing) {
    e.preventDefault();
    performUndo();
  } else if (e.ctrlKey && (e.key === 'y' || e.key === 'Y') && !typing) {
    e.preventDefault();
    performRedo();
  } else if (e.ctrlKey && (e.key === 'a' || e.key === 'A') && !typing) {
    e.preventDefault();
    selectedIndices = new Set(tracks.keyframes.map((_, i) => i));
    primaryIndex = selectedIndices.size ? tracks.keyframes.length - 1 : -1;
    refreshSelectionUI();
  } else if ((e.key === 'p' || e.key === 'P') && !typing) {
    e.preventDefault();
    if (selectedLibraryIndex >= 0) placeLibraryFrameOnActive(selectedLibraryIndex);
  } else if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && !typing) {
    e.preventDefault();
    copySelectedKeys();
  } else if (e.ctrlKey && (e.key === 'v' || e.key === 'V') && !typing) {
    e.preventDefault();
    pasteKeysAtPlayhead();
  } else if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    document.getElementById('saveJsonBtn').click();
  } else if (e.ctrlKey && e.key === 'o') {
    e.preventDefault();
    document.getElementById('openJsonBtn').click();
  }
});

document.querySelectorAll('.panelTab').forEach(tab => {
  tab.addEventListener('click', () => switchPanelTab(tab.dataset.tab));
});

document.getElementById('openSpriteBtn').addEventListener('click', async () => {
  const result = await window.electronAPI.openSprite();
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  spriteFilePath = result.filePath;
  spriteImg = new Image();
  spriteImg.onload = () => {
    drawSheet();
    renderFrameLibrary();
    renderImageReplacerPreview();
    setStatus(`Sprite sheet loaded: ${spriteFilePath} (${spriteImg.naturalWidth}x${spriteImg.naturalHeight})`);
    drawPreviewFrame(playheadFrame);
    runAutoDetect(true);
  };
  spriteImg.onerror = () => setStatus('Could not decode that image — it may be corrupted or an unsupported format.');
  spriteImg.src = result.base64;
});

function importFromArrayFrame(arrayFrame) {
  const keyframes = [];
  let prevX = 0, prevY = 0, prevOX = 0, prevOY = 0;
  let first = true;

  arrayFrame.forEach((entry, i) => {
    let x = prevX, y = prevY, p3 = prevOX, p4 = prevOY;
    try {
      const parts = String(entry.prop).split(',').map(Number);
      if (parts.length < 4 || parts.some(n => Number.isNaN(n))) throw new Error('bad prop');
      [x, y, p3, p4] = parts;
    } catch (e) {}
    if (first || x !== prevX || y !== prevY || p3 !== prevOX || p4 !== prevOY) {
      keyframes.push({ frame: i, x, y, offsetX: p3, offsetY: p4, ease: 'none' });
    }
    prevX = x; prevY = y; prevOX = p3; prevOY = p4;
    first = false;
  });

  if (keyframes.length === 0) keyframes.push({ frame: 0, x: 0, y: 0, offsetX: 0, offsetY: 0, ease: 'none' });

  return { keyframes };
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

    const arrayFrame = Array.isArray(json.arrayFrame) ? json.arrayFrame : [];
    totalFrames = arrayFrame.length || 60;

    tracks = importFromArrayFrame(arrayFrame);

    animeNameInput.value = character.animeName;
    frameWidthInput.value = character.width;
    frameHeightInput.value = character.height;
    headHeightInput.value = character.headHeight;
    percentageMaxInput.value = character.percentageMax;
    totalFramesInput.value = totalFrames;

    selectedIndices = new Set();
    primaryIndex = -1;
    keyClipboard = null;
    undoStack = [];
    redoStack = [];
    playheadFrame = 0;
    spriteEditEmpty.style.display = '';
    spriteEditFields.style.display = 'none';
    selectedFrameLabel.textContent = 'none';
    renderTimeline();
    renderFrameLibrary();
    drawPreviewFrame(0);
    setStatus(`Loaded JSON: ${sourceJsonPath} -- compressed ${arrayFrame.length} frames into ` +
      `${tracks.keyframes.length} keyframe(s). Note: tweening is not auto-detected from raw JSON — re-apply Tween settings if needed.`);
  } catch (e) {
    setStatus('Failed to read animation data from this JSON: ' + e.message);
  }
});

function bakeArrayFrame() {
  const arrayFrame = [];
  for (let f = 0; f < totalFrames; f++) {
    const r = resolveFrame(f);
    arrayFrame.push({ prop: [r.x, r.y, Math.round(r.offsetX), Math.round(r.offsetY)].join(',') });
  }
  return arrayFrame;
}

document.getElementById('saveJsonBtn').addEventListener('click', async () => {
  syncCharacterFromInputs();

  const output = {
    animeName: character.animeName,
    percentageMax: String(character.percentageMax),
    totalFrame: String(totalFrames),
    width: String(character.width),
    height: String(character.height),
    headHeight: String(character.headHeight),
    arrayFrame: bakeArrayFrame()
  };

  const suggestedName = (character.animeName || 'anime').replace(/[^a-z0-9_-]/gi, '_') + '.json';
  const result = await window.electronAPI.saveJson(output, suggestedName);
  if (!result) return;
  if (result.error) { setStatus(result.error); return; }
  setStatus(`Baked ${totalFrames} frames from keyframes -> saved to: ${result.filePath}`);
});

document.getElementById('newBtn').addEventListener('click', () => {
  character = { animeName: 'Name Here', percentageMax: 0.2, width: 164, height: 380, headHeight: 223 };
  totalFrames = 60;
  tracks = { keyframes: [{ frame: 0, x: 0, y: 0, offsetX: 0, offsetY: 0, ease: 'none' }] };
  selectedIndices = new Set();
  primaryIndex = -1;
  keyClipboard = null;
  undoStack = [];
  redoStack = [];
  playheadFrame = 0;
  setLibraryFrames([]);

  animeNameInput.value = character.animeName;
  frameWidthInput.value = character.width;
  frameHeightInput.value = character.height;
  headHeightInput.value = character.headHeight;
  percentageMaxInput.value = character.percentageMax;
  totalFramesInput.value = totalFrames;

  spriteEditEmpty.style.display = '';
  spriteEditFields.style.display = 'none';
  selectedFrameLabel.textContent = 'none';
  renderTimeline();
  drawPreviewFrame(0);
  setStatus('New character started. Open a sprite sheet to begin.');
});

// ---------- Resizable panels ----------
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

function attachColResize(handle, targetEl, { min = 200, max = 560 } = {}) {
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
  });
  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    handle.classList.remove('active');
    document.body.style.cursor = '';
  });
}

attachRowResize(document.getElementById('resizeFrameLibrary'), document.getElementById('frameLibraryDock'), { min: 90, max: 500 });
attachRowResize(document.getElementById('resizeTimeline'), document.getElementById('timelineDock'), { min: 120, max: 640 });
attachColResize(document.getElementById('resizeSidePanel'), document.getElementById('sidePanel'), { min: 220, max: 560 });

setSliceMode('auto');
ensureAudioPlayhead();
applyZoom();
renderTimeline();
renderFrameLibrary();