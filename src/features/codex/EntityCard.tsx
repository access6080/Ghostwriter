import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { CodexEntry } from '../../../electron/project/types'

interface EntityCardProps {
  entry: CodexEntry
  onEdit: (entry: CodexEntry) => void
  onDelete: (id: string) => void
}

export function EntityCard({ entry, onEdit, onDelete }: EntityCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-gray-800 border border-gray-700 rounded hover:border-gold/50 hover-glow transition-all overflow-hidden"
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-start justify-between text-left hover:bg-gray-700/50 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2 py-1 bg-gold/20 text-gold border border-gold/30 rounded whitespace-nowrap">
              {entry.type}
            </span>
            <h3 className="font-semibold text-white truncate">{entry.name}</h3>
          </div>
          <p className="text-sm text-gray-400 line-clamp-2">{entry.description}</p>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400 ml-2 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400 ml-2 flex-shrink-0" />
        )}
      </button>

      {isExpanded && (
        <div className="border-t border-gray-700 p-4 bg-gray-900/50 space-y-3">
          {/* Aliases */}
          {entry.aliases && entry.aliases.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2">
                Aliases
              </label>
              <div className="flex flex-wrap gap-2">
                {entry.aliases.map((alias, index) => (
                  <span
                    key={index}
                    className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* State */}
          {Object.keys(entry.defaultState).length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-2">
                Default State
              </label>
              <div className="space-y-1 text-xs">
                {Object.entries(entry.defaultState).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-400">{key}:</span>
                    <span className="text-white font-mono">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>Created: {new Date(entry.createdAt).toLocaleDateString()}</p>
            <p>Updated: {new Date(entry.updatedAt).toLocaleDateString()}</p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-3 border-t border-gray-700">
            <button
              onClick={() => onEdit(entry)}
              className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white text-sm font-medium transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(entry.id)}
              className="flex-1 px-3 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-600/50 rounded text-red-400 text-sm font-medium transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
