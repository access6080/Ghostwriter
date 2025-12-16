import { useEffect, useCallback, useState, useMemo, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProjectStore } from '../../stores/project'
import { useEditorStore, TabType } from './editor-store'
import { EditorToolbar } from './EditorToolbar'
import { editorExtensions } from './extensions'
import { Save, CheckCircle, AlertCircle, Lock, Sparkles, Hash, ScrollText } from 'lucide-react'
import type { ManuscriptNode } from '../../../electron/project/types'
import { useUIStore } from '../../stores/ui'

type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error'

interface SceneEditorProps {
  nodeId: string
  nodeType: TabType
}

/**
 * Recursively collects all prose content from scenes within a node
 */
function collectProse(node: ManuscriptNode): string {
  if (node.type === 'scene') {
    return node.prose || ''
  }

  // Combine children prose with scene breaks
  return node.children
    .map((child) => collectProse(child))
    .filter(Boolean)
    .join('\n\n<hr class="scene-break" />\n\n')
}

/**
 * Recursively calculates total word count for a node
 */
function calculateTotalWordCount(node: ManuscriptNode): number {
  if (node.type === 'scene') {
    return node.wordCount || 0
  }
  return node.children.reduce((total, child) => total + calculateTotalWordCount(child), 0)
}

/**
 * Gets all scene IDs within a node
 */
function getSceneIds(node: ManuscriptNode): string[] {
  if (node.type === 'scene') {
    return [node.id]
  }
  return node.children.flatMap(getSceneIds)
}

