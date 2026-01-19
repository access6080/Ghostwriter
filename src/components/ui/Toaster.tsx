/**
 * Toast Container Component
 * Provides toast notifications throughout the app
 */

import { Toaster as HotToaster } from 'react-hot-toast'

export function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        // Default options
        duration: 3000,
        style: {
          background: '#18181b', // zinc-900
          color: '#e4e4e7', // zinc-200
          border: '1px solid #27272a', // zinc-800
          borderRadius: '0.5rem',
          fontSize: '0.875rem',
          padding: '0.75rem 1rem',
        },
        // Success
        success: {
          iconTheme: {
            primary: '#22c55e', // green-500
            secondary: '#18181b',
          },
        },
        // Error
        error: {
          iconTheme: {
            primary: '#ef4444', // red-500
            secondary: '#18181b',
          },
        },
        // Loading
        loading: {
          iconTheme: {
            primary: '#eab308', // yellow-500
            secondary: '#18181b',
          },
        },
      }}
    />
  )
}
