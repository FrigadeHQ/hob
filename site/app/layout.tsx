import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://hob.chat'),
  title: 'Wainscot: your private AI, right on your computer',
  description: 'A free, open-source AI assistant that runs on your computer. Your chats and files never leave it.',
  icons: { icon: '/marketing/assets/wainscot-favicon.svg' },
  openGraph: { title: 'Wainscot', description: 'Your private AI, right on your computer.', images: [{ url: '/marketing/assets/wainscot.png', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/marketing/assets/wainscot.png'] },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
