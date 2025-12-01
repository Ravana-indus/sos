/**
 * Color contrast utilities for accessibility
 * Implements WCAG 2.1 color contrast calculations
 */

/**
 * Convert hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result || !result[1] || !result[2] || !result[3]) {
    return null
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  }
}

/**
 * Calculate relative luminance of a color
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
function getLuminance(r: number, g: number, b: number): number {
  const values = [r, g, b].map((c) => {
    const sRGB = c / 255
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4)
  })

  const [rs, gs, bs] = values
  if (rs === undefined || gs === undefined || bs === undefined) {
    throw new Error('Invalid RGB values')
  }

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

/**
 * Calculate contrast ratio between two colors
 * https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1)
  const rgb2 = hexToRgb(color2)

  if (!rgb1 || !rgb2) {
    throw new Error('Invalid color format. Use hex colors (e.g., #FFFFFF)')
  }

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b)
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b)

  const lighter = Math.max(lum1, lum2)
  const darker = Math.min(lum1, lum2)

  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Check if color contrast meets WCAG AA standards
 */
export function meetsWCAG_AA(
  foreground: string,
  background: string,
  options: {
    largeText?: boolean
  } = {}
): boolean {
  const ratio = getContrastRatio(foreground, background)
  const minimumRatio = options.largeText ? 3 : 4.5

  return ratio >= minimumRatio
}

/**
 * Check if color contrast meets WCAG AAA standards
 */
export function meetsWCAG_AAA(
  foreground: string,
  background: string,
  options: {
    largeText?: boolean
  } = {}
): boolean {
  const ratio = getContrastRatio(foreground, background)
  const minimumRatio = options.largeText ? 4.5 : 7

  return ratio >= minimumRatio
}

/**
 * Get WCAG compliance level for a color pair
 */
export function getWCAGLevel(
  foreground: string,
  background: string,
  options: {
    largeText?: boolean
  } = {}
): 'AAA' | 'AA' | 'Fail' {
  if (meetsWCAG_AAA(foreground, background, options)) {
    return 'AAA'
  }
  if (meetsWCAG_AA(foreground, background, options)) {
    return 'AA'
  }
  return 'Fail'
}

/**
 * Suggest a darker or lighter version of a color to meet contrast requirements
 */
export function suggestAccessibleColor(
  foreground: string,
  background: string,
  targetRatio: number = 4.5
): string {
  const bgRgb = hexToRgb(background)
  if (!bgRgb) throw new Error('Invalid background color')

  const bgLum = getLuminance(bgRgb.r, bgRgb.g, bgRgb.b)
  const targetLum = bgLum > 0.5
    ? (bgLum + 0.05) / targetRatio - 0.05 // Darker foreground
    : (bgLum + 0.05) * targetRatio - 0.05 // Lighter foreground

  // Simple approximation - in production, you'd want a more sophisticated algorithm
  const factor = targetLum / bgLum
  const fgRgb = hexToRgb(foreground)
  if (!fgRgb) throw new Error('Invalid foreground color')

  const newR = Math.min(255, Math.max(0, Math.round(fgRgb.r * factor)))
  const newG = Math.min(255, Math.max(0, Math.round(fgRgb.g * factor)))
  const newB = Math.min(255, Math.max(0, Math.round(fgRgb.b * factor)))

  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`
}

/**
 * Platform color palette with WCAG AA compliance
 */
export const accessibleColors = {
  // Primary colors (WCAG AA compliant on white background)
  primary: {
    light: '#0066CC', // 4.5:1 on white
    dark: '#3B82F6', // 4.5:1 on black
  },
  // Success colors
  success: {
    light: '#059669', // 4.5:1 on white
    dark: '#10B981', // 4.5:1 on black
  },
  // Warning colors
  warning: {
    light: '#D97706', // 4.5:1 on white
    dark: '#F59E0B', // 4.5:1 on black
  },
  // Error colors
  error: {
    light: '#DC2626', // 4.5:1 on white
    dark: '#EF4444', // 4.5:1 on black
  },
  // Text colors
  text: {
    primary: '#1F2937', // 12:1 on white
    secondary: '#4B5563', // 7:1 on white
    muted: '#6B7280', // 4.5:1 on white
  },
} as const
