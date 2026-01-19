import { useEffect } from 'react'
import { useKeyBindingsStore } from '../stores/keybindings'

interface KeyBindingHandlers {
  'project:open': () => void
  'project:close': () => void
  'project:save': () => void
  'settings:open': () => void
  'search:global': () => void
  'view:toggle-focus': () => void
  'view:toggle-stats': () => void
  'node:add-scene': () => void
  'node:add-chapter': () => void
  'node:delete': () => void
  'editor:ai-panel': () => void
}

export function useGlobalKeyBindings(handlers: KeyBindingHandlers) {
  const { bindings } = useKeyBindingsStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input/textarea
      const target = e.target as HTMLElement
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return
      }

      // Build current key combination
      const modifiers = []
      if (e.metaKey || e.ctrlKey) modifiers.push('Mod')
      if (e.altKey) modifiers.push('Alt')
      if (e.shiftKey) modifiers.push('Shift')

      let key = e.key
      // Normalize special keys
      if (key === ' ') {
        key = 'Space'
      } else if (key.length === 1) {
        // For single character keys, uppercase them
        key = key.toUpperCase()
      }

      const currentKey = [...modifiers, key].join('+')

      // Find matching binding
      const binding = bindings.find(b => b.currentKey === currentKey)
      if (binding && handlers[binding.id]) {
        e.preventDefault()
        e.stopPropagation()
        handlers[binding.id]()
      }
    }

    window.addEventListener('keydown', handleKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true })
  }, [bindings, handlers])
}
