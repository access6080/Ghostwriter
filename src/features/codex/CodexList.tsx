import { useState } from 'react'
import { Search, Plus, Trash2, Edit2 } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import type { EntityType, CodexEntry } from '../../../electron/project/types'
import { CodexForm } from './CodexForm'

export function CodexList() {
  const { currentProject, deleteCodexEntry } = useProjectStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<EntityType | 'all'>('all')
  const [showForm, setShowForm] = useState(false)
  const [editingEntry, setEditingEntry] = useState<CodexEntry | null>(null)

  if (!currentProject) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        No project loaded
      </div>
    )
  }

  // Filter and search entries
  const filteredEntries = Object.values(currentProject.codex).filter((entry) => {
    const matchesSearch = entry.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || entry.type === filterType
    return matchesSearch && matchesType
  })

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this entity?')) {
      deleteCodexEntry(id)
    }
  }

  const handleEdit = (entry: CodexEntry) => {
    setEditingEntry(entry)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingEntry(null)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold mb-4">Codex</h2>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search entities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30"
          />
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-4">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as EntityType | 'all')}
            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm text-white focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30"
          >
            <option value="all">All Types</option>
            <option value="character">Characters</option>
            <option value="location">Locations</option>
            <option value="item">Items</option>
            <option value="lore">Lore</option>
          </select>
        </div>

        {/* Add Button */}
        <button
          onClick={() => {
            setEditingEntry(null)
            setShowForm(true)
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gold/20 hover:bg-gold/30 border border-gold/40 rounded text-gold font-medium transition-all hover-glow"
        >
          <Plus className="w-4 h-4" />
          Add Entity
        </button>
      </div>

      {/* Entries List */}
      <div className="flex-1 overflow-y-auto">
        {filteredEntries.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            No entities found
          </div>
        ) : (
          <div className="space-y-2 p-4">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="p-3 bg-gray-800 border border-gray-700 rounded hover:border-gold/50 hover-glow transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-1 bg-gold/20 text-gold border border-gold/30 rounded">
                        {entry.type}
                      </span>
                      <h3 className="font-medium text-white truncate">{entry.name}</h3>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                      {entry.description}
                    </p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => handleEdit(entry)}
                      className="p-2 hover:bg-gray-700 rounded transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-3 h-3 text-gray-400 hover:text-white" />
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-2 hover:bg-gray-700 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      {showForm && (
        <CodexForm
          entry={editingEntry}
          onClose={handleCloseForm}
        />
      )}
    </div>
  )
}
