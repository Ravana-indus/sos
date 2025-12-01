'use client'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { KeyboardShortcut } from '@/lib/hooks/use-keyboard-navigation'

interface KeyboardShortcutsDialogProps {
  shortcuts: KeyboardShortcut[]
}

/**
 * Dialog displaying available keyboard shortcuts
 * Opens with ? key
 */
export function KeyboardShortcutsDialog({ shortcuts }: KeyboardShortcutsDialogProps) {
  const t = useTranslations('accessibility')
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Open dialog with ? key
      if (event.key === '?' && !event.ctrlKey && !event.altKey && !event.metaKey) {
        const target = event.target as HTMLElement
        // Don't trigger in input fields
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable
        ) {
          return
        }
        event.preventDefault()
        setIsOpen(true)
      }

      // Close dialog with Escape
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const formatShortcut = (shortcut: KeyboardShortcut) => {
    const keys: string[] = []
    
    if (shortcut.ctrl) keys.push('Ctrl')
    if (shortcut.alt) keys.push('Alt')
    if (shortcut.shift) keys.push('Shift')
    if (shortcut.meta) keys.push('⌘')
    keys.push(shortcut.key.toUpperCase())

    return keys.join(' + ')
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('keyboardShortcuts')}</DialogTitle>
          <DialogDescription>
            {t('keyboardShortcutsDescription')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {shortcuts.length > 0 ? (
            <div className="grid gap-2">
              {shortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                >
                  <span className="text-sm">{shortcut.description}</span>
                  <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-background border border-border rounded">
                    {formatShortcut(shortcut)}
                  </kbd>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              {t('noShortcutsAvailable')}
            </p>
          )}

          <div className="pt-4 border-t">
            <h3 className="text-sm font-semibold mb-2">{t('generalShortcuts')}</h3>
            <div className="grid gap-2">
              <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                <span className="text-sm">{t('showKeyboardShortcuts')}</span>
                <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-background border border-border rounded">
                  ?
                </kbd>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                <span className="text-sm">{t('closeDialog')}</span>
                <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-background border border-border rounded">
                  Esc
                </kbd>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                <span className="text-sm">{t('navigateForward')}</span>
                <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-background border border-border rounded">
                  Tab
                </kbd>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                <span className="text-sm">{t('navigateBackward')}</span>
                <kbd className="px-2 py-1 text-xs font-semibold text-foreground bg-background border border-border rounded">
                  Shift + Tab
                </kbd>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
