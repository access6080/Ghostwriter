/**
 * AI Generation Panel
 * 
 * UI for generating prose with AI assistance
 * Integrated into the Scene Editor
 */

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, X, AlertCircle, CheckCircle, Loader2, StopCircle, RefreshCw } from 'lucide-react'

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
}

export function AIGenerationPanel({ sceneId, sceneBeat, onInsertProse, onClose }: AIGenerationPanelProps) {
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
      setProgress(progressData)
      
      if (progressData.status === 'generating' && progressData.chunk) {
        setGeneratedText((prev) => prev + progressData.chunk)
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
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="glass-panel w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-obsidian-700">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-gold-400" />
            <div>
              <h2 className="text-xl font-semibold text-white">AI Prose Generation</h2>
              <p className="text-sm text-obsidian-400">Generate compelling prose for this scene</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-obsidian-800 rounded-lg transition-colors"
            disabled={isGenerating}
          >
            <X className="w-5 h-5 text-obsidian-400" />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Scene Beat */}
          {sceneBeat && (
            <div className="p-4 bg-obsidian-900/50 border border-obsidian-700 rounded-lg">
              <p className="text-sm font-medium text-obsidian-400 mb-1">Scene Beat</p>
              <p className="text-white">{sceneBeat}</p>
            </div>
          )}
          
          {/* Custom Prompt */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-obsidian-300">
              Additional Instructions (Optional)
            </label>
            <textarea
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="Add specific directions for the AI (e.g., 'Focus on dialogue', 'Include action sequence')..."
              className="w-full px-4 py-3 bg-obsidian-900 border border-obsidian-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 resize-none"
              rows={3}
              disabled={isGenerating}
            />
          </div>
          
          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-obsidian-300">
                Creativity
              </label>
              <span className="text-sm text-gold-400">{temperature.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full"
              disabled={isGenerating}
            />
            <div className="flex justify-between text-xs text-obsidian-500">
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>
          
          {/* Progress Status */}
          {progress && (
            <div className={`p-4 rounded-lg border flex items-center gap-3 ${
              progress.status === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
              progress.status === 'complete' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
              progress.status === 'cancelled' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
              'bg-blue-500/10 border-blue-500/20 text-blue-400'
            }`}>
              {progress.status === 'generating' && <Loader2 className="w-5 h-5 animate-spin" />}
              {progress.status === 'error' && <AlertCircle className="w-5 h-5" />}
              {progress.status === 'complete' && <CheckCircle className="w-5 h-5" />}
              <div className="flex-1">
                <p className="font-medium">{progress.message || progress.status}</p>
                {progress.totalTokens && (
                  <p className="text-xs opacity-75 mt-1">{progress.totalTokens} tokens</p>
                )}
              </div>
            </div>
          )}
          
          {/* Error Display */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Generation Failed</p>
                <p className="text-sm opacity-90 mt-1">{error}</p>
              </div>
            </div>
          )}
          
          {/* Generated Text */}
          {generatedText && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-obsidian-300">
                Generated Prose
              </label>
              <div
                ref={progressRef}
                className="p-4 bg-obsidian-900/50 border border-obsidian-700 rounded-lg max-h-96 overflow-y-auto prose prose-invert prose-sm max-w-none"
              >
                <p className="text-white whitespace-pre-wrap">{generatedText}</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer Actions */}
        <div className="flex items-center justify-between p-6 border-t border-obsidian-700">
          <div className="flex gap-2">
            {generatedText && !isGenerating && (
              <button
                onClick={handleRegenerate}
                className="px-4 py-2 bg-obsidian-800 text-obsidian-300 rounded-lg hover:bg-obsidian-700 transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </button>
            )}
          </div>
          <div className="flex gap-3">
            {isGenerating ? (
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-2"
              >
                <StopCircle className="w-4 h-4" />
                Cancel
              </button>
            ) : generatedText ? (
              <>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-obsidian-800 text-obsidian-300 rounded-lg hover:bg-obsidian-700 transition-colors"
                >
                  Discard
                </button>
                <button
                  onClick={handleInsert}
                  className="px-4 py-2 bg-gold-500/20 text-gold-400 rounded-lg hover:bg-gold-500/30 transition-colors flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Insert Into Scene
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-obsidian-800 text-obsidian-300 rounded-lg hover:bg-obsidian-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  className="px-4 py-2 bg-gold-500/20 text-gold-400 rounded-lg hover:bg-gold-500/30 transition-colors flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
