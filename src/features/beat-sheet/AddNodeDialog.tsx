import { useState } from 'react'
import { X } from 'lucide-react'
import type { NodeType } from '../../../electron/project/types'

interface AddNodeDialogProps {
  parentId: string | null
  suggestedType?: NodeType
  onAdd: (type: NodeType, title: string) => void
  onClose: () => void
  siblingCount?: number // Number of existing siblings of this type
}

export function AddNodeDialog({ parentId, suggestedType, onAdd, onClose, siblingCount = 0 }: AddNodeDialogProps) {
  const [type, setType] = useState<NodeType>(suggestedType || 'book')
  const [title, setTitle] = useState('')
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

    setIsSubmitting(true)
    try {
      onAdd(type, finalTitle)
    } finally {
      setIsSubmitting(false)
    }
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-gray-800 w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">
            Add {type === 'scene' ? 'Scene' : type.charAt(0).toUpperCase() + type.slice(1)}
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
          {/* Type Selector */}
          {nodeTypes.length > 1 && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Node Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as NodeType)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:border-blue-500"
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
              Title {requiresManualName ? '*' : allowsOptionalName ? '(optional)' : ''}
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
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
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
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-medium transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
