const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openSprite: () => ipcRenderer.invoke('animeeditor:open-sprite'),
  openJson: () => ipcRenderer.invoke('animeeditor:open-json'),
  saveJson: (jsonData, suggestedName) => ipcRenderer.invoke('animeeditor:save-json', jsonData, suggestedName),
  openAudio: () => ipcRenderer.invoke('animeeditor:open-audio'),
});
