const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {

  listTools: () => ipcRenderer.invoke('desktop:list-tools'),
  launchTool: (id) => ipcRenderer.invoke('desktop:launch-tool', id),
  launchUBM: () => ipcRenderer.invoke('desktop:launch-ubm'),
  close: () => ipcRenderer.invoke('desktop:close'),

});