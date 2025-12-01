import { redirect } from 'next/navigation'
import { defaultLocale } from '@/i18n'

// This page only renders when the user is at the root path
// Redirect to the default locale
export default function RootPage() {
  redirect(`/${defaultLocale}`)
}
