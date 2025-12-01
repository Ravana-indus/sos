import { getTranslations } from 'next-intl/server'

/**
 * Get translations for server components
 * This is a convenience wrapper around next-intl's getTranslations
 */
export async function getServerTranslations(namespace: string) {
  return await getTranslations(namespace)
}

/**
 * Get multiple translation namespaces for server components
 */
export async function getServerTranslationsMultiple(namespaces: string[]) {
  const translations = await Promise.all(
    namespaces.map((ns) => getTranslations(ns))
  )
  
  return Object.fromEntries(
    namespaces.map((ns, index) => [ns, translations[index]])
  )
}
