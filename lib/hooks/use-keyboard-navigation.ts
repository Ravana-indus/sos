'use client'

import { useEffect, useCallback, useRef } from 'react'

export interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  meta?: boolean
  description: string
  action: () => void
  preventDefault?: boolean
}

interface UseKeyboardNavigationOptions {
  shortcuts: KeyboardShortcut[]
  enabled?: boolean
}

/**
 * Hook for managing keyboard shortcuts and navigation
 * Provides a centralized way to handle keyboard events
 */
export function useKeyboardNavigation({
  shortcuts,
  enabled = true,
}: UseKeyboardNavigationOptions) {
  const shortcutsRef = useRef(shortcuts)

  // Update shortcuts ref when they change
  useEffect(() => {
    shortcutsRef.current = shortcuts
  }, [shortcuts])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return

      // Don't trigger shortcuts when typing in input fields
      const target = event.target as HTMLElement
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return
      }

      for (const shortcut of shortcutsRef.current) {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase()
        const ctrlMatches = shortcut.ctrl ? event.ctrlKey || event.metaKey : !event.ctrlKey && !event.metaKey
        const altMatches = shortcut.alt ? event.altKey : !event.altKey
        const shiftMatches = shortcut.shift ? event.shiftKey : !event.shiftKey
        const metaMatches = shortcut.meta ? event.metaKey : !event.metaKey

        if (keyMatches && ctrlMatches && altMatches && shiftMatches && metaMatches) {
          if (shortcut.preventDefault !== false) {
            event.preventDefault()
          }
          shortcut.action()
          break
        }
      }
    },
    [enabled]
  )

  useEffect(() => {
    if (!enabled) return

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown, enabled])

  return { shortcuts: shortcutsRef.current }
}

/**
 * Hook for managing focus trap within a container
 * Useful for modals, dialogs, and bottom sheets
 */
export function useFocusTrap(
  containerRef: React.RefObject<HTMLElement>,
  isActive: boolean = true
) {
  useEffect(() => {
    if (!isActive || !containerRef.current) return

    const container = containerRef.current
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )

    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleTabKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return

      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    // Focus first element when trap activates
    firstElement?.focus()

    container.addEventListener('keydown', handleTabKey)
    return () => container.removeEventListener('keydown', handleTabKey)
  }, [containerRef, isActive])
}

/**
 * Hook for managing roving tabindex navigation
 * Useful for lists, grids, and toolbars
 */
export function useRovingTabIndex(
  containerRef: React.RefObject<HTMLElement>,
  options: {
    orientation?: 'horizontal' | 'vertical' | 'both'
    loop?: boolean
  } = {}
) {
  const { orientation = 'vertical', loop = true } = options

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const items = Array.from(
      container.querySelectorAll<HTMLElement>('[role="option"], [role="menuitem"], [role="tab"]')
    )

    if (items.length === 0) return

    // Set initial tabindex
    items.forEach((item, index) => {
      item.setAttribute('tabindex', index === 0 ? '0' : '-1')
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      const currentIndex = items.findIndex((item) => item === document.activeElement)
      if (currentIndex === -1) return

      let nextIndex = currentIndex

      const isVertical = orientation === 'vertical' || orientation === 'both'
      const isHorizontal = orientation === 'horizontal' || orientation === 'both'

      if (isVertical && event.key === 'ArrowDown') {
        event.preventDefault()
        nextIndex = currentIndex + 1
      } else if (isVertical && event.key === 'ArrowUp') {
        event.preventDefault()
        nextIndex = currentIndex - 1
      } else if (isHorizontal && event.key === 'ArrowRight') {
        event.preventDefault()
        nextIndex = currentIndex + 1
      } else if (isHorizontal && event.key === 'ArrowLeft') {
        event.preventDefault()
        nextIndex = currentIndex - 1
      } else if (event.key === 'Home') {
        event.preventDefault()
        nextIndex = 0
      } else if (event.key === 'End') {
        event.preventDefault()
        nextIndex = items.length - 1
      } else {
        return
      }

      // Handle looping
      if (loop) {
        if (nextIndex < 0) nextIndex = items.length - 1
        if (nextIndex >= items.length) nextIndex = 0
      } else {
        nextIndex = Math.max(0, Math.min(items.length - 1, nextIndex))
      }

      // Update tabindex and focus
      items[currentIndex].setAttribute('tabindex', '-1')
      items[nextIndex].setAttribute('tabindex', '0')
      items[nextIndex].focus()
    }

    container.addEventListener('keydown', handleKeyDown)
    return () => container.removeEventListener('keydown', handleKeyDown)
  }, [containerRef, orientation, loop])
}
