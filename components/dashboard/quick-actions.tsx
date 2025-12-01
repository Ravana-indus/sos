'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/card'

interface QuickActionsProps {
  locale: string
}

export function QuickActions({ locale }: QuickActionsProps) {
  const actions = [
    {
      title: 'Make a Donation',
      description: 'Contribute relief items',
      href: `/${locale}/donate`,
      icon: '🎁',
      color: 'bg-green-50 hover:bg-green-100 border-green-200',
    },
    {
      title: 'Request Help',
      description: 'Submit a relief request',
      href: `/${locale}/request`,
      icon: '🆘',
      color: 'bg-amber-50 hover:bg-amber-100 border-amber-200',
    },
    {
      title: 'Track Request',
      description: 'Check request status',
      href: `/${locale}/track`,
      icon: '📍',
      color: 'bg-blue-50 hover:bg-blue-100 border-blue-200',
    },
    {
      title: 'Coordinator Login',
      description: 'Access coordinator portal',
      href: `/${locale}/coordinator/login`,
      icon: '👤',
      color: 'bg-purple-50 hover:bg-purple-100 border-purple-200',
    },
  ]

  return (
    <div className="p-4 space-y-3">
      <h2 className="text-lg font-semibold">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {actions.map((action) => (
          <Link key={action.title} href={action.href}>
            <Card className={`p-4 text-center transition-all cursor-pointer ${action.color}`}>
              <div className="text-3xl mb-2">{action.icon}</div>
              <h3 className="font-semibold text-sm mb-1">{action.title}</h3>
              <p className="text-xs text-muted-foreground">{action.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
