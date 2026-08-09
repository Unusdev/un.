const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('fileviewer', {
  listRoots: () => ipcRenderer.invoke('fileviewer:list-roots'),
  list: (root, relPath) => ipcRenderer.invoke('fileviewer:list', { root, relPath }),
  readText: (root, relPath) => ipcRenderer.invoke('fileviewer:read-text', { root, relPath }),
  readBinary: (root, relPath) => ipcRenderer.invoke('fileviewer:read-binary', { root, relPath }),
  writeText: (root, relPath, content) => ipcRenderer.invoke('fileviewer:write-text', { root, relPath, content }),
  replaceFile: (root, relPath) => ipcRenderer.invoke('fileviewer:replace-file', { root, relPath }),
});
