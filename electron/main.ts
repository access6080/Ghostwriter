import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import log from 'electron-log'
import {
  create_project,
  load_project,
  save_project,
  validate_project,
  copy_image_asset,
  create_dir,
  create_file,
  write_file,
  read_file,
  delete_file,
} from './project/index.js'
import {
  initVectorDb,
  indexEntries,
  searchLore,
  rebuildIndex,
  deleteEntry,
  getIndexStats,
} from './vector-db/index.js'
import { getAIConfig } from './ai/config.js'
import type { ProviderName, AISettings } from './ai/config.js'
import type { AICompletionOptions } from './ai/providers/base.js'
import { initContextManagerBridge, setContextManagerProjectPath } from './ipc/context-manager-bridge.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Configure logging
log.transports.file.level = 'info'
log.transports.console.level = 'debug'

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.cjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
let currentProjectFilePath: string | null = null

// =============================================================================
// APPLICATION MENU
// =============================================================================

function createApplicationMenu() {
  const template: Electron.MenuItemConstructorOptions[] = [

    ...(process.platform === 'darwin' ? [
      {
        label: app.name,
        submenu: [
        {
          label: 'About Ghostwriter',
          click: () => {
            dialog.showMessageBox(win!, {
              type: 'info',
              title: 'About Ghostwriter',
              message: 'Ghostwriter',
              detail: 'A local-first creative writing IDE with AI assistance.\nVersion 1.0.0'
            })
          }
        },
        // Settings
        { type: 'separator' as const },
        {
          label: 'Settings',
          accelerator: 'CmdOrCtrl+,',
          click: () => {
            win?.webContents.send('menu:open-settings')
          }
        },
        { type: 'separator' as const },
        { role: 'services' as const},
        { type: 'separator' as const },
        {
          label: 'Quit Ghostwriter',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Alt+F4',
          click: () => {
            app.quit()
          }
        }
        ]
      }
    ] : []),
    // File Menu
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Project...',
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            win?.webContents.send('menu:open-project')
          }
        },
  
        { type: 'separator' },
        {
          label: 'Close Project',
          accelerator: 'CmdOrCtrl+W',
          click: () => {
            win?.webContents.send('menu:close-project')
          }
        },  
      ]
    },
    // Edit Menu
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'delete' },
        { type: 'separator' },
        { role: 'selectAll' }
      ]
    },
    // View Menu
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    // Project Menu
    {
      label: 'Project',
      submenu: [
        {
          label: 'Add Character',
          accelerator: 'CmdOrCtrl+Shift+C',
          click: () => {
            win?.webContents.send('menu:add-entity', 'character')
          }
        },
        {
          label: 'Add Location',
          accelerator: 'CmdOrCtrl+Shift+L',
          click: () => {
            win?.webContents.send('menu:add-entity', 'location')
          }
        },
        {
          label: 'Add Item',
          accelerator: 'CmdOrCtrl+Shift+I',
          click: () => {
            win?.webContents.send('menu:add-entity', 'item')
          }
        },
        {
          label: 'Add Lore',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: () => {
            win?.webContents.send('menu:add-entity', 'lore')
          }
        }
      ]
    },
    // Window Menu
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        
        ...(process.platform === 'darwin' ? [
          { type: 'separator' as const },
          { role: 'front' as const },
          { type: 'separator' as const },
          { role: 'window' as const }
        ] : [
          { role: 'close' as const }
        ])
      ]
    },
    // Help Menu
    // {
    //   label: 'Help',
    //   submenu: [
    //     {
    //       label: 'About Ghostwriter',
    //       click: () => {
    //         dialog.showMessageBox(win!, {
    //           type: 'info',
    //           title: 'About Ghostwriter Desktop',
    //           message: 'Ghostwriter Desktop',
    //           detail: 'A local-first creative writing IDE with AI assistance.\nVersion 1.0.0\n\nBuilt with Electron, React, and TypeScript.'
    //         })
    //       }
    //     },
    //     { type: 'separator' },
    //     {
    //       label: 'Documentation',
    //       click: () => {
    //         win?.webContents.send('menu:show-docs')
    //       }
    //     }
    //   ]
    // }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function createWindow() {
  const isMac = process.platform === 'darwin'
  
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    frame: false,
    titleBarStyle: isMac ? 'hiddenInset' : 'hidden',
    titleBarOverlay: !isMac ? {
      color: '#09090B',
      symbolColor: '#D99E36',
      height: 40
    } : undefined,
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // Create application menu
  createApplicationMenu()

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// =============================================================================
// IPC HANDLERS - PROJECT OPERATIONS
// =============================================================================

