export default function StatsCard({ label, value, sub }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
      <div style={{ fontSize: '1.75rem', fontFamily: 'var(--font)', color: 'var(--accent)' }}>
        {value}
      </div>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{label}</div>
      {sub && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {sub}
        </div>
      )}
    </div>
  );
}
