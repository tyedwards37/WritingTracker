/**
 * Electron main process: window lifecycle, IPC handlers, and file dialogs.
 * File I/O is delegated to storage.js — renderer never touches fs.
 */
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const storage = require('./storage');
const { buildMenu } = require('./menu');

// Dev: Vite on :5173. Production: packaged app or `npm run build` + NODE_ENV=production.
const isDev =
  process.env.ELECTRON_DEV === '1' ||
  (!app.isPackaged && process.env.NODE_ENV !== 'production');
let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    minWidth: 800,
    minHeight: 600,
    title: 'DraftStreak',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  buildMenu(mainWindow);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// --- IPC: projects ---

ipcMain.handle('get-projects', () => storage.getProjects());
ipcMain.handle('create-project', (_e, project) => storage.createProject(project));
ipcMain.handle('update-project', (_e, id, updates) =>
  storage.updateProject(id, updates)
);
ipcMain.handle('delete-project', (_e, id) => storage.deleteProject(id));

// --- IPC: logs ---

ipcMain.handle('get-logs', () => storage.getLogs());
ipcMain.handle('create-log', (_e, log) => storage.createLog(log));
ipcMain.handle('update-log', (_e, id, updates) => storage.updateLog(id, updates));
ipcMain.handle('delete-log', (_e, id) => storage.deleteLog(id));

// --- IPC: settings ---

ipcMain.handle('get-settings', () => storage.getSettings());
ipcMain.handle('save-settings', (_e, settings) => storage.saveSettings(settings));

// --- IPC: backup ---

ipcMain.handle('export-backup', () => storage.exportBackup());

ipcMain.handle('import-backup', (_e, backup) => storage.importBackup(backup));

ipcMain.handle('get-data-path', () => storage.getDataDirectoryPath());

ipcMain.handle('show-export-dialog', async () => {
  const backup = await storage.exportBackup();
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Export DraftStreak Backup',
    defaultPath: `draftstreak-backup-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (canceled || !filePath) return { canceled: true };
  fs.writeFileSync(filePath, JSON.stringify(backup, null, 2), 'utf-8');
  return { canceled: false, filePath };
});

ipcMain.handle('show-import-dialog', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Import DraftStreak Backup',
    filters: [{ name: 'JSON', extensions: ['json'] }],
    properties: ['openFile'],
  });
  if (canceled || !filePaths?.length) return { canceled: true };
  const raw = fs.readFileSync(filePaths[0], 'utf-8');
  const backup = JSON.parse(raw);
  return { canceled: false, backup, filePath: filePaths[0] };
});
