import StatsCard from '../components/StatsCard';
import { computeAppStats } from '../utils/statsCalculations';

export default function StatsPage({ projects, logs }) {
  const stats = computeAppStats(projects, logs);
  const mostActive = projects.find((p) => p.id === stats.mostActiveProjectId);

  return (
    <div>
      <header className="page-header">
        <h1>Stats</h1>
        <p>Numbers that reflect your consistency — not judgment.</p>
      </header>

      <div className="stats-row">
        <StatsCard label="Total projects" value={stats.totalProjects} />
        <StatsCard label="Active projects" value={stats.activeProjects} />
        <StatsCard label="Completed" value={stats.completedProjects} />
        <StatsCard label="Writing sessions" value={stats.totalSessions} />
        <StatsCard label="Total written" value={stats.totalAmount} sub="all units combined" />
        <StatsCard label="Total time" value={stats.totalTimeMinutes} sub="minutes" />
        <StatsCard label="Current streak" value={stats.currentStreak} sub="days" />
        <StatsCard label="Best streak" value={stats.bestStreak} sub="days" />
        <StatsCard label="Writing days" value={stats.totalWritingDays} sub="all time" />
      </div>

      <div className="card-grid">
        <div className="card">
          <h3>Best writing day</h3>
          {stats.bestDay ? (
            <p>
              {stats.bestDay.date}: {stats.bestDay.amount} written, {stats.bestDay.time} min
            </p>
          ) : (
            <p className="empty-state">No data yet</p>
          )}
        </div>
        <div className="card">
          <h3>Most active project</h3>
          {mostActive ? (
            <p>
              {mostActive.title} ({stats.mostActiveSessions} sessions)
            </p>
          ) : (
            <p className="empty-state">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
