const { contextBridge, ipcRenderer } = require('electron');

let fs = null;
let path = null;
try {
  fs = require('fs');
  path = require('path');
} catch (e) {}

contextBridge.exposeInMainWorld('ssmaker', {
  readFile: async (rel) => {
    if (!fs) return null;
    try {
      const full = path.join(__dirname, rel);
      if (!full.startsWith(__dirname)) return null;
      return new Uint8Array(fs.readFileSync(full));
    } catch (e) {
      return null;
    }
  },
  setDirty: (value) => ipcRenderer.send('ssmaker:dirty', Boolean(value)),
});