/**
 * Create a new project
 */
ipcMain.handle('project:create', async (_, { title, author }: { title: string; author: string }) => {
  try {
    log.info(`Creating new project: ${title} by ${author}`)
    const project = await create_project(title, author)
    return { success: true, data: project }
  } catch (error) {
    log.error('Failed to create project:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Open an existing project
 */
ipcMain.handle('project:open', async (_, { filePath }: { filePath?: string } = {}) => {
  try {
    // If no filePath provided, show file picker dialog
    let targetPath = filePath
    if (!targetPath) {
      const result = await dialog.showOpenDialog(win!, {
        title: 'Open Ghostwriter Project',
        properties: ['openFile'],
        filters: [
          { name: 'Ghostwriter Projects', extensions: ['ghost'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      })
      if (result.canceled || result.filePaths.length === 0) {
        return { success: false, canceled: true }
      }
      targetPath = result.filePaths[0]
    }

    log.info(`Opening project: ${targetPath}`)
    const project = await load_project(targetPath!)
    currentProjectFilePath = targetPath!
    setContextManagerProjectPath(targetPath!)
    return { success: true, data: project, filePath: targetPath }
  } catch (error) {
    log.error('Failed to open project:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Save project to file
 */
ipcMain.handle('project:save', async (_, { filePath, data }: { filePath?: string; data: any }) => {
  try {
    // If no filePath provided, show save dialog
    let targetPath = filePath
    if (!targetPath) {
      const result = await dialog.showSaveDialog(win!, {
        title: 'Save Ghostwriter Project',
        defaultPath: `${data.manifest.title}.ghost`,
        filters: [
          { name: 'Ghostwriter Projects', extensions: ['ghost'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      })
      if (result.canceled || !result.filePath) {
        return { success: false, canceled: true }
      }
      targetPath = result.filePath
    }

    log.info(`Saving project: ${targetPath}`)
    await save_project(targetPath!, data)
    currentProjectFilePath = targetPath!
    setContextManagerProjectPath(targetPath!)
    const savedAt = new Date().toISOString()
    return { success: true, savedAt, filePath: targetPath }
  } catch (error) {
    log.error('Failed to save project:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Validate project data
 */
ipcMain.handle('project:validate', async (_, { data }: { data: unknown }) => {
  try {
    const result = validate_project(data)
    return result
  } catch (error) {
    log.error('Validation error:', error)
    return { valid: false, errors: [(error as Error).message] }
  }
})

/**
 * Get current project file path
 */
ipcMain.handle('project:get-current', async () => {
  return { success: true, filePath: currentProjectFilePath }
})

// =============================================================================
// IPC HANDLERS - ASSET OPERATIONS
// =============================================================================

/**
 * Copy image to project assets folder
 */
ipcMain.handle('assets:copy-image', async (_, { sourcePath, projectPath }: { sourcePath?: string; projectPath: string }) => {
  try {
    // If no sourcePath provided, show file picker dialog
    let targetSource = sourcePath
    if (!targetSource) {
      const result = await dialog.showOpenDialog(win!, {
        title: 'Select Image',
        properties: ['openFile'],
        filters: [
          { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'] },
          { name: 'All Files', extensions: ['*'] },
        ],
      })
      if (result.canceled || result.filePaths.length === 0) {
        return { success: false, canceled: true }
      }
      targetSource = result.filePaths[0]
    }

    log.info(`Copying image asset: ${targetSource}`)
    const result = await copy_image_asset(targetSource!, projectPath)
    return { success: true, ...result }
  } catch (error) {
    log.error('Failed to copy image:', error)
    return { success: false, error: (error as Error).message }
  }
})

// =============================================================================
// IPC HANDLERS - FILE OPERATIONS
// =============================================================================

/**
 * Create a file
 */
ipcMain.handle('file:create', async (_, { path, content }: { path: string; content: string }) => {
  try {
    const result = await create_file(path, content)
    return { success: true, path: result }
  } catch (error) {
    log.error('Failed to create file:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Write to a file
 */
ipcMain.handle('file:write', async (_, { path, content }: { path: string; content: string }) => {
  try {
    const result = await write_file(path, content)
    return { success: true, path: result }
  } catch (error) {
    log.error('Failed to write file:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Read a file
 */
ipcMain.handle('file:read', async (_, { path }: { path: string }) => {
  try {
    const content = await read_file(path)
    return { success: true, content }
  } catch (error) {
    log.error('Failed to read file:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Delete a file
 */
ipcMain.handle('file:delete', async (_, { path }: { path: string }) => {
  try {
    const result = await delete_file(path)
    return { success: true, path: result }
  } catch (error) {
    log.error('Failed to delete file:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Choose a directory
 */
ipcMain.handle('file:choose-directory', async () => {
  try {
    const result = await dialog.showOpenDialog(win!, {
      title: 'Choose Project Location',
      properties: ['openDirectory', 'createDirectory'],
    })
    if (result.canceled || result.filePaths.length === 0) {
      return { success: false, canceled: true }
    }
    return { success: true, path: result.filePaths[0] }
  } catch (error) {
    log.error('Failed to choose directory:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Create a directory
 */
ipcMain.handle('file:create-directory', async (_, { path }: { path: string }) => {
  try {
    const result = await create_dir(path)
    return { success: true, path: result }
  } catch (error) {
    log.error('Failed to create directory:', error)
    return { success: false, error: (error as Error).message }
  }
})

// =============================================================================
// VECTOR SEARCH (AI)
// =============================================================================

/**
 * Search lore using semantic vector search
 */
ipcMain.handle(
  'ai:search-lore',
  async (
    _,
    {
      projectId,
      query,
      limit = 10,
      entityType,
    }: { projectId: string; query: string; limit?: number; entityType?: string }
  ) => {
    try {
      await initVectorDb(projectId)
      const results = await searchLore(query, limit, entityType)
      return { success: true, results }
    } catch (error) {
      log.error('Failed to search lore:', error)
      return { success: false, error: (error as Error).message }
    }
  }
)

/**
 * Index codex entries in vector DB (manual trigger)
 */
ipcMain.handle(
  'ai:index-codex',
  async (_, { projectId, entries }: { projectId: string; entries: any[] }) => {
    try {
      await initVectorDb(projectId)
      await indexEntries(entries)
      return { success: true, count: entries.length }
    } catch (error) {
      log.error('Failed to index codex:', error)
      return { success: false, error: (error as Error).message }
    }
  }
)

/**
 * Rebuild entire vector index from scratch
 */
ipcMain.handle(
  'ai:rebuild-index',
  async (_, { projectId, entries }: { projectId: string; entries: any[] }) => {
    try {
      await initVectorDb(projectId)
      await rebuildIndex(entries)
      return { success: true, count: entries.length }
    } catch (error) {
      log.error('Failed to rebuild index:', error)
      return { success: false, error: (error as Error).message }
    }
  }
)

/**
 * Get vector index statistics
 */
ipcMain.handle('ai:get-index-stats', async (_, { projectId }: { projectId: string }) => {
  try {
    await initVectorDb(projectId)
    const stats = await getIndexStats()
    return { success: true, stats }
  } catch (error) {
    log.error('Failed to get index stats:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Delete an entry from vector index
 */
ipcMain.handle('ai:delete-entry', async (_, { projectId, entityId }: { projectId: string; entityId: string }) => {
  try {
    await initVectorDb(projectId)
    await deleteEntry(entityId)
    return { success: true }
  } catch (error) {
    log.error('Failed to delete entry from index:', error)
    return { success: false, error: (error as Error).message }
  }
})

// =============================================================================
// IPC HANDLERS - AI PROVIDER SETTINGS
// =============================================================================

// Lazy initialization - only create when first accessed
let aiConfig: ReturnType<typeof getAIConfig> | null = null
function getAIConfigInstance() {
  if (!aiConfig) {
    aiConfig = getAIConfig()
  }
  return aiConfig
}

/**
 * Get AI settings
 */
ipcMain.handle('ai:get-settings', async () => {
  try {
    const settings = getAIConfigInstance().getSettings()
    return { success: true, settings }
  } catch (error) {
    log.error('Failed to get AI settings:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Update AI settings
 */
ipcMain.handle('ai:update-settings', async (_, settings: Partial<AISettings>) => {
  try {
    getAIConfigInstance().updateSettings(settings)
    return { success: true }
  } catch (error) {
    log.error('Failed to update AI settings:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Set API key for a provider
 */
ipcMain.handle('ai:set-api-key', async (_, { provider, apiKey }: { provider: ProviderName; apiKey: string }) => {
  try {
    getAIConfigInstance().setApiKey(provider, apiKey)
    return { success: true }
  } catch (error) {
    log.error('Failed to set API key:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Set model for a provider
 */
ipcMain.handle('ai:set-model', async (_, { provider, model }: { provider: ProviderName; model: string }) => {
  try {
    getAIConfigInstance().setModel(provider, model)
    return { success: true }
  } catch (error) {
    log.error('Failed to set model:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Set active provider
 */
ipcMain.handle('ai:set-active-provider', async (_, provider: ProviderName) => {
  try {
    getAIConfigInstance().setActiveProvider(provider)
    return { success: true }
  } catch (error) {
    log.error('Failed to set active provider:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Test provider connection
 */
ipcMain.handle('ai:test-connection', async (_, provider: ProviderName) => {
  try {
    const providerInstance = getAIConfigInstance().getProvider(provider)
    if (!providerInstance) {
      return { success: false, error: 'API key not configured' }
    }
    const result = await providerInstance.testConnection()
    return { success: result.success, error: result.error }
  } catch (error) {
    log.error('Failed to test connection:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Get available models for a provider
 */
ipcMain.handle('ai:get-models', async (_, provider: ProviderName) => {
  try {
    const providerInstance = getAIConfigInstance().getProvider(provider)
    if (!providerInstance) {
      return { success: false, error: 'API key not configured' }
    }
    const models = await providerInstance.getAvailableModels()
    return { success: true, models }
  } catch (error) {
    log.error('Failed to get models:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * AI completion
 */
ipcMain.handle('ai:complete', async (_, options: AICompletionOptions) => {
  try {
    const provider = getAIConfigInstance().getActiveProvider()
    if (!provider) {
      return { success: false, error: 'No active AI provider configured' }
    }
    const result = await provider.complete(options)
    getAIConfigInstance().trackUsage(result.usage.totalTokens, result.usage.estimatedCost)
    return { success: true, result }
  } catch (error) {
    log.error('AI completion failed:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Reset usage statistics
 */
ipcMain.handle('ai:reset-usage', async () => {
  try {
    getAIConfigInstance().resetUsage()
    return { success: true }
  } catch (error) {
    log.error('Failed to reset usage:', error)
    return { success: false, error: (error as Error).message }
  }
})

// =============================================================================
// IPC HANDLERS - AI GENERATION (Phase 10)
// =============================================================================

/**
 * Active generation workflows (keyed by sceneId)
 * Used for cancellation
 */
const activeGenerations = new Map<string, any>()

/**
 * Generate prose for a scene with streaming
 * 
 * Performance Critical:
 * - Runs async in main process
 * - Streams small chunks via IPC
 * - Can be cancelled
 * - Does not block renderer
 */
ipcMain.handle('ai:generate-prose', async (event, options: {
  projectId: string
  sceneId: string
  beat?: string
  userPrompt?: string
  temperature?: number
  maxTokens?: number
}) => {
  try {
    // Get current project
    const currentProject = await load_project(options.projectId)
    if (!currentProject) {
      return { success: false, error: 'No project loaded' }
    }
    
    // Get active provider
    const provider = getAIConfigInstance().getActiveProvider()
    if (!provider) {
      return { success: false, error: 'No AI provider configured' }
    }
    
    // Get vector search function
    const vectorSearch = async (query: string, limit: number) => {
      const vectorDb = await getVectorDbInstance()
      return await vectorDb.search(options.projectId, query, limit)
    }
    
    // Import workflow module (lazy load)
    const { AIGenerationWorkflow } = await import('./ai/generation-workflow.js')
    
    // Create workflow
    const workflow = new AIGenerationWorkflow(provider, vectorSearch)
    
    // Store for cancellation
    activeGenerations.set(options.sceneId, workflow)
    
    // Run generation (will stream progress via IPC)
    const result = await workflow.generateProse(
      currentProject,
      {
        sceneId: options.sceneId,
        beat: options.beat,
        userPrompt: options.userPrompt,
        temperature: options.temperature,
        maxTokens: options.maxTokens,
      },
      win!
    )
    
    // Clean up
    activeGenerations.delete(options.sceneId)
    
    // Track usage
    if (result.success && result.totalTokens && result.cost) {
      getAIConfigInstance().trackUsage(result.totalTokens, result.cost)
    }
    
    return result
  } catch (error) {
    log.error('Prose generation failed:', error)
    activeGenerations.delete(options.sceneId)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Cancel ongoing prose generation
 */
ipcMain.handle('ai:cancel-generation', async (_, { sceneId }: { sceneId: string }) => {
  try {
    const workflow = activeGenerations.get(sceneId)
    if (workflow) {
      workflow.cancel()
      activeGenerations.delete(sceneId)
      return { success: true }
    }
    return { success: false, error: 'No active generation for this scene' }
  } catch (error) {
    log.error('Failed to cancel generation:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Get context preview for AI generation
 * Returns the context that would be sent to the AI without actually generating
 */
ipcMain.handle('ai:get-context-preview', async (_, options: {
  projectId: string
  sceneId: string
  beat?: string
}) => {
  try {
    // Get current project
    const currentProject = await load_project(options.projectId)
    if (!currentProject) {
      return { success: false, error: 'No project loaded' }
    }
    
    // Get vector search function
    const vectorSearch = async (query: string, limit: number) => {
      const vectorDb = await getVectorDbInstance()
      return await vectorDb.search(options.projectId, query, limit)
    }
    
    // Import context builder
    const { buildSceneContext, formatContextAsPrompt } = await import('./ai/context-builder.js')
    
    // Build context (same as generation workflow)
    const sceneContext = await buildSceneContext(
      currentProject,
      {
        sceneId: options.sceneId,
        beat: options.beat,
        maxPreviousScenes: 3,
      }
    )
    
    if (!sceneContext) {
      return { success: false, error: 'Failed to build scene context' }
    }
    
    // Return structured context + formatted prompt
    return {
      success: true,
      context: sceneContext,
      formattedPrompt: formatContextAsPrompt(sceneContext),
    }
  } catch (error) {
    log.error('Failed to get context preview:', error)
    return { success: false, error: (error as Error).message }
  }
})

/**
 * Analyze prose for state changes
 * 
 * Performance: Runs as separate call after generation
 * Does not block generation itself
 */
ipcMain.handle('ai:analyze-state-changes', async (_, options: {
  projectId: string
  sceneId: string
  prose: string
}) => {
  try {
    // Get current project
    const currentProject = await load_project(options.projectId)
    if (!currentProject) {
      return { success: false, error: 'No project loaded' }
    }
    
    // Get active provider
    const provider = getAIConfigInstance().getActiveProvider()
    if (!provider) {
      return { success: false, error: 'No AI provider configured' }
    }
    
    // Import modules
    const { buildSceneContext } = await import('./ai/context-builder.js')
    const { analyzeStateChanges } = await import('./ai/generation-workflow.js')
    
    // Build context
    const context = await buildSceneContext(currentProject, {
      sceneId: options.sceneId,
    })
    
    if (!context) {
      return { success: false, error: 'Failed to build scene context' }
    }
    
    // Analyze state changes
    const stateChanges = await analyzeStateChanges(
      options.prose,
      provider,
      context
    )
    
    return { success: true, stateChanges }
  } catch (error) {
    log.error('State analysis failed:', error)
    return { success: false, error: (error as Error).message }
  }
})

// =============================================================================
// IPC HANDLERS - WINDOW CONTROLS
// =============================================================================

ipcMain.handle('window:minimize', () => {
  win?.minimize()
})

ipcMain.handle('window:maximize', () => {
  if (win?.isMaximized()) {
    win.unmaximize()
  } else {
    win?.maximize()
  }
})

ipcMain.handle('window:close', () => {
  win?.close()
})

ipcMain.handle('window:is-maximized', () => {
  return win?.isMaximized() || false
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(() => {
  createWindow()
  
  // Initialize Context Manager IPC bridge after window is created
  if (win) {
    initContextManagerBridge(win, VITE_DEV_SERVER_URL, RENDERER_DIST)
  }
})
