import { useParams, Link } from 'react-router-dom';
import ProgressBar from '../components/ProgressBar';
import {
  getProjectProgress,
  getDeadlineProgress,
  getMilestones,
  unitForGoalType,
} from '../utils/progressCalculations';
import * as api from '../services/draftstreakAPI';

export default function ProjectDetail({
  projects,
  logs,
  openNewLog,
  openEditLog,
  refresh,
}) {
  const { projectId } = useParams();
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <div>
        <p>Project not found.</p>
        <Link to="/dashboard">← Back to dashboard</Link>
      </div>
    );
  }

  const { total, target, percent, remaining } = getProjectProgress(project, logs);
  const deadline = getDeadlineProgress(project, logs);
  const milestones = getMilestones(percent);
  const projectLogs = logs
    .filter((l) => l.projectId === projectId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const unit = unitForGoalType(project.goalType);
  const isFlexible = project.goalType === 'flexible';

  async function handleDeleteLog(log) {
    if (!window.confirm('Delete this log entry?')) return;
    await api.deleteLog(log.id);
    await refresh();
  }

  return (
    <div>
      <Link to="/dashboard" style={{ fontSize: '0.9rem' }}>
        ← Dashboard
      </Link>
      <header className="page-header" style={{ marginTop: '0.5rem' }}>
        <h1>{project.title}</h1>
        <p>
          <span className="badge">{project.projectType}</span>{' '}
          <span className="badge">{project.status}</span>
        </p>
      </header>

      {project.description && (
        <p style={{ marginBottom: '1rem' }}>{project.description}</p>
      )}

      {project.motivationalNote && (
        <div className="card" style={{ marginBottom: '1rem', fontStyle: 'italic' }}>
          {project.motivationalNote}
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <ProgressBar percent={percent} label="Progress" />
        <div style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
          <div>
            <strong>Total completed:</strong> {total} {unit}
          </div>
          {!isFlexible && (
            <>
              <div>
                <strong>Target:</strong> {target} {unit}
              </div>
              <div>
                <strong>Remaining:</strong> {remaining} {unit}
              </div>
            </>
          )}
          {project.deadline && (
            <div>
              <strong>Deadline:</strong> {project.deadline}
              {deadline && (
                <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)' }}>
                  ({deadline.daysLeft} days left ·{' '}
                  {deadline.onTrack ? 'on track' : 'behind pace'})
                </span>
              )}
            </div>
          )}
        </div>

        <div className="milestone-track">
          {milestones.map((m) => (
            <div key={m.value} className={`milestone ${m.reached ? 'reached' : ''}`}>
              {m.label}
            </div>
          ))}
        </div>

        <div className="btn-group">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openNewLog({ projectId: project.id })}
          >
            Log new progress
          </button>
        </div>
      </div>

      <h2>Writing logs</h2>
      {projectLogs.length === 0 ? (
        <p className="empty-state">No logs yet for this project.</p>
      ) : (
        <ul className="log-list card">
          {projectLogs.map((log) => (
            <li key={log.id}>
              <strong>{log.date}</strong> — {log.amount} {log.unit}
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
                  onClick={() => handleDeleteLog(log)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
