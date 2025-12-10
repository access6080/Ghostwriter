import { useState, useEffect, useRef } from 'react'
import { Search, Plus, Users, MapPin, Package, BookOpen, Settings, FolderOpen } from 'lucide-react'

interface QuickAction {
  id: string
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  keywords: string[]
  action: () => void
}

interface QuickActionsPanelProps {
  onClose: () => void
  onNewProject?: () => void
  onOpenProject?: () => void
  onOpenSettings?: () => void
  onAddEntity?: (type: 'character' | 'location' | 'item' | 'lore') => void
}

export function QuickActionsPanel({
  onClose,
  onNewProject,
  onOpenProject,
  onOpenSettings,
  onAddEntity,
}: QuickActionsPanelProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const actions: QuickAction[] = [
    {
      id: 'new-project',
      label: 'New Project',
      description: 'Create a new writing project',
      icon: Plus,
      keywords: ['new', 'create', 'project', 'start'],
      action: () => {
        onNewProject?.()
        onClose()
      },
    },
    {
      id: 'open-project',
      label: 'Open Project',
      description: 'Open an existing project',
      icon: FolderOpen,
      keywords: ['open', 'load', 'project'],
      action: () => {
        onOpenProject?.()
        onClose()
      },
    },
    {
      id: 'add-character',
      label: 'Add Character',
      description: 'Create a new character in the codex',
      icon: Users,
      keywords: ['add', 'create', 'character', 'person', 'npc'],
      action: () => {
        onAddEntity?.('character')
        onClose()
      },
    },
    {
      id: 'add-location',
      label: 'Add Location',
      description: 'Create a new location in the codex',
      icon: MapPin,
      keywords: ['add', 'create', 'location', 'place', 'setting'],
      action: () => {
        onAddEntity?.('location')
        onClose()
      },
    },
    {
      id: 'add-item',
      label: 'Add Item',
      description: 'Create a new item in the codex',
      icon: Package,
      keywords: ['add', 'create', 'item', 'object', 'thing'],
      action: () => {
        onAddEntity?.('item')
        onClose()
      },
    },
    {
      id: 'add-lore',
      label: 'Add Lore',
      description: 'Create a new lore entry',
      icon: BookOpen,
      keywords: ['add', 'create', 'lore', 'note', 'worldbuilding'],
      action: () => {
        onAddEntity?.('lore')
        onClose()
      },
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Open application settings',
      icon: Settings,
      keywords: ['settings', 'preferences', 'config', 'options'],
      action: () => {
        onOpenSettings?.()
        onClose()
      },
    },
  ]

  // Fuzzy search filter
  const filteredActions = actions.filter((action) => {
    if (!query.trim()) return true
    const searchTerms = query.toLowerCase().split(' ')
    return searchTerms.every((term) =>
      action.keywords.some((keyword) => keyword.includes(term)) ||
      action.label.toLowerCase().includes(term) ||
      action.description.toLowerCase().includes(term)
    )
  })

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => (i + 1) % filteredActions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => (i - 1 + filteredActions.length) % filteredActions.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      filteredActions[selectedIndex]?.action()
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-32 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl glass-panel overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-obsidian-800">
          <Search className="w-5 h-5 text-obsidian-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search actions..."
            className="flex-1 bg-transparent text-white placeholder-obsidian-400 focus:outline-none"
          />
          <span className="text-xs text-obsidian-500 font-mono">ESC</span>
        </div>

        {/* Actions List */}
        <div className="max-h-96 overflow-y-auto">
          {filteredActions.length > 0 ? (
            filteredActions.map((action, index) => {
              const Icon = action.icon
              return (
                <button
                  key={action.id}
                  onClick={action.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center gap-4 px-4 py-3 text-left transition-colors ${
                    index === selectedIndex
                      ? 'bg-gold-500/20 border-l-2 border-gold-400'
                      : 'hover:bg-obsidian-800/50 border-l-2 border-transparent'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg ${
                      index === selectedIndex ? 'bg-gold-500/30 text-gold-400' : 'bg-obsidian-800 text-obsidian-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-white">{action.label}</p>
                    <p className="text-sm text-obsidian-400">{action.description}</p>
                  </div>
                  {index === selectedIndex && (
                    <span className="text-xs text-obsidian-500 font-mono">↵</span>
                  )}
                </button>
              )
            })
          ) : (
            <div className="px-4 py-12 text-center">
              <p className="text-obsidian-400">No actions found for "{query}"</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 bg-obsidian-900/50 border-t border-obsidian-800 text-xs text-obsidian-500">
          <div className="flex items-center gap-4">
            <span>
              <kbd className="px-1.5 py-0.5 bg-obsidian-800 rounded font-mono">↑↓</kbd> Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-obsidian-800 rounded font-mono">↵</kbd> Select
            </span>
          </div>
          <span>
            <kbd className="px-1.5 py-0.5 bg-obsidian-800 rounded font-mono">ESC</kbd> Close
          </span>
        </div>
      </div>
    </div>
  )
}
