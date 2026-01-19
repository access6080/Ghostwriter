import { useState, useCallback, useRef, useEffect } from 'react'
import { Search, X, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProjectStore } from '../../stores/project'
import type { CodexEntry } from '../../../electron/project/types'
import { useDialogStore } from '../../stores/dialog'



interface SearchResult {
  entityId: string
  name: string
  type: string
  description: string
  score: number
}

interface TitleBarSearchProps {
  isOpen: boolean
  onClose: () => void
}

export function TitleBarSearch({ isOpen, onClose }: TitleBarSearchProps) {
  const { filePath, currentProject } = useProjectStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const { openEditEntityDialog } = useDialogStore()

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
      setSelectedIndex(0)
    }
  }, [isOpen])

  const handleResultClick = useCallback((entityId: string) => {
    if (!currentProject?.codex) return
    
    const entry = Object.values(currentProject.codex).find((e: CodexEntry) => e.id === entityId)
    if (entry) {
      // TODO: Open entity details or highlight in codex
      openEditEntityDialog(entry)
      console.log('Selected entity:', entry)
    }
    onClose()
  }, [currentProject, onClose, openEditEntityDialog])

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === 'Enter' && results.length > 0) {
        e.preventDefault()
        handleResultClick(results[selectedIndex].entityId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, results, selectedIndex, onClose, handleResultClick])

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!filePath || !searchQuery.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    try {
      const response = await window.ghostwriter.ai.searchLore(
        filePath,
        searchQuery,
        10 // Show more results in modal
      )

      if (response.success && response.results) {
        setResults(response.results)
        setSelectedIndex(0)
      } else {
        setResults([])
      }
    } catch (err) {
      console.error('Search error:', err)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [filePath])

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value
    setQuery(newQuery)
    performSearch(newQuery)
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    setSelectedIndex(0)
    inputRef.current?.focus()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-24"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ type: 'spring', duration: 0.3 }}
          className="w-full max-w-2xl bg-gray-900 rounded-xl shadow-2xl border border-gray-700/50 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-800">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleQueryChange}
              placeholder="Search lore..."
              className="flex-1 bg-transparent text-base text-white placeholder:text-gray-500 focus:outline-none"
            />
            {loading && <Loader2 className="w-5 h-5 text-gold-400 animate-spin" />}
            {query && !loading && (
              <button
                onClick={handleClear}
                className="p-1 hover:bg-gray-700/50 rounded transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          {/* Results List */}
          <div className="max-h-[500px] overflow-y-auto">
            {results.length > 0 ? (
              <div className="py-2">
                {results.map((result, index) => (
                  <button
                    key={result.entityId}
                    onClick={() => handleResultClick(result.entityId)}
                    className={`w-full px-4 py-3 text-left transition-colors ${
                      index === selectedIndex
                        ? 'bg-gold-500/10 border-l-2 border-gold-500'
                        : 'hover:bg-gray-800/50 border-l-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-white">
                            {result.name}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-gold-500/20 text-gold-400 shrink-0">
                            {result.type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 line-clamp-2">
                          {result.description}
                        </p>
                      </div>
                      <span className="text-xs text-gray-600 shrink-0 mt-1">
                        {Math.round(result.score * 100)}%
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : query && !loading ? (
              <div className="py-12 text-center">
                <Search className="w-10 h-10 mx-auto mb-3 text-gray-600" />
                <p className="text-sm text-gray-400">No results found for "{query}"</p>
              </div>
            ) : !query ? (
              <div className="py-12 text-center">
                <Search className="w-10 h-10 mx-auto mb-3 text-gray-600" />
                <p className="text-sm text-gray-400">Search for characters, locations, items, and lore</p>
                <p className="text-xs text-gray-600 mt-2">Use ↑↓ to navigate • Enter to select • Esc to close</p>
              </div>
            ) : null}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

