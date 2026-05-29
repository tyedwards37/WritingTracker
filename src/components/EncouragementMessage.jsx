import { computeAppStats, getEncouragementMessage } from '../utils/statsCalculations';

export default function EncouragementMessage({ projects, logs }) {
  const stats = computeAppStats(projects, logs);
  const message = getEncouragementMessage(projects, logs, stats);

  return (
    <div
      className="card"
      style={{
        marginBottom: '1.5rem',
        borderLeft: '4px solid var(--accent)',
        fontFamily: 'var(--font)',
        fontStyle: 'italic',
      }}
    >
      {message}
    </div>
  );
}
