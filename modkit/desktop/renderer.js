const dockEl = document.getElementById('dock');
const clockEl = document.getElementById('clock');
const closeBtn = document.getElementById('closeBtn');
const minimizeBtn = document.getElementById('minimizeBtn');
const zoomBtn = document.getElementById('zoomBtn');
const appleMenuBtn = document.getElementById('appleMenuBtn');
const appleDropdown = document.getElementById('appleDropdown');
const ddQuit = document.getElementById('ddQuit');
const ddSleep = document.getElementById('ddSleep');

closeBtn.addEventListener('click', () => window.desktop.close());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (appleDropdown.classList.contains('open')) {
      appleDropdown.classList.remove('open');
    } else {
      window.desktop.close();
    }
  }
});

// Yellow/green traffic lights are decorative in this shell (no real window
// chrome to minimize/zoom), but give them a small acknowledging bounce so
// they don't feel dead.
[minimizeBtn, zoomBtn].forEach((btn) => {
  btn.addEventListener('click', () => {
    btn.style.transform = 'scale(0.85)';
    setTimeout(() => { btn.style.transform = ''; }, 120);
  });
});

// Apple menu
appleMenuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  appleDropdown.classList.toggle('open');
});
document.addEventListener('click', () => appleDropdown.classList.remove('open'));
appleDropdown.addEventListener('click', (e) => e.stopPropagation());
ddQuit.addEventListener('click', () => window.desktop.close());
ddSleep.addEventListener('click', () => appleDropdown.classList.remove('open'));

let tools = [];
let iconEls = [];

const BASE_SIZE = 56;
const MAX_SIZE = 84;
const MAGNIFY_RADIUS = 140; // px influence range on either side of cursor

async function loadTools() {
  tools = await window.desktop.listTools();
  renderDock();
}

function renderDock() {
  dockEl.innerHTML = '';
  iconEls = tools.map((tool) => {
    const el = document.createElement('div');
    el.className = `dock-icon${tool.running ? ' running' : ''}`;
    el.dataset.id = tool.id;
    el.innerHTML = `
      <span class="tooltip">${tool.label}</span>
      <img class="glyph" src="${tool.icon}" alt="${tool.label}" draggable="false">
      <img class="reflection" src="${tool.icon}" alt="" draggable="false">
      <span class="running-dot"></span>
    `;
    el.addEventListener('click', () => launchTool(tool.id, el));
    dockEl.appendChild(el);
    return el;
  });
}

async function launchTool(id, el) {
  el.classList.add('launching');
  setTimeout(() => el.classList.remove('launching'), 500);
  await window.desktop.launchTool(id);
  await refreshRunningState();
}

async function refreshRunningState() {
  const fresh = await window.desktop.listTools();
  fresh.forEach((tool, i) => {
    if (iconEls[i]) {
      iconEls[i].classList.toggle('running', tool.running);
    }
  });
  tools = fresh;
}

// Classic mac dock magnify: scale icons based on distance from cursor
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

// macOS-style menu bar clock, e.g. "Sun 2 Aug  4:07 PM"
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

// Poll running-state periodically so dots update if a tool window is closed manually
setInterval(refreshRunningState, 2000);

loadTools();
