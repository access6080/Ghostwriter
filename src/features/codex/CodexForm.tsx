import { useState } from 'react'
import { useProjectStore } from '../../stores/project'
import type { CodexEntry, EntityType } from '../../../electron/project/types'
import { X } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'

interface CodexFormProps {
  entry?: CodexEntry | null
  onClose: () => void
  isOpen?: boolean
}

export function CodexForm({ entry, onClose, isOpen = true }: CodexFormProps) {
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={entry ? 'Edit Entity' : 'Add New Entity'}
      width="lg"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Type */}
        {!entry && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Entity Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as EntityType)}
              className="w-full px-4 py-3 bg-obsidian-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all"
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
            Name <span className="text-gold-400">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Entity name"
            className="w-full px-4 py-3 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Description <span className="text-gold-400">*</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Entity description"
            rows={5}
            className="w-full px-4 py-3 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all resize-none"
          />
        </div>

        {/* Aliases */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Aliases
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={aliasInput}
              onChange={(e) => setAliasInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAlias())}
              placeholder="Add alias (e.g., nickname)"
              className="flex-1 px-4 py-2.5 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all text-sm"
            />
            <button
              type="button"
              onClick={handleAddAlias}
              className="px-4 py-2.5 bg-obsidian-800/50 hover:bg-obsidian-700/50 border border-white/10 rounded-lg text-white text-sm transition-all"
            >
              Add
            </button>
          </div>
          {aliases.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {aliases.map((alias, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1.5 bg-obsidian-800/50 border border-white/10 rounded-lg text-sm"
                >
                  <span className="text-gray-300">{alias}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAlias(index)}
                    className="hover:text-red-400 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 glass-button"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 glass-button data-primary"
          >
            {isSubmitting ? 'Saving...' : entry ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
