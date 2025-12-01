'use client'

import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { locales, type Locale } from '@/i18n'

export function LanguageSwitcher() {
  const t = useTranslations('language')
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  const handleLanguageChange = (newLocale: string) => {
    // Store language preference in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferredLocale', newLocale)
    }

    startTransition(() => {
      // Remove the current locale from the pathname
      const pathnameWithoutLocale = pathname.replace(`/${locale}`, '')
      
      // Navigate to the new locale
      router.replace(
        `/${newLocale}${pathnameWithoutLocale || ''}`,
        { scroll: false }
      )
    })
  }

  const languageNames: Record<Locale, string> = {
    en: t('english'),
    si: t('sinhala'),
    ta: t('tamil'),
  }

  return (
    <Select
      value={locale}
      onValueChange={handleLanguageChange}
      disabled={isPending}
    >
      <SelectTrigger className="w-[140px]" aria-label={t('select')}>
        <SelectValue placeholder={t('select')} />
      </SelectTrigger>
      <SelectContent>
        {locales.map((loc) => (
          <SelectItem
            key={loc}
            value={loc}
            aria-label={`Switch to ${languageNames[loc]}`}
          >
            {languageNames[loc]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
