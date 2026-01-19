/**
 * Toast Notification Utilities
 * Centralized toast management for the application
 */

import toast from 'react-hot-toast'

interface ToastOptions {
  duration?: number
  icon?: string
}

/**
 * Show a success toast (auto-dismiss)
 */
export function showSuccess(message: string, options?: ToastOptions) {
  return toast.success(message, {
    duration: options?.duration || 3000,
    icon: options?.icon || '✓',
    style: {
      background: '#18181b', // zinc-900
      color: '#e4e4e7', // zinc-200
      border: '1px solid #27272a', // zinc-800
    },
  })
}

/**
 * Show an error toast (auto-dismiss)
 */
export function showError(message: string, options?: ToastOptions) {
  return toast.error(message, {
    duration: options?.duration || 4000,
    icon: options?.icon || '✕',
    style: {
      background: '#18181b',
      color: '#fca5a5', // red-300
      border: '1px solid #991b1b', // red-800
    },
  })
}

/**
 * Show a persistent loading/progress toast
 */
export function showProgress(message: string, id?: string): string {
  return toast.loading(message, {
    id,
    style: {
      background: '#18181b',
      color: '#fde047', // yellow-300
      border: '1px solid #ca8a04', // yellow-600
    },
  })
}

/**
 * Update an existing progress toast
 */
export function updateProgress(id: string, message: string) {
  toast.loading(message, { id })
}

/**
 * Dismiss a specific toast
 */
export function dismissProgress(id: string) {
  toast.dismiss(id)
}

/**
 * Show an info toast (auto-dismiss)
 */
export function showInfo(message: string, options?: ToastOptions) {
  return toast(message, {
    duration: options?.duration || 3000,
    icon: options?.icon || 'ℹ',
    style: {
      background: '#18181b',
      color: '#93c5fd', // blue-300
      border: '1px solid #1e40af', // blue-800
    },
  })
}

/**
 * Dismiss all toasts
 */
export function dismissAll() {
  toast.dismiss()
}
