import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getDistrictById, getDSDivisionsByDistrict } from '@/lib/db/geographic'
import { getDistrictStats } from '@/lib/db/dashboard'
import { DSDivisionCard } from '@/components/dashboard/ds-division-card'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'

interface DistrictPageProps {
  params: Promise<{
    locale: string
    id: string
  }>
}

async function DistrictContent({ districtId, locale }: { districtId: number; locale: string }) {
  const [district, dsDivisions, stats] = await Promise.all([
    getDistrictById(districtId),
    getDSDivisionsByDistrict(districtId),
    getDistrictStats(districtId),
  ])

  if (!district) {
    notFound()
  }

  return (
    <div className="space-y-4 p-4">
      {/* District Statistics */}
      <Card className="p-4">
        <h2 className="mb-4 text-lg font-semibold">District Statistics</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.totalNeeds}</p>
            <p className="text-sm text-muted-foreground">Total Needs</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{stats.totalDonations}</p>
            <p className="text-sm text-muted-foreground">Total Donations</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-amber-600">{stats.totalRequests}</p>
            <p className="text-sm text-muted-foreground">Total Requests</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.dsDivisionsCount}</p>
            <p className="text-sm text-muted-foreground">DS Divisions</p>
          </div>
        </div>
      </Card>

      {/* DS Divisions List */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">DS Divisions</h2>
        <div className="space-y-3">
          {dsDivisions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No DS divisions found</p>
            </Card>
          ) : (
            dsDivisions.map((dsDivision) => (
              <DSDivisionCard
                key={dsDivision.id}
                dsDivision={dsDivision}
                locale={locale}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function DistrictSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <Skeleton className="h-32 w-full" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    </div>
  )
}

export default async function DistrictPage({ params }: DistrictPageProps) {
  const { locale, id } = await params
  const districtId = parseInt(id, 10)

  if (isNaN(districtId)) {
    notFound()
  }

  const district = await getDistrictById(districtId)
  if (!district) {
    notFound()
  }

  const getDistrictName = () => {
    switch (locale) {
      case 'si':
        return district.name_si
      case 'ta':
        return district.name_ta
      default:
        return district.name_en
    }
  }

  const handleRefresh = async () => {
    'use server'
    // Revalidate the page data
  }

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader title={getDistrictName()} showBackButton={true} />
      
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<DistrictSkeleton />}>
            <DistrictContent districtId={districtId} locale={locale} />
          </Suspense>
        </div>
      </PullToRefresh>
    </div>
  )
}

export async function generateMetadata({ params }: DistrictPageProps) {
  const { locale, id } = await params
  const districtId = parseInt(id, 10)
  
  if (isNaN(districtId)) {
    return {
      title: 'District Not Found',
    }
  }

  const district = await getDistrictById(districtId)
  
  if (!district) {
    return {
      title: 'District Not Found',
    }
  }

  const getDistrictName = () => {
    switch (locale) {
      case 'si':
        return district.name_si
      case 'ta':
        return district.name_ta
      default:
        return district.name_en
    }
  }

  return {
    title: `${getDistrictName()} - District View`,
    description: `View relief operations in ${getDistrictName()} district`,
  }
}
