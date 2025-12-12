/**
 * AI Panel Component
 * Handles AI generation, rewriting, and analysis operations
 */

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Play,
  Square,
  Check,
  AlertCircle,
  Loader2,
  Clock,
  ChevronDown,
  Copy,
  Download,
} from 'lucide-react'

interface GenerationJob {
  id: string
  type: 'generation' | 'rewrite' | 'analysis'
  status: 'pending' | 'running' | 'complete' | 'error' | 'cancelled'
  projectId: string
  sceneId: string
  templateId?: string
  userPrompt?: string
  temperature?: number
  maxTokens?: number
  startedAt?: string
  completedAt?: string
  output?: string
  error?: string
  tokenCount?: number
}

interface AIGenerationState {
  operation: 'generation' | 'rewrite' | 'analysis'
  userPrompt: string
  temperature: number
  maxTokens: number
  activeJobId: string | null
  isGenerating: boolean
  currentOutput: string
  history: GenerationJob[]
  selectedHistoryItem: GenerationJob | null
  showHistory: boolean
}

export default function AIPanel() {
  const [state, setState] = useState<AIGenerationState>({
    operation: 'generation',
    userPrompt: '',
    temperature: 0.7,
    maxTokens: 2000,
    activeJobId: null,
    isGenerating: false,
    currentOutput: '',
    history: [],
    selectedHistoryItem: null,
    showHistory: false,
  })

  const [contextManagerState, setContextManagerState] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  // Check if Context Manager API is available
  // Cast to any to bypass TypeScript server caching issues
  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  // Load Context Manager state
  useEffect(() => {
    if (!contextManagerApi) return
    
    loadContextManagerState()

    const unsubStateUpdate = contextManagerApi.onStateUpdate((newState: any) => {
      setContextManagerState(newState)
      if (newState.currentSceneId) {
        loadHistory(newState.currentSceneId)
      }
    })

    return () => {
      unsubStateUpdate?.()
    }
  }, [contextManagerApi])

  // Listen for generation events
  useEffect(() => {
    if (!contextManagerApi) return

    const unsubProgress = contextManagerApi.onGenerationProgress((data: any) => {
      if (data.jobId === state.activeJobId) {
        setState(prev => ({
          ...prev,
          currentOutput: prev.currentOutput + (data.chunk || ''),
        }))
      }
    })

    const unsubComplete = contextManagerApi.onGenerationComplete((data: any) => {
      if (data.jobId === state.activeJobId) {
        setState(prev => ({
          ...prev,
          isGenerating: false,
          currentOutput: data.output,
        }))
        loadHistory(contextManagerState?.currentSceneId)
      }
    })

    const unsubError = contextManagerApi.onGenerationError((data: any) => {
      if (data.jobId === state.activeJobId) {
        setState(prev => ({
          ...prev,
          isGenerating: false,
        }))
        setError(data.error)
      }
    })

    return () => {
      unsubProgress?.()
      unsubComplete?.()
      unsubError?.()
    }
  }, [contextManagerApi, state.activeJobId, contextManagerState?.currentSceneId])

  const loadContextManagerState = async () => {
    if (!contextManagerApi) return
    try {
      const result = await contextManagerApi.getState()
      setContextManagerState(result)
      if (result?.currentSceneId) {
        loadHistory(result.currentSceneId)
      }
    } catch (err) {
      console.error('Failed to load context manager state:', err)
    }
  }

  const loadHistory = async (sceneId: string) => {
    if (!contextManagerApi || !sceneId) return
    try {
      const history = await contextManagerApi.getHistory(sceneId)
      setState(prev => ({ ...prev, history: history || [] }))
    } catch (err) {
      console.error('Failed to load history:', err)
    }
  }

  const handleGenerate = async () => {
    if (!contextManagerApi) return
    if (!contextManagerState?.currentProjectId || !contextManagerState?.currentSceneId) {
      setError('No project or scene selected')
      return
    }

    setError(null)
    setState(prev => ({ ...prev, isGenerating: true, currentOutput: '' }))

    try {
      const result = await contextManagerApi.generate({
        projectId: contextManagerState.currentProjectId,
        sceneId: contextManagerState.currentSceneId,
        type: state.operation,
        templateId: contextManagerState.selectedTemplateId,
        userPrompt: state.userPrompt || undefined,
        temperature: state.temperature,
        maxTokens: state.maxTokens,
      })

      if (result.success) {
        setState(prev => ({ ...prev, activeJobId: result.jobId }))
      } else {
        throw new Error(result.error || 'Failed to start generation')
      }
    } catch (err) {
      setError(String(err))
      setState(prev => ({ ...prev, isGenerating: false }))
    }
  }

  const handleCancel = async () => {
    if (!contextManagerApi || !state.activeJobId) return

    try {
      await contextManagerApi.cancelGeneration(state.activeJobId)
      setState(prev => ({ ...prev, isGenerating: false, activeJobId: null }))
    } catch (err) {
      setError(String(err))
    }
  }

  const handleApplyToScene = async () => {
    if (!contextManagerApi || !state.currentOutput || !contextManagerState?.currentSceneId) return

    try {
      await contextManagerApi.applyOutput({
        sceneId: contextManagerState.currentSceneId,
        output: state.currentOutput,
      })
    } catch (err) {
      setError(String(err))
    }
  }

  const handleSelectHistory = (job: GenerationJob) => {
    setState(prev => ({
      ...prev,
      selectedHistoryItem: job,
      currentOutput: job.output || '',
      showHistory: false,
    }))
  }

  const handleCopyOutput = () => {
    if (state.currentOutput) {
      navigator.clipboard.writeText(state.currentOutput)
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-zinc-950">
      {/* Header */}
      <div className="h-12 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between px-4">
        <h2 className="text-sm font-medium text-zinc-100">AI Operations</h2>
        {state.history.length > 0 && (
          <button
            onClick={() => setState(prev => ({ ...prev, showHistory: !prev.showHistory }))}
            className="px-2 py-1 text-xs text-zinc-400 hover:text-zinc-100 flex items-center gap-1 transition-colors"
          >
            <Clock className="w-3 h-3" />
            History ({state.history.length})
            <ChevronDown className={`w-3 h-3 transition-transform ${state.showHistory ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* Operation Selector */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-zinc-400 uppercase">Operation</label>
          <div className="flex gap-2">
            {(['generation', 'rewrite', 'analysis'] as const).map((op) => (
              <button
                key={op}
                onClick={() => setState(prev => ({ ...prev, operation: op }))}
                className={`
                  flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${state.operation === op
                    ? 'bg-yellow-500/20 text-yellow-400 border-2 border-yellow-500/30'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 border-2 border-transparent'
                  }
                `}
              >
                {op.charAt(0).toUpperCase() + op.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-400">Temperature</label>
              <span className="text-xs text-zinc-500">{state.temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={state.temperature}
              onChange={(e) => setState(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Max Tokens</label>
            <input
              type="number"
              min="100"
              max="8000"
              step="100"
              value={state.maxTokens}
              onChange={(e) => setState(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 focus:outline-none focus:border-yellow-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400">Additional Prompt (Optional)</label>
            <textarea
              value={state.userPrompt}
              onChange={(e) => setState(prev => ({ ...prev, userPrompt: e.target.value }))}
              placeholder="Add custom instructions to augment the template..."
              rows={3}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-yellow-500 resize-none"
            />
          </div>
        </div>

        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-400">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Output Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-400 uppercase">Output</label>
            {state.currentOutput && (
              <div className="flex gap-1">
                <button
                  onClick={handleCopyOutput}
                  className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors"
                  title="Copy output"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
          <div className="relative min-h-[300px] bg-zinc-900 border border-zinc-800 rounded-lg p-4 overflow-auto">
            {state.isGenerating ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-yellow-400 text-sm mb-3">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </div>
                <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">
                  {state.currentOutput}
                  <span className="inline-block w-2 h-4 bg-yellow-500 animate-pulse ml-1" />
                </pre>
              </div>
            ) : state.currentOutput ? (
              <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">
                {state.currentOutput}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-zinc-600">
                <Sparkles className="w-8 h-8 mb-2" />
                <p className="text-xs">No output yet</p>
              </div>
            )}
          </div>
        </div>

        {/* History Dropdown */}
        <AnimatePresence>
          {state.showHistory && state.history.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              <label className="text-xs font-medium text-zinc-400 uppercase">Recent Generations</label>
              <div className="space-y-1 max-h-48 overflow-auto">
                {state.history.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => handleSelectHistory(job)}
                    className="w-full text-left p-2 bg-zinc-800/50 hover:bg-zinc-800 rounded border border-zinc-700 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-zinc-300 capitalize">{job.type}</span>
                      <span className="text-xs text-zinc-500">
                        {job.completedAt ? new Date(job.completedAt).toLocaleTimeString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 line-clamp-2">
                      {job.output?.slice(0, 100)}...
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
          {state.isGenerating ? (
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Square className="w-4 h-4" />
              Cancel
            </button>
          ) : (
            <>
              {state.currentOutput && (
                <button
                  onClick={handleApplyToScene}
                  className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Apply to Scene
                </button>
              )}
              <button
                onClick={handleGenerate}
                disabled={!contextManagerState?.currentProjectId || !contextManagerState?.currentSceneId}
                className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-zinc-800 disabled:text-zinc-600 text-black rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                Generate
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
