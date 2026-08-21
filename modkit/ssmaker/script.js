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
function canvasToBase64(canvasEl) {
  var datauri = canvasEl.toDataURL('image/png');
  return datauri.replace(/^data:image\/\w+;base64,/, "");
}

// ---------- App state ----------
// `inventory` holds uploaded-but-unplaced images (the "inventory list").
// `placements` maps an absolute grid-slot index -> a piece placed there.
// A piece only ever lives in ONE of the two places at a time.
let nextId = 1;
const inventory = [];               // { id, file, name, img, dataUrl }
const placements = Object.create(null); // { [slotIndex]: {id, file, name, img, dataUrl} }

// Drag state (all HTML5 drag-and-drop, shared across the canvas and the
// inventory list so a piece can move freely between "placed" and "unplaced").
let draggingSlotIndex = null;   // index of a placed piece being dragged FROM the canvas
let draggingInventoryId = null; // id of an inventory piece being dragged FROM the sidebar
let canvasDragOverIndex = null; // cell currently hovered while something is being dragged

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
// images have been placed, so the canvas isn't just an empty box.
const PLACEHOLDER_CELL = 120;
// In "Auto" frame-size mode, the cell size is normally the largest placed
// image's natural size. Cap it so one oversized upload can't balloon the
// whole grid (and canvas) — everything under this size behaves as before.
const MAX_AUTO_CELL = 320;
// A fixed, small size for the drag-ghost thumbnail, so dragging a placed
// piece around always shows the same tiny preview regardless of how big
// the source image actually is.
const DRAG_THUMB_SIZE = 64;

function makeDragThumbnail(img) {
  const scale = Math.min(DRAG_THUMB_SIZE / img.naturalWidth, DRAG_THUMB_SIZE / img.naturalHeight, 1);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return c;
}

// The first 3 slots of an Incredibox polo sheet are always these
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

// ---------- File loading (fills the inventory only — nothing gets placed automatically) ----------
dropzone.addEventListener('click', () => fileInput.click());
dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dragover');
});
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  // A placed piece dragged back out onto the "Frames" panel un-places it,
  // same as dropping it directly on the inventory list.
  if (draggingSlotIndex !== null) {
    returnSlotToInventory(draggingSlotIndex);
    draggingSlotIndex = null;
    renderInventory();
    drawSheet();
    return;
  }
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
        inventory.push({ id: nextId++, file, name: file.name, img, dataUrl: e.target.result });
        renderInventory();
        drawSheet();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ---------- Inventory list (drag source + return-drop target) ----------
function renderInventory() {
  frameListEl.innerHTML = '';
  inventory.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'frame-item';
    el.draggable = true;
    el.dataset.id = item.id;
    el.innerHTML = `
      <img class="thumb" src="${item.dataUrl}" alt="">
      <span class="fname">${item.name}</span>
      <button class="remove-btn" data-id="${item.id}">&times;</button>
    `;
    frameListEl.appendChild(el);
  });
}

frameListEl.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-btn')) {
    const id = Number(e.target.dataset.id);
    const idx = inventory.findIndex(f => f.id === id);
    if (idx !== -1) inventory.splice(idx, 1);
    renderInventory();
    drawSheet();
  }
});

// Dragging an inventory item out (onto the canvas to place it)
frameListEl.addEventListener('dragstart', (e) => {
  const item = e.target.closest('.frame-item');
  if (!item) return;
  draggingInventoryId = Number(item.dataset.id);
  item.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', 'inventory:' + draggingInventoryId);
});
frameListEl.addEventListener('dragend', (e) => {
  const item = e.target.closest('.frame-item');
  if (item) item.classList.remove('dragging');
  draggingInventoryId = null;
  canvasDragOverIndex = null;
  drawSheet();
});

// Dropping a placed piece (dragged from the canvas) back onto the list un-places it
frameListEl.addEventListener('dragover', (e) => {
  if (draggingSlotIndex === null) return; // only accept drops that originated on the canvas
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  frameListEl.classList.add('dragover-return');
});
frameListEl.addEventListener('dragleave', () => frameListEl.classList.remove('dragover-return'));
frameListEl.addEventListener('drop', (e) => {
  frameListEl.classList.remove('dragover-return');
  if (draggingSlotIndex === null) return;
  e.preventDefault();
  returnSlotToInventory(draggingSlotIndex);
  draggingSlotIndex = null;
  renderInventory();
  drawSheet();
});

function returnSlotToInventory(idx) {
  const item = placements[idx];
  if (!item) return;
  delete placements[idx];
  inventory.push(item);
}

// ---------- Options ----------
frameSizeMode.addEventListener('change', () => {
  fixedSizeRow.classList.toggle('hidden', frameSizeMode.value !== 'fixed');
  drawSheet();
});
[columnsInput, paddingInput, fixedWidthInput, fixedHeightInput, showGridInput].forEach((el) =>
  el.addEventListener('input', drawSheet)
);
reserveBaseInput.addEventListener('input', drawSheet);

