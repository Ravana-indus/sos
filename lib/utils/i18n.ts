/**
 * Format a translated message with parameters
 * Example: formatMessage("Minimum length is {min} characters", { min: 5 })
 * Returns: "Minimum length is 5 characters"
 */
export function formatMessage(
  message: string,
  params: Record<string, string | number>
): string {
  return Object.entries(params).reduce(
    (msg, [key, value]) => msg.replace(`{${key}}`, String(value)),
    message
  )
}

/**
 * Get the display name for a locale
 */
export function getLocaleDisplayName(locale: string): string {
  const names: Record<string, string> = {
    en: 'English',
    si: 'සිංහල',
    ta: 'தமிழ்',
  }
  return names[locale] || locale
}

/**
 * Get the native name for a locale (how it's written in that language)
 */
export function getLocaleNativeName(locale: string): string {
  const names: Record<string, string> = {
    en: 'English',
    si: 'සිංහල',
    ta: 'தமிழ்',
  }
  return names[locale] || locale
}

/**
 * Check if a locale is RTL (Right-to-Left)
 * Currently none of our supported languages are RTL, but this is here for future expansion
 */
export function isRTL(locale: string): boolean {
  const rtlLocales: string[] = [] // Add RTL locales here if needed in the future
  return rtlLocales.includes(locale)
}

/**
 * Get the text direction for a locale
 */
export function getTextDirection(locale: string): 'ltr' | 'rtl' {
  return isRTL(locale) ? 'rtl' : 'ltr'
}
