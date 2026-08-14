const dockEl = document.getElementById('dock');
const clockEl = document.getElementById('clock');
const appleMenuBtn = document.getElementById('appleMenuBtn');
const appleDropdown = document.getElementById('appleDropdown');
const ddQuit = document.getElementById('ddQuit');
const ddAbout = document.getElementById('ddAbout');
const aboutModal = document.getElementById('aboutModal');
const aboutCloseBtn = document.getElementById('aboutCloseBtn');
const windowsEl = document.getElementById('windows');

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (aboutModal.classList.contains('open')) {
      aboutModal.classList.remove('open');
    } else if (appleDropdown.classList.contains('open')) {
      appleDropdown.classList.remove('open');
    }
  }
});

appleMenuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  appleDropdown.classList.toggle('open');
});
document.addEventListener('click', () => appleDropdown.classList.remove('open'));
appleDropdown.addEventListener('click', (e) => e.stopPropagation());

ddAbout.addEventListener('click', () => {
  appleDropdown.classList.remove('open');
  aboutModal.classList.add('open');
});
aboutCloseBtn.addEventListener('click', () => aboutModal.classList.remove('open'));
aboutModal.addEventListener('click', (e) => {
  if (e.target === aboutModal) aboutModal.classList.remove('open');
});

ddQuit.addEventListener('click', () => window.desktop.close());

let tools = [];
let iconEls = [];

const BASE_SIZE = 56;
const MAX_SIZE = 84;
const MAGNIFY_RADIUS = 140;

// Tools that need their own preload.js for IPC access when embedded.
// Add more here if a tool (e.g. animeeditor) also needs one.
const PRELOADS = {
  fileviewer: '../fileviewer/preload.js',
};

async function loadTools() {
  tools = await window.desktop.listTools();
  renderDock();
}

function renderDock() {
  dockEl.innerHTML = '';
  iconEls = tools.map((tool, i) => {
    const el = document.createElement('div');
    el.className = 'dock-icon';
    el.dataset.id = tool.id;
    el.innerHTML = `
      <span class="tooltip">${tool.label}</span>
      <img class="glyph" src="${tool.icon}" alt="${tool.label}" draggable="false">
      <img class="reflection" src="${tool.icon}" alt="" draggable="false">
      <span class="running-dot"></span>
    `;
    el.addEventListener('click', () => launchTool(tool));
    dockEl.appendChild(el);
    setTimeout(() => el.classList.add('appear'), 60 + i * 55);
    return el;
  });
}

function dockIconFor(id) {
  return iconEls.find((el) => el.dataset.id === id);
}

// ---------- Embedded window manager ----------
const openWindows = {}; // id -> { el, webview }
let zTop = 1;
let cascadeOffset = 0;

function launchTool(tool) {
  const el = dockIconFor(tool.id);
  if (el) {
    el.classList.add('launching');
    setTimeout(() => el.classList.remove('launching'), 700);
  }

  if (openWindows[tool.id]) {
    focusWindow(tool.id);
    return;
  }

  const win = document.createElement('div');
  win.className = 'floating-window';
  const startX = 120 + (cascadeOffset % 6) * 32;
  const startY = 60 + (cascadeOffset % 6) * 32;
  cascadeOffset++;
  win.style.left = `${startX}px`;
  win.style.top = `${startY}px`;
  win.style.width = '1000px';
  win.style.height = '680px';

  win.innerHTML = `
    <div class="fw-titlebar">
      <button class="fw-close" title="Close"></button>
      <span class="fw-title">${tool.label}</span>
    </div>
    <div class="fw-body"></div>
    <div class="fw-resize"></div>
  `;

  const body = win.querySelector('.fw-body');
  const webview = document.createElement('webview');
  webview.setAttribute('src', `../${tool.id}/index.html`);
  webview.setAttribute('partition', `persist:${tool.id}`);
  if (PRELOADS[tool.id]) {
    webview.setAttribute('preload', PRELOADS[tool.id]);
  }
  body.appendChild(webview);

  windowsEl.appendChild(win);
  openWindows[tool.id] = { el: win, webview };

  if (el) el.classList.add('running');
  focusWindow(tool.id);
  setupDrag(win, win.querySelector('.fw-titlebar'));
  setupResize(win, win.querySelector('.fw-resize'));

  win.addEventListener('mousedown', () => focusWindow(tool.id));

  win.querySelector('.fw-close').addEventListener('click', (e) => {
    e.stopPropagation();
    closeWindow(tool.id);
  });
}

function focusWindow(id) {
  const w = openWindows[id];
  if (!w) return;
  zTop += 1;
  w.el.style.zIndex = zTop;
}

function closeWindow(id) {
  const w = openWindows[id];
  if (!w) return;
  w.el.remove();
  delete openWindows[id];
  const el = dockIconFor(id);
  if (el) el.classList.remove('running');
}

function setupDrag(win, handle) {
  let dragging = false;
  let startX = 0, startY = 0, origX = 0, origY = 0;

  handle.addEventListener('mousedown', (e) => {
    if (e.target.closest('.fw-close')) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    origX = win.offsetLeft;
    origY = win.offsetTop;
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    win.style.left = `${origX + (e.clientX - startX)}px`;
    win.style.top = `${Math.max(0, origY + (e.clientY - startY))}px`;
  });
  document.addEventListener('mouseup', () => { dragging = false; });
}

function setupResize(win, handle) {
  let resizing = false;
  let startX = 0, startY = 0, origW = 0, origH = 0;

  handle.addEventListener('mousedown', (e) => {
    resizing = true;
    startX = e.clientX;
    startY = e.clientY;
    origW = win.offsetWidth;
    origH = win.offsetHeight;
    e.preventDefault();
    e.stopPropagation();
  });
  document.addEventListener('mousemove', (e) => {
    if (!resizing) return;
    win.style.width = `${Math.max(480, origW + (e.clientX - startX))}px`;
    win.style.height = `${Math.max(320, origH + (e.clientY - startY))}px`;
  });
  document.addEventListener('mouseup', () => { resizing = false; });
}

// Classic mac dock magnify
document.getElementById('dock-wrap').addEventListener('mousemove', (e) => {
  iconEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(e.clientX - center);
    const influence = Math.max(0, 1 - dist / MAGNIFY_RADIUS);
    const size = BASE_SIZE + (MAX_SIZE - BASE_SIZE) * influence;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
  });
});
document.getElementById('dock-wrap').addEventListener('mouseleave', () => {
  iconEls.forEach((el) => {
    el.style.width = `${BASE_SIZE}px`;
    el.style.height = `${BASE_SIZE}px`;
  });
});

function tickClock() {
  const now = new Date();
  const weekday = now.toLocaleDateString([], { weekday: 'short' });
  const day = now.getDate();
  const month = now.toLocaleDateString([], { month: 'short' });
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  clockEl.textContent = `${weekday} ${day} ${month}  ${time}`;
}
setInterval(tickClock, 1000 * 15);
tickClock();

loadTools();