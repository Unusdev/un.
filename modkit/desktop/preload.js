const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {

  listTools: () => ipcRenderer.invoke('desktop:list-tools'),
  launchTool: (id) => ipcRenderer.invoke('desktop:launch-tool', id),
  launchUBM: () => ipcRenderer.invoke('desktop:launch-ubm'),
  close: () => ipcRenderer.invoke('desktop:close'),

  detachTool: (id) => ipcRenderer.invoke('desktop:detach-tool', id),
  attachTool: (id) => ipcRenderer.invoke('desktop:attach-tool', id),
  isToolDetached: (id) => ipcRenderer.invoke('desktop:is-tool-detached', id),

  onToolAttachRequested: (cb) => ipcRenderer.on('desktop:tool-attach-requested', (e, id) => cb(id)),
  onToolDetachedClosed: (cb) => ipcRenderer.on('desktop:tool-detached-closed', (e, id) => cb(id)),

});