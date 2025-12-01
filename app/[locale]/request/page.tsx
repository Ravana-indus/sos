import { getTranslations } from 'next-intl/server'
import { getDistricts } from '@/lib/db/geographic'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { RequestClient } from '@/components/request-client'

interface RequestPageProps {
  params: Promise<{
    locale: string
  }>
}

export default async function RequestPage({ params }: RequestPageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'request' })

  const districts = await getDistricts()

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader title={t('title')} showBackButton={true} />
      <div className="flex-1 overflow-y-auto">
        <RequestClient districts={districts} />
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: RequestPageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'request' })
  
  return {
    title: t('title'),
    description: t('description'),
  }
}
