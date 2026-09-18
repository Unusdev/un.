const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openSprite: () => ipcRenderer.invoke('animeeditor:open-sprite'),
  openJson: () => ipcRenderer.invoke('animeeditor:open-json'),
  saveJson: (jsonData, suggestedName) => ipcRenderer.invoke('animeeditor:save-json', jsonData, suggestedName),
  overwriteJson: (jsonData, filePath) => ipcRenderer.invoke('animeeditor:overwrite-json', jsonData, filePath),
  pickJsonPath: () => ipcRenderer.invoke('animeeditor:pick-json-path'),
  openAudio: () => ipcRenderer.invoke('animeeditor:open-audio'),
  listVersions: () => ipcRenderer.invoke('animeeditor:list-versions'),
  getVersionTotalFrame: (versionDir) => ipcRenderer.invoke('animeeditor:get-version-total-frame', versionDir),
  listSpriteAssets: (versionDir) => ipcRenderer.invoke('animeeditor:list-sprite-assets', versionDir),
  listAudioAssets: (versionDir) => ipcRenderer.invoke('animeeditor:list-audio-assets', versionDir),
  readSpriteFile: (filePath) => ipcRenderer.invoke('animeeditor:read-sprite-file', filePath),
  readAudioFile: (filePath) => ipcRenderer.invoke('animeeditor:read-audio-file', filePath),
});