import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Analytics } from '@vercel/analytics/react'
import { PWARegister } from '@/components/pwa-register'
import { OfflineIndicator } from '@/components/ui/offline-indicator'
import { OfflineSyncHandler } from '@/components/offline-sync-handler'
import { RoutePrefetchWrapper } from '@/components/route-prefetch-wrapper'
import { SkipLinks } from '@/components/ui/skip-links'
import { AuthProvider } from '@/lib/contexts/auth-context'
import { locales } from '@/i18n'
import '../globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: {
    default: 'Sri Lanka Flood Relief Platform',
    template: '%s | Flood Relief',
  },
  description:
    'Real-time transparency platform for flood relief operations in Sri Lanka. Track donations, requests, and relief distributions across all districts.',
  keywords: [
    'flood relief',
    'Sri Lanka',
    'disaster management',
    'donations',
    'transparency',
  ],
  authors: [{ name: 'Sri Lanka Flood Relief Platform' }],
  manifest: '/manifest.json',
  other: {
    'msapplication-config': '/browserconfig.xml',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Flood Relief',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0066cc' },
    { media: '(prefers-color-scheme: dark)', color: '#3b82f6' },
  ],
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Ensure that the incoming `locale` is valid
  if (!locales.includes(locale as (typeof locales)[number])) {
    notFound()
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages()

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <SkipLinks />
            <RoutePrefetchWrapper locale={locale}>
              <PWARegister />
              <OfflineIndicator />
              <OfflineSyncHandler />
              {children}
            </RoutePrefetchWrapper>
          </AuthProvider>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  )
}
