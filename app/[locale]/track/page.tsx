import { getTranslations } from 'next-intl/server'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { RequestTracker } from '@/components/request-tracker'

interface TrackPageProps {
  params: Promise<{
    locale: string
  }>
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'request' })

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader title="Track Request" showBackButton={true} />
      <div className="flex-1 overflow-y-auto p-4">
        <RequestTracker />
      </div>
    </div>
  )
}

export async function generateMetadata({ params }: TrackPageProps) {
  const { locale } = await params
  
  return {
    title: 'Track Request',
    description: 'Track your relief request status',
  }
}
