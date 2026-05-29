import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ProjectDetail from './pages/ProjectDetail';
import CalendarPage from './pages/CalendarPage';
import LogPage from './pages/LogPage';
import StatsPage from './pages/StatsPage';
import SettingsPage from './pages/SettingsPage';
import ProjectForm from './components/ProjectForm';
import LogForm from './components/LogForm';
import * as api from './services/draftstreakAPI';

export default function App() {
  const [projects, setProjects] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [editingLog, setEditingLog] = useState(null);
  const [logDefaults, setLogDefaults] = useState({});

  const refresh = useCallback(async () => {
    const [p, l] = await Promise.all([api.getProjects(), api.getLogs()]);
    setProjects(p);
    setLogs(l);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const unsubscribe = api.onMenuAction((action) => {
      if (action === 'new-project') {
        setEditingProject(null);
        setShowProjectForm(true);
      }
      if (action === 'new-log') {
        setEditingLog(null);
        setLogDefaults({});
        setShowLogForm(true);
      }
      if (action === 'export-backup') handleExport();
      if (action === 'import-backup') handleImport();
    });
    return unsubscribe;
  }, []);

  async function handleExport() {
    const result = await api.showExportDialog();
    if (!result?.canceled) refresh();
  }

  async function handleImport() {
    if (
      !window.confirm(
        'Importing will replace all current projects and logs. Continue?'
      )
    ) {
      return;
    }
    const result = await api.showImportDialog();
    if (result?.canceled) return;
    if (result?.backup) {
      await api.importBackup(result.backup);
      await refresh();
      alert('Backup imported successfully.');
    }
  }

  const context = {
    projects,
    logs,
    loading,
    refresh,
    openNewProject: () => {
      setEditingProject(null);
      setShowProjectForm(true);
    },
    openEditProject: (project) => {
      setEditingProject(project);
      setShowProjectForm(true);
    },
    openNewLog: (defaults = {}) => {
      setEditingLog(null);
      setLogDefaults(defaults);
      setShowLogForm(true);
    },
    openEditLog: (log) => {
      setEditingLog(log);
      setLogDefaults({});
      setShowLogForm(true);
    },
  };

  if (loading) {
    return (
      <div className="app-layout">
        <main className="main-content">
          <p>Loading DraftStreak…</p>
        </main>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard {...context} />} />
          <Route
            path="/projects/:projectId"
            element={<ProjectDetail {...context} />}
          />
          <Route path="/calendar" element={<CalendarPage {...context} />} />
          <Route path="/log" element={<LogPage {...context} />} />
          <Route path="/stats" element={<StatsPage {...context} />} />
          <Route path="/settings" element={<SettingsPage {...context} />} />
        </Routes>
      </main>

      {showProjectForm && (
        <ProjectForm
          project={editingProject}
          onClose={() => setShowProjectForm(false)}
          onSaved={async () => {
            setShowProjectForm(false);
            await refresh();
          }}
        />
      )}

      {showLogForm && (
        <LogForm
          log={editingLog}
          projects={projects}
          defaults={logDefaults}
          onClose={() => setShowLogForm(false)}
          onSaved={async () => {
            setShowLogForm(false);
            await refresh();
          }}
        />
      )}
    </div>
  );
}
