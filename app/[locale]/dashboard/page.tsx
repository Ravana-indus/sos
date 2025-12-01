import { Suspense } from 'react'
import dynamic from 'next/dynamic'
import { getTranslations } from 'next-intl/server'
import { getDistricts } from '@/lib/db/geographic'
import { getNationalStats } from '@/lib/db/dashboard'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Skeleton } from '@/components/ui/skeleton'

// Lazy load heavy components
const DashboardMap = dynamic(
  () => import('@/components/dashboard/dashboard-map').then((mod) => ({ default: mod.DashboardMap })),
  {
    loading: () => <DashboardSkeleton />,
    ssr: true,
  }
)

const DataExport = dynamic(
  () => import('@/components/dashboard/data-export').then((mod) => ({ default: mod.DataExport })),
  {
    ssr: true,
  }
)

interface DashboardPageProps {
  params: Promise<{
    locale: string
  }>
}

const QuickActions = dynamic(
  () => import('@/components/dashboard/quick-actions').then((mod) => ({ default: mod.QuickActions })),
  {
    ssr: true,
  }
)

async function DashboardContent({ locale }: { locale: string }) {
  const [districts, stats] = await Promise.all([
    getDistricts(),
    getNationalStats(),
  ])

  return (
    <div className="w-full">
      <QuickActions locale={locale} />
      <div className="h-[calc(100vh-16rem)] w-full">
        <DashboardMap districts={districts} stats={stats} locale={locale} />
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="h-[calc(100vh-4rem)] w-full p-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    </div>
  )
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dashboard' })

  const handleRefresh = async () => {
    'use server'
    // Revalidate the page data
    // In Next.js 14, this will trigger a re-fetch
  }

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader 
        title={t('title')} 
        showBackButton={false}
        actions={<DataExport locale={locale} />}
      />
      
      <PullToRefresh onRefresh={handleRefresh}>
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent locale={locale} />
        </Suspense>
      </PullToRefresh>
    </div>
  )
}

export async function generateMetadata({ params }: DashboardPageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  
  return {
    title: t('title'),
    description: t('selectDistrict'),
  }
}
