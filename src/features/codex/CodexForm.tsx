import { useState } from 'react'
import { useProjectStore } from '../../stores/project'
import type { CodexEntry, EntityType } from '../../../electron/project/types'
import { X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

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
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-9999 p-4"
        onClick={onClose}
      >
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="glass-panel w-full max-w-2xl max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-white/10 bg-obsidian-900/80 backdrop-blur-xl">
            <h2 className="text-2xl font-semibold text-white">
              {entry ? 'Edit Entity' : 'Add New Entity'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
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
                className="flex-1 px-6 py-3 bg-obsidian-800/50 hover:bg-obsidian-700/50 border border-white/10 rounded-lg text-white transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-gold-500/20 hover:bg-gold-500/30 border border-gold-400/20 hover:border-gold-400/40 rounded-lg text-gold-400 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : entry ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