export function SceneEditor({ nodeId, nodeType }: SceneEditorProps) {
  const { updateManuscriptNode, getManuscriptNode, filePath } = useProjectStore()
  const { markTabDirty, openTab } = useEditorStore()
  const { showStats } = useUIStore()
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved')
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const isSavingRef = useRef(false)

  const node = getManuscriptNode(nodeId)
  const isReadOnly = nodeType !== 'scene'

  // For combined views (chapter/act/book), collect all prose
  const content = useMemo(() => {
    if (!node) return ''
    if (nodeType === 'scene') {
      return node.prose || ''
    }
    // Combined view for chapters, acts, books
    return collectProse(node)
  }, [node, nodeType])

  const totalWordCount = useMemo(() => {
    if (!node) return 0
    return calculateTotalWordCount(node)
  }, [node])

  const sceneCount = useMemo(() => {
    if (!node) return 0
    return getSceneIds(node).length
  }, [node])

  const saveContent = useCallback(
    async (htmlContent: string) => {
      if (!nodeId || isReadOnly || isSavingRef.current) return

      isSavingRef.current = true
      setSaveStatus('saving')

      try {
        // Calculate word count (strip HTML tags)
        const text = htmlContent.replace(/<[^>]*>/g, ' ').trim()
        const wordCount = text.split(/\s+/).filter(Boolean).length

        updateManuscriptNode(nodeId, {
          prose: htmlContent,
          wordCount,
        })

        setSaveStatus('saved')
        setLastSaved(new Date())
        markTabDirty(`tab-${nodeId}`, false)
      } catch (error) {
        console.error('Failed to save:', error)
        setSaveStatus('error')
      } finally {
        isSavingRef.current = false
      }
    },
    [nodeId, updateManuscriptNode, markTabDirty, isReadOnly]
  )

  const editor = useEditor({
    extensions: editorExtensions,
    content,
    editable: !isReadOnly,
    editorProps: {
      attributes: {
        class: `prose prose-invert max-w-none focus:outline-none min-h-[500px] p-4 ${isReadOnly ? 'cursor-default' : ''
          }`,
      },
    },
    onUpdate: ({ editor }) => {
      if (isReadOnly) return

      setSaveStatus('unsaved')
      markTabDirty(`tab-${nodeId}`, true)

      // Clear existing timer
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }

      // Set new timer for auto-save (3 second debounce)
      saveTimerRef.current = setTimeout(() => {
        saveContent(editor.getHTML())
      }, 3000)
    },
  }, [nodeId])

  // Update editor content when switching tabs (not on every content change)
  useEffect(() => {
    if (editor && !isSavingRef.current) {
      const currentContent = editor.getHTML()
      // Only update if content differs significantly (different scene)
      if (currentContent !== content && content) {
        editor.commands.setContent(content, { emitUpdate: false })
        setSaveStatus('saved')
      }
    }
  }, [nodeId, editor])

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  // Listen for insert-text events from Context Manager
  useEffect(() => {
    const handleInsertText = (_event: any, data: { sceneId: string; text: string }) => {
      if (data.sceneId === nodeId && editor && !isReadOnly) {
        editor.chain().focus().insertContent(`<p>${data.text}</p>`).run()
        saveContent(editor.getHTML())
      }
    }

    window.ipcRenderer.on('prose-editor:insert-text', handleInsertText)
    return () => {
      window.ipcRenderer.off('prose-editor:insert-text', handleInsertText)
    }
  }, [nodeId, editor, isReadOnly, saveContent])

  if (!node) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-gray-500">
        <p className="text-sm">Content not found</p>
      </div>
    )
  }

  const getStatusIcon = () => {
    if (isReadOnly) {
      return <Lock className="w-4 h-4 text-gray-500" />
    }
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
    if (isReadOnly) {
      return 'Read-only (combined view)'
    }
    switch (saveStatus) {
      case 'saved':
        return lastSaved ? `Saved at ${lastSaved.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'})}` : 'Saved'
      case 'saving':
        return 'Saving...'
      case 'unsaved':
        return 'Unsaved changes'
      case 'error':
        return 'Failed to save'
    }
  }

  const getNodeTypeLabel = () => {
    switch (nodeType) {
      case 'scene':
        return 'Scene'
      case 'chapter':
        return `Chapter · ${sceneCount} scene${sceneCount !== 1 ? 's' : ''}`
      case 'act':
        return `Act · ${sceneCount} scene${sceneCount !== 1 ? 's' : ''}`
      case 'book':
        return `Book · ${sceneCount} scene${sceneCount !== 1 ? 's' : ''}`
    }
  }

  const wordCountDisplay = editor?.storage.characterCount?.words?.() || totalWordCount
  const [showToolbar, setShowToolbar] = useState(false)
  const toolbarRef = useRef<HTMLDivElement>(null)

  // AI Generation handlers
  const handleOpenAIPanel = async () => {
    // Open Context Manager with current scene loaded
    if (!filePath || !nodeId) {
      alert('Please save the project first')
      return
    }

    try {
      await (window.ghostwriter as any).contextManager.open({
        projectId: filePath,
        sceneId: nodeId,
      })
    } catch (error) {
      console.error('Failed to open Context Manager:', error)
      alert('Failed to open Context Manager. Please try again.')
    }
  }

  const handleInsertProse = (prose: string) => {
    if (editor && !isReadOnly) {
      // Insert at cursor position or append
      editor.chain().focus().insertContent(`<p>${prose}</p>`).run()
      // Save immediately
      saveContent(editor.getHTML())
    }
  }

  // Handle toolbar visibility with mouse tracking
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isReadOnly) return

    // Show toolbar if mouse is near top OR over the toolbar itself
    const nearTop = e.clientY < 150
    const overToolbar = toolbarRef.current?.contains(e.target as Node)

    setShowToolbar(nearTop || !!overToolbar)
  }

  const handleMouseLeave = () => {
    // Small delay before hiding to allow clicking
    setTimeout(() => {
      if (toolbarRef.current && !toolbarRef.current.matches(':hover')) {
        setShowToolbar(false)
      }
    }, 100)
  }

  const handleOpenDescription = () => {
    if (node) {
      openTab(nodeId, nodeType, node.title, 'description')
    }
  }

  return (
    <div
      className="h-full flex flex-col bg-transparent relative"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Header with title and status */}
      <div className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{node.title}</h2>
            <p className="text-xs text-gray-500 mt-1">{getNodeTypeLabel()}</p>
          </div>
          {/* Description Button - Only show for scenes */}
          {nodeType === 'scene' && (
            <button
              onClick={handleOpenDescription}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 hover:border-purple-500/30 transition-all"
              title="Edit scene description for AI guidance"
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>{node.description ? 'Edit' : 'Add'} Description</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          {getStatusIcon()}
          <span>{getStatusText()}</span>
        </div>
      </div>

      {/* Toolbar - Hover to show (animated) */}
      <AnimatePresence>
        {!isReadOnly && showToolbar && (
          <motion.div
            ref={toolbarRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={() => setShowToolbar(true)}
          >
            <EditorToolbar
              editor={editor}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Read-only banner for combined views */}
      {isReadOnly && (
        <div className="px-4 py-2 bg-gray-800/50 border-b border-gray-700/50 text-xs text-gray-400 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5" />
          <span>Combined view - To edit, open individual scenes from the beat sheet</span>
        </div>
      )}

      {/* Editor - Centered with breathing room */}
      <div className="flex-1 overflow-y-auto flex justify-center relative">
        <div className="w-full max-w-4xl px-8">
          <EditorContent editor={editor} />
        </div>

        {/* AI Generate Floating Action Button */}
        {!isReadOnly && nodeType === 'scene' && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ delay: 0.3 }}
            onClick={handleOpenAIPanel}
            className="absolute bottom-6 right-6 w-8 h-8 bg-gold-500/20 hover:bg-gold-500/30 text-gold-400 rounded-full flex items-center justify-center shadow-lg border border-gold-500/20 hover:border-gold-400/40 transition-all group"
            title="Open Context Manager (Cmd+G)"
          >
            <Sparkles className="w-4 h-4" />
          </motion.button>
        )}

        {/* Zen Stats Pill */}
        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-6 right-20 z-10" // Adjusted right position to avoid AI button
            >
              <div className="flex items-center gap-4 px-4 py-2 rounded-full border border-white/5 shadow-lg bg-black/40 backdrop-blur-md">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                  <Hash className="w-3 h-3 text-gold-500/70" />
                  <span className="text-gray-200">{wordCountDisplay}</span>
                  <span className="text-gray-500">words</span>
                </div>
                <div className="w-px h-3 bg-white/10" />
                <div className="text-xs text-gray-500 font-mono">
                  {Math.ceil(wordCountDisplay / 250)} min read
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
