export default function ProfilePage() {
  return (
    <div className="page-container" style={{ paddingTop: 32 }}>
      {/* Profile hero */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--app-blue-d), var(--app-blue))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 12px',
          boxShadow: '0 8px 24px rgba(79,107,255,0.35)',
        }}>
          <span className="material-icons-round" style={{ fontSize: 32, color: '#fff' }}>person</span>
        </div>
        <p style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 4 }}>Luan Varela</p>
        <p style={{ fontSize: 12, color: 'var(--app-muted)' }}>@adexra.advertising</p>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          marginTop: 10, padding: '5px 14px',
          background: 'rgba(79,107,255,0.15)', border: '1px solid rgba(79,107,255,0.3)',
          borderRadius: 20, fontSize: 11, fontWeight: 700, color: 'var(--app-blue-l)',
        }}>
          <span className="material-icons-round" style={{ fontSize: 13 }}>workspace_premium</span>
          Pro Plan
        </div>
      </div>

      {/* Settings */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          { icon: 'palette', label: 'Brand settings', sub: 'Colors, fonts, logo' },
          { icon: 'smart_toy', label: 'AI preferences', sub: 'Tone, audience, style' },
          { icon: 'cloud_upload', label: 'Connected accounts', sub: 'Google Drive, Instagram' },
          { icon: 'notifications_none', label: 'Notifications', sub: 'Alerts and reminders' },
          { icon: 'help_outline', label: 'Help & feedback', sub: 'Docs, support' },
        ].map(row => (
          <div key={row.label} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '14px 16px', borderRadius: 12,
            background: 'rgba(255,255,255,0.03)', border: '1px solid var(--app-border)',
            cursor: 'pointer',
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'rgba(79,107,255,0.12)', border: '1px solid rgba(79,107,255,0.18)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <span className="material-icons-round" style={{ fontSize: 18, color: 'var(--app-blue-l)' }}>{row.icon}</span>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#fff', lineHeight: 1.2 }}>{row.label}</p>
              <p style={{ fontSize: 11, color: 'var(--app-muted)', marginTop: 2 }}>{row.sub}</p>
            </div>
            <span className="material-icons-round" style={{ fontSize: 16, color: 'rgba(255,255,255,0.2)' }}>chevron_right</span>
          </div>
        ))}
      </div>
    </div>
  )
}
