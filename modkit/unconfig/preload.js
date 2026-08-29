const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('unconfig', {
  // Menu music
  getMenuMusicName: () => ipcRenderer.invoke('unconfig:get-menu-music-name'),
  pickMenuMusic: () => ipcRenderer.invoke('unconfig:pick-menu-music'),
  restoreDefaultMusic: () => ipcRenderer.invoke('unconfig:restore-default-music'),

  // Background color
  getDarkBackgroundColor: () => ipcRenderer.invoke('unconfig:get-background-color'),
  setDarkBackgroundColor: (hex) => ipcRenderer.invoke('unconfig:set-background-color', { hex }),
  getLightBackgroundColor: () => ipcRenderer.invoke('unconfig:get-light-background-color'),
  setLightBackgroundColor: (hex) => ipcRenderer.invoke('unconfig:set-light-background-color', { hex }),

  // Text & labels
  getLangText: () => ipcRenderer.invoke('unconfig:get-lang-text'),
  setLangText: (values) => ipcRenderer.invoke('unconfig:set-lang-text', values),

  // Credits (page 1 only)
  getCreditsPage1: () => ipcRenderer.invoke('unconfig:get-credits-page1'),
  setCreditsPage1: (data) => ipcRenderer.invoke('unconfig:set-credits-page1', data),
  pickCreditsImage: () => ipcRenderer.invoke('unconfig:pick-credits-image'),
  removeCreditsImage: () => ipcRenderer.invoke('unconfig:remove-credits-image'),
});