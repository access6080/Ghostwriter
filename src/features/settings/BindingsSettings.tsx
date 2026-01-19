import { useState, useEffect, useCallback } from 'react'
import { Keyboard, RotateCcw, AlertCircle, X } from 'lucide-react'
import { useKeyBindingsStore, KeyBinding } from '../../stores/keybindings'

const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0

export function BindingsSettings() {
  const { bindings, updateBinding, resetDefaults } = useKeyBindingsStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [conflict, setConflict] = useState<string | null>(null)

  // Group bindings by category
  const groupedBindings = bindings.reduce((acc, binding) => {
    if (!acc[binding.category]) acc[binding.category] = []
    acc[binding.category].push(binding)
    return acc
  }, {} as Record<string, KeyBinding[]>)

  const formatKey = (key: string) => {
    return key.replace('Mod', isMac ? 'Cmd' : 'Ctrl')
  }

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!editingId) return

    e.preventDefault()
    e.stopPropagation()

    // Ignore modifier-only key presses
    if (['Meta', 'Control', 'Alt', 'Shift'].includes(e.key)) return

    const modifiers = []
    if (e.metaKey || e.ctrlKey) modifiers.push('Mod')
    if (e.altKey) modifiers.push('Alt')
    if (e.shiftKey) modifiers.push('Shift')

    let key = e.key.toUpperCase()
    if (key === ' ') key = 'Space'
    
    // Handle special keys
    if (key === 'ESCAPE') {
      setEditingId(null)
      return
    }
    if (key === 'BACKSPACE' || key === 'DELETE') {
      // Allow clearing binding? Or maybe just use Delete as a binding?
      // For now let's assume Delete is a valid key if not combined with mods, 
      // but if the user wants to clear, maybe we need a clear button.
      // Let's treat Delete as a key.
    }

    const newKey = [...modifiers, key].join('+')

    // Check for conflicts
    const existing = bindings.find(b => b.currentKey === newKey && b.id !== editingId)
    if (existing) {
      setConflict(`Conflict with "${existing.label}"`)
      return
    }

    updateBinding(editingId as any, newKey)
    setEditingId(null)
    setConflict(null)
  }, [editingId, bindings, updateBinding])

  useEffect(() => {
    if (editingId) {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [editingId, handleKeyDown])

  return (
    <div className="flex-1 relative h-full bg-gray-900/50">
      <div className="absolute inset-0 overflow-y-auto p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gold-500/10 rounded-lg">
              <Keyboard className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-100">Key Bindings</h2>
              <p className="text-xs text-gray-500">Customize keyboard shortcuts</p>
            </div>
          </div>
          
          <button
            onClick={resetDefaults}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Defaults
          </button>
        </div>

        {/* Conflict Alert */}
        {conflict && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <p className="text-sm text-red-200">{conflict}</p>
            <button onClick={() => setConflict(null)} className="ml-auto text-red-400 hover:text-red-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bindings List */}
        <div className="space-y-8">
          {Object.entries(groupedBindings).map(([category, categoryBindings]) => (
            <div key={category} className="space-y-3">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-1">
                {category}
              </h3>
              
              <div className="space-y-2">
                {categoryBindings.map((binding) => (
                  <div
                    key={binding.id}
                    className={`
                      group flex items-center justify-between p-3 rounded-xl border transition-all
                      ${editingId === binding.id 
                        ? 'bg-gold-500/10 border-gold-500/50 ring-1 ring-gold-500/20' 
                        : 'bg-gray-800/30 border-gray-700/50 hover:border-gray-600/50'
                      }
                    `}
                  >
                    <div className="flex-1">
                      <span className={`text-sm font-medium transition-colors ${editingId === binding.id ? 'text-gold-200' : 'text-gray-200 group-hover:text-white'}`}>
                        {binding.label}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setEditingId(binding.id)
                        setConflict(null)
                      }}
                      className={`
                        relative min-w-[100px] px-3 py-1.5 rounded-lg text-xs font-mono text-center transition-all
                        ${editingId === binding.id
                          ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30 animate-pulse'
                          : 'bg-gray-900 border border-gray-700 text-gray-400 hover:text-gray-200 hover:border-gray-600'
                        }
                      `}
                    >
                      {editingId === binding.id ? 'Press keys...' : formatKey(binding.currentKey)}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
