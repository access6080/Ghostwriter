import { useState } from 'react'
import { useProjectStore } from '../../stores/project'
import type { CodexEntry, EntityType } from '../../../electron/project/types'
import { X } from 'lucide-react'

interface CodexFormProps {
  entry?: CodexEntry | null
  onClose: () => void
}

export function CodexForm({ entry, onClose }: CodexFormProps) {
  const { addCodexEntry, updateCodexEntry } = useProjectStore()
  const [type, setType] = useState<EntityType>(entry?.type || 'character')
  const [name, setName] = useState(entry?.name || '')
  const [description, setDescription] = useState(entry?.description || '')
  const [aliases, setAliases] = useState<string[]>(entry?.aliases || [])
  const [aliasInput, setAliasInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim() || !description.trim()) {
      alert('Please fill in all fields')
      return
    }

    setIsSubmitting(true)
    try {
      if (entry) {
        updateCodexEntry(entry.id, {
          name,
          description,
          aliases,
        })
      } else {
        addCodexEntry(type, {
          name,
          description,
          aliases,
          defaultState: {},
        })
      }
      onClose()
    } catch (error) {
      console.error('Failed to save entity:', error)
      alert('Failed to save entity')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddAlias = () => {
    if (aliasInput.trim()) {
      setAliases([...aliases, aliasInput.trim()])
      setAliasInput('')
    }
  }

  const handleRemoveAlias = (index: number) => {
    setAliases(aliases.filter((_, i) => i !== index))
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="glass-panel w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between p-4 border-b border-gray-800 bg-gray-900">
          <h2 className="text-lg font-semibold">
            {entry ? 'Edit Entity' : 'Add New Entity'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-800 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Type */}
          {!entry && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Entity Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as EntityType)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30"
              >
                <option value="character">Character</option>
                <option value="location">Location</option>
                <option value="item">Item</option>
                <option value="lore">Lore</option>
              </select>
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Entity name"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Entity description"
              rows={4}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 resize-none"
            />
          </div>

          {/* Aliases */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Aliases
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={aliasInput}
                onChange={(e) => setAliasInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAlias())}
                placeholder="Add alias (e.g., nickname)"
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 text-sm"
              />
              <button
                type="button"
                onClick={handleAddAlias}
                className="px-3 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-white text-sm transition-colors"
              >
                Add
              </button>
            </div>
            {aliases.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {aliases.map((alias, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-1 bg-gray-800 border border-gray-700 rounded text-sm"
                  >
                    <span className="text-gray-300">{alias}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAlias(index)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 bg-gold/20 hover:bg-gold/30 border border-gold/40 rounded text-gold font-medium transition-all hover-glow disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : entry ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
