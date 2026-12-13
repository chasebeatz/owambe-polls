import type { Metadata, Viewport } from 'next'
import { DM_Sans, Unbounded } from 'next/font/google'

import './globals.css'

// Chunky party headings
const unbounded = Unbounded({
  variable: '--font-unbounded',
  subsets: ['latin'],
  weight: ['500', '700', '900'],
})

// Friendly, very readable body text (phones in a dark hall)
const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Owambe Polls',
  description: 'Make a poll. Show the QR code. Watch the votes roll in.',
}

export const viewport: Viewport = {
  themeColor: '#2b0a3d',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${unbounded.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
