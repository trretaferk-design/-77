const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('winApp', {
  setBg: (c) => ipcRenderer.invoke('set-bg', c),
  copyImage: (b64) => ipcRenderer.invoke('copy-image', b64),
  saveImage: (b64) => ipcRenderer.invoke('save-image', b64)
});
