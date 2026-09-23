const dockEl = document.getElementById('dock');
const dockWrapEl = document.getElementById('dock-wrap');
const menubarEl = document.getElementById('menubar');
const clockEl = document.getElementById('clock');
const appleMenuBtn = document.getElementById('appleMenuBtn');
const appleDropdown = document.getElementById('appleDropdown');
const ddQuit = document.getElementById('ddQuit');
const ddAbout = document.getElementById('ddAbout');
const aboutModal = document.getElementById('aboutModal');
const aboutCloseBtn = document.getElementById('aboutCloseBtn');
const windowsEl = document.getElementById('windows');
const desktopEl = document.getElementById('desktop');
const wallpaperEl = document.getElementById('wallpaper');

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (aboutModal.classList.contains('open')) {
      aboutModal.classList.remove('open');
    } else if (appleDropdown.classList.contains('open')) {
      appleDropdown.classList.remove('open');
    } else if (activeWindowId && openWindows[activeWindowId] && openWindows[activeWindowId].el.dataset.truefullscreen) {
      toggleTrueFullscreen(activeWindowId);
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
const MAX_SIZE = 96;
const MAGNIFY_RADIUS = 150;
const MENUBAR_HEIGHT = 26;
const SNAP_EDGE = 24;
const DOCK_GAP = 12;
const DOCK_PAD_X = 24;

const PRELOADS = {
  versionconfig: '../versionconfig/preload.js',
  animeeditor: '../animeeditor/preload.js',
  unconfig: '../unconfig/preload.js',
};

async function loadTools() {
  tools = await window.desktop.listTools();
  renderDock();
}

function baseDockWidth() {
  return iconEls.length * BASE_SIZE + DOCK_GAP * Math.max(0, iconEls.length - 1) + DOCK_PAD_X;
}

function setDockWidth(px) {
  dockEl.style.width = `${px}px`;
}

function renderDock() {
  dockEl.innerHTML = '';
  iconEls = tools.map((tool, i) => {
    const el = document.createElement('div');
    el.className = 'dock-icon';
    el.dataset.id = tool.id;
    el.innerHTML = `
      <span class="tooltip">${tool.label}</span>
      <span class="glass-shine"></span>
      <img class="glyph" src="${tool.icon}" alt="${tool.label}" draggable="false">
      <img class="reflection" src="${tool.icon}" alt="" draggable="false">
      <span class="running-dot"></span>
    `;
    el.addEventListener('click', () => launchTool(tool));
    el.addEventListener('mouseenter', () => {
      // Retrigger cleanly even if a previous sweep is still finishing —
      // the dock's magnify effect resizes icons under the cursor, which
      // makes :hover flicker, so we drive this off mouseenter instead
      // and always let one full sweep play out.
      el.classList.remove('shine-play');
      void el.offsetWidth;
      el.classList.add('shine-play');
    });
    el.addEventListener('animationend', (e) => {
      if (e.animationName === 'shineSweep') el.classList.remove('shine-play');
    });
    dockEl.appendChild(el);
    setTimeout(() => el.classList.add('appear'), 60 + i * 55);
    return el;
  });
  setDockWidth(baseDockWidth());
}

function dockIconFor(id) {
  return iconEls.find((el) => el.dataset.id === id);
}

function bounceDockIcon(id) {
  const el = dockIconFor(id);
  if (!el) return;
  el.classList.remove('launching');
  void el.offsetWidth;
  el.classList.add('launching');
  setTimeout(() => el.classList.remove('launching'), 900);
}
window.requestAttention = bounceDockIcon;

const openWindows = {};
let zTop = 1;
let cascadeOffset = 0;
let activeWindowId = null;

function playUntachTransition(win) {
  return new Promise((resolve) => {
    const alreadyFull = Boolean(win.dataset.truefullscreen) || Boolean(win.dataset.fullscreen);

    function slideTitlebarAway(next) {
      const titlebar = win.querySelector('.fw-titlebar');
      if (!titlebar) { next(); return; }
      titlebar.classList.add('sliding-away');
      setTimeout(next, 220);
    }

    if (alreadyFull) {
      // Already fullscreen/maximized — just slide the titlebar away, no
      // extra zoom step needed.
      slideTitlebarAway(resolve);
      return;
    }

    // Not fullscreen yet: zoom to fill the screen first (true-fullscreen
    // style, edge to edge), then slide the titlebar away, then resolve.
    win.classList.add('animating');
    win.style.left = '0px';
    win.style.top = '0px';
    win.style.width = '100vw';
    win.style.height = '100vh';

    setTimeout(() => {
      win.classList.remove('animating');
      slideTitlebarAway(resolve);
    }, 280);
  });
}

function launchTool(tool) {
  bounceDockIcon(tool.id);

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
        <button class="fw-btn fw-max" title="Fullscreen"></button>
      </div>
      <span class="fw-title">${tool.label}</span>
    </div>
    <div class="fw-body">
      <div class="fw-untach-zone">
        <button class="fw-untach-btn" title="Pop out into its own window">\u2193</button>
      </div>
    </div>
    <div class="fw-resize"></div>
  `;

  const body = win.querySelector('.fw-body');
  const webview = document.createElement('webview');
  webview.setAttribute('src', `../${tool.id}/index.html`);
  webview.setAttribute('partition', `persist:${tool.id}`);
  if (PRELOADS[tool.id]) {
    webview.setAttribute('preload', PRELOADS[tool.id]);
  }
  webview.addEventListener('focus', () => focusWindow(tool.id));
  body.appendChild(webview);

  windowsEl.appendChild(win);
  openWindows[tool.id] = { el: win, webview, minimized: false };
  setTimeout(() => win.classList.remove('opening'), 340);

  const dockIcon = dockIconFor(tool.id);
  if (dockIcon) dockIcon.classList.add('running');
  focusWindow(tool.id);
  setupDrag(win, win.querySelector('.fw-titlebar'), tool.id);
  setupResize(win, win.querySelector('.fw-resize'));

  win.addEventListener('mousedown', () => focusWindow(tool.id));
  win.querySelector('.fw-titlebar').addEventListener('dblclick', (e) => {
    if (e.target.closest('.fw-traffic')) return;
    toggleFullscreen(tool.id);
  });

  win.querySelector('.fw-untach-btn').addEventListener('click', async (e) => {
    e.stopPropagation();
    await playUntachTransition(win);
    const res = await window.desktop.detachTool(tool.id);
    if (res && res.ok) {
      // Always leave chrome (menubar/dock) in a sane state, and reset
      // this window's own fullscreen/maximize state, regardless of what
      // it was doing right before detach — otherwise re-tach can bring
      // it back stuck in stale geometry with the dock/menubar still hidden.
      restoreChromeIfNeeded(win);
      win.classList.remove('is-fullscreen', 'is-truefullscreen', 'animating');
      delete win.dataset.fullscreen;
      delete win.dataset.truefullscreen;
      // Land it at a safe, guaranteed-visible spot — never under the
      // menubar (top) or dock (bottom), and never off the left edge.
      win.style.left = '120px';
      win.style.top = `${MENUBAR_HEIGHT + 40}px`;
      win.style.width = '1000px';
      win.style.height = '680px';

      win.style.display = 'none';
      win.dataset.detached = 'true';
      const titlebar = win.querySelector('.fw-titlebar');
      if (titlebar) titlebar.classList.remove('sliding-away');
    } else {
      // Detach failed/was already open elsewhere — undo the visual prep
      // so the window doesn't get left fullscreened with a hidden titlebar.
      const titlebar = win.querySelector('.fw-titlebar');
      if (titlebar) titlebar.classList.remove('sliding-away');
    }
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
    toggleTrueFullscreen(tool.id);
  });
}

function setActiveWindow(id) {
  activeWindowId = id;
  Object.keys(openWindows).forEach((wid) => {
    const el = openWindows[wid].el;
    const active = wid === id;
    el.classList.toggle('active', active);
    el.classList.toggle('inactive', !active);
  });
}

function focusWindow(id) {
  const w = openWindows[id];
  if (!w) return;
  zTop += 1;
  w.el.style.zIndex = zTop;
  setActiveWindow(id);
}

// Makes sure the menubar/dock are never left hidden if a truefullscreen
// window gets closed or minimized instead of being un-fullscreened first.
function restoreChromeIfNeeded(win) {
  if (win.dataset.truefullscreen) {
    delete win.dataset.truefullscreen;
    win.classList.remove('is-truefullscreen');
    menubarEl.classList.remove('hidden-for-fullscreen');
    dockWrapEl.classList.remove('hidden-for-fullscreen');
  }
}

function closeWindow(id) {
  const w = openWindows[id];
  if (!w) return;
  restoreChromeIfNeeded(w.el);
  w.el.remove();
  delete openWindows[id];
  if (activeWindowId === id) activeWindowId = null;
  const el = dockIconFor(id);
  if (el) el.classList.remove('running');
}

function closeWindowAnimated(id) {
  const w = openWindows[id];
  if (!w) return;
  w.el.classList.add('closing');
  setTimeout(() => closeWindow(id), 190);
}

function minimizeSuck(windowEl, dockIconEl) {
  const winRect = windowEl.getBoundingClientRect();
  const iconRect = dockIconEl.getBoundingClientRect();
  const deltaX = (iconRect.left + iconRect.width / 2) - (winRect.left + winRect.width / 2);
  const deltaY = (iconRect.top + iconRect.height / 2) - (winRect.top + winRect.height / 2);
  windowEl.style.setProperty('--suck-target-x', `${deltaX}px`);
  windowEl.style.setProperty('--suck-target-y', `${deltaY}px`);
  windowEl.classList.add('suck-minimize');
}

function minimizeWindow(id) {
  const w = openWindows[id];
  if (!w || w.minimized) return;

  restoreChromeIfNeeded(w.el);

  const dockIcon = dockIconFor(id);
  if (dockIcon) {
    minimizeSuck(w.el, dockIcon);
  } else {
    w.el.style.setProperty('--suck-target-x', '0px');
    w.el.style.setProperty('--suck-target-y', '400px');
    w.el.classList.add('suck-minimize');
  }

  w.minimized = true;
  if (activeWindowId === id) setActiveWindow(null);
  setTimeout(() => {
    w.el.style.display = 'none';
    w.el.classList.remove('suck-minimize');
  }, 330);
}

function growFromDockIcon(windowEl, dockIconEl) {
  const left = parseFloat(windowEl.style.left) || 0;
  const top = parseFloat(windowEl.style.top) || 0;
  const width = parseFloat(windowEl.style.width) || 0;
  const height = parseFloat(windowEl.style.height) || 0;
  const winCenterX = left + width / 2;
  const winCenterY = top + height / 2;
  const iconRect = dockIconEl.getBoundingClientRect();
  const iconCenterX = iconRect.left + iconRect.width / 2;
  const iconCenterY = iconRect.top + iconRect.height / 2;
  windowEl.style.setProperty('--suck-target-x', `${iconCenterX - winCenterX}px`);
  windowEl.style.setProperty('--suck-target-y', `${iconCenterY - winCenterY}px`);
}

function restoreWindow(id) {
  const w = openWindows[id];
  if (!w || !w.minimized) return;

  const dockIcon = dockIconFor(id);
  if (dockIcon) {
    growFromDockIcon(w.el, dockIcon);
  } else {
    w.el.style.setProperty('--suck-target-x', '0px');
    w.el.style.setProperty('--suck-target-y', '400px');
  }

  w.el.style.display = 'flex';
  w.el.classList.add('grow-restore');
  w.minimized = false;
  setTimeout(() => w.el.classList.remove('grow-restore'), 330);
  focusWindow(id);
}

// Maximize: fills the space between the menubar and the dock.
// Triggered by double-clicking the titlebar, or dragging a window to
// the top edge (see applySnap / edgeZoneFor below).
function toggleFullscreen(id) {
  const w = openWindows[id];
  if (!w) return;
  const win = w.el;
  if (win.dataset.truefullscreen) return; // true fullscreen owns the window right now

  win.classList.add('animating');

  if (!win.dataset.fullscreen) {
    win.dataset.prevLeft = win.style.left;
    win.dataset.prevTop = win.style.top;
    win.dataset.prevWidth = win.style.width;
    win.dataset.prevHeight = win.style.height;

    const dockReserve = window.innerHeight - dockWrapEl.getBoundingClientRect().top + 6;
    win.style.left = '0px';
    win.style.top = `${MENUBAR_HEIGHT}px`;
    win.style.width = '100vw';
    win.style.height = `calc(100vh - ${MENUBAR_HEIGHT}px - ${dockReserve}px)`;
    win.classList.add('is-fullscreen');
    win.dataset.fullscreen = 'true';
  } else {
    win.style.left = win.dataset.prevLeft;
    win.style.top = win.dataset.prevTop;
    win.style.width = win.dataset.prevWidth;
    win.style.height = win.dataset.prevHeight;
    win.classList.remove('is-fullscreen');
    delete win.dataset.fullscreen;
  }

  focusWindow(id);
  setTimeout(() => win.classList.remove('animating'), 280);
}

// True fullscreen: covers the entire screen edge-to-edge, hiding the
// menubar and dock. Triggered only by the green traffic light button
// (or Escape to exit).
function toggleTrueFullscreen(id) {
  const w = openWindows[id];
  if (!w) return;
  const win = w.el;

  win.classList.add('animating');

  if (!win.dataset.truefullscreen) {
    // Remember whatever geometry the window was in (normal or maximized)
    // so we can restore it exactly on exit.
    win.dataset.prevLeft = win.style.left;
    win.dataset.prevTop = win.style.top;
    win.dataset.prevWidth = win.style.width;
    win.dataset.prevHeight = win.style.height;
    win.dataset.prevWasMaximized = win.dataset.fullscreen ? 'true' : 'false';

    win.classList.remove('is-fullscreen');
    delete win.dataset.fullscreen;

    win.style.left = '0px';
    win.style.top = '0px';
    win.style.width = '100vw';
    win.style.height = '100vh';
    win.classList.add('is-truefullscreen');
    win.dataset.truefullscreen = 'true';

    menubarEl.classList.add('hidden-for-fullscreen');
    dockWrapEl.classList.add('hidden-for-fullscreen');
  } else {
    win.classList.remove('is-truefullscreen');
    delete win.dataset.truefullscreen;

    menubarEl.classList.remove('hidden-for-fullscreen');
    dockWrapEl.classList.remove('hidden-for-fullscreen');

    win.style.left = win.dataset.prevLeft;
    win.style.top = win.dataset.prevTop;
    win.style.width = win.dataset.prevWidth;
    win.style.height = win.dataset.prevHeight;
    if (win.dataset.prevWasMaximized === 'true') {
      win.classList.add('is-fullscreen');
      win.dataset.fullscreen = 'true';
    }
  }

  focusWindow(id);
  setTimeout(() => win.classList.remove('animating'), 280);
}

let snapPreviewEl = null;
function ensureSnapPreview() {
  if (!snapPreviewEl) {
    snapPreviewEl = document.createElement('div');
    snapPreviewEl.id = 'snap-preview';
    desktopEl.appendChild(snapPreviewEl);
  }
  return snapPreviewEl;
}
function showSnapPreview(zone) {
  const el = ensureSnapPreview();
  el.style.display = 'block';
  const dockReserve = window.innerHeight - dockWrapEl.getBoundingClientRect().top + 6;
  const usableTop = MENUBAR_HEIGHT + 6;
  const usableHeight = window.innerHeight - MENUBAR_HEIGHT - dockReserve - 6;
  if (zone === 'top') {
    el.style.left = '6px';
    el.style.top = `${usableTop}px`;
    el.style.width = `${window.innerWidth - 12}px`;
    el.style.height = `${usableHeight}px`;
  } else if (zone === 'left') {
    el.style.left = '6px';
    el.style.top = `${usableTop}px`;
    el.style.width = `${window.innerWidth / 2 - 9}px`;
    el.style.height = `${usableHeight}px`;
  } else if (zone === 'right') {
    el.style.left = `${window.innerWidth / 2 + 3}px`;
    el.style.top = `${usableTop}px`;
    el.style.width = `${window.innerWidth / 2 - 9}px`;
    el.style.height = `${usableHeight}px`;
  }
  requestAnimationFrame(() => el.classList.add('show'));
}
function hideSnapPreview() {
  if (!snapPreviewEl) return;
  snapPreviewEl.classList.remove('show');
  setTimeout(() => {
    if (snapPreviewEl) snapPreviewEl.style.display = 'none';
  }, 150);
}
function edgeZoneFor(clientX, clientY) {
  if (clientY <= MENUBAR_HEIGHT + SNAP_EDGE) return 'top';
  if (clientX <= SNAP_EDGE) return 'left';
  if (clientX >= window.innerWidth - SNAP_EDGE) return 'right';
  return null;
}
function applySnap(win, zone) {
  win.classList.add('animating');
  const dockReserve = window.innerHeight - dockWrapEl.getBoundingClientRect().top + 6;
  win.style.top = `${MENUBAR_HEIGHT}px`;
  win.style.height = `calc(100vh - ${MENUBAR_HEIGHT}px - ${dockReserve}px)`;
  if (zone === 'top') {
    win.style.left = '0px';
    win.style.width = '100vw';
  } else if (zone === 'left') {
    win.style.left = '0px';
    win.style.width = '50vw';
  } else if (zone === 'right') {
    win.style.left = '50vw';
    win.style.width = '50vw';
  }
  delete win.dataset.fullscreen;
  win.classList.remove('is-fullscreen');
  setTimeout(() => win.classList.remove('animating'), 280);
}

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

function setupDrag(win, handle, toolId) {
  let dragging = false;
  let overlay = null;
  let startX = 0, startY = 0, origX = 0, origY = 0;
  let pendingSnapZone = null;

  const onMove = (e) => {
    if (!dragging) return;
    win.style.left = `${origX + (e.clientX - startX)}px`;
    win.style.top = `${Math.max(MENUBAR_HEIGHT, origY + (e.clientY - startY))}px`;

    const zone = edgeZoneFor(e.clientX, e.clientY);
    if (zone !== pendingSnapZone) {
      pendingSnapZone = zone;
      if (zone) showSnapPreview(zone);
      else hideSnapPreview();
    } else if (zone) {
      showSnapPreview(zone);
    }
  };
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (overlay) { overlay.remove(); overlay = null; }
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', endDrag);
    hideSnapPreview();
    if (pendingSnapZone) {
      applySnap(win, pendingSnapZone);
      pendingSnapZone = null;
    }
  };

  handle.addEventListener('mousedown', (e) => {
    if (e.target.closest('.fw-traffic')) return;
    if (e.button !== 0) return;
    if (win.dataset.fullscreen || win.dataset.truefullscreen) return;
    dragging = true;
    pendingSnapZone = null;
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
    if (win.dataset.fullscreen || win.dataset.truefullscreen) return;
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

function easeInfluence(t) {
  return t * t * (3 - 2 * t);
}

dockWrapEl.addEventListener('mousemove', (e) => {
  let totalIconWidth = 0;
  iconEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(e.clientX - center);
    const influence = Math.max(0, 1 - dist / MAGNIFY_RADIUS);
    const eased = easeInfluence(influence);
    const size = BASE_SIZE + (MAX_SIZE - BASE_SIZE) * eased;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    totalIconWidth += size;
  });
  setDockWidth(totalIconWidth + DOCK_GAP * Math.max(0, iconEls.length - 1) + DOCK_PAD_X);
});

dockWrapEl.addEventListener('mouseleave', () => {
  iconEls.forEach((el) => {
    el.style.width = `${BASE_SIZE}px`;
    el.style.height = `${BASE_SIZE}px`;
  });
  setDockWidth(baseDockWidth());
});

let selecting = false;
let selBoxEl = null;
let selStartX = 0, selStartY = 0;

function updateSelBox(curX, curY) {
  const left = Math.min(selStartX, curX);
  const top = Math.min(selStartY, curY);
  const width = Math.abs(curX - selStartX);
  const height = Math.abs(curY - selStartY);
  selBoxEl.style.left = `${left}px`;
  selBoxEl.style.top = `${top}px`;
  selBoxEl.style.width = `${width}px`;
  selBoxEl.style.height = `${height}px`;
}
function onSelMove(e) {
  if (!selecting) return;
  updateSelBox(e.clientX, e.clientY);
}
function endSel() {
  if (!selecting) return;
  selecting = false;
  document.removeEventListener('mousemove', onSelMove);
  document.removeEventListener('mouseup', endSel);
  if (selBoxEl) { selBoxEl.remove(); selBoxEl = null; }
}
wallpaperEl.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  selecting = true;
  selStartX = e.clientX;
  selStartY = e.clientY;
  selBoxEl = document.createElement('div');
  selBoxEl.id = 'selection-box';
  desktopEl.appendChild(selBoxEl);
  updateSelBox(e.clientX, e.clientY);
  setActiveWindow(null);
  document.addEventListener('mousemove', onSelMove);
  document.addEventListener('mouseup', endSel);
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

window.desktop.onToolAttachRequested((toolId) => {
  const w = openWindows[toolId];
  if (w) {
    restoreChromeIfNeeded(w.el);
    w.el.classList.remove('is-fullscreen', 'is-truefullscreen');
    delete w.el.dataset.fullscreen;
    delete w.el.dataset.truefullscreen;
    w.el.style.display = 'flex';
    delete w.el.dataset.detached;
    focusWindow(toolId);
  }
});

window.desktop.onToolDetachedClosed((toolId) => {
  const w = openWindows[toolId];
  if (w && w.el.dataset.detached) {
    // User closed the detached window directly (not via Tach) — treat it
    // as fully closed rather than leaving a hidden docked ghost behind.
    closeWindow(toolId);
  }
});

loadTools();