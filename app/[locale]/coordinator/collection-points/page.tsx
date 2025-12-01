import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getCollectionPoints } from '@/lib/db/collection-points'
import { CollectionPointsClient } from '@/components/coordinator/collection-points-client'
import { Skeleton } from '@/components/ui/skeleton'

export const dynamic = 'force-dynamic'

async function CollectionPointsContent() {
  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Please log in to view collection points</p>
      </div>
    )
  }

  // Fetch collection points with stock
  const { data: collectionPoints } = await getCollectionPoints()

  return <CollectionPointsClient initialCollectionPoints={collectionPoints} />
}

function LoadingSkeleton() {
  return (
    <div className="container mx-auto p-4 space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-[400px] w-full" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    </div>
  )
}

export default function CollectionPointsPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <CollectionPointsContent />
    </Suspense>
  )
}
