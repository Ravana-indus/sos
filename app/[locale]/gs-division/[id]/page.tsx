import { Suspense } from 'react'
import dynamic from 'next/dynamic'
import { notFound } from 'next/navigation'
import { getGSDivisionById, getDistricts } from '@/lib/db/geographic'
import { getGSDivisionStats } from '@/lib/db/dashboard'
import { getNeeds } from '@/lib/db/needs'
import { getDonations } from '@/lib/db/donations'
import { getRequests } from '@/lib/db/requests'
import { getActiveCollectionPoints } from '@/lib/db/collection-points'
import { getDispatches } from '@/lib/db/dispatches'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'

// Lazy load heavy components
const GSDivisionTabs = dynamic(
  () => import('@/components/dashboard/gs-division-tabs').then((mod) => ({ default: mod.GSDivisionTabs })),
  {
    loading: () => <GSDivisionSkeleton />,
    ssr: true,
  }
)

const GSDivisionClient = dynamic(
  () => import('@/components/gs-division-client').then((mod) => ({ default: mod.GSDivisionClient })),
  {
    ssr: true,
  }
)

interface GSDivisionPageProps {
  params: Promise<{
    locale: string
    id: string
  }>
}

async function GSDivisionContent({ gsDivisionId, locale }: { gsDivisionId: number; locale: string }) {
  const [gsDivision, stats, needsData, donationsData, requestsData, collectionPoints, dispatchesData] = await Promise.all([
    getGSDivisionById(gsDivisionId),
    getGSDivisionStats(gsDivisionId),
    getNeeds({ gs_division_id: gsDivisionId }),
    getDonations({ gs_division_id: gsDivisionId }),
    getRequests({ gs_division_id: gsDivisionId }),
    getActiveCollectionPoints(),
    getDispatches({ gs_division_id: gsDivisionId }),
  ])

  if (!gsDivision) {
    notFound()
  }

  return (
    <div className="space-y-4">
      {/* GS Division Statistics */}
      <Card className="p-4 m-4">
        <h2 className="mb-4 text-lg font-semibold">GS Division Statistics</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.totalNeeds}</p>
            <p className="text-sm text-muted-foreground">Needs</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.totalDonations}</p>
            <p className="text-sm text-muted-foreground">Donations</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">{stats.totalRequests}</p>
            <p className="text-sm text-muted-foreground">Requests</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.activeCollectionPoints}</p>
            <p className="text-sm text-muted-foreground">Collection Points</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-indigo-600">{stats.totalDispatches}</p>
            <p className="text-sm text-muted-foreground">Dispatches</p>
          </div>
        </div>
      </Card>

      {/* Tabbed Interface */}
      <GSDivisionTabs
        gsDivisionId={gsDivisionId}
        needs={needsData.data}
        donations={donationsData.data}
        requests={requestsData.data}
        collectionPoints={collectionPoints}
        dispatches={dispatchesData.data}
        locale={locale}
      />
    </div>
  )
}

function GSDivisionSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-12 w-full" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    </div>
  )
}

export default async function GSDivisionPage({ params }: GSDivisionPageProps) {
  const { locale, id } = await params
  const gsDivisionId = parseInt(id, 10)

  if (isNaN(gsDivisionId)) {
    notFound()
  }

  const gsDivision = await getGSDivisionById(gsDivisionId)
  if (!gsDivision) {
    notFound()
  }

  const getGSDivisionName = () => {
    switch (locale) {
      case 'si':
        return gsDivision.name_si
      case 'ta':
        return gsDivision.name_ta
      default:
        return gsDivision.name_en
    }
  }

  const handleRefresh = async () => {
    'use server'
    // Revalidate the page data
  }

  const [collectionPoints, districts] = await Promise.all([
    getActiveCollectionPoints(),
    getDistricts(),
  ])

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader title={getGSDivisionName()} showBackButton={true} />
      
      <GSDivisionClient gsDivision={gsDivision} collectionPoints={collectionPoints} districts={districts}>
        <PullToRefresh onRefresh={handleRefresh}>
          <div className="flex-1 overflow-y-auto pb-20">
            <Suspense fallback={<GSDivisionSkeleton />}>
              <GSDivisionContent gsDivisionId={gsDivisionId} locale={locale} />
            </Suspense>
          </div>
        </PullToRefresh>
      </GSDivisionClient>
    </div>
  )
}

export async function generateMetadata({ params }: GSDivisionPageProps) {
  const { locale, id } = await params
  const gsDivisionId = parseInt(id, 10)
  
  if (isNaN(gsDivisionId)) {
    return {
      title: 'GS Division Not Found',
    }
  }

  const gsDivision = await getGSDivisionById(gsDivisionId)
  
  if (!gsDivision) {
    return {
      title: 'GS Division Not Found',
    }
  }

  const getGSDivisionName = () => {
    switch (locale) {
      case 'si':
        return gsDivision.name_si
      case 'ta':
        return gsDivision.name_ta
      default:
        return gsDivision.name_en
    }
  }

  return {
    title: `${getGSDivisionName()} - GS Division View`,
    description: `View relief operations in ${getGSDivisionName()} GS division`,
  }
}
