import type { Metadata } from 'next'
import { Unbounded, Instrument_Serif, Space_Grotesk, DM_Sans } from 'next/font/google'
import './globals.css'
import HeaderButtons from '@/components/HeaderButtons'
import BottomNav from '@/components/BottomNav'

const unbounded = Unbounded({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-unbounded',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
  weight: '400',
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-grotesk',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Carroseller — Adexra',
  description: 'Instagram carousel generator for Adexra brand',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${instrumentSerif.variable} ${spaceGrotesk.variable} ${dmSans.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" />
      </head>
      <body>
        <header className="app-header">
          <div className="app-header-left">
            <div className="app-logo-mark">
              <span className="material-icons-round">auto_awesome</span>
            </div>
            <div>
              <p className="app-header-name">Carroseller</p>
              <p className="app-header-by">by Adexra</p>
            </div>
          </div>
          <div className="app-header-right">
            <HeaderButtons />
          </div>
        </header>
        <main className="app-main">{children}</main>
        <BottomNav />
      </body>
    </html>
  )
}
