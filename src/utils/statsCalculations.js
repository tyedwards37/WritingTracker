import { getStreakStats } from './streakCalculations';
import { getProjectProgress } from './progressCalculations';

const ACTIVE_STATUSES = ['planning', 'drafting', 'revising'];

export function computeAppStats(projects, logs) {
  const streak = getStreakStats(logs);
  const totalTime = logs.reduce((s, l) => s + (Number(l.timeSpentMinutes) || 0), 0);
  const totalAmount = logs.reduce((s, l) => s + (Number(l.amount) || 0), 0);

  const activeProjects = projects.filter((p) => ACTIVE_STATUSES.includes(p.status));
  const completedProjects = projects.filter((p) =>
    ['complete', 'submitted', 'published'].includes(p.status)
  );

  let bestDay = null;
  const byDate = {};
  for (const log of logs) {
    if (!byDate[log.date]) byDate[log.date] = { amount: 0, time: 0 };
    byDate[log.date].amount += Number(log.amount) || 0;
    byDate[log.date].time += Number(log.timeSpentMinutes) || 0;
  }
  for (const [date, data] of Object.entries(byDate)) {
    if (!bestDay || data.amount > bestDay.amount) {
      bestDay = { date, ...data };
    }
  }

  const byProject = {};
  for (const log of logs) {
    byProject[log.projectId] = (byProject[log.projectId] || 0) + 1;
  }
  let mostActiveProjectId = null;
  let maxSessions = 0;
  for (const [id, count] of Object.entries(byProject)) {
    if (count > maxSessions) {
      maxSessions = count;
      mostActiveProjectId = id;
    }
  }

  return {
    totalProjects: projects.length,
    activeProjects: activeProjects.length,
    completedProjects: completedProjects.length,
    totalSessions: logs.length,
    totalAmount,
    totalTimeMinutes: totalTime,
    bestDay,
    mostActiveProjectId,
    mostActiveSessions: maxSessions,
    ...streak,
  };
}

export function getEncouragementMessage(projects, logs, stats) {
  const today = new Date().toISOString().slice(0, 10);
  const wroteToday = logs.some((l) => l.date === today);

  if (wroteToday) return "You wrote today. That counts.";
  if (stats.currentStreak >= 3) return "You're building momentum.";
  if (stats.writingDaysThisWeek >= 3)
    return "Three writing days this week already.";
  if (stats.currentStreak === 1 && stats.bestStreak > 1)
    return "Comeback streak started.";

  for (const project of projects) {
    const { percent } = getProjectProgress(project, logs);
    if (percent >= 50 && percent < 60) return "You're halfway through this project.";
    if (percent > 0 && percent < 25) return "A small session is still progress.";
  }

  if (stats.totalWritingDays > 0)
    return "Your draft is closer than it was yesterday.";

  return "Open a project and log your first session when you're ready.";
}