// ---------- Layout ----------
// Cell array is always built in absolute-index order: 0..N, matching the
// same indices used as keys into `placements`, so a slot's position in
// `layout.cells` IS its placements key.
let lastLayout = null;

function computeLayout() {
  const columns = Math.max(1, parseInt(columnsInput.value) || 1); // heads per row
  const padding = Math.max(0, parseInt(paddingInput.value) || 0);
  const reserve = reserveBaseInput.checked;
  const fixed = frameSizeMode.value === 'fixed';
  const headStart = reserve ? 3 : 0;

  const placedIndices = Object.keys(placements).map(Number);
  const headPlacedIndices = placedIndices.filter(i => i >= headStart);
  const headPlacedImgs = headPlacedIndices.map(i => placements[i].img);

  let headW, headH;
  if (fixed) {
    headW = Math.max(1, parseInt(fixedWidthInput.value) || 1);
    headH = Math.max(1, parseInt(fixedHeightInput.value) || 1);
  } else if (headPlacedImgs.length) {
    headW = Math.min(MAX_AUTO_CELL, headPlacedImgs.reduce((m, im) => Math.max(m, im.naturalWidth), 1));
    headH = Math.min(MAX_AUTO_CELL, headPlacedImgs.reduce((m, im) => Math.max(m, im.naturalHeight), 1));
  } else {
    headW = PLACEHOLDER_CELL;
    headH = PLACEHOLDER_CELL;
  }

  const cells = [];
  let canvasWidth, canvasHeight;

  if (reserve) {
    // Default / Headless / Silhouette: 3 fixed columns sharing one tall row,
    // exactly like the Polo Template Generator's body row.
    const bodyImgs = [0, 1, 2].filter(i => placements[i]).map(i => placements[i].img);
    let bodyW, bodyH;
    if (fixed) {
      bodyW = headW;
      bodyH = Math.max(headH * 2, PLACEHOLDER_CELL * 2);
    } else if (bodyImgs.length) {
      bodyW = Math.min(MAX_AUTO_CELL, bodyImgs.reduce((m, im) => Math.max(m, im.naturalWidth), 1));
      bodyH = Math.min(MAX_AUTO_CELL * 2, bodyImgs.reduce((m, im) => Math.max(m, im.naturalHeight), 1));
    } else {
      bodyW = PLACEHOLDER_CELL;
      bodyH = PLACEHOLDER_CELL * 2;
    }

    for (let i = 0; i < 3; i++) {
      cells.push({ x: padding + i * (bodyW + padding), y: padding, w: bodyW, h: bodyH });
    }

    // Heads grid sits in its own row block underneath, wrapping at `columns`,
    // sized so every placed head AND every still-unplaced inventory item has
    // a visible empty slot to be dropped onto, plus one lookahead row.
    const headRel = headPlacedIndices.map(i => i - headStart);
    const maxHeadRel = headRel.length ? Math.max(...headRel) : -1;
    const headSlotsNeeded = Math.max(maxHeadRel + 1, headRel.length + inventory.length);
    // Only pad on a fresh lookahead row once the current row is completely
    // full — otherwise adding one image shouldn't make a whole new row of
    // empty slots appear.
    let headRows = Math.max(1, Math.ceil(headSlotsNeeded / columns));
    if (headSlotsNeeded > 0 && headSlotsNeeded % columns === 0) headRows += GUIDE_LOOKAHEAD_ROWS;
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
    const maxRel = headPlacedIndices.length ? Math.max(...headPlacedIndices) : -1;
    const slotsNeeded = Math.max(maxRel + 1, headPlacedIndices.length + inventory.length);
    let rows = Math.max(1, Math.ceil(slotsNeeded / columns));
    if (slotsNeeded > 0 && slotsNeeded % columns === 0) rows += GUIDE_LOOKAHEAD_ROWS;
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

  return { columns, padding, reserve, headStart, cells, canvasWidth, canvasHeight };
}

// Draws dashed labelled boxes over every cell in the grid (filled or not),
// so the user always has a clear "here's Default, here's Head 2..." map
// of the sheet, the same way the Polo Template Generator's reference boxes work.
// This is preview-only — it never touches the exported PNG.
function drawGridGuide(layout) {
  if (!showGridInput.checked) return;
  ctx.save();
  ctx.textBaseline = 'top';

  layout.cells.forEach((cell, i) => {
    const filled = Boolean(placements[i]);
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

function drawDragHighlight() {
  if (!lastLayout) return;
  const highlight = (idx, color) => {
    if (idx === null || idx === undefined || idx < 0) return;
    const cell = lastLayout.cells[idx];
    if (!cell) return;
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.strokeRect(cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 2);
    ctx.restore();
  };
  if (draggingSlotIndex !== null) highlight(draggingSlotIndex, 'rgba(255, 181, 69, 0.9)');
  if (canvasDragOverIndex !== null && canvasDragOverIndex !== draggingSlotIndex) {
    highlight(canvasDragOverIndex, 'rgba(255, 255, 255, 0.9)');
  }
}

// ---------- Canvas drag-and-drop (place / rearrange / pull back out) ----------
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

canvas.addEventListener('dragstart', (e) => {
  const idx = getCellIndexFromEvent(e);
  if (idx === null || !placements[idx]) {
    e.preventDefault(); // can't drag an empty cell
    return;
  }
  draggingSlotIndex = idx;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', 'slot:' + idx);
  // Always drag a small, fixed-size thumbnail — never the image at its true
  // resolution, which for a large upload would otherwise cover the screen.
  try {
    const thumb = makeDragThumbnail(placements[idx].img);
    e.dataTransfer.setDragImage(thumb, thumb.width / 2, thumb.height / 2);
  } catch (err) { /* ignore */ }
});

canvas.addEventListener('dragover', (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const idx = getCellIndexFromEvent(e);
  if (idx !== canvasDragOverIndex) {
    canvasDragOverIndex = idx;
    drawSheet();
  }
});

canvas.addEventListener('dragleave', () => {
  canvasDragOverIndex = null;
  drawSheet();
});

canvas.addEventListener('drop', (e) => {
  e.preventDefault();
  const idx = getCellIndexFromEvent(e);
  canvasDragOverIndex = null;

  if (idx !== null && lastLayout && idx < lastLayout.cells.length) {
    if (draggingInventoryId !== null) {
      // Placing an inventory piece onto a slot. Resolution/scale is decided
      // purely by the slot's current size (from your Frame Size settings) —
      // dropping it doesn't change any settings itself.
      const invIdx = inventory.findIndex(f => f.id === draggingInventoryId);
      if (invIdx !== -1) {
        const [item] = inventory.splice(invIdx, 1);
        const displaced = placements[idx];
        placements[idx] = item;
        if (displaced) inventory.push(displaced);
      }
    } else if (draggingSlotIndex !== null && draggingSlotIndex !== idx) {
      // Swapping two already-placed pieces.
      const moving = placements[draggingSlotIndex];
      const target = placements[idx];
      if (target) placements[draggingSlotIndex] = target; else delete placements[draggingSlotIndex];
      placements[idx] = moving;
    }
  }

  draggingSlotIndex = null;
  draggingInventoryId = null;
  renderInventory();
  drawSheet();
});

canvas.addEventListener('dragend', () => {
  draggingSlotIndex = null;
  draggingInventoryId = null;
  canvasDragOverIndex = null;
  drawSheet();
});

// ---------- Sheet rendering (preview — includes the grid guide) ----------
function drawSheet() {
  const layout = computeLayout();
  lastLayout = layout;
  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const hasAnyPlacement = Object.keys(placements).length > 0;
  exportBtn.disabled = !hasAnyPlacement;
  previewHint.classList.toggle('hidden', hasAnyPlacement);

  const coordinates = [];
  layout.cells.forEach((cell, i) => {
    const item = placements[i];
    if (!item) return;

    const vals = aspectRatioConvert([cell.w, cell.h], [item.img.naturalWidth, item.img.naturalHeight]);
    const drawX = cell.x + vals[0];
    const drawY = cell.y + vals[1];
    const drawW = vals[2];
    const drawH = vals[3];

    ctx.drawImage(item.img, 0, 0, item.img.naturalWidth, item.img.naturalHeight, drawX, drawY, drawW, drawH);

    coordinates.push({
      index: i,
      role: getCellRole(i).label,
      name: item.name,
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

// ---------- Clean render for export (no grid guide, no drag highlight, ever) ----------
function renderClean(targetCanvas, layout) {
  targetCanvas.width = layout.canvasWidth;
  targetCanvas.height = layout.canvasHeight;
  const tctx = targetCanvas.getContext('2d');
  tctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

  layout.cells.forEach((cell, i) => {
    const item = placements[i];
    if (!item) return;
    const vals = aspectRatioConvert([cell.w, cell.h], [item.img.naturalWidth, item.img.naturalHeight]);
    tctx.drawImage(
      item.img, 0, 0, item.img.naturalWidth, item.img.naturalHeight,
      cell.x + vals[0], cell.y + vals[1], vals[2], vals[3]
    );
  });
}

// ---------- Export ----------
exportBtn.addEventListener('click', () => {
  if (!lastLayout || !Object.keys(placements).length) return;
  const name = sheetNameInput.value.trim() || 'spritesheet';

  const exportCanvas = document.createElement('canvas');
  renderClean(exportCanvas, lastLayout);
  const pngBase64 = canvasToBase64(exportCanvas);

  const zip = new JSZip();
  zip.file(`${name}.png`, pngBase64, { base64: true });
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

renderInventory();
drawSheet();