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

import { useEffect, useState, useCallback } from 'react'
import { X, Sparkles, Eye } from 'lucide-react'
import { DataPanel } from './components/DataPanel'
import { ComposerEditor } from './editors/ComposerEditor'
import { GeneratePresetEditor } from './editors/GeneratePresetEditor'
import { CodexEntryEditor } from './editors/CodexEntryEditor'
import { ScenePreviewEditor } from './editors/ScenePreviewEditor'
import { AIOutputEditor } from './editors/AIOutputEditor'
import { Toaster } from '../../components/ui/Toaster'
import { showSuccess, showError, showProgress, dismissProgress, updateProgress } from '../../utils/toast'
import { v4 as uuidv4 } from 'uuid'
import { type CodexEntry, type PromptPreset } from './hooks/useContextManagerApi'

type EditorMode = 'composer' | 'generate-preset' | 'codex-entry' | 'scene-preview' | 'ai-output' | 'none'

interface Composer {
  id: string
  name: string
  description: string
  unifiedPrompt: string
  temperature: number
  createdAt: string
  updatedAt: string
}

interface Scene {
  id: string
  title: string
  beat?: string
  wordCount: number
  path: string[]
  parentChapter: string | null
  parentAct: string | null
  description?: string
  contextPackageRef?: string
  promptPresetRef?: string
}

interface EditorState {
  mode: EditorMode
  itemId: string | null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  itemData: any
}

interface ContextManagerState {
  isOpen: boolean
  currentProjectId: string | null
  currentSceneId: string | null
  selectedTemplateId: string | null
}

