/**
 * Monthly calendar with heatmap-style emphasis for writing days.
 * Click a day to see summary in parent via onDaySelect.
 */
import { useMemo } from 'react';
import {
  getMonthGrid,
  addMonths,
  isToday,
  formatDisplayDate,
} from '../utils/dateHelpers';

export default function CalendarView({
  year,
  month,
  logs,
  projects = [],
  projectFilter,
  selectedDate,
  onDaySelect,
  onPrevMonth,
  onNextMonth,
  onToday,
}) {
  const grid = useMemo(() => getMonthGrid(year, month), [year, month]);

  const dayStats = useMemo(() => {
    const stats = {};
    const filtered = projectFilter
      ? logs.filter((l) => l.projectId === projectFilter)
      : logs;

    for (const log of filtered) {
      if (!stats[log.date]) {
        stats[log.date] = { amount: 0, time: 0, logs: [] };
      }
      stats[log.date].amount += Number(log.amount) || 0;
      stats[log.date].time += Number(log.timeSpentMinutes) || 0;
      stats[log.date].logs.push(log);
    }
    return stats;
  }, [logs, projectFilter]);

  const maxAmount = useMemo(() => {
    return Math.max(1, ...Object.values(dayStats).map((d) => d.amount));
  }, [dayStats]);

  const monthLabel = new Date(year, month).toLocaleString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  function heatOpacity(dateStr) {
    const s = dayStats[dateStr];
    if (!s) return 0;
    return 0.25 + (s.amount / maxAmount) * 0.75;
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <button type="button" className="btn" onClick={onPrevMonth}>
          ← Previous
        </button>
        <h2 style={{ margin: 0 }}>{monthLabel}</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="btn" onClick={onToday}>
            Today
          </button>
          <button type="button" className="btn" onClick={onNextMonth}>
            Next →
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 4,
          marginBottom: '1rem',
        }}
      >
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div
            key={d}
            style={{
              textAlign: 'center',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              padding: '0.25rem',
            }}
          >
            {d}
          </div>
        ))}

        {grid.map((dateStr, i) => {
          if (!dateStr) {
            return <div key={`empty-${i}`} />;
          }
          const wrote = Boolean(dayStats[dateStr]);
          const selected = selectedDate === dateStr;
          const today = isToday(dateStr);

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onDaySelect(dateStr)}
              style={{
                aspectRatio: '1',
                border: selected
                  ? '2px solid var(--accent)'
                  : today
                    ? '2px solid var(--success)'
                    : '1px solid var(--border)',
                borderRadius: 8,
                background: wrote
                  ? `rgba(196, 123, 74, ${heatOpacity(dateStr)})`
                  : 'var(--bg-card)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: 'var(--text)',
                fontWeight: today ? 700 : 400,
              }}
              title={wrote ? 'Writing day' : 'No logs'}
            >
              {parseInt(dateStr.slice(8), 10)}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <DayDetail
          dateStr={selectedDate}
          stats={dayStats[selectedDate]}
          projects={projects}
        />
      )}
    </div>
  );
}

function DayDetail({ dateStr, stats, projects }) {
  if (!stats) {
    return (
      <div className="card">
        <h3>{formatDisplayDate(dateStr)}</h3>
        <p className="empty-state">No writing logged this day.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>{formatDisplayDate(dateStr)}</h3>
      <p>
        <strong>Total written:</strong> {stats.amount} · <strong>Time:</strong>{' '}
        {stats.time} min
      </p>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        Projects worked on:{' '}
        {[...new Set(stats.logs.map((l) => l.projectId))]
          .map((id) => projects.find((p) => p.id === id)?.title || 'Unknown')
          .join(', ')}
      </p>
      <ul className="log-list">
        {stats.logs.map((log) => {
          const title = projects.find((p) => p.id === log.projectId)?.title;
          return (
            <li key={log.id}>
              {title && <strong>{title}: </strong>}
              {log.amount} {log.unit}
              {log.timeSpentMinutes ? ` · ${log.timeSpentMinutes} min` : ''}
              {log.note && <div style={{ fontSize: '0.85rem' }}>{log.note}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { DayDetail };
