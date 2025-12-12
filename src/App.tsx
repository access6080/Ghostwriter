import { useProjectStore, setupAutoSave } from './stores/project'
import { useDialogStore } from './stores/dialog'
import { useEffect, useState, lazy, Suspense } from 'react'
import { BeatSheet } from './components/BeatSheet/BeatSheet'
import { ProseEditor } from './features/prose-editor/ProseEditor'
import { CodexPanel } from './components/Codex/CodexPanel'
import { StatusBar } from './components/StatusBar/StatusBar'
import { WelcomeScreen } from './components/Welcome/WelcomeScreen'
import { CustomTitleBar } from './components/TitleBar/CustomTitleBar'
import { SettingsPanel } from './features/settings/SettingsPanel'
import { QuickActionsPanel } from './components/QuickActions/QuickActionsPanel'
import { AddNodeDialog } from './features/beat-sheet/AddNodeDialog'
import { CodexForm } from './features/codex/CodexForm'
import type { NodeType } from '../electron/project/types'

// Lazy load Context Manager to prevent it from blocking main app
const ContextManager = lazy(() => import('./features/context-manager/ContextManager'))

function App() {
  const {
    currentProject,
    isDirty,
    filePath,
    createProject,
    loadProject,
    saveProject,
    closeProject,
    addCodexEntry,
    addManuscriptNode,
    getManuscriptNode,
  } = useProjectStore()

  const {
    activeDialog,
    addNodeState,
    entityState,
    closeDialog,
  } = useDialogStore()

  const [showSettings, setShowSettings] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [currentRoute, setCurrentRoute] = useState(window.location.hash)

  useEffect(() => {
    setupAutoSave()

    // Listen for hash changes (routing)
    const handleHashChange = () => {
      setCurrentRoute(window.location.hash)
    }
    window.addEventListener('hashchange', handleHashChange)

    // Listen for menu commands
    const handleNewProject = () => handleCreateProject()
    const handleOpenProject = () => handleOpenProjectAction()
    const handleSaveProject = () => handleSaveProjectAction()
    const handleSaveProjectAs = () => handleSaveProjectAction(true)
    const handleCloseProject = () => {
      if (isDirty) {
        const confirmed = window.confirm('You have unsaved changes. Close anyway?')
        if (!confirmed) return
      }
      closeProject()
    }
    
    const handleAddEntity = (_: any, entityType: string) => {
      if (!currentProject) {
        alert('Please open or create a project first')
        return
      }
      
      const name = window.prompt(`Enter ${entityType} name:`)
      if (!name) return
      
      const description = window.prompt(`Enter ${entityType} description:`)
      if (!description) return
      
      try {
        addCodexEntry(entityType as 'character' | 'location' | 'item' | 'lore', {
          name,
          description,
          aliases: [],
          defaultState: {},
        })
      } catch (error) {
        console.error('Failed to add entity:', error)
      }
      
      console.log(`Added ${entityType}: ${name}`)
    }
    
    const handleAddNode = (_: any, nodeType: string) => {
      if (!currentProject) {
        alert('Please open or create a project first')
        return
      }
      
      const title = window.prompt(`Enter ${nodeType} title:`)
      if (!title) return
      
      addManuscriptNode(null, nodeType as any, title)
      console.log(`Added ${nodeType}: ${title}`)
    }

    const handleOpenSettings = () => setShowSettings(true)

    window.ipcRenderer.on('menu:new-project', handleNewProject)
    window.ipcRenderer.on('menu:open-project', handleOpenProject)
    window.ipcRenderer.on('menu:save-project', handleSaveProject)
    window.ipcRenderer.on('menu:save-project-as', handleSaveProjectAs)
    window.ipcRenderer.on('menu:close-project', handleCloseProject)
    window.ipcRenderer.on('menu:add-entity', handleAddEntity)
    window.ipcRenderer.on('menu:add-node', handleAddNode)
    window.ipcRenderer.on('menu:open-settings', handleOpenSettings)

    // Keyboard shortcut for quick actions (Cmd+K / Ctrl+K)
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setShowQuickActions((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.ipcRenderer.off('menu:new-project', handleNewProject)
      window.ipcRenderer.off('menu:open-project', handleOpenProject)
      window.ipcRenderer.off('menu:save-project', handleSaveProject)
      window.ipcRenderer.off('menu:save-project-as', handleSaveProjectAs)
      window.ipcRenderer.off('menu:close-project', handleCloseProject)
      window.ipcRenderer.off('menu:add-entity', handleAddEntity)
      window.ipcRenderer.off('menu:add-node', handleAddNode)
      window.ipcRenderer.off('menu:open-settings', handleOpenSettings)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [currentProject, isDirty, createProject, loadProject, saveProject, closeProject, addCodexEntry, addManuscriptNode])

  const handleCreateProject = async () => {
    const title = window.prompt('Enter project title:', 'My Novel')
    if (!title) return
    
    const author = window.prompt('Enter author name:', 'John Doe')
    if (!author) return

    try {
      await createProject(title, author)
      console.log('Project created successfully')
    } catch (error) {
      console.error('Failed to create project:', error)
      alert('Failed to create project: ' + (error as Error).message)
    }
  }

  const handleOpenProjectAction = async () => {
    try {
      await loadProject()
      console.log('Project loaded successfully')
    } catch (error) {
      console.error('Failed to load project:', error)
      alert('Failed to load project: ' + (error as Error).message)
    }
  }

  const handleSaveProjectAction = async (saveAs = false) => {
    if (!currentProject) {
      alert('No project to save')
      return
    }

    try {
      if (saveAs || !filePath) {
        await saveProject(undefined) // Will trigger save dialog
      } else {
        await saveProject(filePath)
      }
      console.log('Project saved successfully')
    } catch (error) {
      console.error('Failed to save project:', error)
      alert('Failed to save project: ' + (error as Error).message)
    }
  }

  const handleAddEntityFromQuickActions = (entityType: 'character' | 'location' | 'item' | 'lore') => {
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
  }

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
          <CustomTitleBar onOpenSettings={() => setShowSettings(true)} />
          
          {/* Show Welcome Screen if no project is loaded */}
          {!currentProject ? (
            <WelcomeScreen />
          ) : (
            <>
              {/* Main 3-Pane Layout - Floating Panels */}
              <div className="flex-1 flex gap-4 p-4 relative z-10">
                {/* Left Sidebar - Beat Sheet (Glass Panel) */}
                <div className="w-80 glass-panel rounded-xl flex flex-col shadow-2xl">
                  <BeatSheet />
                </div>

                {/* Center - Prose Editor (Elevated) */}
                <div className="flex-1 flex flex-col bg-[#0A0A0C] rounded-xl shadow-2xl border border-gray-800/50">
                  <ProseEditor />
                </div>

                {/* Right Sidebar - Codex (Glass Panel) */}
                <div className="w-80 glass-panel rounded-xl flex flex-col shadow-2xl">
                  <CodexPanel />
                </div>
              </div>

              {/* Bottom Status Bar */}
              <StatusBar />
            </>
          )}
        </>
      )}

      {/* Settings Panel */}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}

      {/* Quick Actions Panel */}
      {showQuickActions && (
        <QuickActionsPanel
          onClose={() => setShowQuickActions(false)}
          onNewProject={handleCreateProject}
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
                // Count existing siblings of the same type
                if (addNodeState.parentId === null) {
                  return currentProject?.manuscript.filter(n => n.type === (addNodeState.suggestedType || 'book')).length || 0
                }
                const parent = getManuscriptNode(addNodeState.parentId)
                return parent?.children.filter(n => n.type === addNodeState.suggestedType).length || 0
              })()}
              onAdd={(type: string, title: string, description?: string, metadata?: Record<string, string>) => {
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
}export default App
