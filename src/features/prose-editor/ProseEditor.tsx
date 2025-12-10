import { useEffect, useCallback, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { useProjectStore } from '../../stores/project'
import { EditorToolbar } from './EditorToolbar'
import { editorExtensions } from './extensions'
import { Save, CheckCircle, AlertCircle } from 'lucide-react'
import './editor-styles.css'

type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error'

export function ProseEditor() {
  const { currentProject, activeSceneId, updateManuscriptNode, getManuscriptNode } = useProjectStore()
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [saveTimer, setSaveTimer] = useState<NodeJS.Timeout | null>(null)

  const activeScene = activeSceneId ? getManuscriptNode(activeSceneId) : null

  const editor = useEditor({
    extensions: editorExtensions,
    content: activeScene?.prose || '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[500px] p-4',
      },
    },
    onUpdate: ({ editor }) => {
      setSaveStatus('unsaved')
      
      // Clear existing timer
      if (saveTimer) {
        clearTimeout(saveTimer)
      }

      // Set new timer for auto-save (500ms debounce)
      const timer = setTimeout(() => {
        saveContent(editor.getHTML())
      }, 500)
      
      setSaveTimer(timer)
    },
  })

  const saveContent = useCallback(
    async (content: string) => {
      if (!activeSceneId || !editor) return

      setSaveStatus('saving')
      
      try {
        // Calculate word count (strip HTML tags)
        const text = content.replace(/<[^>]*>/g, ' ').trim()
        const wordCount = text.split(/\s+/).filter(Boolean).length

        updateManuscriptNode(activeSceneId, {
          prose: content,
          wordCount,
        })

        setSaveStatus('saved')
        setLastSaved(new Date())
      } catch (error) {
        console.error('Failed to save:', error)
        setSaveStatus('error')
      }
    },
    [activeSceneId, editor, updateManuscriptNode]
  )

  // Load content when active scene changes
  useEffect(() => {
    if (editor && activeScene) {
      const currentContent = editor.getHTML()
      const sceneContent = activeScene.prose || ''
      
      // Only update if content is different to avoid unnecessary re-renders
      if (currentContent !== sceneContent) {
        editor.commands.setContent(sceneContent)
        setSaveStatus('saved')
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSceneId, editor])

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimer) {
        clearTimeout(saveTimer)
      }
    }
  }, [saveTimer])

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-gray-500">
        <p className="text-sm">No project loaded</p>
      </div>
    )
  }

  if (!activeScene) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-gray-500">
        <div className="text-center">
          <p className="text-sm">No scene selected</p>
          <p className="text-xs mt-1">Select a scene from the beat sheet to start writing</p>
        </div>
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

  const wordCount = editor?.storage.characterCount.words() || 0
  const charCount = editor?.storage.characterCount.characters() || 0

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header with scene title and status */}
      <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">{activeScene.title}</h2>
          <p className="text-xs text-gray-500">Scene</p>
        </div>
        <div className="flex items-center gap-4">
          {/* Word/Character Count */}
          <div className="text-sm text-gray-400">
            <span className="font-medium">{wordCount.toLocaleString()}</span> words
            <span className="mx-2">·</span>
            <span>{charCount.toLocaleString()}</span> characters
          </div>
          {/* Save Status */}
          <div className="flex items-center gap-2 text-sm text-gray-400">
            {getStatusIcon()}
            <span>{getStatusText()}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <EditorToolbar editor={editor} />

      {/* Editor */}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
