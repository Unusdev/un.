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
const sheetNameInput = _('#sheetName');
const dropzone = _('#dropzone');
const fileInput = _('#fileInput');
const frameListEl = _('#frameList');
const canvas = _('#sheetCanvas');
const ctx = canvas.getContext('2d');
const exportBtn = _('#exportBtn');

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
    const el = document.createElement('div');
    el.className = 'frame-item';
    el.draggable = true;
    el.dataset.index = i;
    el.innerHTML = `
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
[columnsInput, paddingInput, fixedWidthInput, fixedHeightInput].forEach((el) =>
  el.addEventListener('input', drawSheet)
);

// ---------- Sheet rendering ----------
let lastLayout = null;

function computeLayout() {
  const columns = Math.max(1, parseInt(columnsInput.value) || 1);
  const padding = Math.max(0, parseInt(paddingInput.value) || 0);
  let cellW, cellH;
  if (frameSizeMode.value === 'fixed') {
    cellW = Math.max(1, parseInt(fixedWidthInput.value) || 1);
    cellH = Math.max(1, parseInt(fixedHeightInput.value) || 1);
  } else {
    cellW = frames.reduce((m, f) => Math.max(m, f.img.naturalWidth), 1);
    cellH = frames.reduce((m, f) => Math.max(m, f.img.naturalHeight), 1);
  }
  const rows = Math.max(1, Math.ceil(frames.length / columns));
  const canvasWidth = columns * cellW + padding * (columns + 1);
  const canvasHeight = rows * cellH + padding * (rows + 1);
  return { columns, padding, cellW, cellH, rows, canvasWidth, canvasHeight };
}

function drawSheet() {
  if (!frames.length) {
    canvas.width = 300;
    canvas.height = 150;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    exportBtn.disabled = true;
    return;
  }
  exportBtn.disabled = false;
  const layout = computeLayout();
  lastLayout = layout;
  canvas.width = layout.canvasWidth;
  canvas.height = layout.canvasHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const coordinates = [];
  frames.forEach((f, i) => {
    const col = i % layout.columns;
    const row = Math.floor(i / layout.columns);
    const cellX = layout.padding + col * (layout.cellW + layout.padding);
    const cellY = layout.padding + row * (layout.cellH + layout.padding);

    const vals = aspectRatioConvert([layout.cellW, layout.cellH], [f.img.naturalWidth, f.img.naturalHeight]);
    const drawX = cellX + vals[0];
    const drawY = cellY + vals[1];
    const drawW = vals[2];
    const drawH = vals[3];

    ctx.drawImage(f.img, 0, 0, f.img.naturalWidth, f.img.naturalHeight, drawX, drawY, drawW, drawH);

    coordinates.push({
      index: i,
      name: f.name,
      x: cellX,
      y: cellY,
      width: layout.cellW,
      height: layout.cellH
    });
  });
  lastLayout.coordinates = coordinates;
}

// ---------- Export ----------
exportBtn.addEventListener('click', () => {
  if (!lastLayout || !frames.length) return;
  const name = sheetNameInput.value.trim() || 'spritesheet';

  const zip = new JSZip();
  zip.file(`${name}.png`, zipImg('sheetCanvas'), { base64: true });
  zip.file(`${name}-coordinates.json`, JSON.stringify(lastLayout.coordinates, null, '\t'));

  const readableCoords = lastLayout.coordinates
    .map(c => `${c.name}: x=${c.x}, y=${c.y}, w=${c.width}, h=${c.height}`)
    .join('\n');
  zip.file(`${name}-coordinates.txt`,
    ` === Sprite Sheet Maker - Coordinates - ${name} === \n\n${readableCoords}\n\n === End === `
  );

  zip.generateAsync({ type: 'base64' }).then((base64) => {
    download(`${name}.zip`, 'data:application/zip;base64,' + base64);
  });
});

drawSheet();