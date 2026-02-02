import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://agentforge.vercel.app'),
  title: 'AgentForge - Build AI Agents Without Code',
  description: 'Create powerful AI agents with a visual drag-and-drop interface. No coding required. Build, share, and deploy intelligent workflows.',
  keywords: ['AI agents', 'no-code', 'automation', 'workflow builder', 'artificial intelligence'],
  authors: [{ name: 'AgentForge' }],
  openGraph: {
    title: 'AgentForge - Build AI Agents Without Code',
    description: 'Create powerful AI agents with a visual drag-and-drop interface.',
    url: 'https://agentforge.vercel.app',
    siteName: 'AgentForge',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'AgentForge - Visual AI Agent Builder'
      }
    ],
    locale: 'en_US',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AgentForge - Build AI Agents Without Code',
    description: 'Create powerful AI agents with a visual drag-and-drop interface.',
    images: ['/og-image.png']
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png'
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
