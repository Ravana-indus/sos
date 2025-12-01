import { getTranslations } from 'next-intl/server'
import { getDistricts } from '@/lib/db/geographic'
import { getActiveCollectionPoints } from '@/lib/db/collection-points'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { DonateClient } from '@/components/donate-client'

interface DonatePageProps {
  params: Promise<{
    locale: string
  }>
}

export default async function DonatePage({ params }: DonatePageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'donation' })

  const [districts, collectionPoints] = await Promise.all([
    getDistricts(),
    getActiveCollectionPoints(),
  ])

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader title={t('title')} showBackButton={true} />
      <div className="flex-1 overflow-y-auto">
        <DonateClient districts={districts} collectionPoints={collectionPoints} />
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: DonatePageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'donation' })
  
  return {
    title: t('title'),
    description: t('description'),
  }
}
