import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getDispatches } from '@/lib/db/dispatches'
import { getCollectionPoints } from '@/lib/db/collection-points'
import { DispatchesClient } from '@/components/coordinator/dispatches-client'
import { Skeleton } from '@/components/ui/skeleton'

export const dynamic = 'force-dynamic'

async function DispatchesContent() {
  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Please log in to view dispatches</p>
      </div>
    )
  }

  // Fetch dispatches and collection points
  const [dispatchesResult, collectionPointsResult] = await Promise.all([
    getDispatches(),
    getCollectionPoints(),
  ])

  return (
    <DispatchesClient
      initialDispatches={dispatchesResult.data}
      collectionPoints={collectionPointsResult.data}
    />
  )
}

function LoadingSkeleton() {
  return (
    <div className="container mx-auto p-4 space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-10 w-32 flex-shrink-0 rounded-full" />
        ))}
      </div>
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-48 w-full rounded-lg" />
        ))}
      </div>
    </div>
  )
}

export default function DispatchesPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <DispatchesContent />
    </Suspense>
  )
}
