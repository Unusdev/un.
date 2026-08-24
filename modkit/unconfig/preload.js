const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('unconfig', {
  getMenuMusicName: () => ipcRenderer.invoke('unconfig:get-menu-music-name'),
  pickMenuMusic: () => ipcRenderer.invoke('unconfig:pick-menu-music'),
  restoreDefaultMusic: () => ipcRenderer.invoke('unconfig:restore-default-music'),

  getBackgroundColor: () => ipcRenderer.invoke('unconfig:get-background-color'),
  setBackgroundColor: (hex) => ipcRenderer.invoke('unconfig:set-background-color', { hex }),
});