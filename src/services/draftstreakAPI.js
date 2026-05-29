/**
 * Wrapper around window.draftstreakAPI for use in React.
 * In the browser (no Electron), returns empty data so Vite-only preview doesn't crash.
 */

const api = () =>
  typeof window !== 'undefined' ? window.draftstreakAPI : null;

function notAvailable() {
  console.warn('DraftStreak API not available (run inside Electron)');
  return null;
}

export async function getProjects() {
  return (await api()?.getProjects()) ?? [];
}

export async function createProject(project) {
  return api()?.createProject(project) ?? notAvailable();
}

export async function updateProject(projectId, updates) {
  return api()?.updateProject(projectId, updates) ?? notAvailable();
}

export async function deleteProject(projectId) {
  return api()?.deleteProject(projectId) ?? notAvailable();
}

export async function getLogs() {
  return (await api()?.getLogs()) ?? [];
}

export async function createLog(log) {
  return api()?.createLog(log) ?? notAvailable();
}

export async function updateLog(logId, updates) {
  return api()?.updateLog(logId, updates) ?? notAvailable();
}

export async function deleteLog(logId) {
  return api()?.deleteLog(logId) ?? notAvailable();
}

export async function getSettings() {
  return (await api()?.getSettings()) ?? {};
}

export async function saveSettings(settings) {
  return api()?.saveSettings(settings) ?? notAvailable();
}

export async function exportBackup() {
  return api()?.exportBackup() ?? notAvailable();
}

export async function importBackup(backup) {
  return api()?.importBackup(backup) ?? notAvailable();
}

export async function showExportDialog() {
  return api()?.showExportDialog() ?? { canceled: true };
}

export async function showImportDialog() {
  return api()?.showImportDialog() ?? { canceled: true };
}

export async function getDataPath() {
  return (await api()?.getDataPath()) ?? '';
}

export function onMenuAction(callback) {
  return api()?.onMenuAction(callback) ?? (() => {});
}

export function isElectron() {
  return Boolean(api());
}
