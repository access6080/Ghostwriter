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

  // Context Manager operations
  contextManager: {
    // Window management
    open: (options?: { projectId?: string; sceneId?: string }) =>
      ipcRenderer.invoke('context-manager:open', options),
    close: () =>
      ipcRenderer.invoke('context-manager:close'),
    isOpen: () =>
      ipcRenderer.invoke('context-manager:is-open'),
    focus: () =>
      ipcRenderer.invoke('context-manager:focus'),
    
    // State management
    getState: () =>
      ipcRenderer.invoke('context-manager:get-state'),
    setScene: (projectId: string, sceneId: string) =>
      ipcRenderer.invoke('context-manager:set-scene', { projectId, sceneId }),
    
    // Template management
    getTemplates: (category?: string) =>
      ipcRenderer.invoke('context-manager:get-templates', category),
    getTemplate: (templateId: string) =>
      ipcRenderer.invoke('context-manager:get-template', templateId),
    createTemplate: (template: any) =>
      ipcRenderer.invoke('context-manager:create-template', template),
    updateTemplate: (templateId: string, updates: any) =>
      ipcRenderer.invoke('context-manager:update-template', templateId, updates),
    deleteTemplate: (templateId: string) =>
      ipcRenderer.invoke('context-manager:delete-template', templateId),
    selectTemplate: (templateId: string | null) =>
      ipcRenderer.invoke('context-manager:select-template', templateId),
    
    // Context building
    buildContext: (options: {
      projectId: string
      sceneId: string
      beat?: string
      templateId?: string
    }) =>
      ipcRenderer.invoke('context-manager:build-context', options),
    
    // Configuration management (Context Packages & Prompt Presets)
    getConfiguration: (projectId: string) =>
      ipcRenderer.invoke('context-manager:get-configuration', projectId),
    getContextPackages: (projectId: string) =>
      ipcRenderer.invoke('context-manager:get-context-packages', projectId),
    createContextPackage: (projectId: string, packageData: any) =>
      ipcRenderer.invoke('context-manager:create-context-package', { projectId, package: packageData }),
    updateContextPackage: (projectId: string, packageId: string, updates: any) =>
      ipcRenderer.invoke('context-manager:update-context-package', { projectId, packageId, updates }),
    deleteContextPackage: (projectId: string, packageId: string) =>
      ipcRenderer.invoke('context-manager:delete-context-package', { projectId, packageId }),
    getPromptPresets: (projectId: string) =>
      ipcRenderer.invoke('context-manager:get-prompt-presets', projectId),
    createPromptPreset: (projectId: string, presetData: any) =>
      ipcRenderer.invoke('context-manager:create-prompt-preset', { projectId, preset: presetData }),
    updatePromptPreset: (projectId: string, presetId: string, updates: any) =>
      ipcRenderer.invoke('context-manager:update-prompt-preset', { projectId, presetId, updates }),
    deletePromptPreset: (projectId: string, presetId: string) =>
      ipcRenderer.invoke('context-manager:delete-prompt-preset', { projectId, presetId }),
    setProjectDefaults: (projectId: string, defaults: { defaultContextRef?: string; defaultPromptRef?: string }) =>
      ipcRenderer.invoke('context-manager:set-project-defaults', { projectId, ...defaults }),
    assignSceneConfig: (projectId: string, sceneId: string, config: { contextPackageRef?: string | null; promptPresetRef?: string | null }) =>
      ipcRenderer.invoke('context-manager:assign-scene-config', { projectId, sceneId, ...config }),
    getSceneConfig: (projectId: string, sceneId: string) =>
      ipcRenderer.invoke('context-manager:get-scene-config', { projectId, sceneId }),
    
    // AI Generation
    generate: (options: {
      projectId: string
      sceneId: string
      type: string
      templateId?: string
      userPrompt?: string
      temperature?: number
      maxTokens?: number
      existingProse?: string
    }) =>
      ipcRenderer.invoke('context-manager:generate', options),
    cancelGeneration: (jobId: string) =>
      ipcRenderer.invoke('context-manager:cancel-generation', jobId),
    getJob: (jobId: string) =>
      ipcRenderer.invoke('context-manager:get-job', jobId),
    getHistory: (sceneId: string) =>
      ipcRenderer.invoke('context-manager:get-history', sceneId),
    applyOutput: (options: { sceneId: string; output: string }) =>
      ipcRenderer.invoke('context-manager:apply-output', options),
    
    // Manuscript access
    getManuscript: (projectId: string) =>
      ipcRenderer.invoke('context-manager:get-manuscript', projectId),
    
    // Function resolution for unified composer
    resolveFunctions: (prompt: string, sceneId?: string, enrich?: boolean) =>
      ipcRenderer.invoke('context-manager:resolve-composer-functions', { prompt, sceneId, enrich }),
    
    // Cross-window sync
    notifySceneChange: (projectId: string, sceneId: string) =>
      ipcRenderer.invoke('context-manager:notify-scene-change', { projectId, sceneId }),
    notifyProjectClose: () =>
      ipcRenderer.invoke('context-manager:notify-project-close'),
    
    // Listen for state updates
    onStateUpdate: (callback: (state: any) => void) => {
      const listener = (_event: any, state: any) => callback(state)
      ipcRenderer.on('context-manager:state-update', listener)
      return () => ipcRenderer.removeListener('context-manager:state-update', listener)
    },
    onSceneChanged: (callback: (data: any) => void) => {
      const listener = (_event: any, data: any) => callback(data)
      ipcRenderer.on('context-manager:scene-changed', listener)
      return () => ipcRenderer.removeListener('context-manager:scene-changed', listener)
    },
    onProjectClosed: (callback: () => void) => {
      const listener = () => callback()
      ipcRenderer.on('context-manager:project-closed', listener)
      return () => ipcRenderer.removeListener('context-manager:project-closed', listener)
    },
    onTemplatesUpdated: (callback: (templates: any[]) => void) => {
      const listener = (_event: any, templates: any[]) => callback(templates)
      ipcRenderer.on('context-manager:templates-updated', listener)
      return () => ipcRenderer.removeListener('context-manager:templates-updated', listener)
    },
    onGenerationProgress: (callback: (data: any) => void) => {
      const listener = (_event: any, data: any) => callback(data)
      ipcRenderer.on('context-manager:generation-progress', listener)
      return () => ipcRenderer.removeListener('context-manager:generation-progress', listener)
    },
    onGenerationComplete: (callback: (data: any) => void) => {
      const listener = (_event: any, data: any) => callback(data)
      ipcRenderer.on('context-manager:generation-complete', listener)
      return () => ipcRenderer.removeListener('context-manager:generation-complete', listener)
    },
    onGenerationError: (callback: (data: any) => void) => {
      const listener = (_event: any, data: any) => callback(data)
      ipcRenderer.on('context-manager:generation-error', listener)
      return () => ipcRenderer.removeListener('context-manager:generation-error', listener)
    },
    onConfigurationUpdated: (callback: (configuration: any) => void) => {
      const listener = (_event: any, configuration: any) => callback(configuration)
      ipcRenderer.on('context-manager:configuration-updated', listener)
      return () => ipcRenderer.removeListener('context-manager:configuration-updated', listener)
    },
    onSceneConfigUpdated: (callback: (data: any) => void) => {
      const listener = (_event: any, data: any) => callback(data)
      ipcRenderer.on('context-manager:scene-config-updated', listener)
      return () => ipcRenderer.removeListener('context-manager:scene-config-updated', listener)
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
