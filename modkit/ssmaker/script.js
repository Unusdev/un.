// ---------- Inlined helpers (no external file needed) ----------
function _(query) {
  return document.querySelector(query);
}
function aspectRatioConvert(base, img) {
  var rw = img[0] / base[0],
      rh = img[1] / base[1],
      ar = rw > rh ? rw : rh;
  var x = (base[0] / 2) - ((img[0] / ar) / 2),
      y = (base[1] / 2) - ((img[1] / ar) / 2);
  return [x, y, (img[0] / ar), (img[1] / ar)];
}
function zipImg(name) {
  var canvas = document.getElementById(name);
  var datauri = canvas.toDataURL('image/png');
  var data = datauri.replace(/^data:image\/\w+;base64,/, "");
  return data;
}

// ---------- App state ----------
const frames = []; // { file, name, img, dataUrl }

const columnsInput = _('#columns');
const paddingInput = _('#padding');
const frameSizeMode = _('#frameSizeMode');
const fixedSizeRow = _('#fixedSizeRow');
const fixedWidthInput = _('#fixedWidth');
const fixedHeightInput = _('#fixedHeight');
const showGridInput = _('#showGrid');
const reserveBaseInput = _('#reserveBase');
const sheetNameInput = _('#sheetName');
const dropzone = _('#dropzone');
const fileInput = _('#fileInput');
const frameListEl = _('#frameList');
const previewHint = _('#previewHint');
const canvas = _('#sheetCanvas');
const ctx = canvas.getContext('2d');
const exportBtn = _('#exportBtn');

// Default cell size used only to draw the guide grid before any
// images have been added, so the canvas isn't just an empty box.
const PLACEHOLDER_CELL = 120;
// How many empty guide rows to show past the last real frame,
// so there's always a bit of "here's where the next one goes" visible.
const GUIDE_LOOKAHEAD_ROWS = 1;

// The first 3 frames of an Incredibox polo sheet are always these
// fixed roles (matching the Polo Template Generator convention),
// everything after that is numbered heads.
const BASE_ROLES = [
  { label: 'Default', rgb: '255,106,95' },
  { label: 'Headless', rgb: '59,167,143' },
  { label: 'Silhouette', rgb: '77,171,247' },
];

function getCellRole(i) {
  if (reserveBaseInput.checked && i < 3) return BASE_ROLES[i];
  const headNum = reserveBaseInput.checked ? i - 2 : i + 1;
  return { label: reserveBaseInput.checked ? `Head ${headNum}` : String(i + 1), rgb: null };
}

function download(filename, dataUri) {
  var pom = document.createElement('a');
  pom.setAttribute('href', dataUri);
  pom.setAttribute('download', filename);
  document.body.appendChild(pom);
  pom.click();
  pom.remove();
}

// ---------- File loading ----------
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  addFiles(e.dataTransfer.files);
});
fileInput.addEventListener('change', () => {
  addFiles(fileInput.files);
  fileInput.value = '';
});

function addFiles(fileList) {
  const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        frames.push({ file, name: file.name, img, dataUrl: e.target.result });
        renderFrameList();
        drawSheet();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ---------- Frame list (reorderable) ----------
function renderFrameList() {
  frameListEl.innerHTML = '';
  frames.forEach((f, i) => {
    const role = getCellRole(i);
    const badgeText = role.rgb ? role.label[0] : role.label;
    const badgeStyle = role.rgb ? ` style="background:rgb(${role.rgb});color:#fff;"` : '';
    const el = document.createElement('div');
    el.className = 'frame-item';
    el.draggable = true;
    el.dataset.index = i;
    el.innerHTML = `
      <span class="index-badge" title="${role.label}"${badgeStyle}>${badgeText}</span>
      <img class="thumb" src="${f.dataUrl}" alt="">
      <span class="fname">${f.name}</span>
      <button class="remove-btn" data-index="${i}">&times;</button>
    `;
    frameListEl.appendChild(el);
  });
}

frameListEl.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-btn')) {
    const i = Number(e.target.dataset.index);
    frames.splice(i, 1);
    renderFrameList();
    drawSheet();
  }
});

let dragSrcIndex = null;
frameListEl.addEventListener('dragstart', (e) => {
  const item = e.target.closest('.frame-item');
  if (!item) return;
  dragSrcIndex = Number(item.dataset.index);
  item.classList.add('dragging');
});
frameListEl.addEventListener('dragend', (e) => {
  const item = e.target.closest('.frame-item');
  if (item) item.classList.remove('dragging');
});
frameListEl.addEventListener('dragover', (e) => e.preventDefault());
frameListEl.addEventListener('drop', (e) => {
  e.preventDefault();
  const item = e.target.closest('.frame-item');
  if (!item || dragSrcIndex === null) return;
  const destIndex = Number(item.dataset.index);
  if (destIndex === dragSrcIndex) return;
  const [moved] = frames.splice(dragSrcIndex, 1);
  frames.splice(destIndex, 0, moved);
  dragSrcIndex = null;
  renderFrameList();
  drawSheet();
});

