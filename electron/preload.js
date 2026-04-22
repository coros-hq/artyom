const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld('projects', {
  list:           (mode)          => ipcRenderer.invoke('projects:list', mode),
  load:           (mode, id)      => ipcRenderer.invoke('projects:load', mode, id),
  save:           (mode, project) => ipcRenderer.invoke('projects:save', mode, project),
  delete:         (mode, id)      => ipcRenderer.invoke('projects:delete', mode, id),
  fetchUrl:       (url)           => ipcRenderer.invoke('fetch-url', url),
  exportMarkdown: (data)          => ipcRenderer.invoke('export:markdown', data),
  onScreenshot:             (cb)  => ipcRenderer.on('screenshot:captured', (_, data) => cb(data)),
  removeScreenshotListener: (cb)  => ipcRenderer.removeListener('screenshot:captured', cb),
})