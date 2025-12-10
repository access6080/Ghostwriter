import { useState, useEffect, useCallback } from 'react'
import { Search, Loader2, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { useProjectStore } from '../../stores/project'

interface SearchResult {
  entityId: string
  name: string
  type: string
  description: string
  score: number
  aliases?: string[]
}

interface IndexStats {
  totalEntries: number
  byType: Record<string, number>
}

export function LoreSearch() {
  const { currentProject, filePath } = useProjectStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<string>('all')
  const [stats, setStats] = useState<IndexStats | null>(null)

  const performSearch = useCallback(async () => {
    if (!filePath || !query.trim()) return

    setLoading(true)
    setError(null)

    try {
      const response = await window.ghostwriter.ai.searchLore(
        filePath,
        query,
        20,
        selectedType === 'all' ? undefined : selectedType
      )

      if (response.success && response.results) {
        setResults(response.results)
      } else {
        setError(response.error || 'Search failed')
        setResults([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search error')
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [filePath, query, selectedType])

  const loadStats = useCallback(async () => {
    if (!filePath) return

    try {
      const response = await window.ghostwriter.ai.getIndexStats(filePath)
      if (response.success && response.stats) {
        setStats(response.stats)
      }
    } catch (err) {
      console.error('Failed to load index stats:', err)
    }
  }, [filePath])

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const timeoutId = setTimeout(async () => {
      performSearch()
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [query, selectedType, filePath, performSearch])

  // Load index stats on mount
  useEffect(() => {
    loadStats()
  }, [filePath, loadStats])

  const rebuildIndex = async () => {
    if (!filePath || !currentProject?.codex) return

    setLoading(true)
    setError(null)

    try {
      // Convert codex to flat array of entries
      const entries = Object.values(currentProject.codex.entities).flat()

      const response = await window.ghostwriter.ai.rebuildIndex(filePath, entries)

      if (response.success) {
        await loadStats()
        setError(null)
      } else {
        setError(response.error || 'Rebuild failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rebuild error')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectResult = (result: SearchResult) => {
    // Navigate to the entity in the codex
    // This would integrate with your existing codex navigation
    console.log('Selected entity:', result.entityId)
  }

  const clearSearch = () => {
    setQuery('')
    setResults([])
    setError(null)
  }

  const entityTypes = stats?.byType ? Object.keys(stats.byType) : []

  return (
    <div className="flex flex-col">
      {/* Compact Search Header */}
      <div className="p-3 space-y-2 bg-gray-850">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your lore..."
            className="w-full pl-9 pr-9 py-1.5 bg-gray-800 border border-gray-700 rounded text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
          />
          {query && (
            <button
              onClick={clearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {loading && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-500" />
            </div>
          )}
        </div>

        {/* Compact Type Filter */}
        {entityTypes.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-2 py-0.5 rounded text-xs ${
                selectedType === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              All
            </button>
            {entityTypes.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-2 py-0.5 rounded text-xs capitalize ${
                  selectedType === type
                    ? 'bg-gold/30 text-white border border-gold/50'
                    : 'bg-gray-800 text-gray-400 hover:text-gold'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        {/* Compact Stats & Rebuild */}
        {stats && (
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{stats.totalEntries} entries indexed</span>
            <button
              onClick={rebuildIndex}
              disabled={loading}
              className="text-gold hover:text-gold/80 disabled:opacity-50"
            >
              Rebuild
            </button>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="px-3 py-2 bg-red-900/20 border-y border-red-800 text-red-400 text-xs">
          {error}
        </div>
      )}

      {/* Compact Results */}
      <div className="max-h-64 overflow-y-auto">
        {!query && (
          <div className="p-6 text-center text-gray-500 text-xs">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Search entities by name or description</p>
          </div>
        )}

        {query && results.length === 0 && !loading && (
          <div className="p-6 text-center text-gray-500 text-xs">
            <p>No results for "{query}"</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="divide-y divide-gray-800">
            {results.map((result, index) => (
              <motion.button
                key={result.entityId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05, duration: 0.2 }}
                onClick={() => handleSelectResult(result)}
                className="w-full p-2.5 text-left hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-xs font-medium text-white truncate">{result.name}</h3>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-300 capitalize shrink-0">
                      {result.type}
                    </span>
                  </div>
                  <div className="text-xs text-gold shrink-0">
                    {Math.round(result.score * 100)}%
                  </div>
                </div>

                {result.aliases && result.aliases.length > 0 && (
                  <div className="text-xs text-gray-500 mb-1 truncate">
                    aka: {result.aliases.join(', ')}
                  </div>
                )}

                <p className="text-xs text-gray-400 line-clamp-2">{result.description}</p>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