// ---------- Options ----------
frameSizeMode.addEventListener('change', () => {
  fixedSizeRow.classList.toggle('hidden', frameSizeMode.value !== 'fixed');
  drawSheet();
});
[columnsInput, paddingInput, fixedWidthInput, fixedHeightInput, showGridInput].forEach((el) =>
  el.addEventListener('input', drawSheet)
);
reserveBaseInput.addEventListener('input', () => {
  renderFrameList();
  drawSheet();
});

// ---------- Sheet rendering ----------
let lastLayout = null;

function computeLayout() {
  const columns = Math.max(1, parseInt(columnsInput.value) || 1); // heads per row
  const padding = Math.max(0, parseInt(paddingInput.value) || 0);
  const reserve = reserveBaseInput.checked;
  const fixed = frameSizeMode.value === 'fixed';

  const headFrames = reserve ? frames.slice(3) : frames;
  let headW, headH;
  if (fixed) {
    headW = Math.max(1, parseInt(fixedWidthInput.value) || 1);
    headH = Math.max(1, parseInt(fixedHeightInput.value) || 1);
  } else if (headFrames.length) {
    headW = headFrames.reduce((m, f) => Math.max(m, f.img.naturalWidth), 1);
    headH = headFrames.reduce((m, f) => Math.max(m, f.img.naturalHeight), 1);
  } else {
    headW = PLACEHOLDER_CELL;
    headH = PLACEHOLDER_CELL;
  }

  const cells = [];
  let canvasWidth, canvasHeight;

  if (reserve) {
    // Default / Headless / Silhouette: 3 fixed columns sharing one tall row,
    // exactly like the Polo Template Generator's body row.
    const bodyFrames = frames.slice(0, 3);
    let bodyW, bodyH;
    if (fixed) {
      bodyW = headW;
      bodyH = Math.max(headH * 2, PLACEHOLDER_CELL * 2);
    } else if (bodyFrames.length) {
      bodyW = bodyFrames.reduce((m, f) => Math.max(m, f.img.naturalWidth), 1);
      bodyH = bodyFrames.reduce((m, f) => Math.max(m, f.img.naturalHeight), 1);
    } else {
      bodyW = PLACEHOLDER_CELL;
      bodyH = PLACEHOLDER_CELL * 2;
    }

    for (let i = 0; i < 3; i++) {
      cells.push({ x: padding + i * (bodyW + padding), y: padding, w: bodyW, h: bodyH });
    }

    // Heads grid sits in its own row block underneath, wrapping at `columns`
    // independently of the 3-wide body row above it.
    const headCount = Math.max(0, frames.length - 3);
    const headRows = Math.max(1, (headCount ? Math.ceil(headCount / columns) : 0) + GUIDE_LOOKAHEAD_ROWS);
    const headsStartY = padding + bodyH + padding;
    for (let r = 0; r < headRows; r++) {
      for (let c = 0; c < columns; c++) {
        cells.push({
          x: padding + c * (headW + padding),
          y: headsStartY + r * (headH + padding),
          w: headW,
          h: headH
        });
      }
    }

    canvasWidth = Math.max(3 * bodyW + padding * 4, columns * headW + padding * (columns + 1));
    canvasHeight = headsStartY + headRows * (headH + padding);
  } else {
    const rows = Math.max(1, (frames.length ? Math.ceil(frames.length / columns) : 0) + GUIDE_LOOKAHEAD_ROWS);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        cells.push({
          x: padding + c * (headW + padding),
          y: padding + r * (headH + padding),
          w: headW,
          h: headH
        });
      }
    }
    canvasWidth = columns * headW + padding * (columns + 1);
    canvasHeight = rows * headH + padding * (rows + 1);
  }

  return { columns, padding, cells, canvasWidth, canvasHeight };
}

