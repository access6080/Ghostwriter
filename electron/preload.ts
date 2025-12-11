import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})

// --------- Expose type-safe API for Ghostwriter ---------
contextBridge.exposeInMainWorld('ghostwriter', {
  // Project operations
  project: {
    create: (title: string, author: string) =>
      ipcRenderer.invoke('project:create', { title, author }),
    open: (filePath?: string) =>
      ipcRenderer.invoke('project:open', { filePath }),
    save: (filePath: string | undefined, data: any) =>
      ipcRenderer.invoke('project:save', { filePath, data }),
    validate: (data: unknown) =>
      ipcRenderer.invoke('project:validate', { data }),
  },

  // Asset operations
  assets: {
    copyImage: (sourcePath: string | undefined, projectPath: string) =>
      ipcRenderer.invoke('assets:copy-image', { sourcePath, projectPath }),
  },

  // File operations
  file: {
    create: (path: string, content: string) =>
      ipcRenderer.invoke('file:create', { path, content }),
    write: (path: string, content: string) =>
      ipcRenderer.invoke('file:write', { path, content }),
    read: (path: string) =>
      ipcRenderer.invoke('file:read', { path }),
    chooseDirectory: () =>
      ipcRenderer.invoke('file:choose-directory'),
    createDirectory: (path: string) =>
      ipcRenderer.invoke('file:create-directory', { path }),
    delete: (path: string) =>
      ipcRenderer.invoke('file:delete', { path }),
  },

  // AI / Vector Search operations
  ai: {
    searchLore: (projectId: string, query: string, limit?: number, entityType?: string) =>
      ipcRenderer.invoke('ai:search-lore', { projectId, query, limit, entityType }),
    indexCodex: (projectId: string, entries: any[]) =>
      ipcRenderer.invoke('ai:index-codex', { projectId, entries }),
    rebuildIndex: (projectId: string, entries: any[]) =>
      ipcRenderer.invoke('ai:rebuild-index', { projectId, entries }),
    getIndexStats: (projectId: string) =>
      ipcRenderer.invoke('ai:get-index-stats', { projectId }),
    deleteEntry: (projectId: string, entityId: string) =>
      ipcRenderer.invoke('ai:delete-entry', { projectId, entityId }),
    // AI Provider Settings
    getSettings: () =>
      ipcRenderer.invoke('ai:get-settings'),
    updateSettings: (settings: any) =>
      ipcRenderer.invoke('ai:update-settings', settings),
    setApiKey: (provider: string, apiKey: string) =>
      ipcRenderer.invoke('ai:set-api-key', { provider, apiKey }),
    setModel: (provider: string, model: string) =>
      ipcRenderer.invoke('ai:set-model', { provider, model }),
    setActiveProvider: (provider: string) =>
      ipcRenderer.invoke('ai:set-active-provider', provider),
    testConnection: (provider: string) =>
      ipcRenderer.invoke('ai:test-connection', provider),
    getModels: (provider: string) =>
      ipcRenderer.invoke('ai:get-models', provider),
    complete: (options: any) =>
      ipcRenderer.invoke('ai:complete', options),
    resetUsage: () =>
      ipcRenderer.invoke('ai:reset-usage'),
    // AI Generation (Phase 10)
    generateProse: (options: {
      projectId: string
      sceneId: string
      beat?: string
      userPrompt?: string
      temperature?: number
      maxTokens?: number
    }) =>
      ipcRenderer.invoke('ai:generate-prose', options),
    cancelGeneration: (sceneId: string) =>
      ipcRenderer.invoke('ai:cancel-generation', { sceneId }),
    getContextPreview: (options: {
      projectId: string
      sceneId: string
      beat?: string
    }) =>
      ipcRenderer.invoke('ai:get-context-preview', options),
    analyzeStateChanges: (options: {
      projectId: string
      sceneId: string
      prose: string
    }) =>
      ipcRenderer.invoke('ai:analyze-state-changes', options),
    // Listen for generation progress
    onGenerationProgress: (callback: (progress: any) => void) => {
      const listener = (_event: any, progress: any) => callback(progress)
      ipcRenderer.on('ai:generation-progress', listener)
      return () => ipcRenderer.removeListener('ai:generation-progress', listener)
    },
  },

  // Window controls
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  },

  // Platform info
  platform: process.platform,
})
