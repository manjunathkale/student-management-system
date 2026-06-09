export default function StatCard({ title, value, subtitle, icon, color = '#1976d2', bg = '#e3f2fd' }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 16, padding: '20px 24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.07)', display: 'flex',
      alignItems: 'center', gap: 18, height: '100%',
      borderLeft: `4px solid ${color}`,
    }}>
      <div style={{
        width: 54, height: 54, borderRadius: 14, background: bg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26, flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {title}
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#1a237e', lineHeight: 1.2 }}>
          {value ?? '—'}
        </div>
        {subtitle && (
          <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{subtitle}</div>
        )}
      </div>
    </div>
  )
}
