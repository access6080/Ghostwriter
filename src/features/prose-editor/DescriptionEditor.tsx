import { useEffect, useCallback, useState, useRef } from 'react'
import { useProjectStore } from '../../stores/project'
import { useEditorStore } from './editor-store'
import { Save, CheckCircle, AlertCircle, Info } from 'lucide-react'

type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error'

interface DescriptionEditorProps {
  nodeId: string
}

export function DescriptionEditor({ nodeId }: DescriptionEditorProps) {
  const { updateManuscriptNode, getManuscriptNode } = useProjectStore()
  const { markTabDirty } = useEditorStore()
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [description, setDescription] = useState('')
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const isSavingRef = useRef(false)

  const node = getManuscriptNode(nodeId)

  // Load initial description
  useEffect(() => {
    if (node?.description) {
      setDescription(node.description)
    }
  }, [nodeId, node?.description])

  const saveContent = useCallback(
    async (content: string) => {
      if (!nodeId || isSavingRef.current) return

      isSavingRef.current = true
      setSaveStatus('saving')
      
      try {
        updateManuscriptNode(nodeId, {
          description: content,
        })

        setSaveStatus('saved')
        setLastSaved(new Date())
        markTabDirty(`desc-${nodeId}`, false)
      } catch (error) {
        console.error('Failed to save description:', error)
        setSaveStatus('error')
      } finally {
        isSavingRef.current = false
      }
    },
    [nodeId, updateManuscriptNode, markTabDirty]
  )

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value
    setDescription(newValue)
    setSaveStatus('unsaved')
    markTabDirty(`desc-${nodeId}`, true)

    // Clear existing timer
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
    }

    // Set new timer for auto-save (2 second debounce)
    saveTimerRef.current = setTimeout(() => {
      saveContent(newValue)
    }, 2000)
  }

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  if (!node) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-gray-500">
        <p className="text-sm">Node not found</p>
      </div>
    )
  }

  const getStatusIcon = () => {
    switch (saveStatus) {
      case 'saved':
        return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'saving':
        return <Save className="w-4 h-4 text-blue-400 animate-pulse" />
      case 'unsaved':
        return <AlertCircle className="w-4 h-4 text-yellow-400" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />
    }
  }

  const getStatusText = () => {
    switch (saveStatus) {
      case 'saved':
        return lastSaved ? `Saved at ${lastSaved.toLocaleTimeString()}` : 'Saved'
      case 'saving':
        return 'Saving...'
      case 'unsaved':
        return 'Unsaved changes'
      case 'error':
        return 'Failed to save'
    }
  }

  return (
    <div className="h-full flex flex-col bg-transparent">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            {node.title}
            <span className="text-sm font-normal text-purple-400">Description</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">AI generation guidance for this {node.type}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          {getStatusIcon()}
          <span>{getStatusText()}</span>
        </div>
      </div>

      {/* Info Banner */}
      <div className="px-6 py-3 bg-purple-950/20 border-b border-purple-500/20 text-xs text-purple-300 flex items-start gap-2">
        <Info className="w-4 h-4 mt-0.5 shrink-0" />
        <div>
          <p className="font-medium">This description guides AI generation for this {node.type}.</p>
          <p className="text-purple-400/60 mt-1">
            Include plot points, mood, pacing notes, or any context that helps the AI understand what should happen in this section.
          </p>
        </div>
      </div>

      {/* Description Editor */}
      <div className="flex-1 overflow-y-auto flex justify-center">
        <div className="w-full max-w-4xl px-8 py-6">
          <textarea
            value={description}
            onChange={handleChange}
            placeholder={`Describe what should happen in this ${node.type}...\n\nFor example:\n- Key plot points or events\n- Character development moments\n- Mood and tone\n- Setting details\n- Pacing notes`}
            className="w-full h-full min-h-[500px] bg-transparent text-gray-200 text-base leading-relaxed font-sans resize-none focus:outline-none placeholder:text-gray-600 placeholder:text-sm"
            spellCheck
          />
        </div>
      </div>

      {/* Character count */}
      <div className="px-6 py-2 border-t border-gray-800/50 text-xs text-gray-500 flex justify-between items-center">
        <span>Description for AI guidance</span>
        <span>{description.length} characters</span>
      </div>
    </div>
  )
}
