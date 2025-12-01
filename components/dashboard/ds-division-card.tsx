'use client'

import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import type { DSDivision } from '@/lib/types/database'

interface DSDivisionCardProps {
  dsDivision: DSDivision
  locale: string
  stats?: {
    totalNeeds: number
    totalDonations: number
    totalRequests: number
  }
}

export function DSDivisionCard({ dsDivision, locale, stats }: DSDivisionCardProps) {
  const router = useRouter()

  const getName = () => {
    switch (locale) {
      case 'si':
        return dsDivision.name_si
      case 'ta':
        return dsDivision.name_ta
      default:
        return dsDivision.name_en
    }
  }

  const handleClick = () => {
    router.push(`/${locale}/ds-division/${dsDivision.id}`)
  }

  return (
    <Card
      className="cursor-pointer p-4 transition-all hover:shadow-lg active:scale-98"
      onClick={handleClick}
    >
      <div className="space-y-3">
        <div>
          <h3 className="font-semibold text-lg">{getName()}</h3>
          <p className="text-sm text-muted-foreground">{dsDivision.code}</p>
        </div>

        {stats && (
          <div className="grid grid-cols-3 gap-2 pt-2 border-t">
            <div className="text-center">
              <p className="text-xl font-bold text-blue-600">{stats.totalNeeds}</p>
              <p className="text-xs text-muted-foreground">Needs</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-green-600">{stats.totalDonations}</p>
              <p className="text-xs text-muted-foreground">Donations</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-amber-600">{stats.totalRequests}</p>
              <p className="text-xs text-muted-foreground">Requests</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end text-sm text-primary">
          <span>View Details</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="ml-1 h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 4.5l7.5 7.5-7.5 7.5"
            />
          </svg>
        </div>
      </div>
    </Card>
  )
}