export default function ContextManager() {
  const [state, setState] = useState<ContextManagerState | null>(null)
  const [error, setError] = useState<string | null>(null)
  // const [isLoading, setIsLoading] = useState(false)
  
  // Editor state
  const [editorState, setEditorState] = useState<EditorState>({
    mode: 'none',
    itemId: null,
    itemData: null
  })
  
  // Data from project
  const [composers, setComposers] = useState<Composer[]>([])
  const [promptPresets, setPromptPresets] = useState<PromptPreset[]>([])
  const [codexEntries, setCodexEntries] = useState<CodexEntry[]>([])
  const [scenes, setScenes] = useState<Scene[]>([])
  const [projectFilePath, setProjectFilePath] = useState<string | null>(null)

  // Get Context Manager API directly (don't use throwing hook)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const contextManagerApi = (window.ghostwriter as any)?.contextManager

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

  const loadProjectData = useCallback(async () => {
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
        const codexArray = Object.values(codex) as CodexEntry[]
        console.log('[Context Manager] Codex entries:', codexArray)
        setCodexEntries(codexArray)
        
        // Flatten manuscript tree to get all scenes
        const allScenes: Scene[] = []
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            node.children.forEach((child: any) => collectScenes(child, currentPath))
          }
        }
        if (projectData.manuscript && Array.isArray(projectData.manuscript)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          projectData.manuscript.forEach((node: any) => collectScenes(node, []))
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
    } catch (err) {
      console.error('Failed to load project data:', err)
    } finally {
      // setIsLoading(false)
    }
  }, []) // Empty deps - only runs when component mounts

  useEffect(() => {
    if (!contextManagerApi) {
      setError('Context Manager API not available. Please ensure the app is running in Electron.')
      return
    }

    // Load initial state
    loadState()

    // Listen for state updates
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

    const unsubSceneChanged = contextManagerApi.onSceneChanged((data: { projectId: string; sceneId: string }) => {
      setState((prev) => ({
        ...(prev || { isOpen: true, selectedTemplateId: null }),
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
      setState((prev) => ({
        ...(prev || { isOpen: true, selectedTemplateId: null }),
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextManagerApi])

  // Listen for generation completion/error events for toast updates
  useEffect(() => {
    if (!contextManagerApi) return

    const unsubComplete = contextManagerApi.onGenerationComplete((data: any) => {
      dismissProgress(data.jobId)
      showSuccess('Generation complete!')
    })

    const unsubError = contextManagerApi.onGenerationError((data: any) => {
      dismissProgress(data.jobId)
      showError(`Generation failed: ${data.error}`)
    })

    return () => {
      unsubComplete?.()
      unsubError?.()
    }
  }, [contextManagerApi])

  // Load project data on mount
  useEffect(() => {
    loadProjectData()
  }, [loadProjectData])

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
    const newComposer: Composer = {
      id: uuidv4(),
      name: 'New Composer',
      description: '',
      unifiedPrompt: '',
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
                // Ensure test composer matches Composer interface
                const composer: Composer = {
                  ...testComposer,
                  createdAt: testComposer.createdAt || new Date().toISOString(),
                  updatedAt: testComposer.updatedAt || new Date().toISOString(),
                }
                // Add to composers list and open in editor
                setComposers(prev => [...prev, composer])
                setEditorState({
                  mode: 'composer',
                  itemId: composer.id,
                  itemData: composer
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
              currentSceneId={state?.currentSceneId || undefined}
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
                
                if (!contextManagerApi) {
                  throw new Error('Context Manager API not available')
                }
                
                try {
                  console.log('[ContextManager] Calling contextManagerApi.resolveFunctions...')
                  const result = await contextManagerApi.resolveFunctions(
                    composer.unifiedPrompt,
                    state?.currentSceneId || undefined,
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
              onSaveAsPreset={handleSaveAsPreset}
              onSaveAsTemplate={async (contextPackage) => {
                if (!projectFilePath) {
                  showError('No project file path available')
                  return
                }
                
                // Save context package (would need IPC handler)
                showInfo('Template saving coming soon! Auto-generated package ready.')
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
              currentSceneId={state?.currentSceneId || undefined}
              onSave={async (updatedPreset) => {
                if (!projectFilePath || !contextManagerApi) {
                  showError('No project file path available')
                  return
                }
                // Update via IPC
                const result = await contextManagerApi.updatePromptPreset(projectFilePath, updatedPreset.id, updatedPreset)
                if (result.success) {
                  setPromptPresets(promptPresets.map(p => 
                    p.id === updatedPreset.id ? updatedPreset : p
                  ))
                  setEditorState(prev => ({ ...prev, itemData: updatedPreset }))
                  showSuccess('Preset saved!')
                } else {
                  showError('Failed to save preset: ' + result.error)
                }
              }}
              onGenerate={async (preset, sceneId) => {
                console.log('[ContextManager] onGenerate called with:', { preset, sceneId })
                
                if (!sceneId || !contextManagerApi || !state?.currentProjectId) {
                  showError('No scene selected for generation')
                  return
                }

                try {
                  console.log('[ContextManager] Calling contextManagerApi.generate with:', {
                    projectId: state.currentProjectId,
                    sceneId: sceneId,
                    type: 'generation',
                    userPrompt: preset.systemTemplate?.substring(0, 100),
                    temperature: preset.temperature || 0.7,
                  })
                  
                  // Create generation job with preset template
                  const result = await contextManagerApi.generate({
                    projectId: state.currentProjectId,
                    sceneId: sceneId,
                    type: 'generation',
                    userPrompt: preset.systemTemplate,
                    temperature: preset.temperature || 0.7,
                  })
                  
                  console.log('[ContextManager] Generate result:', result)
                  
                  if (result.success) {
                    console.log('[ContextManager] Generation job created successfully, jobId:', result.jobId)
                    
                    // Show persistent progress toast
                    showProgress('Generating...', result.jobId)
                    
                    // Find the scene name for display
                    const scene = scenes.find(s => s.id === sceneId)
                    
                    // Switch to AI Output Editor
                    setEditorState({
                      mode: 'ai-output',
                      itemId: result.jobId,
                      itemData: {
                        jobId: result.jobId,
                        sceneId: sceneId,
                        sceneName: scene?.title || 'Unknown Scene',
                        promptUsed: preset.systemTemplate,
                        temperature: preset.temperature || 0.7,
                      }
                    })
                  } else {
                    console.error('[ContextManager] Generation failed:', result.error)
                    showError(result.error || 'Failed to start generation')
                  }
                } catch (error) {
                  console.error('[ContextManager] Exception during generation:', error)
                  showError('Failed to start generation: ' + (error as Error).message)
                }
              }}
            />
          )}

          {editorState.mode === 'codex-entry' && editorState.itemData && (
            <CodexEntryEditor
              entry={editorState.itemData}
              onSave={async (updatedEntry) => {
                if (!projectFilePath || !contextManagerApi) {
                  showError('No project file path available')
                  return
                }
                try {
                  const result = await contextManagerApi.updateCodexEntry(projectFilePath, updatedEntry)
                  if (result.success) {
                    // Update in local state
                    setCodexEntries(codexEntries.map(e => 
                      e.id === updatedEntry.id ? updatedEntry : e
                    ))
                    setEditorState(prev => ({ ...prev, itemData: updatedEntry }))
                    showSuccess('Codex entry saved!')
                  } else {
                    showError('Failed to save codex entry: ' + result.error)
                  }
                } catch (error) {
                  console.error('Failed to save codex entry:', error)
                  showError('Failed to save codex entry: ' + (error as Error).message)
                }
              }}
            />
          )}

          {editorState.mode === 'scene-preview' && editorState.itemData && (
            <ScenePreviewEditor
              scene={editorState.itemData}
              onSave={async (updatedScene) => {
                if (!projectFilePath || !contextManagerApi) {
                  showError('No project file path available')
                  return
                }
                try {
                  const result = await contextManagerApi.updateScene(
                    projectFilePath,
                    updatedScene.id,
                    {
                      title: updatedScene.title,
                      beat: updatedScene.beat,
                      description: updatedScene.description,
                      contextPackageRef: updatedScene.contextPackageRef,
                      promptPresetRef: updatedScene.promptPresetRef,
                    }
                  )
                  if (result.success) {
                    // Update in local state
                    setScenes(scenes.map(s => 
                      s.id === updatedScene.id ? updatedScene : s
                    ))
                    setEditorState(prev => ({ ...prev, itemData: updatedScene }))
                    showSuccess('Scene saved!')
                  } else {
                    showError('Failed to save scene: ' + result.error)
                  }
                } catch (error) {
                  console.error('Failed to save scene:', error)
                  showError('Failed to save scene: ' + (error as Error).message)
                }
              }}
            />
          )}

          {editorState.mode === 'ai-output' && editorState.itemData && (
            <AIOutputEditor
              jobId={editorState.itemData.jobId}
              sceneId={editorState.itemData.sceneId}
              sceneName={editorState.itemData.sceneName}
              promptUsed={editorState.itemData.promptUsed}
              temperature={editorState.itemData.temperature}
              onApplyToScene={async (output: string) => {
                if (!contextManagerApi) return
                try {
                  await contextManagerApi.applyOutput({
                    sceneId: editorState.itemData.sceneId,
                    output,
                  })
                  showSuccess('Applied to scene!')
                } catch (error) {
                  showError('Failed to apply to scene: ' + (error as Error).message)
                }
              }}
              onRewrite={(instructions: string) => {
                // TODO: Implement rewrite modal
                showInfo('Rewrite feature coming soon!')
              }}
              onAnalyze={() => {
                // TODO: Implement analyze modal  
                showInfo('Analysis feature coming soon!')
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

      {/* Toast Container */}
      <Toaster />
    </div>
  )
}
