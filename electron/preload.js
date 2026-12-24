const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('solarDesk', {
  loadData: () => ipcRenderer.invoke('data:load'),
  saveData: (data) => ipcRenderer.invoke('data:save', data),
  exportBackup: (data) => ipcRenderer.invoke('backup:export', data),
  exportFeedback: (feedback) => ipcRenderer.invoke('feedback:export', feedback),
  importBackup: () => ipcRenderer.invoke('backup:import')
});