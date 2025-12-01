'use client'

/**
 * Haptic feedback utilities for mobile devices
 * Uses the Vibration API where available
 */

export type HapticFeedbackType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error'

/**
 * Check if haptic feedback is supported
 */
export function isHapticSupported(): boolean {
  return typeof window !== 'undefined' && 'vibrate' in navigator
}

/**
 * Trigger haptic feedback
 * @param type - Type of haptic feedback
 */
export function triggerHaptic(type: HapticFeedbackType = 'light'): void {
  if (!isHapticSupported()) return

  const patterns: Record<HapticFeedbackType, number | number[]> = {
    light: 10,
    medium: 20,
    heavy: 30,
    success: [10, 50, 10],
    warning: [20, 100, 20],
    error: [30, 100, 30, 100, 30],
  }

  const pattern = patterns[type]
  navigator.vibrate(pattern)
}

/**
 * Trigger haptic feedback for button press
 */
export function hapticButtonPress(): void {
  triggerHaptic('light')
}

/**
 * Trigger haptic feedback for selection
 */
export function hapticSelection(): void {
  triggerHaptic('medium')
}

/**
 * Trigger haptic feedback for success action
 */
export function hapticSuccess(): void {
  triggerHaptic('success')
}

/**
 * Trigger haptic feedback for warning
 */
export function hapticWarning(): void {
  triggerHaptic('warning')
}

/**
 * Trigger haptic feedback for error
 */
export function hapticError(): void {
  triggerHaptic('error')
}

/**
 * Cancel any ongoing haptic feedback
 */
export function cancelHaptic(): void {
  if (!isHapticSupported()) return
  navigator.vibrate(0)
}
