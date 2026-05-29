/**
 * Local JSON file storage for DraftStreak.
 * All reads/writes happen in the main process — never expose fs to the renderer.
 */
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const { app } = require('electron');

const FILES = {
  projects: 'projects.json',
  writingLogs: 'writingLogs.json',
  settings: 'settings.json',
};

function getDataDir() {
  return app.getPath('userData');
}

function filePath(name) {
  return path.join(getDataDir(), FILES[name]);
}

async function ensureDataDir() {
  const dir = getDataDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function readJson(fileKey, defaultValue) {
  await ensureDataDir();
  const fp = filePath(fileKey);
  if (!fs.existsSync(fp)) {
    await writeJson(fileKey, defaultValue);
    return JSON.parse(JSON.stringify(defaultValue));
  }
  const raw = fs.readFileSync(fp, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch {
    return JSON.parse(JSON.stringify(defaultValue));
  }
}

async function writeJson(fileKey, data) {
  await ensureDataDir();
  fs.writeFileSync(filePath(fileKey), JSON.stringify(data, null, 2), 'utf-8');
}

// --- Projects ---

async function getProjects() {
  const data = await readJson('projects', { projects: [] });
  return data.projects || [];
}

async function saveProjects(projects) {
  await writeJson('projects', { projects });
  return projects;
}

async function createProject(project) {
  const projects = await getProjects();
  const now = new Date().toISOString();
  const newProject = {
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...project,
  };
  projects.push(newProject);
  await saveProjects(projects);
  return newProject;
}

async function updateProject(projectId, updates) {
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.id === projectId);
  if (index === -1) throw new Error('Project not found');
  projects[index] = {
    ...projects[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await saveProjects(projects);
  return projects[index];
}

async function deleteProject(projectId) {
  let projects = await getProjects();
  projects = projects.filter((p) => p.id !== projectId);
  await saveProjects(projects);
  const logs = await getLogs();
  const filteredLogs = logs.filter((l) => l.projectId !== projectId);
  await saveLogs(filteredLogs);
  return true;
}

// --- Writing logs ---

async function getLogs() {
  const data = await readJson('writingLogs', { logs: [] });
  return data.logs || [];
}

async function saveLogs(logs) {
  await writeJson('writingLogs', { logs });
  return logs;
}

async function createLog(log) {
  const logs = await getLogs();
  const now = new Date().toISOString();
  const newLog = {
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...log,
  };
  logs.push(newLog);
  await saveLogs(logs);
  return newLog;
}

async function updateLog(logId, updates) {
  const logs = await getLogs();
  const index = logs.findIndex((l) => l.id === logId);
  if (index === -1) throw new Error('Log not found');
  logs[index] = {
    ...logs[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await saveLogs(logs);
  return logs[index];
}

async function deleteLog(logId) {
  let logs = await getLogs();
  logs = logs.filter((l) => l.id !== logId);
  await saveLogs(logs);
  return true;
}

// --- Settings ---

async function getSettings() {
  return readJson('settings', {
    settings: { theme: 'warm', lastBackupAt: null },
  }).then((d) => d.settings || {});
}

async function saveSettings(settings) {
  await writeJson('settings', { settings });
  return settings;
}

// --- Backup / import ---

async function exportBackup() {
  const [projects, logs, settings] = await Promise.all([
    getProjects(),
    getLogs(),
    getSettings(),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    projects,
    writingLogs: logs,
    settings,
  };
}

async function importBackup(backup) {
  if (!backup || typeof backup !== 'object') {
    throw new Error('Invalid backup file');
  }
  const projects = Array.isArray(backup.projects) ? backup.projects : [];
  const logs = Array.isArray(backup.writingLogs)
    ? backup.writingLogs
    : Array.isArray(backup.logs)
      ? backup.logs
      : [];
  const settings = backup.settings || {};
  await saveProjects(projects);
  await saveLogs(logs);
  await saveSettings(settings);
  return true;
}

function getDataDirectoryPath() {
  return getDataDir();
}

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getLogs,
  createLog,
  updateLog,
  deleteLog,
  getSettings,
  saveSettings,
  exportBackup,
  importBackup,
  getDataDirectoryPath,
};
