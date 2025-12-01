'use client'

import { ReactNode, useEffect, useState, useRef } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFocusTrap } from '@/lib/hooks/use-keyboard-navigation'

interface BottomSheetProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  title?: string
  snapPoints?: number[] // Percentage heights: [50, 90]
}

export function BottomSheet({
  isOpen,
  onClose,
  children,
  title,
  snapPoints = [90],
}: BottomSheetProps) {
  const [currentSnapPoint, setCurrentSnapPoint] = useState(0)
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)

  // Focus trap for accessibility
  useFocusTrap(sheetRef, isOpen)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Handle Escape key to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartY(e.touches[0]?.clientY ?? 0)
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    setCurrentY(e.touches[0]?.clientY ?? 0)
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    setIsDragging(false)

    const deltaY = currentY - startY
    const threshold = 100

    if (deltaY > threshold) {
      // Swipe down - close or snap to lower point
      if (currentSnapPoint > 0) {
        setCurrentSnapPoint(currentSnapPoint - 1)
      } else {
        onClose()
      }
    } else if (deltaY < -threshold && currentSnapPoint < snapPoints.length - 1) {
      // Swipe up - snap to higher point
      setCurrentSnapPoint(currentSnapPoint + 1)
    }

    setStartY(0)
    setCurrentY(0)
  }

  if (!isOpen) return null

  const height = snapPoints[currentSnapPoint]

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'bottom-sheet-title' : undefined}
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-2xl bg-background shadow-lg transition-transform"
        style={{
          height: `${height}vh`,
          transform: isDragging ? `translateY(${Math.max(0, currentY - startY)}px)` : 'none',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Handle */}
        <div className="flex flex-col items-center py-3">
          <div className="h-1 w-12 rounded-full bg-muted" />
        </div>

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between border-b px-4 pb-3">
            <h2 id="bottom-sheet-title" className="text-lg font-semibold">{title}</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>
      </div>
    </>
  )
}
