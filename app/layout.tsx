import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Central Form Service',
  description: 'Form schema management and visual editor',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
