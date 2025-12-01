'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { KeyboardShortcutsDialog } from '@/components/ui/keyboard-shortcuts-dialog'
import { useNeedsSubscription } from '@/lib/hooks/use-needs-subscription'
import { useDonationsSubscription } from '@/lib/hooks/use-donations-subscription'
import { useRequestsSubscription } from '@/lib/hooks/use-requests-subscription'
import { useCollectionPointsSubscription } from '@/lib/hooks/use-collection-points-subscription'
import { useKeyboardNavigation, useRovingTabIndex } from '@/lib/hooks/use-keyboard-navigation'
import type { District } from '@/lib/types/database'

interface DashboardMapProps {
  districts: District[]
  stats: {
    totalNeeds: number
    totalDonations: number
    totalRequests: number
    activeCollectionPoints: number
  }
  locale: string
}

export function DashboardMap({ districts, stats: initialStats, locale }: DashboardMapProps) {
  const router = useRouter()
  const [isStatsOpen, setIsStatsOpen] = useState(false)
  const [stats, setStats] = useState(initialStats)
  const [selectedDistrictIndex, setSelectedDistrictIndex] = useState(0)
  const districtGridRef = useRef<HTMLDivElement>(null)

  // Keyboard shortcuts
  useKeyboardNavigation({
    shortcuts: [
      {
        key: 's',
        description: 'Show statistics',
        action: () => setIsStatsOpen(true),
      },
      {
        key: 'Escape',
        description: 'Close statistics',
        action: () => setIsStatsOpen(false),
      },
      {
        key: 'Enter',
        description: 'Open selected district',
        action: () => {
          if (districts[selectedDistrictIndex]) {
            handleDistrictClick(districts[selectedDistrictIndex])
          }
        },
      },
    ],
  })

  // Roving tabindex for district grid
  useRovingTabIndex(districtGridRef, {
    orientation: 'both',
    loop: true,
  })

  // Subscribe to real-time updates for needs
  useNeedsSubscription({
    onNeedAdded: () => {
      setStats((prev) => ({ ...prev, totalNeeds: prev.totalNeeds + 1 }))
    },
    onNeedDeleted: () => {
      setStats((prev) => ({ ...prev, totalNeeds: Math.max(0, prev.totalNeeds - 1) }))
    },
  })

  // Subscribe to real-time updates for donations
  useDonationsSubscription({
    onDonationAdded: () => {
      setStats((prev) => ({ ...prev, totalDonations: prev.totalDonations + 1 }))
    },
  })

  // Subscribe to real-time updates for requests
  useRequestsSubscription({
    onRequestAdded: () => {
      setStats((prev) => ({ ...prev, totalRequests: prev.totalRequests + 1 }))
    },
  })

  // Subscribe to real-time updates for collection points
  useCollectionPointsSubscription({
    isActive: true,
    onCollectionPointAdded: () => {
      setStats((prev) => ({ ...prev, activeCollectionPoints: prev.activeCollectionPoints + 1 }))
    },
    onCollectionPointUpdated: (collectionPoint) => {
      // Handle activation/deactivation
      if (!collectionPoint.is_active) {
        setStats((prev) => ({ ...prev, activeCollectionPoints: Math.max(0, prev.activeCollectionPoints - 1) }))
      }
    },
    onCollectionPointDeleted: () => {
      setStats((prev) => ({ ...prev, activeCollectionPoints: Math.max(0, prev.activeCollectionPoints - 1) }))
    },
  })

  // Update stats when initial stats change
  useEffect(() => {
    setStats(initialStats)
  }, [initialStats])

  const handleDistrictClick = (district: District) => {
    router.push(`/${locale}/district/${district.id}`)
  }

  const getDistrictName = (district: District) => {
    switch (locale) {
      case 'si':
        return district.name_si
      case 'ta':
        return district.name_ta
      default:
        return district.name_en
    }
  }

  return (
    <div className="relative h-full w-full" id="main-content">
      {/* Keyboard shortcuts dialog */}
      <KeyboardShortcutsDialog
        shortcuts={[
          { key: 's', description: 'Show statistics', action: () => {} },
          { key: 'Escape', description: 'Close statistics', action: () => {} },
          { key: 'Enter', description: 'Open selected district', action: () => {} },
          { key: 'Arrow Keys', description: 'Navigate between districts', action: () => {} },
        ]}
      />

      {/* Map placeholder - In a real implementation, this would be a proper map component */}
      <div className="h-full w-full bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
        {/* District markers grid */}
        <div
          ref={districtGridRef}
          className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4"
          role="grid"
          aria-label="Districts"
        >
          {districts.map((district, index) => (
            <Card
              key={district.id}
              role="option"
              tabIndex={index === 0 ? 0 : -1}
              className="cursor-pointer p-4 transition-all hover:scale-105 hover:shadow-lg active:scale-95 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              onClick={() => handleDistrictClick(district)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleDistrictClick(district)
                }
              }}
              onFocus={() => setSelectedDistrictIndex(index)}
              aria-label={`${getDistrictName(district)} district`}
            >
              <div className="text-center">
                <h3 className="font-semibold text-lg">{getDistrictName(district)}</h3>
                <p className="text-sm text-muted-foreground">{district.code}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Statistics Bottom Sheet */}
      <BottomSheet
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        title="National Statistics"
      >
        <div className="grid grid-cols-2 gap-4 p-4">
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{stats.totalNeeds}</p>
              <p className="text-sm text-muted-foreground">Total Needs</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{stats.totalDonations}</p>
              <p className="text-sm text-muted-foreground">Total Donations</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-600">{stats.totalRequests}</p>
              <p className="text-sm text-muted-foreground">Total Requests</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">{stats.activeCollectionPoints}</p>
              <p className="text-sm text-muted-foreground">Collection Points</p>
            </div>
          </Card>
        </div>
      </BottomSheet>

      {/* Floating button to show stats */}
      <button
        onClick={() => setIsStatsOpen(true)}
        className="fixed bottom-20 right-4 z-10 rounded-full bg-primary p-4 text-primary-foreground shadow-lg transition-transform hover:scale-110 active:scale-95 sm:bottom-4"
        aria-label="Show statistics"
      >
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
            d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
          />
        </svg>
      </button>
    </div>
  )
}
