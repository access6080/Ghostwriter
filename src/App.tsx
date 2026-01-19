import { useProjectStore, setupAutoSave } from './stores/project'
import { useDialogStore } from './stores/dialog'
import { useUIStore } from './stores/ui'
import { useEffect, useState, useCallback, lazy, Suspense } from 'react'
import { BeatSheet } from './components/BeatSheet/BeatSheet'
import { ProseEditor } from './features/prose-editor/ProseEditor'
import { CodexPanel } from './components/Codex/CodexPanel'
import { StatusBar } from './components/StatusBar/StatusBar'
import { WelcomeScreen } from './components/Welcome/WelcomeScreen'
import { CustomTitleBar } from './components/TitleBar/CustomTitleBar'
import { TitleBarSearch } from './components/TitleBar/TitleBarSearch'
import { SettingsPanel } from './features/settings/SettingsPanel'
import { QuickActionsPanel } from './components/QuickActions/QuickActionsPanel'
import { AddNodeDialog } from './features/beat-sheet/AddNodeDialog'
import { CodexForm } from './features/codex/CodexForm'
import { useGlobalKeyBindings } from './hooks/useGlobalKeyBindings'
import type { NodeType } from '../electron/project/types'

// Lazy load Context Manager to prevent it from blocking main app
const ContextManager = lazy(() => import('./features/context-manager/ContextManager'))

