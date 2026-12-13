import type { Metadata, Viewport } from 'next'
import './styles.css'

export const metadata: Metadata = {
  title: 'Kilas Times News',
  description: 'Portal berita terkini dan terpercaya',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="overflow-x-clip">
      <body className="overflow-x-clip max-w-[100vw] bg-white text-zinc-900">{children}</body>
    </html>
  )
}
