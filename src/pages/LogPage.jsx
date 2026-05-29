import { useState, useMemo } from 'react';
import * as api from '../services/draftstreakAPI';

export default function LogPage({
  projects,
  logs,
  openNewLog,
  openEditLog,
  refresh,
}) {
  const [filterProject, setFilterProject] = useState('');
  const [filterDate, setFilterDate] = useState('');

  const filtered = useMemo(() => {
    let list = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    if (filterProject) list = list.filter((l) => l.projectId === filterProject);
    if (filterDate) list = list.filter((l) => l.date === filterDate);
    return list;
  }, [logs, filterProject, filterDate]);

  const byDate = useMemo(() => {
    const groups = {};
    for (const log of filtered) {
      if (!groups[log.date]) groups[log.date] = [];
      groups[log.date].push(log);
    }
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  async function handleDelete(log) {
    if (!window.confirm('Delete this log?')) return;
    await api.deleteLog(log.id);
    await refresh();
  }

  return (
    <div>
      <header className="page-header">
        <h1>Writing log</h1>
        <p>Create, edit, and browse your daily writing sessions.</p>
      </header>

      <div className="btn-group" style={{ marginBottom: '1rem' }}>
        <button type="button" className="btn btn-primary" onClick={() => openNewLog()}>
          + New log
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div className="form-group" style={{ flex: 1, minWidth: 180, margin: 0 }}>
          <label>Filter by project</label>
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)}>
            <option value="">All</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ flex: 1, minWidth: 180, margin: 0 }}>
          <label>Filter by date</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          {filterDate && (
            <button
              type="button"
              className="btn"
              style={{ marginTop: '0.35rem' }}
              onClick={() => setFilterDate('')}
            >
              Clear date
            </button>
          )}
        </div>
      </div>

      {byDate.length === 0 ? (
        <div className="card empty-state">No logs match your filters.</div>
      ) : (
        byDate.map(([date, dayLogs]) => (
          <div key={date} className="card" style={{ marginBottom: '1rem' }}>
            <h3>{date}</h3>
            <ul className="log-list">
              {dayLogs.map((log) => {
                const project = projects.find((p) => p.id === log.projectId);
                return (
                  <li key={log.id}>
                    <strong>{project?.title || 'Unknown project'}</strong> — {log.amount}{' '}
                    {log.unit}
                    {log.timeSpentMinutes ? ` · ${log.timeSpentMinutes} min` : ''}
                    {log.mood && ` · ${log.mood}`}
                    {log.note && <div>{log.note}</div>}
                    <div className="btn-group">
                      <button type="button" className="btn" onClick={() => openEditLog(log)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handleDelete(log)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
