/**
 * AI Output Editor
 * Real-time streaming AI generation output with TipTap editor
 * Supports editing, rewriting, and analyzing generated content
 */

import { useEffect, useState, useCallback } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import { 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  RotateCw, 
  FileSearch,
  Loader2,
  Clock,
  Type,
  Zap
} from 'lucide-react'

interface AIOutputEditorProps {
  jobId: string
  sceneId: string
  sceneName?: string
  promptUsed: string
  temperature: number
  onApplyToScene?: (output: string) => void
  onRewrite?: (instructions: string) => void
  onAnalyze?: () => void
}

type GenerationMode = 'generating' | 'complete' | 'error'

export function AIOutputEditor({
  jobId,
  sceneId,
  sceneName,
  promptUsed,
  temperature,
  onApplyToScene,
  onRewrite,
  onAnalyze,
}: AIOutputEditorProps) {
  const [mode, setMode] = useState<GenerationMode>('generating')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [stats, setStats] = useState({
    startTime: Date.now(),
    endTime: null as number | null,
    tokenCount: 0,
    wordCount: 0,
  })

  // Get Context Manager API
  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  // TipTap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'AI-generated content will appear here...',
      }),
      CharacterCount,
    ],
    content: output,
    editable: mode === 'complete',
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[400px] px-4 py-3',
      },
    },
  })

  // Update editor when output changes
  useEffect(() => {
    if (editor && output) {
      editor.commands.setContent(output)
    }
  }, [output, editor])

  // Update editor editability based on mode
  useEffect(() => {
    if (editor) {
      editor.setEditable(mode === 'complete')
    }
  }, [mode, editor])

  // Listen for generation events
  useEffect(() => {
    if (!contextManagerApi) return

    const unsubProgress = contextManagerApi.onGenerationProgress((data: any) => {
      if (data.jobId === jobId) {
        setOutput((prev) => prev + (data.chunk || ''))
        
        // Update stats
        setStats((prev) => ({
          ...prev,
          wordCount: (prev.wordCount || 0) + (data.chunk?.split(/\s+/).length || 0),
        }))
      }
    })

    const unsubComplete = contextManagerApi.onGenerationComplete((data: any) => {
      if (data.jobId === jobId) {
        setMode('complete')
        setOutput(data.output)
        setStats((prev) => ({
          ...prev,
          endTime: Date.now(),
          wordCount: data.output.split(/\s+/).filter(Boolean).length,
          tokenCount: Math.ceil(data.output.length / 4),
        }))
      }
    })

    const unsubError = contextManagerApi.onGenerationError((data: any) => {
      if (data.jobId === jobId) {
        setMode('error')
        setError(data.error)
      }
    })

    return () => {
      unsubProgress?.()
      unsubComplete?.()
      unsubError?.()
    }
  }, [contextManagerApi, jobId])

  const handleCopy = useCallback(() => {
    const textToCopy = editor?.getText() || output
    navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [editor, output])

  const handleApply = useCallback(() => {
    const textToApply = editor?.getText() || output
    onApplyToScene?.(textToApply)
  }, [editor, output, onApplyToScene])

  const handleDownload = useCallback(() => {
    const textToDownload = editor?.getText() || output
    const blob = new Blob([textToDownload], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ai-output-${sceneId}-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [editor, output, sceneId])

  const duration = stats.endTime 
    ? ((stats.endTime - stats.startTime) / 1000).toFixed(1)
    : ((Date.now() - stats.startTime) / 1000).toFixed(1)

  return (
    <div className="h-full flex flex-col bg-zinc-900">
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">AI Output</h2>
              {sceneName && (
                <p className="text-sm text-zinc-500">Scene: {sceneName}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {mode === 'generating' && (
              <div className="flex items-center gap-2 text-yellow-400 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </div>
            )}
            {mode === 'complete' && (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <Check className="w-4 h-4" />
                <span>Complete</span>
              </div>
            )}
            {mode === 'error' && (
              <div className="flex items-center gap-2 text-red-400 text-sm">
                <span>Error</span>
              </div>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{duration}s</span>
          </div>
          <div className="flex items-center gap-1">
            <Type className="w-3 h-3" />
            <span>{stats.wordCount} words</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            <span>~{stats.tokenCount} tokens</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Temp: {temperature}</span>
          </div>
        </div>
      </div>

      {/* Toolbar (shown when complete) */}
      {mode === 'complete' && (
        <div className="shrink-0 px-6 py-3 border-b border-zinc-800 flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-md text-sm transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          
          {onApplyToScene && (
            <button
              onClick={handleApply}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              Apply to Scene
            </button>
          )}

          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-md text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Download
          </button>

          <div className="flex-1" />

          {onRewrite && (
            <button
              onClick={() => onRewrite('Rewrite instructions will go here')}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm transition-colors"
            >
              <RotateCw className="w-4 h-4" />
              Rewrite
            </button>
          )}

          {onAnalyze && (
            <button
              onClick={onAnalyze}
              className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-sm transition-colors"
            >
              <FileSearch className="w-4 h-4" />
              Analyze
            </button>
          )}
        </div>
      )}

      {/* Editor Content */}
      <div className="flex-1 overflow-y-auto">
        {mode === 'error' ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center p-6">
              <div className="text-red-400 text-sm mb-2">Generation Failed</div>
              <div className="text-zinc-500 text-xs">{error}</div>
            </div>
          </div>
        ) : (
          <div className="relative">
            <EditorContent editor={editor} />
            {mode === 'generating' && output && (
              <div className="absolute bottom-4 right-4">
                <div className="inline-block w-2 h-4 bg-yellow-500 animate-pulse" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
