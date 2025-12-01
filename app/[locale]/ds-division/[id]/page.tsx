import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getDSDivisionById, getGSDivisionsByDSDivision } from '@/lib/db/geographic'
import { getDSDivisionStats } from '@/lib/db/dashboard'
import { GSDivisionCard } from '@/components/dashboard/gs-division-card'
import { PullToRefresh } from '@/components/mobile/pull-to-refresh'
import { StickyHeader } from '@/components/mobile/sticky-header'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'

interface DSDivisionPageProps {
  params: Promise<{
    locale: string
    id: string
  }>
}

async function DSDivisionContent({ dsDivisionId, locale }: { dsDivisionId: number; locale: string }) {
  const [dsDivision, gsDivisions, stats] = await Promise.all([
    getDSDivisionById(dsDivisionId),
    getGSDivisionsByDSDivision(dsDivisionId),
    getDSDivisionStats(dsDivisionId),
  ])

  if (!dsDivision) {
    notFound()
  }

  return (
    <div className="space-y-4 p-4">
      {/* DS Division Statistics */}
      <Card className="p-4">
        <h2 className="mb-4 text-lg font-semibold">DS Division Statistics</h2>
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
            <p className="text-2xl font-bold text-purple-600">{stats.gsDivisionsCount}</p>
            <p className="text-sm text-muted-foreground">GS Divisions</p>
          </div>
        </div>
      </Card>

      {/* GS Divisions List */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">GS Divisions</h2>
        <div className="space-y-3">
          {gsDivisions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No GS divisions found</p>
            </Card>
          ) : (
            gsDivisions.map((gsDivision) => (
              <GSDivisionCard
                key={gsDivision.id}
                gsDivision={gsDivision}
                locale={locale}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function DSDivisionSkeleton() {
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

export default async function DSDivisionPage({ params }: DSDivisionPageProps) {
  const { locale, id } = await params
  const dsDivisionId = parseInt(id, 10)

  if (isNaN(dsDivisionId)) {
    notFound()
  }

  const dsDivision = await getDSDivisionById(dsDivisionId)
  if (!dsDivision) {
    notFound()
  }

  const getDSDivisionName = () => {
    switch (locale) {
      case 'si':
        return dsDivision.name_si
      case 'ta':
        return dsDivision.name_ta
      default:
        return dsDivision.name_en
    }
  }

  const handleRefresh = async () => {
    'use server'
    // Revalidate the page data
  }

  return (
    <div className="flex h-screen flex-col">
      <StickyHeader title={getDSDivisionName()} showBackButton={true} />
      
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<DSDivisionSkeleton />}>
            <DSDivisionContent dsDivisionId={dsDivisionId} locale={locale} />
          </Suspense>
        </div>
      </PullToRefresh>
    </div>
  )
}

export async function generateMetadata({ params }: DSDivisionPageProps) {
  const { locale, id } = await params
  const dsDivisionId = parseInt(id, 10)
  
  if (isNaN(dsDivisionId)) {
    return {
      title: 'DS Division Not Found',
    }
  }

  const dsDivision = await getDSDivisionById(dsDivisionId)
  
  if (!dsDivision) {
    return {
      title: 'DS Division Not Found',
    }
  }

  const getDSDivisionName = () => {
    switch (locale) {
      case 'si':
        return dsDivision.name_si
      case 'ta':
        return dsDivision.name_ta
      default:
        return dsDivision.name_en
    }
  }

  return {
    title: `${getDSDivisionName()} - DS Division View`,
    description: `View relief operations in ${getDSDivisionName()} DS division`,
  }
}
