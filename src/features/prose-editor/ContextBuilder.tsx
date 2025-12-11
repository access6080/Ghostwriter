import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Book, Users, Sparkles, FileText, ChevronDown, ChevronRight } from 'lucide-react'

interface SceneContext {
  sceneId: string
  sceneName: string
  sceneOrder: number
  beat?: string
  entityStates: Record<string, unknown>
  relevantLore: Array<{
    entity: {
      id: string
      name: string
      type: string
      description?: string
    }
    relevance: number
  }>
  previousScenes: Array<{
    id: string
    name: string
    prose: string
    wordCount: number
  }>
  totalScenes: number
  actName?: string
  chapterName?: string
  bookName?: string
}

interface ContextBuilderProps {
  projectId: string
  sceneId: string
  beat?: string
}

interface ContextConfig {
  includeHierarchy: boolean
  includeBeat: boolean
  includeEntityStates: boolean
  includeLore: boolean
  includePreviousScenes: boolean
  customPrompt?: string
}

export function ContextBuilder({ projectId, sceneId, beat }: ContextBuilderProps) {
  const [context, setContext] = useState<SceneContext | null>(null)
  const [formattedPrompt, setFormattedPrompt] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Context toggles
  const [config, setConfig] = useState<ContextConfig>({
    includeHierarchy: true,
    includeBeat: true,
    includeEntityStates: true,
    includeLore: true,
    includePreviousScenes: true,
  })
  
  // Expanded sections
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['hierarchy', 'beat', 'entities', 'lore', 'previous'])
  )

  // Load context preview
  const loadContextPreview = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await window.ghostwriter.ai.getContextPreview({
        projectId,
        sceneId,
        beat,
      })
      
      if (result.success) {
        setContext(result.context)
        setFormattedPrompt(result.formattedPrompt)
      } else {
        setError(result.error || 'Failed to load context')
      }
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [projectId, sceneId, beat])
  
  // Load context on mount and when dependencies change
  useEffect(() => {
    loadContextPreview()
  }, [loadContextPreview])

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(section)) {
      newExpanded.delete(section)
    } else {
      newExpanded.add(section)
    }
    setExpandedSections(newExpanded)
  }

  const toggleConfig = (key: keyof ContextConfig) => {
    setConfig(prev => ({ ...prev, [key]: !prev[key] }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-slate-400 flex items-center gap-2">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>Loading context...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="glass-panel p-4 border-red-500/30 bg-red-950/20">
          <p className="text-red-400">Error: {error}</p>
        </div>
      </div>
    )
  }

  if (!context) {
    return (
      <div className="p-8">
        <div className="glass-panel p-4">
          <p className="text-slate-400">No context available</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 p-6">
      {/* Hierarchy Section */}
      <div className="glass-panel">
        <button
          onClick={() => toggleSection('hierarchy')}
          className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggleConfig('includeHierarchy')
              }}
              className="text-amber-400 hover:text-amber-300"
            >
              {config.includeHierarchy ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
            <Book className="w-5 h-5 text-slate-400" />
            <span className="font-medium text-slate-200">Scene Hierarchy</span>
          </div>
          {expandedSections.has('hierarchy') ? (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronRight className="w-5 h-5 text-slate-400" />
          )}
        </button>
        
        <AnimatePresence>
          {expandedSections.has('hierarchy') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-2 text-sm">
                {context.bookName && (
                  <div className="flex gap-2 text-slate-400">
                    <span className="text-slate-500">Book:</span>
                    <span className="text-slate-300">{context.bookName}</span>
                  </div>
                )}
                {context.actName && (
                  <div className="flex gap-2 text-slate-400">
                    <span className="text-slate-500">Act:</span>
                    <span className="text-slate-300">{context.actName}</span>
                  </div>
                )}
                {context.chapterName && (
                  <div className="flex gap-2 text-slate-400">
                    <span className="text-slate-500">Chapter:</span>
                    <span className="text-slate-300">{context.chapterName}</span>
                  </div>
                )}
                <div className="flex gap-2 text-slate-400">
                  <span className="text-slate-500">Scene:</span>
                  <span className="text-slate-300">
                    {context.sceneName} (Scene {context.sceneOrder} of {context.totalScenes})
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Beat Section */}
      {context.beat && (
        <div className="glass-panel">
          <button
            onClick={() => toggleSection('beat')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleConfig('includeBeat')
                }}
                className="text-amber-400 hover:text-amber-300"
              >
                {config.includeBeat ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
              <Sparkles className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-slate-200">Scene Synopsis</span>
            </div>
            {expandedSections.has('beat') ? (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-400" />
            )}
          </button>
          
          <AnimatePresence>
            {expandedSections.has('beat') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4">
                  <p className="text-sm text-slate-300">{context.beat}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Entity States Section */}
      {Object.keys(context.entityStates).length > 0 && (
        <div className="glass-panel">
          <button
            onClick={() => toggleSection('entities')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleConfig('includeEntityStates')
                }}
                className="text-amber-400 hover:text-amber-300"
              >
                {config.includeEntityStates ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
              <Users className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-slate-200">
                Entity States ({Object.keys(context.entityStates).length})
              </span>
            </div>
            {expandedSections.has('entities') ? (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-400" />
            )}
          </button>
          
          <AnimatePresence>
            {expandedSections.has('entities') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3">
                  {Object.entries(context.entityStates).map(([entityId, state]) => (
                    <div key={entityId} className="text-sm">
                      <div className="text-amber-400 font-medium">{entityId}</div>
                      <pre className="mt-1 text-slate-400 text-xs overflow-x-auto">
                        {JSON.stringify(state, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Relevant Lore Section */}
      {context.relevantLore.length > 0 && (
        <div className="glass-panel">
          <button
            onClick={() => toggleSection('lore')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleConfig('includeLore')
                }}
                className="text-amber-400 hover:text-amber-300"
              >
                {config.includeLore ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
              <FileText className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-slate-200">
                Relevant Lore ({context.relevantLore.length})
              </span>
            </div>
            {expandedSections.has('lore') ? (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-400" />
            )}
          </button>
          
          <AnimatePresence>
            {expandedSections.has('lore') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3">
                  {context.relevantLore.map(({ entity, relevance }) => (
                    <div key={entity.id} className="text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-amber-400 font-medium">{entity.name}</span>
                        <span className="text-xs text-slate-500">
                          {Math.round(relevance * 100)}% relevant
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{entity.type}</div>
                      {entity.description && (
                        <p className="text-slate-400 mt-1">{entity.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Previous Scenes Section */}
      {context.previousScenes.length > 0 && (
        <div className="glass-panel">
          <button
            onClick={() => toggleSection('previous')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleConfig('includePreviousScenes')
                }}
                className="text-amber-400 hover:text-amber-300"
              >
                {config.includePreviousScenes ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
              <FileText className="w-5 h-5 text-slate-400" />
              <span className="font-medium text-slate-200">
                Previous Scenes ({context.previousScenes.length})
              </span>
            </div>
            {expandedSections.has('previous') ? (
              <ChevronDown className="w-5 h-5 text-slate-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-400" />
            )}
          </button>
          
          <AnimatePresence>
            {expandedSections.has('previous') && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3">
                  {context.previousScenes.map((scene) => {
                    const preview = scene.prose.substring(0, 200).replace(/<[^>]*>/g, '')
                    return (
                      <div key={scene.id} className="text-sm">
                        <div className="text-amber-400 font-medium">{scene.name}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          {scene.wordCount} words
                        </div>
                        <p className="text-slate-400 mt-1 line-clamp-3">
                          {preview}...
                        </p>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Final Prompt Preview */}
      <div className="glass-panel">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="font-medium text-slate-200">Final Prompt</span>
          </div>
          <div className="bg-slate-950/50 rounded-lg p-4 max-h-96 overflow-y-auto">
            <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono">
              {formattedPrompt}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
