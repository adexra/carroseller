import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Carroseller — Adexra',
  description: 'Instagram carousel generator for Adexra brand',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
