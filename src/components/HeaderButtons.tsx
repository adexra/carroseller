'use client'

import { usePathname } from 'next/navigation'

export default function HeaderButtons() {
  const pathname = usePathname()
  const isLibrary = pathname === '/library'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {isLibrary && (
        <button className="h-btn" aria-label="Search">
          <span className="material-icons-round">search</span>
        </button>
      )}
      <button className="h-btn" aria-label="Notifications">
        <span className="material-icons-round">notifications_none</span>
      </button>
      <div style={{
        fontSize: 10, fontWeight: 700, letterSpacing: 0.5,
        color: 'var(--app-blue-l)',
        background: 'rgba(79,107,255,0.15)',
        border: '1px solid rgba(79,107,255,0.3)',
        borderRadius: 8, padding: '4px 10px',
      }}>Pro</div>
    </div>
  )
}
