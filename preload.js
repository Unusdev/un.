/* 1.2.1 Electron compatibility preload */

const { contextBridge, ipcRenderer } = require("electron");
const os = require("os");
const machine = require("node-machine-id");

window._electron = {
  os: os,
  machine: machine,

  app: {
    getLocale: () => ipcRenderer.sendSync("get-locale")
  }
};


window.modkit = { openDesktop: () => ipcRenderer.send("open-modkit-desktop") };
contextBridge.exposeInMainWorld("modkit", {
  openDesktop: () => ipcRenderer.send("open-modkit-desktop")
});
