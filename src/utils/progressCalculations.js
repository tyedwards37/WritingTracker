import { daysBetween, toDateString } from './dateHelpers';

export const GOAL_UNITS = {
  words: 'words',
  pages: 'pages',
  scenes: 'scenes',
  chapters: 'chapters',
  hours: 'hours',
  flexible: 'flexible',
};

export function unitForGoalType(goalType) {
  const map = {
    words: 'words',
    pages: 'pages',
    scenes: 'scenes',
    chapters: 'chapters',
    hours: 'hours',
    flexible: 'units',
  };
  return map[goalType] || 'units';
}

export function getProjectProgress(project, logs) {
  const projectLogs = logs.filter((l) => l.projectId === project.id);
  const total = projectLogs.reduce((sum, l) => sum + (Number(l.amount) || 0), 0);
  const target = Number(project.targetAmount) || 0;
  const isFlexible = project.goalType === 'flexible';

  let percent = 0;
  if (isFlexible) {
    percent = projectLogs.length > 0 ? 100 : 0;
  } else if (target > 0) {
    percent = Math.min(100, Math.round((total / target) * 100));
  }

  const remaining = isFlexible ? null : Math.max(0, target - total);

  return {
    total,
    target,
    percent,
    remaining,
    logCount: projectLogs.length,
    recentLogs: [...projectLogs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3),
  };
}

export function getDeadlineProgress(project, logs) {
  if (!project.deadline) return null;
  const today = toDateString(new Date());
  const totalDays = daysBetween(project.createdAt?.slice(0, 10) || today, project.deadline);
  const elapsed = daysBetween(project.createdAt?.slice(0, 10) || today, today);
  if (totalDays <= 0) return { expectedPercent: 100, onTrack: true };

  const expectedPercent = Math.min(100, Math.round((elapsed / totalDays) * 100));
  const { percent } = getProjectProgress(project, logs);
  return {
    expectedPercent,
    actualPercent: percent,
    onTrack: percent >= expectedPercent - 5,
    daysLeft: daysBetween(today, project.deadline),
  };
}

export function getMilestones(percent) {
  return [
    { label: '25%', value: 25, reached: percent >= 25 },
    { label: '50%', value: 50, reached: percent >= 50 },
    { label: '75%', value: 75, reached: percent >= 75 },
    { label: '100%', value: 100, reached: percent >= 100 },
  ];
}

export function getRecentActivitySummary(project, logs) {
  const { recentLogs, total } = getProjectProgress(project, logs);
  if (!recentLogs.length) return 'No sessions yet';
  const last = recentLogs[0];
  return `Last: ${last.amount} ${last.unit || unitForGoalType(project.goalType)} on ${last.date}`;
}
