const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('fileviewer', {
  listRoots: () => ipcRenderer.invoke('fileviewer:list-roots'),
  list: (root, relPath) => ipcRenderer.invoke('fileviewer:list', { root, relPath }),
  readText: (root, relPath) => ipcRenderer.invoke('fileviewer:read-text', { root, relPath }),
  readBinary: (root, relPath) => ipcRenderer.invoke('fileviewer:read-binary', { root, relPath }),
  writeText: (root, relPath, content) => ipcRenderer.invoke('fileviewer:write-text', { root, relPath, content }),
  replaceFile: (root, relPath) => ipcRenderer.invoke('fileviewer:replace-file', { root, relPath }),
});

contextBridge.exposeInMainWorld('versionmaker', {
  listVersions: () => ipcRenderer.invoke('versionmaker:list-versions'),
  addVersion: () => ipcRenderer.invoke('versionmaker:add-version'),
  renumberVersion: (versionId, newNumber) => ipcRenderer.invoke('versionmaker:renumber-version', { versionId, newNumber }),
  deleteVersion: (versionId) => ipcRenderer.invoke('versionmaker:delete-version', { versionId }),
  gatherVersion: (versionId) => ipcRenderer.invoke('versionmaker:gather-version', { versionId }),
  listFonts: () => ipcRenderer.invoke('versionmaker:list-fonts'),
  getHomeVersionText: (versionId) => ipcRenderer.invoke('versionmaker:get-home-version-text', { versionId }),
  setHomeVersionText: (versionId, segments) => ipcRenderer.invoke('versionmaker:set-home-version-text', { versionId, segments }),
  getVersionDetail: (versionId) => ipcRenderer.invoke('versionmaker:get-version-detail', { versionId }),
  addBeat: (versionId) => ipcRenderer.invoke('versionmaker:add-beat', { versionId }),
  removeBeat: (versionId) => ipcRenderer.invoke('versionmaker:remove-beat', { versionId }),
  setConfigField: (versionId, field, value) =>
    ipcRenderer.invoke('versionmaker:set-config-field', { versionId, field, value }),
  setBonusCount: (versionId, count) =>
    ipcRenderer.invoke('versionmaker:set-bonus-count', { versionId, count }),
  ensureBonusFiles: (versionId) =>
    ipcRenderer.invoke('versionmaker:ensure-bonus-files', { versionId }),
  getBonusFile: (versionId, index, kind) =>
    ipcRenderer.invoke('versionmaker:get-bonus-file', { versionId, index, kind }),
  replaceBonusFile: (versionId, index, kind) =>
    ipcRenderer.invoke('versionmaker:replace-bonus-file', { versionId, index, kind }),
  undoBonusFile: (versionId, index, kind) =>
    ipcRenderer.invoke('versionmaker:undo-bonus-file', { versionId, index, kind }),

  renamePolo: (versionId, index, newDisplayName) =>
    ipcRenderer.invoke('versionmaker:rename-polo', { versionId, index, newDisplayName }),
  setPoloColor: (versionId, index, hex) =>
    ipcRenderer.invoke('versionmaker:set-polo-color', { versionId, index, hex }),
  setPoloLoops: (versionId, index, loops) =>
    ipcRenderer.invoke('versionmaker:set-polo-loops', { versionId, index, loops }),

  getPoloSprite: (versionId, index) =>
    ipcRenderer.invoke('versionmaker:get-polo-sprite', { versionId, index }),
  replacePoloSprite: (versionId, index) =>
    ipcRenderer.invoke('versionmaker:replace-polo-sprite', { versionId, index }),
  undoPoloSprite: (versionId, index) =>
    ipcRenderer.invoke('versionmaker:undo-polo-sprite', { versionId, index }),

  getPoloSound: (versionId, index, slot) =>
    ipcRenderer.invoke('versionmaker:get-polo-sound', { versionId, index, slot }),
  replacePoloSound: (versionId, index, slot) =>
    ipcRenderer.invoke('versionmaker:replace-polo-sound', { versionId, index, slot }),

  getPoloJson: (versionId, index) =>
    ipcRenderer.invoke('versionmaker:get-polo-json', { versionId, index }),
  writePoloJson: (versionId, index, content) =>
    ipcRenderer.invoke('versionmaker:write-polo-json', { versionId, index, content }),
  replacePoloJson: (versionId, index) =>
    ipcRenderer.invoke('versionmaker:replace-polo-json', { versionId, index }),

  listMisc: (versionId) => ipcRenderer.invoke('versionmaker:list-misc', { versionId }),
  getAppIcon: (versionId) => ipcRenderer.invoke('versionmaker:get-app-icon', { versionId }),
  replaceAppIcon: (versionId) => ipcRenderer.invoke('versionmaker:replace-app-icon', { versionId }),
  undoAppIcon: (versionId) => ipcRenderer.invoke('versionmaker:undo-app-icon', { versionId }),
  getMiscFile: (versionId, folder, fileName) =>
    ipcRenderer.invoke('versionmaker:get-misc-file', { versionId, folder, fileName }),
  replaceMiscAsset: (versionId, folder, groupId) =>
    ipcRenderer.invoke('versionmaker:replace-misc-asset', { versionId, folder, groupId }),
  undoMiscAsset: (versionId, folder, groupId) =>
    ipcRenderer.invoke('versionmaker:undo-misc-asset', { versionId, folder, groupId }),
});