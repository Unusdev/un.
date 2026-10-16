const { contextBridge, ipcRenderer } = require('electron');

const api = {
  info: () => ipcRenderer.invoke('export:info'),
  run: (opts) => ipcRenderer.invoke('export:run', opts),
  onProgress: (cb) => ipcRenderer.on('export:progress', (e, p) => cb(p))
};

try {
  contextBridge.exposeInMainWorld('exportAPI', api);
} catch (_) {
  window.exportAPI = api;
}
