'use client'

import { ReactNode } from 'react'
import { Home, Heart, Search, Menu } from 'lucide-react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

interface MobileLayoutProps {
  children: ReactNode
}

const navigationItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/donate', icon: Heart, label: 'Donate' },
  { href: '/track', icon: Search, label: 'Track' },
  { href: '/menu', icon: Menu, label: 'More' },
]

export function MobileLayout({ children }: MobileLayoutProps) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
      {/* Main content area */}
      <main className="flex-1">{children}</main>

      {/* Bottom navigation - mobile only */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background lg:hidden">
        <div className="flex h-16 items-center justify-around">
          {navigationItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-w-[44px] flex-col items-center justify-center gap-1 px-3 py-2 transition-colors ${
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-6 w-6" />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
