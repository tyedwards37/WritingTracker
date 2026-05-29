import EncouragementMessage from '../components/EncouragementMessage';
import StatsCard from '../components/StatsCard';
import ProjectCard from '../components/ProjectCard';
import { computeAppStats } from '../utils/statsCalculations';
import * as api from '../services/draftstreakAPI';

const ACTIVE = ['planning', 'drafting', 'revising'];

export default function Dashboard({
  projects,
  logs,
  openNewProject,
  openEditProject,
  openNewLog,
  refresh,
}) {
  const stats = computeAppStats(projects, logs);
  const activeProjects = projects.filter((p) => ACTIVE.includes(p.status));

  async function handleDelete(project) {
    if (
      !window.confirm(
        `Delete "${project.title}" and all its writing logs? This cannot be undone.`
      )
    ) {
      return;
    }
    await api.deleteProject(project.id);
    await refresh();
  }

  return (
    <div>
      <header className="page-header">
        <h1>Dashboard</h1>
        <p>Your writing home base — streaks, projects, and gentle nudges.</p>
      </header>

      <EncouragementMessage projects={projects} logs={logs} />

      <div className="stats-row">
        <StatsCard label="Current streak" value={stats.currentStreak} sub="days" />
        <StatsCard label="Best streak" value={stats.bestStreak} sub="days" />
        <StatsCard label="This week" value={stats.writingDaysThisWeek} sub="writing days" />
        <StatsCard label="This month" value={stats.writingDaysThisMonth} sub="writing days" />
        <StatsCard
          label="Total time"
          value={Math.round(stats.totalTimeMinutes / 60)}
          sub="hours (approx)"
        />
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <h2>Active projects</h2>
        <button type="button" className="btn btn-primary" onClick={openNewProject}>
          + New project
        </button>
      </div>

      {activeProjects.length === 0 ? (
        <div className="card empty-state">
          <p>No active projects yet. Create one to start tracking.</p>
          <button type="button" className="btn btn-primary" onClick={openNewProject}>
            Create project
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {activeProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              logs={logs}
              onEdit={openEditProject}
              onDelete={handleDelete}
              onLog={(p) => openNewLog({ projectId: p.id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
