import { defaultLocale, locales, type Locale } from '@/i18n'

/**
 * Get the user's preferred locale from localStorage
 * Falls back to browser language or default locale
 */
export function getPreferredLocale(): Locale {
  if (typeof window === 'undefined') {
    return defaultLocale
  }

  // Check localStorage first
  const stored = localStorage.getItem('preferredLocale')
  if (stored && locales.includes(stored as Locale)) {
    return stored as Locale
  }

  // Check browser language
  const browserLang = navigator.language.split('-')[0]
  if (locales.includes(browserLang as Locale)) {
    return browserLang as Locale
  }

  return defaultLocale
}

/**
 * Set the user's preferred locale in localStorage
 */
export function setPreferredLocale(locale: Locale): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('preferredLocale', locale)
  }
}
