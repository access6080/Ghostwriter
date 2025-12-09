import { useProjectStore } from '../../stores/project'
import { Users, MapPin, Package, BookMarked, Plus } from 'lucide-react'
import { useState } from 'react'
import type { EntityType } from '../../../electron/project/types'

export function CodexPanel() {
  const { currentProject, addCodexEntry } = useProjectStore()
  const [activeTab, setActiveTab] = useState<EntityType>('character')

  const handleAddEntity = () => {
    if (!currentProject) return

    const name = window.prompt(`Enter ${activeTab} name:`)
    if (!name) return

    const description = window.prompt(`Enter ${activeTab} description:`)
    if (!description) return

    try {
      addCodexEntry(activeTab, {
        name,
        description,
        aliases: [],
        defaultState: {},
      })
    } catch (error) {
      console.error('Failed to add entity:', error)
    }
  }

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center text-gray-400">
          <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No project loaded</p>
          <p className="text-xs mt-1">Codex will appear here</p>
        </div>
      </div>
    )
  }

  const entities = Object.values(currentProject.codex).filter((e) => e.type === activeTab)

  const tabs: { type: EntityType; label: string; icon: any; shortcut: string }[] = [
    { type: 'character', label: 'Characters', icon: Users, shortcut: 'C' },
    { type: 'location', label: 'Locations', icon: MapPin, shortcut: 'L' },
    { type: 'item', label: 'Items', icon: Package, shortcut: 'I' },
    { type: 'lore', label: 'Lore', icon: BookMarked, shortcut: 'O' },
  ]

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header with Tabs */}
      <div className="border-b border-gray-800">
        <div className="px-4 py-3">
          <h2 className="text-sm font-semibold text-white mb-3">Codex</h2>
          <div className="grid grid-cols-2 gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.type}
                  onClick={() => setActiveTab(tab.type)}
                  className={`flex items-center gap-2 px-3 py-2 text-xs rounded transition-colors ${
                    activeTab === tab.type
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-400 hover:bg-gray-800/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="flex-1 text-left">{tab.label}</span>
                  <span className="text-xs text-gray-600">{entities.filter(e => e.type === tab.type).length}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Entity List */}
      <div className="flex-1 overflow-y-auto p-4">
        {entities.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-800 flex items-center justify-center opacity-50">
              {(() => {
                const Icon = tabs.find((t) => t.type === activeTab)?.icon
                return Icon ? <Icon className="w-6 h-6" /> : null
              })()}
            </div>
            <p>No {activeTab}s yet</p>
            <button
              onClick={handleAddEntity}
              className="mt-3 px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 rounded transition-colors"
            >
              Add {activeTab}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {entities.map((entity) => (
              <div
                key={entity.id}
                className="p-3 bg-gray-800 rounded-lg hover:bg-gray-750 transition-colors cursor-pointer"
              >
                <h3 className="text-sm font-medium text-white mb-1">{entity.name}</h3>
                <p className="text-xs text-gray-400 line-clamp-2">{entity.description}</p>
                {entity.aliases.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {entity.aliases.map((alias, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 text-xs bg-gray-900 text-gray-400 rounded"
                      >
                        {alias}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Button */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleAddEntity}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add {activeTab}
        </button>
      </div>
    </div>
  )
}
