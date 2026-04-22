const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('screenshotBridge', {
  capture: (rect) => ipcRenderer.send('overlay:capture', rect),
  cancel:  ()     => ipcRenderer.send('overlay:cancel'),
})