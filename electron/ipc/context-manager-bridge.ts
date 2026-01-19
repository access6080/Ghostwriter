/**
 * Context Manager IPC Bridge
 * Handles communication between main window and Context Manager window
 */

import { ipcMain, BrowserWindow } from 'electron'
import type { IpcMainInvokeEvent } from 'electron'
import {
  createContextManagerWindow,
  getContextManagerWindow,
  closeContextManagerWindow,
  sendToContextManager,
  isContextManagerOpen,
} from '../windows/context-manager.js'
import { buildSceneContext, formatContextAsPrompt } from '../ai/context-builder.js'
import { load_project, save_project } from '../project/index.js'
import type { ContextPackage, PromptPreset, ManuscriptNode } from '../project/types.js'
import { findNodeById } from '../project/types.js'
import { resolveSceneConfig } from '../ai/resolver.js'
import { getGenerationQueue } from '../ai/generation-queue.js'
import type { JobType } from '../ai/generation-queue.js'
import { getAIConfig } from '../ai/config.js'

export interface ContextManagerState {
  isOpen: boolean
  currentProjectId: string | null // This will be the file path
  currentSceneId: string | null
}

const contextManagerState: ContextManagerState = {
  isOpen: false,
  currentProjectId: null,
  currentSceneId: null,
}

/**
 * Set the current project file path
 */
export function setContextManagerProjectPath(filePath: string | null) {
  contextManagerState.currentProjectId = filePath
}

/**
 * Initialize Context Manager IPC handlers
 */
