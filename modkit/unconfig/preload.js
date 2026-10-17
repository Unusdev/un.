const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('unconfig', {
  getMenuMusicName: () => ipcRenderer.invoke('unconfig:get-menu-music-name'),
  pickMenuMusic: () => ipcRenderer.invoke('unconfig:pick-menu-music'),
  restoreDefaultMusic: () => ipcRenderer.invoke('unconfig:restore-default-music'),

  getDarkBackgroundColor: () => ipcRenderer.invoke('unconfig:get-background-color'),
  setDarkBackgroundColor: (hex) => ipcRenderer.invoke('unconfig:set-background-color', { hex }),
  getLightBackgroundColor: () => ipcRenderer.invoke('unconfig:get-light-background-color'),
  setLightBackgroundColor: (hex) => ipcRenderer.invoke('unconfig:set-light-background-color', { hex }),

  getLangText: () => ipcRenderer.invoke('unconfig:get-lang-text'),
  setLangText: (values) => ipcRenderer.invoke('unconfig:set-lang-text', values),

  getCreditsPage1: () => ipcRenderer.invoke('unconfig:get-credits-page1'),
  setCreditsPage1: (data) => ipcRenderer.invoke('unconfig:set-credits-page1', data),
  pickCreditsImage: () => ipcRenderer.invoke('unconfig:pick-credits-image'),
  removeCreditsImage: () => ipcRenderer.invoke('unconfig:remove-credits-image'),

  getFontInfo: () => ipcRenderer.invoke('unconfig:get-font-info'),
  setFontFamily: (family) => ipcRenderer.invoke('unconfig:set-font-family', { family }),
  addFontFile: (familyName) => ipcRenderer.invoke('unconfig:add-font-file', { familyName }),
  removeFont: (family) => ipcRenderer.invoke('unconfig:remove-font', { family }),

  getVersionIcons: () => ipcRenderer.invoke('unconfig:get-version-icons'),
  setVersionIcon: (id, updates) => ipcRenderer.invoke('unconfig:set-version-icon', { id, updates }),

  getImageAssets: () => ipcRenderer.invoke('unconfig:get-image-assets'),
  pickImageAsset: (key) => ipcRenderer.invoke('unconfig:pick-image-asset', { key }),
  exportImageAsset: (key) => ipcRenderer.invoke('unconfig:export-image-asset', { key }),
  restoreImageAsset: (key) => ipcRenderer.invoke('unconfig:restore-image-asset', { key }),

  getMenuMusicEnabled: () => ipcRenderer.invoke('unconfig:get-menu-music-enabled'),
  setMenuMusicEnabled: (enabled) => ipcRenderer.invoke('unconfig:set-menu-music-enabled', { enabled }),

  getCreditsPage1: (opts) => ipcRenderer.invoke('unconfig:get-credits-page1', opts),
  setCreditsPage1: (data) => ipcRenderer.invoke('unconfig:set-credits-page1', data),
  pickCreditsImage: (opts) => ipcRenderer.invoke('unconfig:pick-credits-image', opts),
  removeCreditsImage: (opts) => ipcRenderer.invoke('unconfig:remove-credits-image', opts),
  getCreditsOrder: () => ipcRenderer.invoke('unconfig:get-credits-order'),
  setCreditsOrder: (data) => ipcRenderer.invoke('unconfig:set-credits-order', data),

  getCreditsVisibility: () => ipcRenderer.invoke('unconfig:get-credits-visibility'),
  setCreditsVisibility: (data) => ipcRenderer.invoke('unconfig:set-credits-visibility', data),

});