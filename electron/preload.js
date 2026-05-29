/**
 * Preload script: safely exposes IPC methods to the renderer via contextBridge.
 * The React app calls window.draftstreakAPI — never Node fs directly.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('draftstreakAPI', {
  getProjects: () => ipcRenderer.invoke('get-projects'),
  createProject: (project) => ipcRenderer.invoke('create-project', project),
  updateProject: (projectId, updates) =>
    ipcRenderer.invoke('update-project', projectId, updates),
  deleteProject: (projectId) => ipcRenderer.invoke('delete-project', projectId),

  getLogs: () => ipcRenderer.invoke('get-logs'),
  createLog: (log) => ipcRenderer.invoke('create-log', log),
  updateLog: (logId, updates) => ipcRenderer.invoke('update-log', logId, updates),
  deleteLog: (logId) => ipcRenderer.invoke('delete-log', logId),

  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),

  exportBackup: () => ipcRenderer.invoke('export-backup'),
  importBackup: (backup) => ipcRenderer.invoke('import-backup', backup),
  showExportDialog: () => ipcRenderer.invoke('show-export-dialog'),
  showImportDialog: () => ipcRenderer.invoke('show-import-dialog'),

  getDataPath: () => ipcRenderer.invoke('get-data-path'),

  onMenuAction: (callback) => {
    const handler = (_event, action) => callback(action);
    ipcRenderer.on('menu-action', handler);
    return () => ipcRenderer.removeListener('menu-action', handler);
  },
});
