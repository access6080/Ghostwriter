import { useState } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import type { NodeType } from '../../../electron/project/types'
import { motion, AnimatePresence } from 'framer-motion'

interface AddNodeDialogProps {
  parentId: string | null
  suggestedType?: NodeType
  onAdd: (type: NodeType, title: string, description?: string, metadata?: Record<string, string>) => void
  onClose: () => void
  siblingCount?: number // Number of existing siblings of this type
}

export function AddNodeDialog({ parentId, suggestedType, onAdd, onClose, siblingCount = 0 }: AddNodeDialogProps) {
  const [type, setType] = useState<NodeType>(suggestedType || 'book')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [metadataFields, setMetadataFields] = useState<Array<{ key: string; value: string }>>([
    { key: '', value: '' }
  ])
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Check if this node type requires manual naming
  const requiresManualName = type === 'book'
  const allowsOptionalName = type === 'chapter'

  // Generate auto name for Act, Chapter (if empty), and Scene
  const generateAutoName = (nodeType: NodeType): string => {
    const number = siblingCount + 1
    switch (nodeType) {
      case 'act':
        return `Act ${number}`
      case 'chapter':
        return `Chapter ${number}`
      case 'scene':
        return `Scene ${number}`
      default:
        return ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Determine the final title
    let finalTitle = title.trim()
    
    // For Book, title is required
    if (requiresManualName && !finalTitle) {
      alert('Please enter a title for the book')
      return
    }
    
    // For Act, Chapter (if empty), and Scene, use auto-generated name
    if (!requiresManualName && !finalTitle) {
      finalTitle = generateAutoName(type)
    }

    // Process metadata for books
    let metadata: Record<string, string> | undefined
    if (type === 'book') {
      const validFields = metadataFields.filter(f => f.key.trim() && f.value.trim())
      if (validFields.length > 0) {
        metadata = validFields.reduce((acc, field) => {
          acc[field.key.trim()] = field.value.trim()
          return acc
        }, {} as Record<string, string>)
      }
    }

    setIsSubmitting(true)
    try {
      onAdd(type, finalTitle, description.trim() || undefined, metadata)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddMetadataField = () => {
    setMetadataFields([...metadataFields, { key: '', value: '' }])
  }

  const handleRemoveMetadataField = (index: number) => {
    setMetadataFields(metadataFields.filter((_, i) => i !== index))
  }

  const handleMetadataChange = (index: number, field: 'key' | 'value', value: string) => {
    const newFields = [...metadataFields]
    newFields[index][field] = value
    setMetadataFields(newFields)
  }

  const getNodeTypes = (): NodeType[] => {
    if (parentId === null) {
      return ['book']
    }
    // This would need to look up parent type to determine next valid type
    // For now, return all types
    return ['book', 'act', 'chapter', 'scene']
  }

  const nodeTypes = getNodeTypes()

  const getPlaceholderText = () => {
    switch (type) {
      case 'scene':
        return 'Describe what happens in this scene, key actions, mood, setting details...'
      case 'chapter':
        return 'Describe the overall arc and key events of this chapter...'
      case 'act':
        return 'Describe the major story beats and what the author wants to accomplish in this act...'
      default:
        return ''
    }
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
              Add {type === 'scene' ? 'Scene' : type.charAt(0).toUpperCase() + type.slice(1)}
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
            {/* Type Selector */}
            {nodeTypes.length > 1 && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Node Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as NodeType)}
                  className="w-full px-4 py-3 bg-obsidian-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all"
                >
                  <option value="book">Book</option>
                  <option value="act">Act</option>
                  <option value="chapter">Chapter</option>
                  <option value="scene">Scene</option>
                </select>
              </div>
            )}

            {/* Title Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Title {requiresManualName ? <span className="text-gold-400">*</span> : allowsOptionalName ? <span className="text-gray-500">(optional)</span> : ''}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  requiresManualName
                    ? `Enter ${type} title...`
                    : allowsOptionalName
                    ? `Optional - defaults to "${generateAutoName(type)}"`
                    : `Auto-generated: "${generateAutoName(type)}"`
                }
                autoFocus={requiresManualName}
                disabled={!requiresManualName && !allowsOptionalName}
                className="w-full px-4 py-3 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            {/* Description Field (for Scene, Chapter, Act) */}
            {(type === 'scene' || type === 'chapter' || type === 'act') && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {type === 'scene' ? 'Scene Description' : type === 'chapter' ? 'Chapter Description' : 'Act Description'}
                  <span className="text-xs text-gray-500 ml-2">(Provided to AI during generation)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={getPlaceholderText()}
                  rows={5}
                  className="w-full px-4 py-3 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all resize-none"
                />
              </div>
            )}

            {/* Metadata Fields (for Book) */}
            {type === 'book' && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-300">
                    Metadata
                    <span className="text-xs text-gray-500 ml-2">(Style guide, summary, etc.)</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddMetadataField}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gold-500/20 hover:bg-gold-500/30 text-gold-400 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Field
                  </button>
                </div>
                <div className="space-y-3">
                  {metadataFields.map((field, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={field.key}
                        onChange={(e) => handleMetadataChange(index, 'key', e.target.value)}
                        placeholder="Key (e.g., 'Genre', 'Style')"
                        className="flex-1 px-4 py-2.5 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all"
                      />
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => handleMetadataChange(index, 'value', e.target.value)}
                        placeholder="Value"
                        className="flex-1 px-4 py-2.5 bg-obsidian-800/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 focus:ring-2 focus:ring-gold-400/20 transition-all"
                      />
                      {metadataFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMetadataField(index)}
                          className="p-2.5 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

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
                {isSubmitting ? 'Adding...' : 'Add'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
