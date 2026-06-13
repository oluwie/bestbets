import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans, DM_Mono } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const dmSans   = DM_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const dmMono   = DM_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'NFL Picks', template: '%s | NFL Picks' },
  description: 'Weekly NFL picks game — Favorite, Underdog, Over, Under.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable}`}>
      <body className="font-body bg-navy-950 text-white antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
