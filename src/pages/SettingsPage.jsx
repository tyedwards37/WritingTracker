import { useState, useEffect } from 'react';
import * as api from '../services/draftstreakAPI';

export default function SettingsPage({ refresh }) {
  const [dataPath, setDataPath] = useState('');

  useEffect(() => {
    api.getDataPath().then(setDataPath);
  }, []);

  async function handleExport() {
    const result = await api.showExportDialog();
    if (!result?.canceled) {
      alert(result.filePath ? `Saved to ${result.filePath}` : 'Backup exported.');
    }
  }

  async function handleImport() {
    if (
      !window.confirm(
        'Importing will replace all current projects and writing logs. Are you sure?'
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

  return (
    <div>
      <header className="page-header">
        <h1>Settings</h1>
        <p>Backup your data and find where DraftStreak stores files locally.</p>
      </header>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3>Local data location</h3>
        <p style={{ fontSize: '0.9rem', wordBreak: 'break-all' }}>
          {dataPath || 'Loading…'}
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Files: <code>projects.json</code>, <code>writingLogs.json</code>,{' '}
          <code>settings.json</code>
        </p>
      </div>

      <div className="card">
        <h3>Backup &amp; restore</h3>
        <p style={{ marginBottom: '1rem' }}>
          Export a JSON backup of all projects and logs. Import replaces existing data
          after confirmation.
        </p>
        <div className="btn-group">
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            Export backup
          </button>
          <button type="button" className="btn" onClick={handleImport}>
            Import backup
          </button>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Keyboard shortcuts</h3>
        <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
          <li>Cmd/Ctrl+N — New project</li>
          <li>Cmd/Ctrl+L — New writing log</li>
        </ul>
      </div>
    </div>
  );
}
