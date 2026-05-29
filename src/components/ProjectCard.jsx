import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import { getProjectProgress, getRecentActivitySummary } from '../utils/progressCalculations';

export default function ProjectCard({
  project,
  logs,
  onEdit,
  onDelete,
  onLog,
}) {
  const { total, target, percent, remaining } = getProjectProgress(project, logs);
  const summary = getRecentActivitySummary(project, logs);
  const isFlexible = project.goalType === 'flexible';

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.25rem' }}>{project.title}</h3>
      <div style={{ marginBottom: '0.5rem' }}>
        <span className="badge">{project.projectType}</span>{' '}
        <span className="badge">{project.status}</span>
      </div>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 0.75rem' }}>
        Goal: {project.goalType}
        {!isFlexible && ` · ${target} target`}
        {project.deadline && ` · Due ${project.deadline}`}
      </p>
      <ProgressBar percent={percent} label={`${total}${!isFlexible ? ` / ${target}` : ''}`} />
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
        {summary}
        {!isFlexible && remaining != null && ` · ${remaining} remaining`}
      </p>
      <div className="btn-group">
        <Link to={`/projects/${project.id}`} className="btn">
          View details
        </Link>
        <button type="button" className="btn btn-primary" onClick={() => onLog(project)}>
          Log progress
        </button>
        <button type="button" className="btn" onClick={() => onEdit(project)}>
          Edit
        </button>
        <button type="button" className="btn btn-danger" onClick={() => onDelete(project)}>
          Delete
        </button>
      </div>
    </div>
  );
}