function App() {
  // Only select what we need from stores to minimize re-renders
  const currentProject = useProjectStore(state => state.currentProject)
  const { isFocusMode, toggleFocusMode, toggleStats } = useUIStore()
  
  const activeDialog = useDialogStore(state => state.activeDialog)
  const addNodeState = useDialogStore(state => state.addNodeState)
  const entityState = useDialogStore(state => state.entityState)
  const closeDialog = useDialogStore(state => state.closeDialog)

  const { openAddEntityDialog } = useDialogStore()

  const [showSettings, setShowSettings] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [currentRoute, setCurrentRoute] = useState(window.location.hash)

  // Memoized handlers that use fresh store state via getState()
  const handleOpenProjectAction = useCallback(async () => {
    try {
      await useProjectStore.getState().loadProject()
      console.log('Project loaded successfully')
    } catch (error) {
      console.error('Failed to load project:', error)
      alert('Failed to load project: ' + (error as Error).message)
    }
  }, [])

  const handleCloseProject = useCallback(() => {
    const { isDirty, closeProject } = useProjectStore.getState()
    
    if (isDirty) {
      const confirmed = window.confirm('You have unsaved changes. Close anyway?')
      if (!confirmed) return
    }
    closeProject()
  }, [])

  const handleAddEntity = useCallback((_: any, entityType: string) => {
    const { currentProject } = useProjectStore.getState()
    
    if (!currentProject) {
      alert('Please open or create a project first')
      return
    }

    openAddEntityDialog()
    
  }, [openAddEntityDialog])
  

  const handleOpenSettings = useCallback(() => setShowSettings(true), [])

  const handleSaveProject = useCallback(() => {
    const { saveProject } = useProjectStore.getState()
    saveProject()
  }, [])

  const handleAddScene = useCallback(() => {
    const { currentProject } = useProjectStore.getState()
    if (!currentProject) {
      alert('Please open a project first')
      return
    }
    // Open add node dialog for scene - would need to implement proper context
    // For now, just alert
    alert('Add Scene: Please use the beat sheet to add a scene')
  }, [])

  const handleAddChapter = useCallback(() => {
    const { currentProject } = useProjectStore.getState()
    if (!currentProject) {
      alert('Please open a project first')
      return
    }
    alert('Add Chapter: Please use the beat sheet to add a chapter')
  }, [])

  const handleOpenAIPanel = useCallback(async () => {
    const { currentProject, filePath } = useProjectStore.getState()
    if (!currentProject || !filePath) {
      alert('Please open a project first')
      return
    }

    try {
      await (window.ghostwriter as any).contextManager.open({
        projectId: filePath,
      })
    } catch (error) {
      console.error('Failed to open Context Manager:', error)
      alert('Failed to open Context Manager (AI Panel). Please try again.')
    }
  }, [])

  // Global keyboard bindings
  useGlobalKeyBindings({
    'project:open': handleOpenProjectAction,
    'project:close': handleCloseProject,
    'project:save': handleSaveProject,
    'settings:open': handleOpenSettings,
    'search:global': () => {
      if (currentProject) {
        setShowSearch(true)
      }
    },
    'view:toggle-focus': toggleFocusMode,
    'view:toggle-stats': toggleStats,
    'node:add-scene': handleAddScene,
    'node:add-chapter': handleAddChapter,
    'node:delete': () => {
      // Delete would need context of selected node
      alert('Delete: Please select a node in the beat sheet and use the delete button')
    },
    'editor:ai-panel': handleOpenAIPanel,
  })


  // To be removed, Quick actions not needed
  const handleAddEntityFromQuickActions = useCallback((entityType: 'character' | 'location' | 'item' | 'lore') => {
    const { currentProject, addCodexEntry } = useProjectStore.getState()
    
    if (!currentProject) {
      alert('Please open or create a project first')
      return
    }
    
    const name = window.prompt(`Enter ${entityType} name:`)
    if (!name) return
    
    const description = window.prompt(`Enter ${entityType} description:`)
    if (!description) return
    
    try {
      addCodexEntry(entityType, {
        name,
        description,
        aliases: [],
        defaultState: {},
      })
    } catch (error) {
      console.error('Failed to add entity:', error)
    }
  }, [])

  // Setup auto-save once on mount
  useEffect(() => {
    setupAutoSave()
  }, [])

  // Handle hash changes for routing
  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Attach IPC event listeners
  useEffect(() => {
    window.ipcRenderer.on('menu:open-project', handleOpenProjectAction)
    window.ipcRenderer.on('menu:close-project', handleCloseProject)
    window.ipcRenderer.on('menu:add-entity', handleAddEntity)
    window.ipcRenderer.on('menu:open-settings', handleOpenSettings)

    return () => {
      window.ipcRenderer.off('menu:open-project', handleOpenProjectAction)
      window.ipcRenderer.off('menu:close-project', handleCloseProject)
      window.ipcRenderer.off('menu:add-entity', handleAddEntity)
      window.ipcRenderer.off('menu:open-settings', handleOpenSettings)
    }
  }, [handleOpenProjectAction, handleCloseProject, handleAddEntity, handleOpenSettings])

  return (
    <div className="h-screen w-screen flex flex-col bg-[#09090B] text-white relative overflow-hidden">
      {/* Check for Context Manager route */}
      {currentRoute === '#/context-manager' ? (
        <Suspense fallback={
          <div className="h-screen bg-zinc-950 flex items-center justify-center">
            <div className="text-zinc-400">Loading Context Manager...</div>
          </div>
        }>
          <ContextManager />
        </Suspense>
      ) : (
        <>
          {/* Animated Gradient Mesh Background */}
          <div className="gradient-mesh" />
          
          {/* Custom Title Bar */}
          <CustomTitleBar 
            onOpenSettings={() => setShowSettings(true)}
            onOpenSearch={() => setShowSearch(true)}
          />
          
          {/* Show Welcome Screen if no project is loaded */}
          {!currentProject ? (
            <WelcomeScreen />
          ) : (
            <>
              {/* Main 3-Pane Layout - Floating Panels */}
              <div className="flex-1 flex gap-4 p-4 relative z-10">
                {/* Left Sidebar - Beat Sheet (Glass Panel) */}
                {!isFocusMode && (
                  <div className="w-80 glass-panel rounded-xl flex flex-col shadow-2xl">
                    <BeatSheet />
                  </div>
                )}

                {/* Center - Prose Editor (Elevated) */}
                <div className="flex-1 flex flex-col glass-panel rounded-xl shadow-2xl">
                  <ProseEditor />
                </div>

                {/* Right Sidebar - Codex (Glass Panel) */}
                {!isFocusMode && (
                  <div className="w-80 glass-panel rounded-xl flex flex-col shadow-2xl overflow-hidden">
                    <CodexPanel />
                  </div>
                )}
              </div>

              {/* Bottom Status Bar */}
              {!isFocusMode && <StatusBar />}
            </>
          )}
        </>
      )}

      {/* Settings Panel */}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}

      {/* Search Modal */}
      <TitleBarSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />

      {/* Quick Actions Panel */}
      {showQuickActions && (
        <QuickActionsPanel
          onClose={() => setShowQuickActions(false)}
          onOpenProject={handleOpenProjectAction}
          onOpenSettings={() => {
            setShowQuickActions(false)
            setShowSettings(true)
          }}
          onAddEntity={handleAddEntityFromQuickActions}
        />
      )}

      {/* Global Dialogs */}
      {activeDialog === 'addNode' && addNodeState && (
        <AddNodeDialog
          parentId={addNodeState.parentId}
          suggestedType={addNodeState.suggestedType}
          siblingCount={addNodeState.siblingCount || (() => {
            // Get fresh state for counting siblings
            const freshProject = useProjectStore.getState().currentProject
            const freshGetNode = useProjectStore.getState().getManuscriptNode
            
            if (addNodeState.parentId === null) {
              return freshProject?.manuscript.filter(n => n.type === (addNodeState.suggestedType || 'book')).length || 0
            }
            const parent = freshGetNode(addNodeState.parentId)
            return parent?.children.filter(n => n.type === addNodeState.suggestedType).length || 0
          })()}
          onAdd={(type: string, title: string, description?: string, metadata?: Record<string, string>) => {
            const { addManuscriptNode } = useProjectStore.getState()
            addManuscriptNode(addNodeState.parentId, type as NodeType, title, description, metadata)
            closeDialog()
          }}
          onClose={closeDialog}
        />
      )}

      {(activeDialog === 'addEntity' || activeDialog === 'editEntity') && entityState && (
        <CodexForm
          entry={entityState.entry}
          onClose={closeDialog}
        />
      )}
    </div>
  )
}

export default App
