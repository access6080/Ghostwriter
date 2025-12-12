/**
 * Context Manager - Main Component
 * Separate window for AI prompt management and context building
 */

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Settings, 
  Sparkles, 
  BookOpen,
  Eye,
  X,
  List
} from 'lucide-react'
import AIPanel from './panels/AIPanel'
import SceneBrowser from './panels/SceneBrowser'
import ConfigurationPanel from './panels/ConfigurationPanel'

type TabType = 'templates' | 'context' | 'ai' | 'settings' | 'scenes'

export default function ContextManager() {
  const [activeTab, setActiveTab] = useState<TabType>('context')
  const [state, setState] = useState<any>(null)
  const [templates, setTemplates] = useState<any[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null)
  const [contextPreview, setContextPreview] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if Context Manager API is available
  // Cast to any to bypass TypeScript server caching issues
  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  useEffect(() => {
    if (!contextManagerApi) {
      setError('Context Manager API not available. Please ensure the app is running in Electron.')
      return
    }

    // Load initial state
    loadState()
    loadTemplates()

    // Listen for updates
    const unsubStateUpdate = contextManagerApi.onStateUpdate((newState: any) => {
      setState(newState)
      if (newState.currentSceneId) {
        refreshContext()
      }
    })

    const unsubSceneChanged = contextManagerApi.onSceneChanged((data: any) => {
      setState((prev: any) => ({
        ...prev,
        currentProjectId: data.projectId,
        currentSceneId: data.sceneId,
      }))
      refreshContext()
    })

    const unsubProjectClosed = contextManagerApi.onProjectClosed(() => {
      setState((prev: any) => ({
        ...prev,
        currentProjectId: null,
        currentSceneId: null,
      }))
      setContextPreview('')
    })

    const unsubTemplatesUpdated = contextManagerApi.onTemplatesUpdated((newTemplates: any[]) => {
      setTemplates(newTemplates)
    })

    return () => {
      unsubStateUpdate?.()
      unsubSceneChanged?.()
      unsubProjectClosed?.()
      unsubTemplatesUpdated?.()
    }
  }, [contextManagerApi])

  const loadState = async () => {
    if (!contextManagerApi) return
    try {
      const result = await contextManagerApi.getState()
      setState(result)
      if (result?.currentSceneId) {
        refreshContext()
      }
    } catch (err) {
      console.error('Failed to load state:', err)
    }
  }

  const loadTemplates = async () => {
    if (!contextManagerApi) return
    try {
      const result = await contextManagerApi.getTemplates()
      setTemplates(result || [])
    } catch (err) {
      console.error('Failed to load templates:', err)
    }
  }

  const refreshContext = async () => {
    if (!contextManagerApi || !state?.currentProjectId || !state?.currentSceneId) return

    setIsLoading(true)
    try {
      const result = await contextManagerApi.buildContext({
        projectId: state.currentProjectId,
        sceneId: state.currentSceneId,
        templateId: selectedTemplate?.id,
      })

      if (result.success) {
        setContextPreview(result.compiledPrompt || '')
      }
    } catch (err) {
      console.error('Failed to refresh context:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTemplateSelect = async (template: any) => {
    if (!contextManagerApi) return
    setSelectedTemplate(template)
    await contextManagerApi.selectTemplate(template.id)
    refreshContext()
  }

  const handleClose = () => {
    contextManagerApi?.close()
  }

  // Show error state if API is not available
  if (error) {
    return (
      <div className="h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Sparkles className="w-16 h-16 text-red-500 mx-auto" />
          <div>
            <h2 className="text-xl font-semibold text-zinc-100">Error</h2>
            <p className="text-sm text-zinc-400 mt-2">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!state?.currentProjectId) {
    return (
      <div className="h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Sparkles className="w-16 h-16 text-yellow-500 mx-auto" />
          <div>
            <h2 className="text-xl font-semibold text-zinc-100">No Project Open</h2>
            <p className="text-sm text-zinc-400 mt-2">
              Open a project in the main window to use the Context Manager
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-zinc-950 flex flex-col">
      {/* Header */}
      <div className="h-12 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-4 drag-region">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-yellow-500" />
          <h1 className="text-sm font-semibold text-zinc-100">Context Manager</h1>
          {state?.currentSceneId && (
            <span className="text-xs text-zinc-500">• Scene Active</span>
          )}
        </div>
        <button
          onClick={handleClose}
          className="p-1.5 hover:bg-zinc-800 rounded-md transition-colors no-drag"
        >
          <X className="w-4 h-4 text-zinc-400" />
        </button>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Tabs */}
        <div className="w-16 bg-zinc-900 border-r border-zinc-800 flex flex-col items-center py-4 gap-2">
          <TabButton
            icon={<Sparkles className="w-5 h-5" />}
            label="AI"
            active={activeTab === 'ai'}
            onClick={() => setActiveTab('ai')}
          />
          <TabButton
            icon={<List className="w-5 h-5" />}
            label="Scenes"
            active={activeTab === 'scenes'}
            onClick={() => setActiveTab('scenes')}
          />
          <TabButton
            icon={<FileText className="w-5 h-5" />}
            label="Context"
            active={activeTab === 'context'}
            onClick={() => setActiveTab('context')}
          />
          <TabButton
            icon={<BookOpen className="w-5 h-5" />}
            label="Templates"
            active={activeTab === 'templates'}
            onClick={() => setActiveTab('templates')}
          />
          <div className="flex-1" />
          <TabButton
            icon={<Settings className="w-5 h-5" />}
            label="Settings"
            active={activeTab === 'settings'}
            onClick={() => setActiveTab('settings')}
          />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'ai' && <AIPanel />}
          {activeTab === 'scenes' && <SceneBrowser />}
          {activeTab === 'context' && (
            <ContextPanel
              contextPreview={contextPreview}
              isLoading={isLoading}
              onRefresh={refreshContext}
            />
          )}
          {activeTab === 'templates' && (
            <TemplatesPanel
              templates={templates}
              selectedTemplate={selectedTemplate}
              onSelect={handleTemplateSelect}
            />
          )}
          {activeTab === 'settings' && (
            <ConfigurationPanel projectId={state?.currentProjectId} />
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// TAB BUTTON
// ============================================================================

interface TabButtonProps {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}

function TabButton({ icon, label, active, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-12 h-12 rounded-lg flex items-center justify-center transition-all relative group
        ${active ? 'bg-zinc-800 text-yellow-500' : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50'}
      `}
      title={label}
    >
      {icon}
      {active && (
        <motion.div
          layoutId="activeTab"
          className="absolute inset-0 border-2 border-yellow-500/30 rounded-lg"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </button>
  )
}

// ============================================================================
// CONTEXT PANEL
// ============================================================================

interface ContextPanelProps {
  contextPreview: string
  isLoading: boolean
  onRefresh: () => void
}

function ContextPanel({ contextPreview, isLoading, onRefresh }: ContextPanelProps) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="h-12 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between px-4">
        <h2 className="text-sm font-medium text-zinc-100">Context Preview</h2>
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 rounded-md text-xs text-zinc-100 transition-colors"
        >
          {isLoading ? 'Loading...' : 'Refresh'}
        </button>
      </div>
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-zinc-500">Loading context...</div>
          </div>
        ) : contextPreview ? (
          <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">
            {contextPreview}
          </pre>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <Eye className="w-12 h-12 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-500">No context preview available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// TEMPLATES PANEL
// ============================================================================

interface TemplatesPanelProps {
  templates: any[]
  selectedTemplate: any
  onSelect: (template: any) => void
}

function TemplatesPanel({ templates, selectedTemplate, onSelect }: TemplatesPanelProps) {
  return (
    <div className="flex-1 flex">
      {/* Template List */}
      <div className="w-80 bg-zinc-900/30 border-r border-zinc-800 overflow-auto">
        <div className="p-4 space-y-2">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelect(template)}
              className={`
                w-full text-left p-3 rounded-lg transition-all
                ${selectedTemplate?.id === template.id
                  ? 'bg-yellow-500/10 border-2 border-yellow-500/30'
                  : 'bg-zinc-800/50 hover:bg-zinc-800 border-2 border-transparent'
                }
              `}
            >
              <div className="font-medium text-sm text-zinc-100">{template.name}</div>
              {template.description && (
                <div className="text-xs text-zinc-400 mt-1">{template.description}</div>
              )}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs px-2 py-0.5 rounded bg-zinc-700 text-zinc-300">
                  {template.category}
                </span>
                {template.isBuiltIn && (
                  <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                    Built-in
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Template Preview */}
      <div className="flex-1 overflow-auto p-4">
        {selectedTemplate ? (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-zinc-100">{selectedTemplate.name}</h3>
              {selectedTemplate.description && (
                <p className="text-sm text-zinc-400 mt-1">{selectedTemplate.description}</p>
              )}
            </div>
            <div>
              <h4 className="text-xs font-medium text-zinc-400 uppercase mb-2">Template</h4>
              <pre className="text-xs text-zinc-300 font-mono bg-zinc-900 p-4 rounded-lg whitespace-pre-wrap">
                {selectedTemplate.template}
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <BookOpen className="w-12 h-12 text-zinc-600 mx-auto" />
              <p className="text-sm text-zinc-500">Select a template to preview</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// AI PANEL (Placeholder removed - now using AIPanel.tsx)
// ============================================================================

// ============================================================================
// SETTINGS PANEL (Replaced with ConfigurationPanel.tsx)
// ============================================================================