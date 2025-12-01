'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { FloatingActionButton } from '@/components/mobile/floating-action-button'
import { useNeedsWithRealtime } from '@/lib/hooks/use-needs-subscription'
import { useDonationsWithRealtime } from '@/lib/hooks/use-donations-subscription'
import { useRequestsWithRealtime } from '@/lib/hooks/use-requests-subscription'
import { useCollectionPointsWithRealtime } from '@/lib/hooks/use-collection-points-subscription'
import { useDispatchesWithRealtime } from '@/lib/hooks/use-dispatches-subscription'
import type { Need, Donation, Request, CollectionPoint, Dispatch } from '@/lib/types/database'

interface GSDivisionTabsProps {
  gsDivisionId: number
  needs: Need[]
  donations: Donation[]
  requests: Request[]
  collectionPoints: CollectionPoint[]
  dispatches: Dispatch[]
  locale: string
}

export function GSDivisionTabs({
  gsDivisionId,
  needs: initialNeeds,
  donations: initialDonations,
  requests: initialRequests,
  collectionPoints: initialCollectionPoints,
  dispatches: initialDispatches,
}: GSDivisionTabsProps) {
  const [activeTab, setActiveTab] = useState('needs')

  // Use real-time subscriptions for all data with optimistic updates
  const { needs, isConnected: needsConnected } = useNeedsWithRealtime(initialNeeds, { gsDivisionId })
  const { donations, isConnected: donationsConnected } = useDonationsWithRealtime(initialDonations, { gsDivisionId })
  const { requests, isConnected: requestsConnected } = useRequestsWithRealtime(initialRequests, { gsDivisionId })
  const { collectionPoints, isConnected: collectionPointsConnected } = useCollectionPointsWithRealtime(initialCollectionPoints)
  const { dispatches, isConnected: dispatchesConnected } = useDispatchesWithRealtime(initialDispatches, { gsDivisionId })

  const handleQuickAction = () => {
    // Navigate to donation or request form
    // This will be implemented in later tasks
    console.log('Quick action clicked')
  }

  // Show connection status indicator
  const getConnectionStatus = () => {
    switch (activeTab) {
      case 'needs':
        return needsConnected
      case 'donations':
        return donationsConnected
      case 'requests':
        return requestsConnected
      case 'collection':
        return collectionPointsConnected
      case 'dispatches':
        return dispatchesConnected
      default:
        return false
    }
  }

  return (
    <div className="relative">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="sticky top-0 z-10 bg-background">
          <TabsList className="w-full grid grid-cols-5">
            <TabsTrigger value="needs">Needs</TabsTrigger>
            <TabsTrigger value="donations">Donations</TabsTrigger>
            <TabsTrigger value="requests">Requests</TabsTrigger>
            <TabsTrigger value="collection">Collection</TabsTrigger>
            <TabsTrigger value="dispatches">Dispatches</TabsTrigger>
          </TabsList>
          {getConnectionStatus() && (
            <div className="flex items-center justify-center gap-2 py-1 text-xs text-green-600">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              Real-time updates active
            </div>
          )}
        </div>

        <TabsContent value="needs" className="space-y-3 p-4">
          {needs.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No needs posted</p>
            </Card>
          ) : (
            needs.map((need) => (
              <Card key={need.id} className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{need.item_type}</h3>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {need.quantity_needed}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        need.priority === 'high'
                          ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                          : need.priority === 'medium'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                      }`}
                    >
                      {need.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Status: {need.status}</span>
                    <span>{new Date(need.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="donations" className="space-y-3 p-4">
          {donations.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No donations yet</p>
            </Card>
          ) : (
            donations.map((donation) => (
              <Card key={donation.id} className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{donation.item_type}</h3>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {donation.quantity}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        From: {donation.donor_name}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        donation.status === 'delivered'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : donation.status === 'approved'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                          : donation.status === 'rejected'
                          ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                      }`}
                    >
                      {donation.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(donation.created_at).toLocaleDateString()}
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="requests" className="space-y-3 p-4">
          {requests.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No requests submitted</p>
            </Card>
          ) : (
            requests.map((request) => (
              <Card key={request.id} className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{request.display_name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {request.situation_description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Code: {request.tracking_code}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        request.status === 'fulfilled'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : request.status === 'in-progress'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                          : request.status === 'closed'
                          ? 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(request.created_at).toLocaleDateString()}
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="collection" className="space-y-3 p-4">
          {collectionPoints.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No collection points</p>
            </Card>
          ) : (
            collectionPoints.map((point) => (
              <Card key={point.id} className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{point.name}</h3>
                      <p className="text-sm text-muted-foreground">{point.address}</p>
                      <p className="text-sm text-muted-foreground">
                        Hours: {point.operating_hours}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        point.is_active
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                      }`}
                    >
                      {point.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Contact: {point.contact_info}
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="dispatches" className="space-y-3 p-4">
          {dispatches.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No dispatches</p>
            </Card>
          ) : (
            dispatches.map((dispatch) => (
              <Card key={dispatch.id} className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{dispatch.item_type}</h3>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {dispatch.quantity}
                      </p>
                      {dispatch.collection_point && (
                        <p className="text-sm text-muted-foreground">
                          From: {dispatch.collection_point.name}
                        </p>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        dispatch.status === 'delivered'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                      }`}
                    >
                      {dispatch.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(dispatch.created_at).toLocaleDateString()}
                  </div>
                </div>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <FloatingActionButton
        onClick={handleQuickAction}
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        }
        label="Quick Action"
      />
    </div>
  )
}
