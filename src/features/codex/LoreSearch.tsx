import { useState, useEffect, useCallback } from 'react'
import { Search, Loader2, X, Database } from 'lucide-react'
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
  const [showStats, setShowStats] = useState(false)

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
    <div className="flex flex-col h-full">
      {/* Search Header */}
      <div className="p-4 border-b border-gray-700 space-y-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your lore..."
            className="w-full pl-10 pr-10 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          {query && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {loading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
            </div>
          )}
        </div>

        {/* Type Filter */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1 rounded text-xs ${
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
              className={`px-3 py-1 rounded text-xs capitalize ${
                selectedType === type
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {type} ({stats?.byType[type] || 0})
            </button>
          ))}
        </div>

        {/* Index Stats Toggle */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowStats(!showStats)}
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-white"
          >
            <Database className="w-3 h-3" />
            {showStats ? 'Hide' : 'Show'} Index Stats
          </button>
          <button
            onClick={rebuildIndex}
            disabled={loading}
            className="text-xs text-purple-400 hover:text-purple-300 disabled:opacity-50"
          >
            Rebuild Index
          </button>
        </div>

        {/* Stats Display */}
        {showStats && stats && (
          <div className="p-3 bg-gray-800 rounded-lg text-xs space-y-1">
            <div className="text-gray-400">
              Total Entries: <span className="text-white">{stats.totalEntries}</span>
            </div>
            {Object.entries(stats.byType).map(([type, count]) => (
              <div key={type} className="text-gray-400 capitalize">
                {type}: <span className="text-white">{count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-900/20 border-b border-red-800 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {!query && (
          <div className="p-8 text-center text-gray-500 text-sm">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Enter a search query to find entities in your codex</p>
            <p className="mt-2 text-xs">Powered by semantic vector search</p>
          </div>
        )}

        {query && results.length === 0 && !loading && (
          <div className="p-8 text-center text-gray-500 text-sm">
            <p>No results found for "{query}"</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="divide-y divide-gray-700">
            {results.map((result) => (
              <button
                key={result.entityId}
                onClick={() => handleSelectResult(result)}
                className="w-full p-4 text-left hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-white">{result.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300 capitalize">
                      {result.type}
                    </span>
                  </div>
                  <div className="text-xs text-purple-400">
                    {Math.round(result.score * 100)}% match
                  </div>
                </div>

                {result.aliases && result.aliases.length > 0 && (
                  <div className="text-xs text-gray-400 mb-2">
                    aka: {result.aliases.join(', ')}
                  </div>
                )}

                <p className="text-sm text-gray-400 line-clamp-2">{result.description}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
