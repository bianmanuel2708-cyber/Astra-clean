const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('astra', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  scanFolder: () => ipcRenderer.invoke('scan-folder'),
  moveToTrash: (paths) => ipcRenderer.invoke('move-to-trash', paths),
  openFolder: () => ipcRenderer.invoke('open-folder')
});