// Draws dashed labelled boxes over every cell in the grid (filled or not),
// so the user always has a clear "here's Default, here's Head 2..." map
// of the sheet, the same way the Polo Template Generator's reference boxes work.
function drawGridGuide(layout) {
  if (!showGridInput.checked) return;
  ctx.save();
  ctx.textBaseline = 'top';

  layout.cells.forEach((cell, i) => {
    const filled = i < frames.length;
    const role = getCellRole(i);
    const fontSize = Math.max(10, Math.min(14, cell.w * 0.11));
    ctx.font = `600 ${fontSize}px -apple-system, sans-serif`;

    ctx.setLineDash(filled ? [] : [5, 4]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = role.rgb
      ? `rgba(${role.rgb}, ${filled ? 0.55 : 0.75})`
      : (filled ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 181, 69, 0.55)');
    ctx.strokeRect(cell.x + 0.5, cell.y + 0.5, cell.w - 1, cell.h - 1);

    ctx.fillStyle = role.rgb
      ? `rgba(${role.rgb}, ${filled ? 0.9 : 0.95})`
      : (filled ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 181, 69, 0.9)');
    ctx.fillText(role.label, cell.x + 4, cell.y + 4);
  });
  ctx.restore();
}

// ---------- Canvas drag-to-swap ----------
// Lets the user grab a frame directly on the rendered sheet and drop it
// on another cell to swap the two frames' positions.
let canvasDragIndex = null;
let canvasDragOverIndex = null;

function getCellIndexFromEvent(e) {
  if (!lastLayout) return null;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  for (let i = 0; i < lastLayout.cells.length; i++) {
    const c = lastLayout.cells[i];
    if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return i;
  }
  return null;
}

function drawDragHighlight() {
  if (canvasDragIndex === null || !lastLayout) return;
  const highlight = (idx, color) => {
    if (idx === null || idx < 0) return;
    const cell = lastLayout.cells[idx];
    if (!cell) return;
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.strokeRect(cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 2);
    ctx.restore();
  };
  highlight(canvasDragIndex, 'rgba(255, 181, 69, 0.9)');
  if (canvasDragOverIndex !== null && canvasDragOverIndex !== canvasDragIndex) {
    highlight(canvasDragOverIndex, 'rgba(255, 255, 255, 0.9)');
  }
}

canvas.addEventListener('mousedown', (e) => {
  const idx = getCellIndexFromEvent(e);
  if (idx === null || idx >= frames.length) return; // only start a drag from a filled cell
  canvasDragIndex = idx;
  canvas.classList.add('grabbing');
  e.preventDefault();
});

document.addEventListener('mousemove', (e) => {
  if (canvasDragIndex === null) return;
  canvasDragOverIndex = getCellIndexFromEvent(e);
  drawSheet();
});

document.addEventListener('mouseup', (e) => {
  if (canvasDragIndex === null) return;
  const idx = getCellIndexFromEvent(e);
  canvas.classList.remove('grabbing');
  if (idx !== null && idx < frames.length && idx !== canvasDragIndex) {
    const tmp = frames[canvasDragIndex];
    frames[canvasDragIndex] = frames[idx];
    frames[idx] = tmp;
    renderFrameList();
  }
  canvasDragIndex = null;
  canvasDragOverIndex = null;
  drawSheet();
});

function drawSheet() {
  const layout = computeLayout();
  lastLayout = layout;
  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  exportBtn.disabled = frames.length === 0;
  previewHint.classList.toggle('hidden', frames.length > 0);

  const coordinates = [];
  frames.forEach((f, i) => {
    const cell = layout.cells[i];
    if (!cell) return;

    const vals = aspectRatioConvert([cell.w, cell.h], [f.img.naturalWidth, f.img.naturalHeight]);
    const drawX = cell.x + vals[0];
    const drawY = cell.y + vals[1];
    const drawW = vals[2];
    const drawH = vals[3];

    ctx.drawImage(f.img, 0, 0, f.img.naturalWidth, f.img.naturalHeight, drawX, drawY, drawW, drawH);

    coordinates.push({
      index: i,
      role: getCellRole(i).label,
      name: f.name,
      x: cell.x,
      y: cell.y,
      width: cell.w,
      height: cell.h
    });
  });
  lastLayout.coordinates = coordinates;

  drawGridGuide(layout);
  drawDragHighlight();
}

// ---------- Export ----------
exportBtn.addEventListener('click', () => {
  if (!lastLayout || !frames.length) return;
  const name = sheetNameInput.value.trim() || 'spritesheet';

  const zip = new JSZip();
  zip.file(`${name}.png`, zipImg('sheetCanvas'), { base64: true });
  zip.file(`${name}-coordinates.json`, JSON.stringify(lastLayout.coordinates, null, '\t'));

  const readableCoords = lastLayout.coordinates
    .map(c => `[${c.role}] ${c.name}: x=${c.x}, y=${c.y}, w=${c.width}, h=${c.height}`)
    .join('\n');
  zip.file(`${name}-coordinates.txt`,
    ` === Sprite Sheet Maker - Coordinates - ${name} === \n\n${readableCoords}\n\n === End === `
  );

  zip.generateAsync({ type: 'base64' }).then((base64) => {
    download(`${name}.zip`, 'data:application/zip;base64,' + base64);
  });
});

drawSheet();
