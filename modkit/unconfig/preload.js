const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('unconfig', {
  getMenuMusicName: () => ipcRenderer.invoke('unconfig:get-menu-music-name'),
  pickMenuMusic: () => ipcRenderer.invoke('unconfig:pick-menu-music'),
  restoreDefaultMusic: () => ipcRenderer.invoke('unconfig:restore-default-music'),

  getDarkBackgroundColor: () => ipcRenderer.invoke('unconfig:get-background-color'),
  getButtonColor: () => ipcRenderer.invoke('unconfig:get-button-color'),
  setButtonColor: (hex) => ipcRenderer.invoke('unconfig:set-button-color', { hex }),
  getButtonSelectedColor: () => ipcRenderer.invoke('unconfig:get-button-selected-color'),
  setButtonSelectedColor: (hex) => ipcRenderer.invoke('unconfig:set-button-selected-color', { hex }),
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

  getGlassBlur: () => ipcRenderer.invoke('unconfig:get-glass-blur'),
  setGlassBlur: (px) => ipcRenderer.invoke('unconfig:set-glass-blur', { px }),

  getGlassTransparency: () => ipcRenderer.invoke('unconfig:get-glass-transparency'),
  setGlassTransparency: (transparency) => ipcRenderer.invoke('unconfig:set-glass-transparency', { transparency }),

});