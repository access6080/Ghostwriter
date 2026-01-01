/**
 * Context Manager - Main Component (Refactored)
 * 
 * Two Entry Modes:
 * 1. Cold Open (via titlebar) - Browse/manage all packages and prompts
 * 2. Scene Open (via generate button) - Build context for specific scene
 * 
 * Layout:
 * - Left Panel: Data browser (packages, prompts, codex, scenes)
 * - Right Panel: Interactive editor (context builder or prompt template)
 */

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Sparkles, Eye } from 'lucide-react'
import { DataPanel } from './components/DataPanel'
import { ComposerEditor } from './editors/ComposerEditor'
import { GeneratePresetEditor } from './editors/GeneratePresetEditor'
import { CodexEntryEditor } from './editors/CodexEntryEditor'
import { ScenePreviewEditor } from './editors/ScenePreviewEditor'
import { v4 as uuidv4 } from 'uuid'

type EditorMode = 'composer' | 'generate-preset' | 'codex-entry' | 'scene-preview' | 'none'

interface EditorState {
  mode: EditorMode
  itemId: string | null
  itemData: any
}

export default function ContextManager() {
  const [state, setState] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  // const [isLoading, setIsLoading] = useState(false)
  
  // Editor state
  const [editorState, setEditorState] = useState<EditorState>({
    mode: 'none',
    itemId: null,
    itemData: null
  })
  
  // Data from project
  const [composers, setComposers] = useState<any[]>([])
  const [generatePresets, setGeneratePresets] = useState<any[]>([]) // This will be replaced by promptPresets
  const [promptPresets, setPromptPresets] = useState<any[]>([])
  const [codexEntries, setCodexEntries] = useState<any[]>([])
  const [scenes, setScenes] = useState<any[]>([])
  const [projectFilePath, setProjectFilePath] = useState<string | null>(null)
  
  const [isSaving, setIsSaving] = useState(false)

  // Check if Context Manager API is available
  const contextManagerApi = (window.ghostwriter as any)?.contextManager

  useEffect(() => {
    if (!contextManagerApi) {
      setError('Context Manager API not available. Please ensure the app is running in Electron.')
      return
    }

    // Load initial state and data
    loadState()
    loadProjectData()

    // Listen for state updates
    const unsubStateUpdate = contextManagerApi.onStateUpdate((newState: any) => {
      setState(newState)
      
      // If opened with a scene, show scene context preview
      if (newState.currentSceneId && editorState.mode === 'none') {
        setEditorState({
          mode: 'scene-preview',
          itemId: newState.currentSceneId,
          itemData: null
        })
      }
    })

    const unsubSceneChanged = contextManagerApi.onSceneChanged((data: any) => {
      setState((prev: any) => ({
        ...prev,
        currentProjectId: data.projectId,
        currentSceneId: data.sceneId,
      }))
      
      // Switch to scene preview
      setEditorState({
        mode: 'scene-preview',
        itemId: data.sceneId,
        itemData: null
      })
    })

    const unsubProjectClosed = contextManagerApi.onProjectClosed(() => {
      setState((prev: any) => ({
        ...prev,
        currentProjectId: null,
        currentSceneId: null,
      }))
      setEditorState({ mode: 'none', itemId: null, itemData: null })
    })

    return () => {
      unsubStateUpdate?.()
      unsubSceneChanged?.()
      unsubProjectClosed?.()
    }
  }, [contextManagerApi])

  // Load project data on mount
  useEffect(() => {
    loadProjectData()
  }, [])

  const loadState = async () => {
    if (!contextManagerApi) return
    try {
      const result = await contextManagerApi.getState()
      setState(result)
      
      // If opened with scene, set scene preview mode
      if (result?.currentSceneId) {
        setEditorState({
          mode: 'scene-preview',
          itemId: result.currentSceneId,
          itemData: null
        })
      }
    } catch (err) {
      console.error('Failed to load state:', err)
    }
  }

  const loadProjectData = async () => {
    // setIsLoading(true)
    try {
      // Get project file path from main window
      const projectInfoResponse = await window.ipcRenderer.invoke('project:get-current')
      if (projectInfoResponse?.success && projectInfoResponse?.filePath) {
        setProjectFilePath(projectInfoResponse.filePath)
      }

      // Request project data from main process
      const response = await window.ipcRenderer.invoke('context-manager:get-project-data')
      
      console.log('[Context Manager] Received response:', {
        success: response?.success,
        hasData: !!response?.data,
        codexCount: response?.data?.codex?.length,
        manuscriptExists: !!response?.data?.manuscript
      })
      
      if (response?.success && response?.data) {
        const projectData = response.data
        
        // Load codex entries - convert from record to array
        const codex = projectData.codex || {}
        const codexArray = Object.values(codex)
        console.log('[Context Manager] Codex entries:', codexArray)
        setCodexEntries(codexArray)
        
        // Flatten manuscript tree to get all scenes
        const allScenes: any[] = []
        const collectScenes = (node: any, parentPath: string[] = []) => {
          const currentPath = [...parentPath, node.title]
          
          if (node.type === 'scene') {
            allScenes.push({
              id: node.id,
              title: node.title,
              beat: node.beat,
              wordCount: node.wordCount || 0,
              path: currentPath, // Full path: [Act, Chapter, Scene]
              parentChapter: parentPath[parentPath.length - 1] || null,
              parentAct: parentPath[0] || null,
            })
          }
          if (node.children && Array.isArray(node.children)) {
            node.children.forEach(child => collectScenes(child, currentPath))
          }
        }
        if (projectData.manuscript && Array.isArray(projectData.manuscript)) {
          projectData.manuscript.forEach(node => collectScenes(node, []))
        }
        console.log('[Context Manager] Collected scenes:', allScenes)
        setScenes(allScenes)

        // Load prompt presets from configuration
        const presets = projectData.configuration?.promptPresets || []
        console.log('[Context Manager] Loaded prompt presets:', presets)
        setPromptPresets(presets)
      } else {
        console.log('[Context Manager] Failed to load project data:', response?.error || 'Unknown error')
      }
      
      // Load or initialize context packages and prompt presets
      // TODO: Load from project.configuration once schema is updated
      setComposers([
        {
          id: uuidv4(),
          name: 'Standard Scene Generation',
          description: 'Build context and generate prose for a scene',
          unifiedPrompt: `ROLE:
You are a bestselling novelist crafting vivid, engaging prose.

CONTEXT:
@scene(current)
@lookback(1500)

TASK:
Expand the following beat into a vivid scene that maintains continuity with previous events and stays true to established character personalities.

BEAT:
@beat(current)`,
          temperature: 0.7,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ])
      
      setGeneratePresets([])
    } catch (err) {
      console.error('Failed to load project data:', err)
    } finally {
      // setIsLoading(false)
    }
  }

  const handleClose = () => {
    contextManagerApi?.close()
  }

  // Handler functions for Data Panel
  const handleSelectComposer = (id: string) => {
    const composer = composers.find(c => c.id === id)
    if (composer) {
      setEditorState({
        mode: 'composer',
        itemId: id,
        itemData: composer
      })
    }
  }

  const handleSelectGeneratePreset = (id: string) => {
    const preset = promptPresets.find(p => p.id === id)
    if (preset) {
      setEditorState({
        mode: 'generate-preset',
        itemId: id,
        itemData: preset
      })
    }
  }

  const handleSelectCodexEntry = (id: string) => {
    const entry = codexEntries.find(e => e.id === id)
    if (entry) {
      setEditorState({
        mode: 'codex-entry',
        itemId: id,
        itemData: entry
      })
    }
  }

  const handleSelectScene = (id: string) => {
    const scene = scenes.find(s => s.id === id)
    if (scene) {
      setEditorState({
        mode: 'scene-preview',
        itemId: id,
        itemData: scene
      })
    }
  }

  const handleNewComposer = () => {
    const newComposer = {
      id: uuidv4(),
      name: 'New Composer',
      description: '',
      contextInstructions: '',
      promptTemplate: '',
      temperature: 0.7,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setComposers([...composers, newComposer])
    setEditorState({
      mode: 'composer',
      itemId: newComposer.id,
      itemData: newComposer
    })
  }

  const handleNewGeneratePreset = () => {
    const newPreset = {
      id: uuidv4(),
      name: 'New Prompt Preset',
      description: '',
      systemTemplate: '', // Using systemTemplate to match PromptPreset schema
      temperature: 0.7,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setPromptPresets([...promptPresets, newPreset])
    setEditorState({
      mode: 'generate-preset',
      itemId: newPreset.id,
      itemData: newPreset
    })
  }

  const handleSaveAsPreset = async (name: string, description: string, resolvedPrompt: string, temperature: number) => {
    if (!contextManagerApi || !projectFilePath) {
      throw new Error('No project file path available')
    }

    try {
      const newPreset = {
        id: uuidv4(),
        name,
        description,
        systemTemplate: resolvedPrompt,
        temperature,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // Create via IPC
      const result = await contextManagerApi.createPromptPreset(projectFilePath, newPreset)
      
      if (result.success) {
        // Add to local state
        setPromptPresets([...promptPresets, newPreset])
        console.log('[Context Manager] Saved preset:', newPreset.name)
      } else {
        throw new Error(result.error || 'Failed to save preset')
      }
    } catch (error) {
      console.error('Failed to save preset:', error)
      throw error
    }
  }

  const handleDeleteComposer = (id: string) => {
    setComposers(composers.filter(c => c.id !== id))
    
    // If currently editing this composer, close editor
    if (editorState.itemId === id) {
      setEditorState({ mode: 'none', itemId: null, itemData: null })
    }
    
    // TODO: Persist deletion to project file
  }

  const handleDeleteGeneratePreset = async (id: string) => {
    if (!contextManagerApi || !projectFilePath) return

    try {
      // Delete via IPC
      const result = await contextManagerApi.deletePromptPreset(projectFilePath, id)
      
      if (result.success) {
        // Remove from local state
        setPromptPresets(promptPresets.filter(p => p.id !== id))
        
        // If currently editing this preset, close editor
        if (editorState.itemId === id) {
          setEditorState({ mode: 'none', itemId: null, itemData: null })
        }
      } else {
        throw new Error(result.error || 'Failed to delete preset')
      }
    } catch (error) {
      console.error('Failed to delete preset:', error)
      alert('Failed to delete preset: ' + (error as Error).message)
    }
  }

  // Save handlers
  const handleSavePromptPreset = async () => {
    if (!editorState.itemId) return
    
    setIsSaving(true)
    try {
      // Update in state
      setPromptPresets(promptPresets.map(preset => 
        preset.id === editorState.itemId ? editorState.itemData : preset
      ))
      
      // TODO: Persist to project file
      await new Promise(resolve => setTimeout(resolve, 500)) // Simulate save
    } catch (err) {
      console.error('Failed to save prompt preset:', err)
    } finally {
      setIsSaving(false)
    }
  }

  // Update editor data
  const updateEditorData = (updates: any) => {
    setEditorState(prev => ({
      ...prev,
      itemData: { ...prev.itemData, ...updates }
    }))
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

  // Get current scene details if available
  const currentScene = state?.currentSceneId 
    ? scenes.find(s => s.id === state.currentSceneId)
    : null

  return (
    <div className="h-screen bg-zinc-950 flex flex-col">
      {/* Header */}
      <div className="h-12 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between drag-region">
        {/* macOS: Add left padding to avoid traffic lights */}
        <div className="w-20" />
        
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-yellow-500" />
          <h1 className="text-sm font-semibold text-zinc-100">Context Manager</h1>
          <button
            onClick={async () => {
              const { runContextBuilderTest } = await import('./test-utils')
              const testComposer = await runContextBuilderTest()
              if (testComposer) {
                // Add to composers list and open in editor
                setComposers(prev => [...prev, testComposer])
                setEditorState({
                  mode: 'composer',
                  itemId: testComposer.id,
                  itemData: testComposer
                })
              }
            }}
            className="ml-4 px-2 py-1 text-xs bg-red-900/50 text-red-200 border border-red-800 rounded hover:bg-red-900 no-drag"
          >
            Run Test
          </button>
        </div>
        
        {/* Current Scene Indicator or Close Button */}
        <div className="mr-4 no-drag">
          {currentScene ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-md">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-zinc-500">Scene:</span>
                <span className="text-purple-400 font-medium">{currentScene.title}</span>
              </div>
              <div className="w-px h-3 bg-purple-500/20" />
              <div className="text-xs text-zinc-600">
                {currentScene.parentAct && <span>{currentScene.parentAct}</span>}
                {currentScene.parentAct && currentScene.parentChapter && <span className="mx-1">›</span>}
                {currentScene.parentChapter && <span>{currentScene.parentChapter}</span>}
              </div>
              <button
                onClick={handleClose}
                className="ml-2 p-1 hover:bg-purple-500/20 rounded transition-colors"
                title="Close Context Manager"
              >
                <X className="w-3.5 h-3.5 text-zinc-500 hover:text-zinc-300" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleClose}
              className="p-1.5 hover:bg-zinc-800 rounded-md transition-colors"
              title="Close Context Manager"
            >
              <X className="w-4 h-4 text-zinc-400" />
            </button>
          )}
        </div>
      </div>

      {/* Two-Panel Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Data Browser */}
        <DataPanel
          onSelectComposer={handleSelectComposer}
          onSelectGeneratePreset={handleSelectGeneratePreset}
          onSelectCodexEntry={handleSelectCodexEntry}
          onSelectScene={handleSelectScene}
          onNewComposer={handleNewComposer}
          onNewGeneratePreset={handleNewGeneratePreset}
          onDeleteComposer={handleDeleteComposer}
          onDeleteGeneratePreset={handleDeleteGeneratePreset}
          composers={composers}
          generatePresets={promptPresets}
          codexEntries={codexEntries}
          scenes={scenes}
        />

        {/* Right Panel - Interactive Editor */}
        <div className="flex-1 bg-zinc-950">
          {editorState.mode === 'composer' && editorState.itemData && (
            <ComposerEditor
              composer={editorState.itemData}
              currentSceneId={state?.currentSceneId}
              onSave={(updatedComposer) => {
                setComposers(composers.map(c => 
                  c.id === updatedComposer.id ? updatedComposer : c
                ))
                setEditorState(prev => ({ ...prev, itemData: updatedComposer }))
                // TODO: Persist to project file
              }}
              onRun={async (composer, enrich = false) => {
                console.log('[ContextManager] onRun called')
                console.log('[ContextManager] Composer:', composer)
                console.log('[ContextManager] Enrich:', enrich)
                console.log('[ContextManager] Current scene ID:', state?.currentSceneId)
                console.log('[ContextManager] contextManagerApi available:', !!contextManagerApi)
                
                try {
                  console.log('[ContextManager] Calling contextManagerApi.resolveFunctions...')
                  const result = await contextManagerApi.resolveFunctions(
                    composer.unifiedPrompt,
                    state?.currentSceneId,
                    enrich
                  )
                  
                  console.log('[ContextManager] resolveFunctions result:', result)
                  
                  if (result.success) {
                    return {
                      resolvedPrompt: result.resolvedPrompt,
                      finalEnrichedPrompt: result.finalEnrichedPrompt,
                      autoGeneratedPackage: result.autoGeneratedPackage,
                    }
                  } else {
                    throw new Error(result.error || 'Failed to resolve functions')
                  }
                } catch (error) {
                  console.error('[ContextManager] Failed to resolve composer functions:', error)
                  throw error
                }
              }}
              onGenerate={async (enrichedPrompt) => {
                console.log('[ContextManager] onGenerate called')
                console.log('[ContextManager] enrichedPrompt length:', enrichedPrompt?.length)
                console.log('[ContextManager] state?.currentSceneId:', state?.currentSceneId)
                console.log('[ContextManager] state?.currentProjectId:', state?.currentProjectId)
                console.log('[ContextManager] contextManagerApi available:', !!contextManagerApi)
                
                if (!state?.currentSceneId) {
                  console.error('[ContextManager] No scene selected for generation')
                  alert('No scene selected for generation')
                  return
                }
                
                try {
                  console.log('[ContextManager] Calling contextManagerApi.generate...')
                  // Create generation job with enriched prompt
                  const jobId = await contextManagerApi.generate({
                    projectId: state.currentProjectId,
                    sceneId: state.currentSceneId,
                    userPrompt: enrichedPrompt,
                    temperature: editorState.itemData.temperature || 0.7,
                  })
                  
                  console.log('[ContextManager] Generation job created, jobId:', jobId)
                  alert(`Generation started! Job ID: ${jobId}`)
                } catch (error) {
                  console.error('[ContextManager] Failed to create generation job:', error)
                  alert('Failed to start generation: ' + (error as Error).message)
                }
              }}
              onSaveAsPreset={handleSaveAsPreset}
              onSaveAsTemplate={async (contextPackage) => {
                if (!projectFilePath) {
                  alert('No project file path available')
                  return
                }
                
                // Save context package (would need IPC handler)
                alert('Template saving coming soon! Auto-generated package ready.')
                console.log('Context package to save:', contextPackage)
              }}
              codexEntries={codexEntries}
              scenes={scenes}
            />
          )}

          {editorState.mode === 'generate-preset' && editorState.itemData && (
            <GeneratePresetEditor
              preset={editorState.itemData}
              scenes={scenes}
              currentSceneId={state?.currentSceneId}
              onSave={async (updatedPreset) => {
                if (!projectFilePath) {
                  alert('No project file path available')
                  return
                }
                // Update via IPC
                const result = await contextManagerApi.updatePromptPreset(projectFilePath, updatedPreset.id, updatedPreset)
                if (result.success) {
                  setPromptPresets(promptPresets.map(p => 
                    p.id === updatedPreset.id ? updatedPreset : p
                  ))
                  setEditorState(prev => ({ ...prev, itemData: updatedPreset }))
                } else {
                  alert('Failed to save preset: ' + result.error)
                }
              }}
              onGenerate={async (preset, sceneId) => {
                // TODO: Implement AI generation
                console.log('Generating for scene:', sceneId, 'with preset:', preset)
              }}
            />
          )}

          {editorState.mode === 'codex-entry' && editorState.itemData && (
            <CodexEntryEditor
              entry={editorState.itemData}
              onSave={(updatedEntry) => {
                // Update in state
                setCodexEntries(codexEntries.map(e => 
                  e.id === updatedEntry.id ? updatedEntry : e
                ))
                // Update editor data
                setEditorState(prev => ({ ...prev, itemData: updatedEntry }))
                // TODO: Persist to project file
              }}
            />
          )}

          {editorState.mode === 'scene-preview' && editorState.itemData && (
            <ScenePreviewEditor
              scene={editorState.itemData}
              onSave={(updatedScene) => {
                // Update in state
                setScenes(scenes.map(s => 
                  s.id === updatedScene.id ? updatedScene : s
                ))
                // Update editor data
                setEditorState(prev => ({ ...prev, itemData: updatedScene }))
                // TODO: Persist to project file
              }}
            />
          )}

          {editorState.mode === 'none' && (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-4 max-w-md px-8">
                <Eye className="w-16 h-16 text-zinc-700 mx-auto" />
                <div>
                  <h3 className="text-lg font-semibold text-zinc-300">Select an Item</h3>
                  <p className="text-sm text-zinc-500 mt-2">
                    Choose a context package or prompt template from the left panel to edit,
                    or create a new one to get started.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// SCENE CONTEXT PREVIEW
// ============================================================================

interface SceneContextPreviewProps {
  sceneId: string
}

function SceneContextPreview({ sceneId }: SceneContextPreviewProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 bg-zinc-900/50 border-b border-zinc-800">
        <h3 className="text-sm font-medium text-zinc-100">Scene Context Preview</h3>
        <p className="text-xs text-zinc-500 mt-1">Building context for current scene</p>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center space-y-4 max-w-lg">
          <Sparkles className="w-16 h-16 text-purple-500 mx-auto animate-pulse" />
          <div>
            <h3 className="text-lg font-semibold text-zinc-300">Context Builder</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Select or create a context package from the left panel to build context for this scene.
              The context will be used to generate prose that maintains continuity with your story.
            </p>
          </div>
          <div className="pt-4">
            <p className="text-xs text-zinc-600">
              Scene ID: <code className="text-purple-400">{sceneId}</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
