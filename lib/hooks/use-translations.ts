import { useTranslations as useNextIntlTranslations } from 'next-intl'

/**
 * Custom hook to access translations with type safety
 * This is a wrapper around next-intl's useTranslations
 */
export function useAppTranslations() {
  const common = useNextIntlTranslations('common')
  const navigation = useNextIntlTranslations('navigation')
  const dashboard = useNextIntlTranslations('dashboard')
  const district = useNextIntlTranslations('district')
  const dsDivision = useNextIntlTranslations('dsDivision')
  const gsDivision = useNextIntlTranslations('gsDivision')
  const donation = useNextIntlTranslations('donation')
  const request = useNextIntlTranslations('request')
  const need = useNextIntlTranslations('need')
  const collectionPoint = useNextIntlTranslations('collectionPoint')
  const dispatch = useNextIntlTranslations('dispatch')
  const coordinator = useNextIntlTranslations('coordinator')
  const admin = useNextIntlTranslations('admin')
  const auth = useNextIntlTranslations('auth')
  const errors = useNextIntlTranslations('errors')
  const offline = useNextIntlTranslations('offline')
  const language = useNextIntlTranslations('language')

  return {
    common,
    navigation,
    dashboard,
    district,
    dsDivision,
    gsDivision,
    donation,
    request,
    need,
    collectionPoint,
    dispatch,
    coordinator,
    admin,
    auth,
    errors,
    offline,
    language,
  }
}

/**
 * Get error message translation
 */
export function useErrorTranslation() {
  const t = useNextIntlTranslations('errors')
  
  return {
    getErrorMessage: (key: string, fallback?: string) => {
      try {
        return t(key)
      } catch {
        return fallback || t('generic')
      }
    },
  }
}
