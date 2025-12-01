'use client'

import { useState, useCallback } from 'react'
import { ToastProps } from '@/components/ui/toast'

let toastCount = 0

export function useToast() {
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const toast = useCallback(
    ({
      title,
      description,
      variant = 'default',
      duration = 5000,
    }: Omit<ToastProps, 'id' | 'onClose'>) => {
      const id = `toast-${++toastCount}`

      const newToast: ToastProps = {
        id,
        title,
        description,
        variant,
        duration,
        onClose: () => {
          setToasts((prev) => prev.filter((t) => t.id !== id))
        },
      }

      setToasts((prev) => [...prev, newToast])

      // Auto dismiss after duration
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }, duration)
      }

      return id
    },
    []
  )

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const dismissAll = useCallback(() => {
    setToasts([])
  }, [])

  return {
    toasts,
    toast,
    dismiss,
    dismissAll,
  }
}
