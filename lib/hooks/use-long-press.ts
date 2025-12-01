'use client'

import { useCallback, useRef } from 'react'

interface LongPressOptions {
  onLongPress: () => void
  onClick?: () => void
  delay?: number // Milliseconds to wait before triggering long press
  shouldPreventDefault?: boolean
}

export function useLongPress({
  onLongPress,
  onClick,
  delay = 500,
  shouldPreventDefault = true,
}: LongPressOptions) {
  const timeout = useRef<NodeJS.Timeout | undefined>(undefined)
  const target = useRef<EventTarget | undefined>(undefined)
  const isLongPress = useRef(false)

  const start = useCallback(
    (event: React.TouchEvent | React.MouseEvent) => {
      if (shouldPreventDefault && event.target) {
        const eventTarget = event.target as EventTarget
        eventTarget.addEventListener('touchend', preventDefault as EventListener, {
          passive: false,
        })
        target.current = eventTarget
      }

      isLongPress.current = false

      timeout.current = setTimeout(() => {
        isLongPress.current = true
        onLongPress()
      }, delay)
    },
    [onLongPress, delay, shouldPreventDefault]
  )

  const clear = useCallback(
    (_event: React.TouchEvent | React.MouseEvent, shouldTriggerClick = true) => {
      if (timeout.current) {
        clearTimeout(timeout.current)
      }

      if (shouldTriggerClick && !isLongPress.current && onClick) {
        onClick()
      }

      isLongPress.current = false

      if (shouldPreventDefault && target.current) {
        target.current.removeEventListener('touchend', preventDefault as EventListener)
      }
    },
    [onClick, shouldPreventDefault]
  )

  return {
    onMouseDown: (e: React.MouseEvent) => start(e),
    onTouchStart: (e: React.TouchEvent) => start(e),
    onMouseUp: (e: React.MouseEvent) => clear(e),
    onMouseLeave: (e: React.MouseEvent) => clear(e, false),
    onTouchEnd: (e: React.TouchEvent) => clear(e),
  }
}

const preventDefault = (event: Event) => {
  if (!isTouchEvent(event)) return

  if (event.touches.length < 2 && event.preventDefault) {
    event.preventDefault()
  }
}

const isTouchEvent = (event: Event): event is TouchEvent => {
  return 'touches' in event
}
