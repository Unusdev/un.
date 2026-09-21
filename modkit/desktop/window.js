const path = require('path');

const { BrowserWindow: DefaultBrowserWindow } = require('electron');

let TOOLS = [];

let desktopWindow = null;
let ubmWindow = null;
const detachedWindows = {}; // toolId -> BrowserWindow

const TACH_PILL_JS = `
(function() {
  if (document.getElementById('__ubm_tach_pill__')) return;
  var pill = document.createElement('div');
  pill.id = '__ubm_tach_pill__';
  pill.textContent = '\u2191';
  pill.title = 'Bring back into UBM';
  pill.style.cssText = [
    'position:fixed','top:8px','left:50%','transform:translateX(-50%)',
    'z-index:2147483647','width:28px','height:20px','border-radius:10px',
    'display:flex','align-items:center','justify-content:center',
    'background:rgba(30,30,32,0.55)','color:#fff','font-size:13px',
    'font-family:-apple-system,sans-serif','cursor:pointer',
    'opacity:0','transition:opacity 0.15s ease','backdrop-filter:blur(12px)',
    'box-shadow:inset 0 0 0 1px rgba(255,255,255,0.12)'
  ].join(';');
  var zone = document.createElement('div');
  zone.style.cssText = 'position:fixed;top:0;left:50%;transform:translateX(-50%);width:120px;height:26px;z-index:2147483646;';
  zone.addEventListener('mouseenter', function(){ pill.style.opacity = '1'; });
  zone.addEventListener('mouseleave', function(){ pill.style.opacity = '0'; });
  pill.addEventListener('click', function() {
    if (window.__ubmTachBridge__) window.__ubmTachBridge__();
  });
  document.body.appendChild(zone);
  document.body.appendChild(pill);
})();
`;


function registerDesktop(ipcMain, options = {}) {

  TOOLS = options.tools || [];

  const BrowserWindowClass = options.BrowserWindow || DefaultBrowserWindow;

  ipcMain.handle('desktop:list-tools', () => {

    return TOOLS.map((tool) => ({

      id: tool.id,

      label: tool.label,

      icon: tool.icon,

    }));

  });

  ipcMain.handle('desktop:close', () => {

    if (desktopWindow && !desktopWindow.isDestroyed()) {

      desktopWindow.close();

    }

    return true;

  });

  ipcMain.handle('desktop:detach-tool', (event, toolId) => {
    const tool = TOOLS.find((t) => t.id === toolId);
    if (!tool) return { ok: false, error: 'Unknown tool.' };
    if (detachedWindows[toolId] && !detachedWindows[toolId].isDestroyed()) {
      detachedWindows[toolId].focus();
      return { ok: true, alreadyOpen: true };
    }

    const BrowserWindowClass = options.BrowserWindow || DefaultBrowserWindow;
    const toolDir = path.join(__dirname, '..', toolId);
    const win = new BrowserWindowClass({
      title: tool.label,
      width: 1000,
      height: 680,
      webPreferences: {
        preload: path.join(toolDir, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    win.loadFile(path.join(toolDir, 'index.html')).then(() => {
      win.webContents.executeJavaScript(TACH_PILL_JS).catch(() => {});
      win.webContents.executeJavaScript(
        `window.__ubmTachBridge__ = function() { window.__ubmTachSignal__ = true; };`
      ).catch(() => {});
    });

    win.on('closed', () => {
      delete detachedWindows[toolId];
      if (desktopWindow && !desktopWindow.isDestroyed()) {
        desktopWindow.webContents.send('desktop:tool-detached-closed', toolId);
      }
    });

    // Poll for the tach-pill click signal, since executeJavaScript can't
    // call back into the main process directly without a full preload
    // rewrite for every tool — this keeps existing tool preloads untouched.
    const pollId = setInterval(async () => {
      if (win.isDestroyed()) { clearInterval(pollId); return; }
      try {
        const signaled = await win.webContents.executeJavaScript('window.__ubmTachSignal__ === true');
        if (signaled) {
          clearInterval(pollId);
          win.close();
          if (desktopWindow && !desktopWindow.isDestroyed()) {
            desktopWindow.webContents.send('desktop:tool-attach-requested', toolId);
          }
        }
      } catch (_) { /* window mid-navigation, ignore this tick */ }
    }, 400);

    detachedWindows[toolId] = win;
    return { ok: true };
  });

  ipcMain.handle('desktop:attach-tool', (event, toolId) => {
    const win = detachedWindows[toolId];
    if (win && !win.isDestroyed()) win.close();
    delete detachedWindows[toolId];
    return { ok: true };
  });

  ipcMain.handle('desktop:is-tool-detached', (event, toolId) => {
    return Boolean(detachedWindows[toolId] && !detachedWindows[toolId].isDestroyed());
  });

  ipcMain.handle('desktop:launch-ubm', () => {

    if (ubmWindow && !ubmWindow.isDestroyed()) {

      ubmWindow.focus();

      return true;

    }

    ubmWindow = new BrowserWindowClass({

      title: 'UBM',

      width: 1980,

      height: 1200,

      frame: false,

      fullscreen: true,

      backgroundColor: '#000000',

      webPreferences: {

        preload: path.join(__dirname, '../../preload.js'),

        contextIsolation: false,

        nodeIntegration: false,

        sandbox: false,

      },

    });

    ubmWindow.loadFile(path.join(__dirname, '../../app/index.html'));

    ubmWindow.on('closed', () => {

      ubmWindow = null;

    });

    return true;

  });

}

function openDesktop(BrowserWindowClass = DefaultBrowserWindow) {

  console.log("[UBM] openDesktop() entered");

  if (desktopWindow && !desktopWindow.isDestroyed()) {

    console.log("[UBM] existing desktopWindow found, focusing");
    desktopWindow.focus();

    return desktopWindow;

  }

  console.log("[UBM] creating new BrowserWindow");

  desktopWindow = new BrowserWindowClass({

    title: 'Modkit Desktop',

    width: 1280,

    height: 800,

    frame: false,

    fullscreen: true,

    backgroundColor: '#0e0f13',

    webPreferences: {

      preload: path.join(__dirname, 'preload.js'),

      contextIsolation: true,

      nodeIntegration: false,

      sandbox: true,

      webviewTag: true,

    },

  });

  console.log("[UBM] BrowserWindow created, id:", desktopWindow.id);

  desktopWindow.loadFile(path.join(__dirname, 'index.html'))
    .then(() => console.log("[UBM] loadFile succeeded"))
    .catch((err) => console.error("[UBM] loadFile FAILED:", err));

  desktopWindow.on('closed', () => {

    desktopWindow = null;

  });

  desktopWindow.webContents.on('did-fail-load', (e, code, desc) => {
    console.error("[UBM] did-fail-load:", code, desc);
  });

  return desktopWindow;

}

module.exports = { registerDesktop, openDesktop };