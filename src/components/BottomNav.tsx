'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const tabs = [
  { href: '/', icon: 'home', label: 'Home' },
  { href: '/library', icon: 'auto_stories', label: 'Library' },
  { href: null, icon: 'add', label: 'New', fab: true },
  { href: '/analytics', icon: 'bar_chart', label: 'Analytics' },
  { href: '/profile', icon: 'person_outline', label: 'Profile' },
]

export default function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <nav className="bottom-nav">
      {tabs.map((tab, i) => {
        if (tab.fab) {
          return (
            <div key="fab" className="nav-fab-wrap" onClick={() => router.push('/')}>
              <div className="nav-fab">
                <span className="material-icons-round">add</span>
              </div>
              <span className="nav-fab-label">New</span>
            </div>
          )
        }

        const isActive = tab.href === '/'
          ? pathname === '/'
          : pathname.startsWith(tab.href!)

        return (
          <Link
            key={tab.href}
            href={tab.href!}
            className={`nav-item${isActive ? ' nav-active' : ''}`}
          >
            <div className="nav-icon-wrap">
              <div className="nav-icon-bg" />
              <span className="material-icons-round">{tab.icon}</span>
            </div>
            <span className="nav-label">{tab.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