export function initContextManagerBridge(mainWindow: BrowserWindow, devServerUrl?: string, rendererDist?: string) {
  // ============================================================================
  // WINDOW MANAGEMENT
  // ============================================================================

  ipcMain.handle('context-manager:open', async (_event: IpcMainInvokeEvent, options?: { projectId?: string; sceneId?: string }) => {
    try {
      const window = createContextManagerWindow({
        parent: mainWindow,
        devServerUrl,
        rendererDist: rendererDist || '',
      })

      contextManagerState.isOpen = true
      
      if (options?.projectId) {
        contextManagerState.currentProjectId = options.projectId
      }
      if (options?.sceneId) {
        contextManagerState.currentSceneId = options.sceneId
      }

      // Send initial state to the window once it's ready
      window.webContents.once('did-finish-load', () => {
        sendToContextManager('context-manager:state-update', contextManagerState)
      })

      return { success: true, windowId: window.id }
    } catch (error) {
      console.error('Failed to open Context Manager:', error)
      return { success: false, error: String(error) }
    }
  })

  ipcMain.handle('context-manager:close', async () => {
    closeContextManagerWindow()
    contextManagerState.isOpen = false
    contextManagerState.currentSceneId = null
    return { success: true }
  })

  ipcMain.handle('context-manager:is-open', async () => {
    return { isOpen: isContextManagerOpen() }
  })

  ipcMain.handle('context-manager:focus', async () => {
    const window = getContextManagerWindow()
    if (window) {
      window.focus()
      return { success: true }
    }
    return { success: false, error: 'Window not open' }
  })

  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  ipcMain.handle('context-manager:get-state', async () => {
    return contextManagerState
  })

  ipcMain.handle('context-manager:set-scene', async (_event: IpcMainInvokeEvent, options: { projectId: string; sceneId: string }) => {
    contextManagerState.currentProjectId = options.projectId
    contextManagerState.currentSceneId = options.sceneId

    // Notify Context Manager window
    sendToContextManager('context-manager:state-update', contextManagerState)

    // Also notify main window
    mainWindow.webContents.send('context-manager:scene-changed', {
      projectId: options.projectId,
      sceneId: options.sceneId,
    })

    return { success: true }
  })

  ipcMain.handle('context-manager:get-project-data', async () => {
    try {
      if (!contextManagerState.currentProjectId) {
        return { success: false, error: 'No project loaded' }
      }

      const project = await load_project(contextManagerState.currentProjectId)
      if (!project) {
        return { success: false, error: 'Failed to load project' }
      }

      return {
        success: true,
        data: {
          codex: project.codex || [],
          manuscript: project.manuscript || null,
          configuration: project.configuration || {},
        }
      }
    } catch (error) {
      console.error('Failed to get project data:', error)
      return { success: false, error: String(error) }
    }
  })

  // ============================================================================
  // CONFIGURATION MANAGEMENT (Context Packages & Prompt Presets)
  // ============================================================================

  // Get all context packages
  ipcMain.handle('context-manager:get-context-packages', async (_event: IpcMainInvokeEvent, projectId: string) => {
    try {
      const project = await load_project(projectId)
      return { success: true, packages: project.configuration.contextPackages }
    } catch (error) {
      console.error('Failed to get context packages:', error)
      return { success: false, error: String(error) }
    }
  })

  // Create new context package
  ipcMain.handle('context-manager:create-context-package', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    package: Omit<ContextPackage, 'id'>
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      const newPackage: ContextPackage = {
        ...options.package,
        id: crypto.randomUUID(),
      }

      project.configuration.contextPackages.push(newPackage)
      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true, package: newPackage }
    } catch (error) {
      console.error('Failed to create context package:', error)
      return { success: false, error: String(error) }
    }
  })

  // Update context package
  ipcMain.handle('context-manager:update-context-package', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    packageId: string
    updates: Partial<ContextPackage>
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      const packageIndex = project.configuration.contextPackages.findIndex(p => p.id === options.packageId)
      if (packageIndex === -1) {
        return { success: false, error: 'Context package not found' }
      }

      project.configuration.contextPackages[packageIndex] = {
        ...project.configuration.contextPackages[packageIndex],
        ...options.updates,
        id: options.packageId, // Don't allow ID changes
      }

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true, package: project.configuration.contextPackages[packageIndex] }
    } catch (error) {
      console.error('Failed to update context package:', error)
      return { success: false, error: String(error) }
    }
  })

  // Delete context package
  ipcMain.handle('context-manager:delete-context-package', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    packageId: string
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      // Don't allow deleting if it's the default
      if (project.configuration.defaultContextRef === options.packageId) {
        return { success: false, error: 'Cannot delete the default context package. Set a different default first.' }
      }

      // Don't allow deleting if it's the last one
      if (project.configuration.contextPackages.length <= 1) {
        return { success: false, error: 'Cannot delete the last context package' }
      }

      project.configuration.contextPackages = project.configuration.contextPackages.filter(
        p => p.id !== options.packageId
      )

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true }
    } catch (error) {
      console.error('Failed to delete context package:', error)
      return { success: false, error: String(error) }
    }
  })

  // Get all prompt presets
  ipcMain.handle('context-manager:get-prompt-presets', async (_event: IpcMainInvokeEvent, projectId: string) => {
    try {
      const project = await load_project(projectId)
      return { success: true, presets: project.configuration.promptPresets }
    } catch (error) {
      console.error('Failed to get prompt presets:', error)
      return { success: false, error: String(error) }
    }
  })

  // Create new prompt preset
  ipcMain.handle('context-manager:create-prompt-preset', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    preset: Omit<PromptPreset, 'id'>
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      const newPreset: PromptPreset = {
        ...options.preset,
        id: crypto.randomUUID(),
      }

      project.configuration.promptPresets.push(newPreset)
      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true, preset: newPreset }
    } catch (error) {
      console.error('Failed to create prompt preset:', error)
      return { success: false, error: String(error) }
    }
  })

  // Update prompt preset
  ipcMain.handle('context-manager:update-prompt-preset', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    presetId: string
    updates: Partial<PromptPreset>
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      const presetIndex = project.configuration.promptPresets.findIndex(p => p.id === options.presetId)
      if (presetIndex === -1) {
        return { success: false, error: 'Prompt preset not found' }
      }

      project.configuration.promptPresets[presetIndex] = {
        ...project.configuration.promptPresets[presetIndex],
        ...options.updates,
        id: options.presetId, // Don't allow ID changes
      }

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true, preset: project.configuration.promptPresets[presetIndex] }
    } catch (error) {
      console.error('Failed to update prompt preset:', error)
      return { success: false, error: String(error) }
    }
  })

  // Delete prompt preset
  ipcMain.handle('context-manager:delete-prompt-preset', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    presetId: string
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      // Don't allow deleting if it's the default
      if (project.configuration.defaultPromptRef === options.presetId) {
        return { success: false, error: 'Cannot delete the default prompt preset. Set a different default first.' }
      }

      // Don't allow deleting if it's the last one
      if (project.configuration.promptPresets.length <= 1) {
        return { success: false, error: 'Cannot delete the last prompt preset' }
      }

      project.configuration.promptPresets = project.configuration.promptPresets.filter(
        p => p.id !== options.presetId
      )

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true }
    } catch (error) {
      console.error('Failed to delete prompt preset:', error)
      return { success: false, error: String(error) }
    }
  })

  // Update codex entry
  ipcMain.handle('context-manager:update-codex-entry', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    entry: any // CodexEntry
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      // Update the codex entry
      if (!project.codex[options.entry.id]) {
        return { success: false, error: 'Codex entry not found' }
      }
      
      project.codex[options.entry.id] = {
        ...options.entry,
        updatedAt: new Date().toISOString(),
      }

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:codex-updated', project.codex)

      return { success: true }
    } catch (error) {
      console.error('Failed to update codex entry:', error)
      return { success: false, error: String(error) }
    }
  })

  // Update scene
  ipcMain.handle('context-manager:update-scene', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    sceneId: string
    updates: {
      title?: string
      beat?: string
      description?: string
      contextPackageRef?: string
      promptPresetRef?: string
    }
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      // Find the scene node
      const scene = findNodeById(project.manuscript, options.sceneId)
      if (!scene || scene.type !== 'scene') {
        return { success: false, error: 'Scene not found' }
      }
      
      // Apply updates
      Object.assign(scene, {
        ...options.updates,
        updatedAt: new Date().toISOString(),
      })

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:manuscript-updated', project.manuscript)

      return { success: true }
    } catch (error) {
      console.error('Failed to update scene:', error)
      return { success: false, error: String(error) }
    }
  })

  // Set project defaults
  ipcMain.handle('context-manager:set-project-defaults', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    defaultContextRef?: string
    defaultPromptRef?: string
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      if (options.defaultContextRef) {
        // Verify the package exists
        const packageExists = project.configuration.contextPackages.some(p => p.id === options.defaultContextRef)
        if (!packageExists) {
          return { success: false, error: 'Context package not found' }
        }
        project.configuration.defaultContextRef = options.defaultContextRef
      }

      if (options.defaultPromptRef) {
        // Verify the preset exists
        const presetExists = project.configuration.promptPresets.some(p => p.id === options.defaultPromptRef)
        if (!presetExists) {
          return { success: false, error: 'Prompt preset not found' }
        }
        project.configuration.defaultPromptRef = options.defaultPromptRef
      }

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:configuration-updated', project.configuration)
      mainWindow.webContents.send('context-manager:configuration-updated', project.configuration)

      return { success: true, configuration: project.configuration }
    } catch (error) {
      console.error('Failed to set project defaults:', error)
      return { success: false, error: String(error) }
    }
  })

  // Assign scene configuration
  ipcMain.handle('context-manager:assign-scene-config', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    sceneId: string
    contextPackageRef?: string | null
    promptPresetRef?: string | null
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      const sceneNode = findNodeById(project.manuscript, options.sceneId) as ManuscriptNode
      if (!sceneNode || sceneNode.type !== 'scene') {
        return { success: false, error: 'Scene not found' }
      }

      // Update scene configuration
      if (options.contextPackageRef !== undefined) {
        sceneNode.contextPackageRef = options.contextPackageRef || undefined
      }
      if (options.promptPresetRef !== undefined) {
        sceneNode.promptPresetRef = options.promptPresetRef || undefined
      }

      await save_project(options.projectId, project)

      // Notify all windows
      sendToContextManager('context-manager:scene-config-updated', {
        sceneId: options.sceneId,
        contextPackageRef: sceneNode.contextPackageRef,
        promptPresetRef: sceneNode.promptPresetRef,
      })
      mainWindow.webContents.send('context-manager:scene-config-updated', {
        sceneId: options.sceneId,
        contextPackageRef: sceneNode.contextPackageRef,
        promptPresetRef: sceneNode.promptPresetRef,
      })

      return { success: true, scene: sceneNode }
    } catch (error) {
      console.error('Failed to assign scene config:', error)
      return { success: false, error: String(error) }
    }
  })

  // Get resolved scene configuration
  ipcMain.handle('context-manager:get-scene-config', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    sceneId: string
  }) => {
    try {
      const project = await load_project(options.projectId)
      
      const sceneNode = findNodeById(project.manuscript, options.sceneId) as ManuscriptNode
      if (!sceneNode || sceneNode.type !== 'scene') {
        return { success: false, error: 'Scene not found' }
      }

      const resolved = resolveSceneConfig(sceneNode, project)

      return {
        success: true,
        contextConfig: resolved.contextConfig,
        promptConfig: resolved.promptConfig,
        sceneOverrides: {
          contextPackageRef: sceneNode.contextPackageRef,
          promptPresetRef: sceneNode.promptPresetRef,
        },
      }
    } catch (error) {
      console.error('Failed to get scene config:', error)
      return { success: false, error: String(error) }
    }
  })

  // Get full configuration
  ipcMain.handle('context-manager:get-configuration', async (_event: IpcMainInvokeEvent, projectId: string) => {
    try {
      const project = await load_project(projectId)
      return { success: true, configuration: project.configuration }
    } catch (error) {
      console.error('Failed to get configuration:', error)
      return { success: false, error: String(error) }
    }
  })

  // ============================================================================
  // CONTEXT BUILDING & PREVIEW
  // ============================================================================

  ipcMain.handle('context-manager:build-context', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    sceneId: string
    beat?: string
  }) => {
    try {
      // Load project
      const project = await load_project(options.projectId)

      // Get scene node and resolve configuration
      const sceneNode = findNodeById(project.manuscript, options.sceneId) as ManuscriptNode
      if (!sceneNode || sceneNode.type !== 'scene') {
        throw new Error('Scene not found')
      }

      const resolvedConfig = resolveSceneConfig(sceneNode, project)

      // Build scene context with resolved context package
      const sceneContext = await buildSceneContext(
        project,
        {
          sceneId: options.sceneId,
          beat: options.beat,
        },
        resolvedConfig.contextConfig, // Pass resolved context package
        [] // No lore for preview
      )

      if (!sceneContext) {
        throw new Error('Failed to build scene context')
      }

      // Use default formatting for preview
      const compiledPrompt = formatContextAsPrompt(sceneContext)

      return {
        success: true,
        context: sceneContext,
        compiledPrompt,
      }
    } catch (error) {
      console.error('Failed to build context:', error)
      return { success: false, error: String(error) }
    }
  })

  // ============================================================================
  // AI GENERATION OPERATIONS
  // ============================================================================

  const queue = getGenerationQueue()

  // Start generation
  ipcMain.handle('context-manager:generate', async (_event: IpcMainInvokeEvent, options: {
    projectId: string
    sceneId: string
    type: JobType
    userPrompt?: string
    temperature?: number
    maxTokens?: number
    existingProse?: string
  }) => {
    try {
      // Validate AI provider configuration before enqueuing
      const aiConfig = await getAIConfig()
      const settings = aiConfig.getSettings()
      const provider = aiConfig.getProvider(settings.activeProvider)

      if (!provider) {
        console.error('[context-manager:generate] No AI provider configured')
        return { success: false, error: 'No AI provider configured. Please set up an AI provider in settings.' }
      }

      // Check if provider has API key (for providers that require one)
      const providerSettings = settings.providers[settings.activeProvider]
      if (!providerSettings?.apiKey || providerSettings.apiKey.trim() === '') {
        console.error('[context-manager:generate] No API key configured for provider:', settings.activeProvider)
        return { 
          success: false, 
          error: `No API key configured for ${settings.activeProvider}. Please add your API key in AI settings.` 
        }
      }

      // Validate prompt
      if (!options.userPrompt || options.userPrompt.trim().length === 0) {
        console.error('[context-manager:generate] No prompt provided')
        return { success: false, error: 'No prompt provided for generation' }
      }

      console.log('[context-manager:generate] Validation passed, enqueuing job')
      
      const jobId = queue.enqueue({
        projectId: options.projectId,
        sceneId: options.sceneId,
        type: options.type,
        userPrompt: options.userPrompt,
        temperature: options.temperature || 0.7,
        maxTokens: options.maxTokens || 2000,
        existingProse: options.existingProse,
      })

      console.log('[context-manager:generate] Job enqueued with ID:', jobId)
      
      // Start processing in background
      processGenerationJob(jobId)

      return { success: true, jobId }
    } catch (error) {
      console.error('[context-manager:generate] Failed to start generation:', error)
      return { success: false, error: String(error) }
    }
  })

  // Cancel generation
  ipcMain.handle('context-manager:cancel-generation', async (_event: IpcMainInvokeEvent, jobId: string) => {
    const cancelled = queue.cancel(jobId)
    return { success: cancelled }
  })

  // Get job status
  ipcMain.handle('context-manager:get-job', async (_event: IpcMainInvokeEvent, jobId: string) => {
    const job = queue.getJob(jobId)
    return job
  })

  // Get generation history for scene
  ipcMain.handle('context-manager:get-history', async (_event: IpcMainInvokeEvent, sceneId: string) => {
    return queue.getHistory(sceneId)
  })

  // Apply output to scene
  ipcMain.handle('context-manager:apply-output', async (_event: IpcMainInvokeEvent, options: {
    sceneId: string
    output: string
  }) => {
    mainWindow.webContents.send('prose-editor:insert-text', {
      sceneId: options.sceneId,
      text: options.output,
    })
    return { success: true }
  })

  // ============================================================================
  // MANUSCRIPT ACCESS
  // ============================================================================

  ipcMain.handle('context-manager:get-manuscript', async (_event: IpcMainInvokeEvent, projectId: string) => {
    try {
      const project = await load_project(projectId)
      return { success: true, manuscript: project.manuscript }
    } catch (error) {
      console.error('Failed to load manuscript:', error)
      return { success: false, error: String(error) }
    }
  })

  // ============================================================================
  // CROSS-WINDOW SYNC
  // ============================================================================

  // When main window changes active scene, notify Context Manager
  ipcMain.handle('context-manager:notify-scene-change', async (_event: IpcMainInvokeEvent, options: { projectId: string; sceneId: string }) => {
    if (isContextManagerOpen()) {
      contextManagerState.currentProjectId = options.projectId
      contextManagerState.currentSceneId = options.sceneId
      sendToContextManager('context-manager:scene-changed', options)
    }
    return { success: true }
  })

  // When main window closes project, notify Context Manager
  ipcMain.handle('context-manager:notify-project-close', async () => {
    if (isContextManagerOpen()) {
      contextManagerState.currentProjectId = null
      contextManagerState.currentSceneId = null
      sendToContextManager('context-manager:project-closed', {})
    }
    return { success: true }
  })

  // ============================================================================
  // COMPOSER FUNCTION RESOLUTION & ENRICHMENT
  // ============================================================================

  ipcMain.handle('context-manager:resolve-composer-functions', async (
    _event: IpcMainInvokeEvent, 
    payload: { prompt: string; sceneId?: string; enrich?: boolean }
  ) => {
    try {
      const { prompt, sceneId, enrich = false } = payload
      
      if (!contextManagerState.currentProjectId) {
        return { success: false, error: 'No project file path available' }
      }
      
      const project = await load_project(contextManagerState.currentProjectId)

      if (!project) {
        return { success: false, error: 'No project loaded' }
      }

      let resolvedPrompt = prompt

      // Parse and resolve @function(args) calls
      // Pattern: @functionName(args)
      const functionRegex = /@(\w+)\(([^)]*)\)/g
      const matches = Array.from(prompt.matchAll(functionRegex))

      for (const match of matches) {
        const [fullMatch, functionName, args] = match
        let resolvedContent = ''

        try {
          switch (functionName) {
            case 'character': {
              // @character(name) or @character(name).state
              const parts = fullMatch.split('.')
              const baseName = args.trim()
              const property = parts.length > 1 ? parts[1] : null

              const character = Object.values(project.codex).find(
                (entry) => entry.type === 'character' && entry.name.toLowerCase() === baseName.toLowerCase()
              )

              if (character) {
                if (property === 'state') {
                  resolvedContent = character.description || 'No current state available.'
                } else {
                  resolvedContent = `${character.name}\n\n${character.description || ''}`
                }
              } else {
                resolvedContent = `[Character "${baseName}" not found]`
              }
              break
            }

            case 'scene': {
              // @scene(current) or @scene(id)
              const sceneRef = args.trim()
              let targetScene: ManuscriptNode | null = null

              if (sceneRef === 'current' && contextManagerState.currentSceneId) {
                targetScene = findNodeById(project.manuscript, contextManagerState.currentSceneId)
              } else {
                targetScene = findNodeById(project.manuscript, sceneRef)
              }

              if (targetScene && targetScene.type === 'scene') {
                resolvedContent = `Scene: ${targetScene.title || 'Untitled'}\n\n${targetScene.prose || ''}`
              } else {
                resolvedContent = `[Scene "${sceneRef}" not found]`
              }
              break
            }

            case 'lookback': {
              // @lookback(1500) - get previous N words
              const wordCount = parseInt(args.trim()) || 1500
              
              if (contextManagerState.currentSceneId) {
                const currentScene = findNodeById(project.manuscript, contextManagerState.currentSceneId)
                if (currentScene) {
                  // Get all scenes before current
                  const allScenes: ManuscriptNode[] = []
                  const collectScenes = (nodes: ManuscriptNode[]) => {
                    for (const node of nodes) {
                      if (node.type === 'scene') {
                        allScenes.push(node)
                        if (node.id === contextManagerState.currentSceneId) {
                          return true // Stop when we reach current scene
                        }
                      }
                      if (node.children && collectScenes(node.children)) {
                        return true
                      }
                    }
                    return false
                  }
                  collectScenes(project.manuscript)

                  // Concatenate prose from previous scenes
                  let previousText = ''
                  for (const scene of allScenes) {
                    if (scene.id === contextManagerState.currentSceneId) break
                    if (scene.prose) {
                      previousText += scene.prose + '\n\n'
                    }
                  }

                  // Trim to word count
                  const words = previousText.split(/\s+/)
                  const trimmed = words.slice(-wordCount).join(' ')
                  resolvedContent = trimmed || '[No previous content]'
                }
              } else {
                resolvedContent = '[No current scene set - cannot lookback]'
              }
              break
            }

            case 'lore': {
              // @lore(topic)
              const topic = args.trim()
              const loreEntry = Object.values(project.codex).find(
                (entry) => entry.type === 'lore' && entry.name.toLowerCase().includes(topic.toLowerCase())
              )

              if (loreEntry) {
                resolvedContent = `${loreEntry.name}\n\n${loreEntry.description || ''}`
              } else {
                resolvedContent = `[Lore entry matching "${topic}" not found]`
              }
              break
            }

            case 'location': {
              // @location(name)
              const locationName = args.trim()
              const location = Object.values(project.codex).find(
                (entry) => entry.type === 'location' && entry.name.toLowerCase() === locationName.toLowerCase()
              )

              if (location) {
                resolvedContent = `${location.name}\n\n${location.description || ''}`
              } else {
                resolvedContent = `[Location "${locationName}" not found]`
              }
              break
            }

            case 'item': {
              // @item(name)
              const itemName = args.trim()
              const item = Object.values(project.codex).find(
                (entry) => entry.type === 'item' && entry.name.toLowerCase() === itemName.toLowerCase()
              )

              if (item) {
                resolvedContent = `${item.name}\n\n${item.description || ''}`
              } else {
                resolvedContent = `[Item "${itemName}" not found]`
              }
              break
            }

            case 'state': {
              // @state("Entity Name") - Get entity state at current scene
              const entityName = args.trim().replace(/^["']|["']$/g, '') // Remove quotes
              const entity = Object.values(project.codex).find(
                (entry) => entry.name.toLowerCase() === entityName.toLowerCase()
              )

              if (entity) {
                // Get state at current scene from timeline
                let currentState = { ...entity.defaultState }
                
                if (contextManagerState.currentSceneId && project.timeline[contextManagerState.currentSceneId]) {
                  const sceneState = project.timeline[contextManagerState.currentSceneId][entity.id]
                  if (sceneState) {
                    currentState = { ...currentState, ...sceneState }
                  }
                }
                
                const stateStr = Object.entries(currentState)
                  .map(([key, val]) => `  ${key}: ${JSON.stringify(val)}`)
                  .join('\n')
                
                resolvedContent = `${entity.name} (${entity.type})\n${stateStr || '  No state data'}`
              } else {
                resolvedContent = `[Entity "${entityName}" not found]`
              }
              break
            }

            case 'beat': {
              // @beat(current) or @beat(sceneId)
              const sceneRef = args.trim()
              let targetScene: ManuscriptNode | null = null

              if (sceneRef === 'current' && contextManagerState.currentSceneId) {
                targetScene = findNodeById(project.manuscript, contextManagerState.currentSceneId)
              } else {
                targetScene = findNodeById(project.manuscript, sceneRef)
              }

              if (targetScene && targetScene.type === 'scene') {
                resolvedContent = targetScene.beat || '[No beat defined for this scene]'
              } else {
                resolvedContent = `[Scene "${sceneRef}" not found]`
              }
              break
            }

            case 'description': {
              // @description() - Get hierarchical descriptions (Book -> Act -> Chapter)
              // Does NOT include scene descriptions (scenes use beat instead)
              if (!contextManagerState.currentSceneId) {
                resolvedContent = '[No current scene set - cannot resolve descriptions]'
                break
              }

              // Find the current scene and walk up the tree
              const hierarchyPath: ManuscriptNode[] = []
              
              const findSceneWithPath = (nodes: ManuscriptNode[], targetId: string, path: ManuscriptNode[]): boolean => {
                for (const node of nodes) {
                  const newPath = [...path, node]
                  if (node.id === targetId) {
                    hierarchyPath.push(...newPath)
                    return true
                  }
                  if (node.children && findSceneWithPath(node.children, targetId, newPath)) {
                    return true
                  }
                }
                return false
              }

              findSceneWithPath(project.manuscript, contextManagerState.currentSceneId, [])

              // Collect descriptions from Book -> Act -> Chapter (exclude Scene)
              const descriptions: string[] = []
              for (const node of hierarchyPath) {
                if (node.type !== 'scene' && node.description) {
                  descriptions.push(`${node.type.toUpperCase()}: ${node.title}\n${node.description}`)
                }
              }

              resolvedContent = descriptions.length > 0 
                ? descriptions.join('\n\n')
                : '[No hierarchical descriptions found]'
              break
            }

            case 'summarize':
            case 'timeline':
              // These would require more complex implementation
              resolvedContent = `[Function @${functionName}() not yet implemented]`
              break

            default:
              resolvedContent = `[Unknown function: @${functionName}()]`
          }
        } catch (err) {
          resolvedContent = `[Error resolving @${functionName}(): ${err}]`
        }

        // Replace the function call with resolved content
        resolvedPrompt = resolvedPrompt.replace(fullMatch, resolvedContent)
      }

      // If enrichment requested and sceneId provided, run LangGraph workflow
      if (enrich && sceneId && contextManagerState.currentProjectId) {
        try {
          const { enrichComposerPrompt } = await import('../ai/context-enrichment.js')
          const aiConfig = await getAIConfig()
          const aiProvider = aiConfig.getActiveProvider()
          
          if (!aiProvider) {
            return {
              success: true,
              resolvedPrompt,
              enrichmentError: 'No AI provider configured',
            }
          }
          
          const enrichmentResult = await enrichComposerPrompt(
            resolvedPrompt,
            sceneId,
            contextManagerState.currentProjectId,
            aiProvider,
            'gpt-4o-mini'
          )
          
          if (enrichmentResult.success) {
            return {
              success: true,
              resolvedPrompt,
              finalEnrichedPrompt: enrichmentResult.finalEnrichedPrompt,
              autoGeneratedPackage: enrichmentResult.autoGeneratedPackage,
            }
          } else {
            // Fallback to just resolved prompt if enrichment fails
            return {
              success: true,
              resolvedPrompt,
              enrichmentError: enrichmentResult.error,
            }
          }
        } catch (enrichError) {
          console.error('Enrichment error:', enrichError)
          // Fallback to just resolved prompt
          return {
            success: true,
            resolvedPrompt,
            enrichmentError: String(enrichError),
          }
        }
      }

      return { success: true, resolvedPrompt }
    } catch (error) {
      console.error('Failed to resolve composer functions:', error)
      return { success: false, error: String(error) }
    }
  })
}

