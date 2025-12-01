'use client'

import { ReactNode, useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

interface StickyHeaderProps {
  title: string
  onBack?: () => void
  actions?: ReactNode
  showBackButton?: boolean
  collapseOnScroll?: boolean
}

export function StickyHeader({
  title,
  onBack,
  actions,
  showBackButton = true,
  collapseOnScroll = false,
}: StickyHeaderProps) {
  const router = useRouter()
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    if (!collapseOnScroll) return

    const handleScroll = () => {
      const scrollY = window.scrollY
      setIsCollapsed(scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [collapseOnScroll])

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else {
      router.back()
    }
  }

  return (
    <header
      className={`sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-all ${
        isCollapsed ? 'h-14' : 'h-16'
      }`}
    >
      <div className="flex h-full items-center gap-2 px-4">
        {/* Back button */}
        {showBackButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            className="h-10 w-10 shrink-0"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}

        {/* Title */}
        <h1
          className={`flex-1 truncate font-semibold transition-all ${
            isCollapsed ? 'text-base' : 'text-lg'
          }`}
        >
          {title}
        </h1>

        {/* Actions */}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}
