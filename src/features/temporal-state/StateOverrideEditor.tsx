/**
 * State Override Editor
 * 
 * Inline editor for modifying entity state at a specific scene.
 * Provides a simple key-value interface for adding/editing state properties.
 */

import { useState, useEffect } from 'react'
import { Plus, Trash2, Check, X } from 'lucide-react'
import { useProjectStore } from '../../stores/project'
import { getEntityState } from './state-engine'
import type { EntityState } from '../../../electron/project/types'

interface StateOverrideEditorProps {
  entityId: string
  sceneId: string
  onClose: () => void
}

interface StateEntry {
  key: string
  value: string
  isNew?: boolean
}

export function StateOverrideEditor({ entityId, sceneId, onClose }: StateOverrideEditorProps) {
  const { currentProject, setEntityStateForScene, getCodexEntry } = useProjectStore()
  const [entries, setEntries] = useState<StateEntry[]>([])
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')

  const entity = getCodexEntry(entityId)
  const defaultState = entity?.defaultState || {}

  // Initialize entries from current state
  useEffect(() => {
    if (!currentProject) return

    const currentState = getEntityState(sceneId, entityId, currentProject)
    const stateEntries: StateEntry[] = Object.entries(currentState).map(([key, value]) => ({
      key,
      value: typeof value === 'object' ? JSON.stringify(value) : String(value),
    }))

    setEntries(stateEntries)
  }, [sceneId, entityId, currentProject])

  const handleAddEntry = () => {
    if (!newKey.trim()) return

    setEntries(prev => [
      ...prev,
      { key: newKey.trim(), value: newValue, isNew: true },
    ])
    setNewKey('')
    setNewValue('')
  }

  const handleUpdateEntry = (index: number, field: 'key' | 'value', value: string) => {
    setEntries(prev => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      return updated
    })
  }

  const handleRemoveEntry = (index: number) => {
    setEntries(prev => prev.filter((_, i) => i !== index))
  }

  const handleSave = () => {
    // Build the override state
    const overrideState: EntityState = {}

    for (const entry of entries) {
      if (!entry.key.trim()) continue

      // Try to parse as JSON for complex values
      let parsedValue: unknown = entry.value
      try {
        // Check if it looks like JSON
        if (entry.value.startsWith('{') || entry.value.startsWith('[') || 
            entry.value === 'true' || entry.value === 'false' ||
            !isNaN(Number(entry.value))) {
          parsedValue = JSON.parse(entry.value)
        }
      } catch {
        // Keep as string if not valid JSON
        parsedValue = entry.value
      }

      // Only include if different from default
      const defaultValue = defaultState[entry.key]
      if (JSON.stringify(parsedValue) !== JSON.stringify(defaultValue)) {
        overrideState[entry.key] = parsedValue
      }
    }

    setEntityStateForScene(sceneId, entityId, overrideState)
    onClose()
  }

  const isKeyFromDefault = (key: string) => key in defaultState

  return (
    <div className="space-y-3">
      {/* State Entries */}
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={entry.key}
              onChange={(e) => handleUpdateEntry(index, 'key', e.target.value)}
              placeholder="key"
              className={`w-24 px-2 py-1 text-xs bg-gray-800 border rounded text-white focus:outline-none focus:border-blue-500 ${
                isKeyFromDefault(entry.key) ? 'border-gray-600' : 'border-purple-500/50'
              }`}
            />
            <span className="text-gray-500">:</span>
            <input
              type="text"
              value={entry.value}
              onChange={(e) => handleUpdateEntry(index, 'value', e.target.value)}
              placeholder="value"
              className="flex-1 px-2 py-1 text-xs bg-gray-800 border border-gray-600 rounded text-white font-mono focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={() => handleRemoveEntry(index)}
              className="p-1 hover:bg-gray-700 rounded transition-colors"
              title="Remove"
            >
              <Trash2 className="w-3 h-3 text-gray-500 hover:text-red-400" />
            </button>
          </div>
        ))}
      </div>

      {/* Add New Entry */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-700">
        <input
          type="text"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          placeholder="new key"
          className="w-24 px-2 py-1 text-xs bg-gray-800 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAddEntry()
          }}
        />
        <span className="text-gray-500">:</span>
        <input
          type="text"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          placeholder="value"
          className="flex-1 px-2 py-1 text-xs bg-gray-800 border border-gray-600 rounded text-white font-mono focus:outline-none focus:border-blue-500"
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAddEntry()
          }}
        />
        <button
          onClick={handleAddEntry}
          disabled={!newKey.trim()}
          className="p-1 hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
          title="Add property"
        >
          <Plus className="w-4 h-4 text-gray-400 hover:text-green-400" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={handleSave}
          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 rounded transition-colors text-white"
        >
          <Check className="w-3 h-3" />
          Save
        </button>
        <button
          onClick={onClose}
          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-gray-700 hover:bg-gray-600 rounded transition-colors text-white"
        >
          <X className="w-3 h-3" />
          Cancel
        </button>
      </div>

      {/* Help Text */}
      <p className="text-xs text-gray-500">
        Values support JSON: numbers, booleans, arrays, objects
      </p>
    </div>
  )
}
