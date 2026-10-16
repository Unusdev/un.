const { ipcRenderer } = require('electron');
const os = require('os');
const machine = require('node-machine-id');

window._electron = {
  os: os,
  machine: machine,
  app: {
    getLocale: () => ipcRenderer.sendSync('get-locale')
  }
};

window.modkit = { openDesktop: () => {} };
