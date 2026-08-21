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
const MAX_WIDTH = 96;   // dock icons stretch mostly along X on magnify
const MAX_HEIGHT = 62;  // Y barely moves
const MAGNIFY_RADIUS = 150;
const MENUBAR_HEIGHT = 26; // windows can't be dragged above this, like macOS

// Tools that need their own preload.js for IPC access when embedded.
// Add more here if a tool (e.g. animeeditor) also needs one.
const PRELOADS = {
  fileviewer: '../fileviewer/preload.js',
  animeeditor: '../animeeditor/preload.js',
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
const openWindows = {}; // id -> { el, webview, minimized }
let zTop = 1;
let cascadeOffset = 0;

function launchTool(tool) {
  const el = dockIconFor(tool.id);
  if (el) {
    el.classList.add('launching');
    setTimeout(() => el.classList.remove('launching'), 700);
  }

  const existing = openWindows[tool.id];
  if (existing) {
    if (existing.minimized) {
      restoreWindow(tool.id);
    } else {
      focusWindow(tool.id);
    }
    return;
  }

  const win = document.createElement('div');
  win.className = 'floating-window opening';
  const startX = 120 + (cascadeOffset % 6) * 32;
  const startY = 60 + (cascadeOffset % 6) * 32;
  cascadeOffset++;
  win.style.left = `${startX}px`;
  win.style.top = `${startY}px`;
  win.style.width = '1000px';
  win.style.height = '680px';

  win.innerHTML = `
    <div class="fw-titlebar">
      <div class="fw-traffic">
        <button class="fw-btn fw-close" title="Close"></button>
        <button class="fw-btn fw-min" title="Minimize"></button>
        <button class="fw-btn fw-max" title="Maximize"></button>
      </div>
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
  openWindows[tool.id] = { el: win, webview, minimized: false };
  setTimeout(() => win.classList.remove('opening'), 340);

  if (el) el.classList.add('running');
  focusWindow(tool.id);
  setupDrag(win, win.querySelector('.fw-titlebar'));
  setupResize(win, win.querySelector('.fw-resize'));

  win.addEventListener('mousedown', () => focusWindow(tool.id));
  win.querySelector('.fw-titlebar').addEventListener('dblclick', (e) => {
    if (e.target.closest('.fw-traffic')) return;
    toggleMaximize(tool.id);
  });

  win.querySelector('.fw-close').addEventListener('click', (e) => {
    e.stopPropagation();
    closeWindowAnimated(tool.id);
  });
  win.querySelector('.fw-min').addEventListener('click', (e) => {
    e.stopPropagation();
    minimizeWindow(tool.id);
  });
  win.querySelector('.fw-max').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMaximize(tool.id);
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

function closeWindowAnimated(id) {
  const w = openWindows[id];
  if (!w) return;
  w.el.classList.add('closing');
  setTimeout(() => closeWindow(id), 190);
}

function minimizeWindow(id) {
  const w = openWindows[id];
  if (!w || w.minimized) return;

  const dockIcon = dockIconFor(id);
  if (dockIcon) {
    const winRect = w.el.getBoundingClientRect();
    const iconRect = dockIcon.getBoundingClientRect();
    const originX = iconRect.left + iconRect.width / 2 - winRect.left;
    const originY = winRect.height;
    w.el.style.transformOrigin = `${originX}px ${originY}px`;
  }

  w.el.classList.add('minimizing');
  w.minimized = true;
  setTimeout(() => {
    w.el.style.display = 'none';
    w.el.classList.remove('minimizing');
  }, 380);
}

function restoreWindow(id) {
  const w = openWindows[id];
  if (!w || !w.minimized) return;
  w.el.style.display = 'flex';
  w.el.classList.add('restoring');
  w.minimized = false;
  setTimeout(() => w.el.classList.remove('restoring'), 380);
  focusWindow(id);
}

function toggleMaximize(id) {
  const w = openWindows[id];
  if (!w) return;
  const win = w.el;
  win.classList.add('animating');

  if (!win.dataset.maximized) {
    win.dataset.prevLeft = win.style.left;
    win.dataset.prevTop = win.style.top;
    win.dataset.prevWidth = win.style.width;
    win.dataset.prevHeight = win.style.height;
    win.style.left = '10px';
    win.style.top = '36px';
    win.style.width = `${window.innerWidth - 20}px`;
    win.style.height = `${window.innerHeight - 100}px`;
    win.dataset.maximized = 'true';
  } else {
    win.style.left = win.dataset.prevLeft;
    win.style.top = win.dataset.prevTop;
    win.style.width = win.dataset.prevWidth;
    win.style.height = win.dataset.prevHeight;
    delete win.dataset.maximized;
  }

  setTimeout(() => win.classList.remove('animating'), 260);
}

// A full-viewport transparent overlay placed above the webview while
// dragging/resizing, so mousemove/mouseup are never "eaten" by the
// embedded webview's own process. Without this, releasing the mouse
// over a webview never fires document's mouseup and the drag gets
// stuck "on" until the next click.
function createInputOverlay(cursor) {
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.zIndex = '99999';
  overlay.style.cursor = cursor;
  overlay.style.background = 'transparent';
  document.body.appendChild(overlay);
  return overlay;
}

function setupDrag(win, handle) {
  let dragging = false;
  let overlay = null;
  let startX = 0, startY = 0, origX = 0, origY = 0;

  const onMove = (e) => {
    if (!dragging) return;
    win.style.left = `${origX + (e.clientX - startX)}px`;
    win.style.top = `${Math.max(MENUBAR_HEIGHT, origY + (e.clientY - startY))}px`;
  };
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (overlay) { overlay.remove(); overlay = null; }
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', endDrag);
  };

  handle.addEventListener('mousedown', (e) => {
    if (e.target.closest('.fw-traffic')) return;
    if (e.button !== 0) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    origX = win.offsetLeft;
    origY = win.offsetTop;
    overlay = createInputOverlay('move');
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', endDrag);
    e.preventDefault();
  });
}

function setupResize(win, handle) {
  let resizing = false;
  let overlay = null;
  let startX = 0, startY = 0, origW = 0, origH = 0;

  const onMove = (e) => {
    if (!resizing) return;
    win.style.width = `${Math.max(480, origW + (e.clientX - startX))}px`;
    win.style.height = `${Math.max(320, origH + (e.clientY - startY))}px`;
  };
  const endResize = () => {
    if (!resizing) return;
    resizing = false;
    if (overlay) { overlay.remove(); overlay = null; }
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', endResize);
  };

  handle.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    resizing = true;
    startX = e.clientX;
    startY = e.clientY;
    origW = win.offsetWidth;
    origH = win.offsetHeight;
    overlay = createInputOverlay('nwse-resize');
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', endResize);
    e.preventDefault();
    e.stopPropagation();
  });
}

// Classic mac dock magnify — mostly widens (X), height barely changes (Y)
document.getElementById('dock-wrap').addEventListener('mousemove', (e) => {
  iconEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(e.clientX - center);
    const influence = Math.max(0, 1 - dist / MAGNIFY_RADIUS);
    const width = BASE_SIZE + (MAX_WIDTH - BASE_SIZE) * influence;
    const height = BASE_SIZE + (MAX_HEIGHT - BASE_SIZE) * influence;
    el.style.width = `${width}px`;
    el.style.height = `${height}px`;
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
