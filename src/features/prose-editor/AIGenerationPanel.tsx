/**
 * AI Generation Panel
 * 
 * Redesigned UI for generating prose with AI assistance
 * Features: Tab-based interface, context preview, sleek Obsidian & Gold design
 */

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, X, AlertCircle, CheckCircle, Loader2, StopCircle, RefreshCw, Settings, FileText, Wand2 } from 'lucide-react'
import { ContextBuilder } from './ContextBuilder'
import { useProjectStore } from '../../stores/project'

interface AIGenerationPanelProps {
  sceneId: string
  sceneBeat?: string
  onInsertProse: (prose: string) => void
  onClose: () => void
}

interface GenerationProgress {
  status: 'building-context' | 'searching-lore' | 'generating' | 'complete' | 'error' | 'cancelled'
  message?: string
  chunk?: string
  totalTokens?: number
  error?: string
  sceneId?: string
}

type TabType = 'settings' | 'context' | 'output'

export function AIGenerationPanel({ sceneId, sceneBeat, onInsertProse, onClose }: AIGenerationPanelProps) {
  const { filePath } = useProjectStore()
  const projectId = filePath || ''
  const [activeTab, setActiveTab] = useState<TabType>('settings')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState<GenerationProgress | null>(null)
  const [generatedText, setGeneratedText] = useState('')
  const [userPrompt, setUserPrompt] = useState('')
  const [temperature, setTemperature] = useState(0.8)
  const [error, setError] = useState<string | null>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  
  // Listen for generation progress
  useEffect(() => {
    const unsubscribe = (window as any).ghostwriter?.ai.onGenerationProgress((progressData: GenerationProgress) => {
      if (progressData.sceneId !== sceneId) return
      
      setProgress(progressData)
      
      if (progressData.status === 'generating' && progressData.chunk) {
        setGeneratedText((prev) => prev + progressData.chunk)
        setActiveTab('output') // Auto-switch to output tab
        // Auto-scroll to bottom
        setTimeout(() => {
          if (progressRef.current) {
            progressRef.current.scrollTop = progressRef.current.scrollHeight
          }
        }, 0)
      }
      
      if (progressData.status === 'error') {
        setError(progressData.error || 'Unknown error')
        setIsGenerating(false)
      }
      
      if (progressData.status === 'complete') {
        setIsGenerating(false)
      }
      
      if (progressData.status === 'cancelled') {
        setIsGenerating(false)
      }
    })
    
    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])
  
  const handleGenerate = async () => {
    setIsGenerating(true)
    setGeneratedText('')
    setError(null)
    setProgress(null)
    
    try {
      const projectStore = (window as any).ghostwriter?._projectStore
      const projectId = projectStore?.getState?.().currentProject?.manifest?.id
      
      if (!projectId) {
        throw new Error('No project loaded')
      }
      
      const result = await (window as any).ghostwriter?.ai.generateProse({
        projectId,
        sceneId,
        beat: sceneBeat,
        userPrompt: userPrompt || undefined,
        temperature,
        maxTokens: 2000,
      })
      
      if (!result.success) {
        setError(result.error || 'Generation failed')
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
      setIsGenerating(false)
    }
  }
  
  const handleCancel = async () => {
    try {
      await (window as any).ghostwriter?.ai.cancelGeneration(sceneId)
      setIsGenerating(false)
      setProgress({ status: 'cancelled', message: 'Generation cancelled' })
    } catch (err: any) {
      console.error('Failed to cancel:', err)
    }
  }
  
  const handleInsert = () => {
    if (generatedText) {
      onInsertProse(generatedText)
      onClose()
    }
  }
  
  const handleRegenerate = () => {
    handleGenerate()
  }
  
  const tabs = [
    { id: 'settings' as TabType, label: 'Settings', icon: Settings },
    { id: 'context' as TabType, label: 'Context', icon: FileText },
    { id: 'output' as TabType, label: 'Output', icon: Wand2 },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-9999 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      
      {/* Panel */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[85vh] flex flex-col glass-panel m-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-amber-500/20 to-amber-600/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">AI Prose Generation</h2>
              <p className="text-sm text-slate-400">Generate compelling prose for your scene</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-3 border-b-2 transition-colors relative
                  ${isActive
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full overflow-y-auto p-6 space-y-6"
              >
                {/* Scene Beat */}
                {sceneBeat && (
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Scene Synopsis
                    </label>
                    <div className="glass-panel p-4 bg-slate-900/30">
                      <p className="text-slate-300 text-sm">{sceneBeat}</p>
                    </div>
                  </div>
                )}

                {/* Custom Prompt */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Additional Instructions (Optional)
                  </label>
                  <textarea
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                    placeholder="Add specific instructions, tone, or style guidance..."
                    className="w-full h-32 px-4 py-3 bg-slate-900/50 border border-white/10 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400/50 resize-none"
                  />
                </div>

                {/* Temperature */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Creativity Level: {temperature.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>More Focused</span>
                    <span>More Creative</span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'context' && (
              <motion.div
                key="context"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full overflow-y-auto"
              >
                <ContextBuilder
                  projectId={projectId}
                  sceneId={sceneId}
                  beat={sceneBeat}
                />
              </motion.div>
            )}

            {activeTab === 'output' && (
              <motion.div
                key="output"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="h-full flex flex-col"
              >
                {/* Status Messages */}
                {progress && (
                  <div className="px-6 py-4 border-b border-white/10">
                    {progress.status === 'building-context' && (
                      <div className="flex items-center gap-3 text-slate-300">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                        <span className="text-sm">Building context...</span>
                      </div>
                    )}
                    {progress.status === 'searching-lore' && (
                      <div className="flex items-center gap-3 text-slate-300">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                        <span className="text-sm">Searching relevant lore...</span>
                      </div>
                    )}
                    {progress.status === 'generating' && (
                      <div className="flex items-center gap-3 text-slate-300">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                        <span className="text-sm">Generating prose...</span>
                      </div>
                    )}
                    {progress.status === 'complete' && (
                      <div className="flex items-center gap-3 text-green-400">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Generation complete!</span>
                      </div>
                    )}
                    {progress.status === 'error' && error && (
                      <div className="flex items-center gap-3 text-red-400">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm">{error}</span>
                      </div>
                    )}
                    {progress.status === 'cancelled' && (
                      <div className="flex items-center gap-3 text-slate-400">
                        <StopCircle className="w-4 h-4" />
                        <span className="text-sm">Generation cancelled</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Generated Text */}
                <div ref={progressRef} className="flex-1 overflow-y-auto p-6">
                  {generatedText ? (
                    <div className="prose prose-invert max-w-none">
                      <div
                        dangerouslySetInnerHTML={{ __html: generatedText }}
                        className="text-slate-200 leading-relaxed"
                      />
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                      <div className="text-center">
                        <Wand2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>Generated prose will appear here</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 border-t border-white/10">
          <div className="flex gap-3">
            {generatedText && !isGenerating && (
              <>
                <button
                  onClick={handleRegenerate}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg transition-colors flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </button>
                <button
                  onClick={handleInsert}
                  className="px-4 py-2 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg transition-colors flex items-center gap-2 font-medium"
                >
                  <CheckCircle className="w-4 h-4" />
                  Insert into Editor
                </button>
              </>
            )}
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-lg transition-colors"
            >
              Close
            </button>
            {!isGenerating ? (
              <button
                onClick={handleGenerate}
                disabled={!filePath}
                className="px-6 py-2 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg transition-colors flex items-center gap-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                Generate
              </button>
            ) : (
              <button
                onClick={handleCancel}
                className="px-6 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors flex items-center gap-2 font-medium"
              >
                <StopCircle className="w-4 h-4" />
                Cancel
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
