# Accessibility Guide

This document outlines the accessibility features implemented in the Sri Lanka Flood Relief Platform and provides guidelines for maintaining and improving accessibility.

## Overview

The platform is designed to be accessible to all users, including those using assistive technologies such as screen readers, keyboard-only navigation, and other accessibility tools. We follow WCAG 2.1 Level AA guidelines.

## Keyboard Navigation

### Global Keyboard Shortcuts

- `?` - Show keyboard shortcuts dialog
- `Escape` - Close dialogs and modals
- `Tab` - Navigate forward through interactive elements
- `Shift + Tab` - Navigate backward through interactive elements
- `Enter` or `Space` - Activate buttons and links
- `Arrow Keys` - Navigate through lists and grids

### Page-Specific Shortcuts

#### Dashboard
- `s` - Show statistics bottom sheet
- `Escape` - Close statistics
- `Enter` - Open selected district
- `Arrow Keys` - Navigate between districts

### Skip Links

Skip links are provided at the top of each page to allow keyboard users to quickly jump to:
- Main content (`#main-content`)
- Navigation (`#navigation`)

Skip links are visually hidden but become visible when focused.

## Screen Reader Support

### ARIA Labels and Roles

All interactive elements have appropriate ARIA labels and roles:

- **Buttons**: Include descriptive `aria-label` attributes
- **Forms**: Use `aria-describedby` for error messages and hints
- **Dialogs**: Use `role="dialog"` and `aria-modal="true"`
- **Lists**: Use `role="list"` and `role="listitem"`
- **Grids**: Use `role="grid"` and `role="option"` for district navigation
- **Progress indicators**: Use `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, and `aria-valuemax`

### Live Regions

Dynamic content updates are announced to screen readers using ARIA live regions:

- **Polite announcements**: For non-critical updates (e.g., data refreshes)
- **Assertive announcements**: For important updates (e.g., form submission success/error)

Example usage:
```tsx
import { LiveRegion, useLiveRegion } from '@/components/ui/live-region'

function MyComponent() {
  const { message, announce } = useLiveRegion()
  
  const handleUpdate = () => {
    announce('Data has been updated')
  }
  
  return (
    <>
      <LiveRegion message={message} politeness="polite" />
      {/* Your component content */}
    </>
  )
}
```

### Image Alt Text

All images include descriptive alt text:
- Informative images: Describe the content and purpose
- Decorative images: Use empty alt text (`alt=""`)
- Complex images: Provide detailed descriptions using `aria-describedby`

## Focus Management

### Focus Trap

Modals and bottom sheets implement focus trapping to keep keyboard focus within the dialog:

```tsx
import { useFocusTrap } from '@/lib/hooks/use-keyboard-navigation'

function MyModal() {
  const modalRef = useRef<HTMLDivElement>(null)
  useFocusTrap(modalRef, isOpen)
  
  return <div ref={modalRef}>{/* Modal content */}</div>
}
```

### Focus Indicators

All interactive elements have visible focus indicators:
- Default: 2px ring with primary color
- High contrast: Increased contrast for better visibility
- Custom: Tailwind's `focus-visible:ring-2` utility

### Roving Tabindex

Lists and grids use roving tabindex for efficient keyboard navigation:

```tsx
import { useRovingTabIndex } from '@/lib/hooks/use-keyboard-navigation'

function MyList() {
  const listRef = useRef<HTMLDivElement>(null)
  useRovingTabIndex(listRef, {
    orientation: 'vertical',
    loop: true
  })
  
  return (
    <div ref={listRef} role="list">
      {items.map((item, index) => (
        <div key={item.id} role="option" tabIndex={index === 0 ? 0 : -1}>
          {item.name}
        </div>
      ))}
    </div>
  )
}
```

## Color and Contrast

### Color Contrast Ratios

All text meets WCAG AA standards:
- Normal text (< 18pt): Minimum 4.5:1 contrast ratio
- Large text (≥ 18pt or 14pt bold): Minimum 3:1 contrast ratio
- UI components: Minimum 3:1 contrast ratio

### Color Palette

The platform uses a high-contrast color palette:
- Primary: `#0066CC` (blue)
- Success: `#10B981` (green)
- Warning: `#F59E0B` (amber)
- Error: `#EF4444` (red)
- Text: `#1F2937` (dark gray) on light backgrounds
- Text: `#F9FAFB` (light gray) on dark backgrounds

### Non-Color Indicators

Status and information are not conveyed by color alone:
- Icons accompany color-coded status badges
- Text labels describe status
- Patterns or shapes differentiate elements

## Text Scaling

The platform supports text scaling up to 200%:
- Use relative units (`rem`, `em`) for font sizes
- Avoid fixed heights that prevent text reflow
- Test with browser zoom at 200%

## Reduced Motion

The platform respects the `prefers-reduced-motion` media query:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Users who prefer reduced motion will see:
- Instant transitions instead of animations
- No auto-playing animations
- Reduced parallax effects

## Form Accessibility

### Labels

All form inputs have associated labels:
- Use `<Label>` component with `htmlFor` attribute
- Ensure label text is descriptive and clear

### Error Messages

Form errors are announced to screen readers:
- Use `aria-invalid="true"` on invalid inputs
- Use `aria-describedby` to link error messages
- Display errors inline below the input

### Required Fields

Required fields are clearly marked:
- Use `required` attribute on inputs
- Include visual indicator (e.g., asterisk)
- Announce requirement to screen readers

## Mobile Accessibility

### Touch Targets

All interactive elements meet minimum touch target sizes:
- Buttons: 48px × 48px minimum
- Links: 44px × 44px minimum
- Form inputs: 48px height minimum

### Gestures

Alternative methods are provided for gesture-based interactions:
- Swipe actions have button alternatives
- Pinch-to-zoom has zoom controls
- Long-press has menu button alternative

## Testing

### Automated Testing

Run accessibility tests with:
```bash
npm run test:a11y
```

### Manual Testing

#### Keyboard Navigation
1. Navigate the entire site using only keyboard
2. Verify all interactive elements are reachable
3. Verify focus indicators are visible
4. Verify no keyboard traps exist

#### Screen Reader Testing
1. Test with VoiceOver (macOS/iOS)
2. Test with TalkBack (Android)
3. Test with NVDA (Windows)
4. Verify all content is announced correctly
5. Verify dynamic updates are announced

#### Color Contrast
1. Use browser DevTools to check contrast ratios
2. Test with color blindness simulators
3. Verify information is not conveyed by color alone

#### Text Scaling
1. Zoom browser to 200%
2. Verify text reflows correctly
3. Verify no content is cut off
4. Verify functionality remains intact

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [axe DevTools](https://www.deque.com/axe/devtools/)

## Reporting Issues

If you encounter accessibility issues, please report them with:
- Description of the issue
- Steps to reproduce
- Assistive technology used (if applicable)
- Browser and operating system
- Screenshots or screen recordings (if applicable)
