'use client'

import { useToast } from '@/lib/hooks/use-toast'
import { Toast, ToastContainer } from './toast'

/**
 * Toaster component that renders all active toasts
 * Add this to your root layout
 */
export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastContainer>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          title={toast.title}
          description={toast.description}
          variant={toast.variant}
          onClose={toast.onClose}
        />
      ))}
    </ToastContainer>
  )
}