/**
 * Process a generation job
 */
async function processGenerationJob(jobId: string) {
  console.log('[processGenerationJob] Starting job:', jobId)
  const queue = getGenerationQueue()
  const job = queue.getJob(jobId)
  
  if (!job) {
    console.error('[processGenerationJob] Job not found:', jobId)
    return
  }

  console.log('[processGenerationJob] Job details:', {
    type: job.type,
    sceneId: job.sceneId,
    promptLength: job.userPrompt?.length,
    temperature: job.temperature,
    maxTokens: job.maxTokens,
  })

  const abortController = new AbortController()
  queue.start(jobId, abortController)

  try {
    // Validate that we have a pre-compiled prompt
    if (!job.userPrompt || job.userPrompt.trim().length === 0) {
      throw new Error('No prompt provided for generation')
    }

    console.log('[processGenerationJob] Prompt validated, getting AI provider')

    // Use the pre-compiled prompt directly as the system prompt
    const systemPrompt = job.userPrompt

    // Get AI provider
    const aiConfig = await getAIConfig()
    const settings = aiConfig.getSettings()
    console.log('[processGenerationJob] Active provider:', settings.activeProvider)
    
    const provider = aiConfig.getProvider(settings.activeProvider)

    if (!provider) {
      console.error('[processGenerationJob] AI provider not configured')
      throw new Error('AI provider not configured')
    }

    const providerSettings = settings.providers[settings.activeProvider]
    if (!providerSettings?.apiKey || providerSettings.apiKey.trim() === '') {
      console.error('[processGenerationJob] No API key for provider:', settings.activeProvider)
      throw new Error(`No API key configured for ${settings.activeProvider}`)
    }

    console.log('[processGenerationJob] Provider validated, starting generation')

    // Generate with streaming
    let fullOutput = ''
    let totalTokens = 0
    
    console.log('[processGenerationJob] Starting stream with model:', settings.providers[settings.activeProvider].model)
    
    await provider.stream(
      {
        model: settings.providers[settings.activeProvider].model,
        messages: [{ role: 'user', content: systemPrompt }],
        temperature: job.temperature,
        maxTokens: job.maxTokens,
      },
      (chunk) => {
        if (!chunk.done) {
          fullOutput += chunk.content
          sendToContextManager('context-manager:generation-progress', {
            jobId,
            chunk: chunk.content,
          })
        }
      }
    )
    
    console.log('[processGenerationJob] Stream completed, output length:', fullOutput.length)
    
    // Estimate tokens since we don't have exact count from streaming
    totalTokens = Math.ceil((systemPrompt.length + fullOutput.length) / 4)

    // Complete
    queue.complete(jobId, fullOutput, totalTokens)
    console.log('[processGenerationJob] Job completed successfully:', jobId)
    sendToContextManager('context-manager:generation-complete', {
      jobId,
      output: fullOutput,
    })
  } catch (error) {
    console.error('[processGenerationJob] Job failed:', jobId, error)
    
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('[processGenerationJob] Job was cancelled:', jobId)
      // Already handled by queue.cancel()
      return
    }
    
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error('[processGenerationJob] Error message:', errorMessage)
    
    queue.error(jobId, errorMessage)
    sendToContextManager('context-manager:generation-error', {
      jobId,
      error: errorMessage,
    })
  }
}
