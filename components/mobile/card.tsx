'use client'

import { ReactNode, useState, useRef } from 'react'
import { Card as BaseCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SwipeAction {
  icon: ReactNode
  label: string
  onClick: () => void
  color?: 'primary' | 'destructive' | 'success'
}

interface CardProps {
  title?: string
  children: ReactNode
  onClick?: () => void
  leftSwipeAction?: SwipeAction
  rightSwipeAction?: SwipeAction
  className?: string
}

export function Card({
  title,
  children,
  onClick,
  leftSwipeAction,
  rightSwipeAction,
  className = '',
}: CardProps) {
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const startX = useRef(0)
  const currentX = useRef(0)

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!leftSwipeAction && !rightSwipeAction) return
    startX.current = e.touches[0]?.clientX ?? 0
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    currentX.current = e.touches[0]?.clientX ?? 0
    const offset = currentX.current - startX.current

    // Limit swipe distance
    const maxOffset = 100
    const limitedOffset = Math.max(-maxOffset, Math.min(maxOffset, offset))
    setSwipeOffset(limitedOffset)
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    setIsDragging(false)

    const threshold = 50

    // Swipe left (show left action)
    if (swipeOffset < -threshold && leftSwipeAction) {
      leftSwipeAction.onClick()
    }
    // Swipe right (show right action)
    else if (swipeOffset > threshold && rightSwipeAction) {
      rightSwipeAction.onClick()
    }

    // Reset
    setSwipeOffset(0)
    startX.current = 0
    currentX.current = 0
  }

  const getActionColor = (color?: string) => {
    switch (color) {
      case 'destructive':
        return 'bg-destructive text-destructive-foreground'
      case 'success':
        return 'bg-green-500 text-white'
      case 'primary':
      default:
        return 'bg-primary text-primary-foreground'
    }
  }

  return (
    <div className="relative overflow-hidden">
      {/* Left swipe action background */}
      {leftSwipeAction && swipeOffset < 0 && (
        <div
          className={`absolute right-0 top-0 flex h-full items-center justify-center px-6 ${getActionColor(leftSwipeAction.color)}`}
          style={{ width: `${Math.abs(swipeOffset)}px` }}
        >
          <div className="flex flex-col items-center gap-1">
            {leftSwipeAction.icon}
            <span className="text-xs font-medium">{leftSwipeAction.label}</span>
          </div>
        </div>
      )}

      {/* Right swipe action background */}
      {rightSwipeAction && swipeOffset > 0 && (
        <div
          className={`absolute left-0 top-0 flex h-full items-center justify-center px-6 ${getActionColor(rightSwipeAction.color)}`}
          style={{ width: `${swipeOffset}px` }}
        >
          <div className="flex flex-col items-center gap-1">
            {rightSwipeAction.icon}
            <span className="text-xs font-medium">{rightSwipeAction.label}</span>
          </div>
        </div>
      )}

      {/* Card content */}
      <BaseCard
        className={`transition-transform ${onClick ? 'cursor-pointer hover:bg-accent' : ''} ${className}`}
        style={{
          transform: `translateX(${swipeOffset}px)`,
        }}
        onClick={onClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {title && (
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{title}</CardTitle>
          </CardHeader>
        )}
        <CardContent className={title ? 'pt-0' : ''}>{children}</CardContent>
      </BaseCard>
    </div>
  )
}
