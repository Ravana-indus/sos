'use client'

import { useTranslations } from 'next-intl'

/**
 * Skip links component for keyboard navigation
 * Allows users to skip to main content areas
 */
export function SkipLinks() {
  const t = useTranslations('accessibility')

  return (
    <div className="sr-only focus-within:not-sr-only">
      <a
        href="#main-content"
        className="fixed top-0 left-0 z-50 bg-primary text-primary-foreground px-4 py-2 m-2 rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        {t('skipToMainContent')}
      </a>
      <a
        href="#navigation"
        className="fixed top-0 left-20 z-50 bg-primary text-primary-foreground px-4 py-2 m-2 rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        {t('skipToNavigation')}
      </a>
    </div>
  )
}
