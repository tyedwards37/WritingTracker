export default function ProgressBar({ percent = 0, label }) {
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div className="progress-bar-wrap">
      {label && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.85rem',
            marginBottom: '0.35rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>{label}</span>
          <span>{clamped}%</span>
        </div>
      )}
      <div
        style={{
          height: 10,
          background: 'var(--bg)',
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            background: 'var(--accent)',
            borderRadius: 8,
            transition: 'width 0.3s ease',
          }}
        />
      </div>
    </div>
  );
}
