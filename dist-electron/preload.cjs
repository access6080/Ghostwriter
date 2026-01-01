"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("ipcRenderer", {
  on(...args) {
    const [channel, listener] = args;
    return electron.ipcRenderer.on(channel, (event, ...args2) => listener(event, ...args2));
  },
  off(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.off(channel, ...omit);
  },
  send(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.send(channel, ...omit);
  },
  invoke(...args) {
    const [channel, ...omit] = args;
    return electron.ipcRenderer.invoke(channel, ...omit);
  }
});
electron.contextBridge.exposeInMainWorld("ghostwriter", {
  // Project operations
  project: {
    create: (title, author) => electron.ipcRenderer.invoke("project:create", { title, author }),
    open: (filePath) => electron.ipcRenderer.invoke("project:open", { filePath }),
    save: (filePath, data) => electron.ipcRenderer.invoke("project:save", { filePath, data }),
    validate: (data) => electron.ipcRenderer.invoke("project:validate", { data })
  },
  // Asset operations
  assets: {
    copyImage: (sourcePath, projectPath) => electron.ipcRenderer.invoke("assets:copy-image", { sourcePath, projectPath })
  },
  // File operations
  file: {
    create: (path, content) => electron.ipcRenderer.invoke("file:create", { path, content }),
    write: (path, content) => electron.ipcRenderer.invoke("file:write", { path, content }),
    read: (path) => electron.ipcRenderer.invoke("file:read", { path }),
    chooseDirectory: () => electron.ipcRenderer.invoke("file:choose-directory"),
    createDirectory: (path) => electron.ipcRenderer.invoke("file:create-directory", { path }),
    delete: (path) => electron.ipcRenderer.invoke("file:delete", { path })
  },
  // AI / Vector Search operations
  ai: {
    searchLore: (projectId, query, limit, entityType) => electron.ipcRenderer.invoke("ai:search-lore", { projectId, query, limit, entityType }),
    indexCodex: (projectId, entries) => electron.ipcRenderer.invoke("ai:index-codex", { projectId, entries }),
    rebuildIndex: (projectId, entries) => electron.ipcRenderer.invoke("ai:rebuild-index", { projectId, entries }),
    getIndexStats: (projectId) => electron.ipcRenderer.invoke("ai:get-index-stats", { projectId }),
    deleteEntry: (projectId, entityId) => electron.ipcRenderer.invoke("ai:delete-entry", { projectId, entityId }),
    // AI Provider Settings
    getSettings: () => electron.ipcRenderer.invoke("ai:get-settings"),
    updateSettings: (settings) => electron.ipcRenderer.invoke("ai:update-settings", settings),
    setApiKey: (provider, apiKey) => electron.ipcRenderer.invoke("ai:set-api-key", { provider, apiKey }),
    setModel: (provider, model) => electron.ipcRenderer.invoke("ai:set-model", { provider, model }),
    setActiveProvider: (provider) => electron.ipcRenderer.invoke("ai:set-active-provider", provider),
    testConnection: (provider) => electron.ipcRenderer.invoke("ai:test-connection", provider),
    getModels: (provider) => electron.ipcRenderer.invoke("ai:get-models", provider),
    complete: (options) => electron.ipcRenderer.invoke("ai:complete", options),
    resetUsage: () => electron.ipcRenderer.invoke("ai:reset-usage"),
    // AI Generation (Phase 10)
    generateProse: (options) => electron.ipcRenderer.invoke("ai:generate-prose", options),
    cancelGeneration: (sceneId) => electron.ipcRenderer.invoke("ai:cancel-generation", { sceneId }),
    getContextPreview: (options) => electron.ipcRenderer.invoke("ai:get-context-preview", options),
    analyzeStateChanges: (options) => electron.ipcRenderer.invoke("ai:analyze-state-changes", options),
    // Listen for generation progress
    onGenerationProgress: (callback) => {
      const listener = (_event, progress) => callback(progress);
      electron.ipcRenderer.on("ai:generation-progress", listener);
      return () => electron.ipcRenderer.removeListener("ai:generation-progress", listener);
    }
  },
  // Context Manager operations
  contextManager: {
    // Window management
    open: (options) => electron.ipcRenderer.invoke("context-manager:open", options),
    close: () => electron.ipcRenderer.invoke("context-manager:close"),
    isOpen: () => electron.ipcRenderer.invoke("context-manager:is-open"),
    focus: () => electron.ipcRenderer.invoke("context-manager:focus"),
    // State management
    getState: () => electron.ipcRenderer.invoke("context-manager:get-state"),
    setScene: (projectId, sceneId) => electron.ipcRenderer.invoke("context-manager:set-scene", { projectId, sceneId }),
    // Template management
    getTemplates: (category) => electron.ipcRenderer.invoke("context-manager:get-templates", category),
    getTemplate: (templateId) => electron.ipcRenderer.invoke("context-manager:get-template", templateId),
    createTemplate: (template) => electron.ipcRenderer.invoke("context-manager:create-template", template),
    updateTemplate: (templateId, updates) => electron.ipcRenderer.invoke("context-manager:update-template", templateId, updates),
    deleteTemplate: (templateId) => electron.ipcRenderer.invoke("context-manager:delete-template", templateId),
    selectTemplate: (templateId) => electron.ipcRenderer.invoke("context-manager:select-template", templateId),
    // Context building
    buildContext: (options) => electron.ipcRenderer.invoke("context-manager:build-context", options),
    // Configuration management (Context Packages & Prompt Presets)
    getConfiguration: (projectId) => electron.ipcRenderer.invoke("context-manager:get-configuration", projectId),
    getContextPackages: (projectId) => electron.ipcRenderer.invoke("context-manager:get-context-packages", projectId),
    createContextPackage: (projectId, packageData) => electron.ipcRenderer.invoke("context-manager:create-context-package", { projectId, package: packageData }),
    updateContextPackage: (projectId, packageId, updates) => electron.ipcRenderer.invoke("context-manager:update-context-package", { projectId, packageId, updates }),
    deleteContextPackage: (projectId, packageId) => electron.ipcRenderer.invoke("context-manager:delete-context-package", { projectId, packageId }),
    getPromptPresets: (projectId) => electron.ipcRenderer.invoke("context-manager:get-prompt-presets", projectId),
    createPromptPreset: (projectId, presetData) => electron.ipcRenderer.invoke("context-manager:create-prompt-preset", { projectId, preset: presetData }),
    updatePromptPreset: (projectId, presetId, updates) => electron.ipcRenderer.invoke("context-manager:update-prompt-preset", { projectId, presetId, updates }),
    deletePromptPreset: (projectId, presetId) => electron.ipcRenderer.invoke("context-manager:delete-prompt-preset", { projectId, presetId }),
    setProjectDefaults: (projectId, defaults) => electron.ipcRenderer.invoke("context-manager:set-project-defaults", { projectId, ...defaults }),
    assignSceneConfig: (projectId, sceneId, config) => electron.ipcRenderer.invoke("context-manager:assign-scene-config", { projectId, sceneId, ...config }),
    getSceneConfig: (projectId, sceneId) => electron.ipcRenderer.invoke("context-manager:get-scene-config", { projectId, sceneId }),
    // AI Generation
    generate: (options) => electron.ipcRenderer.invoke("context-manager:generate", options),
    cancelGeneration: (jobId) => electron.ipcRenderer.invoke("context-manager:cancel-generation", jobId),
    getJob: (jobId) => electron.ipcRenderer.invoke("context-manager:get-job", jobId),
    getHistory: (sceneId) => electron.ipcRenderer.invoke("context-manager:get-history", sceneId),
    applyOutput: (options) => electron.ipcRenderer.invoke("context-manager:apply-output", options),
    // Manuscript access
    getManuscript: (projectId) => electron.ipcRenderer.invoke("context-manager:get-manuscript", projectId),
    // Function resolution for unified composer
    resolveFunctions: (prompt, sceneId, enrich) => electron.ipcRenderer.invoke("context-manager:resolve-composer-functions", { prompt, sceneId, enrich }),
    // Cross-window sync
    notifySceneChange: (projectId, sceneId) => electron.ipcRenderer.invoke("context-manager:notify-scene-change", { projectId, sceneId }),
    notifyProjectClose: () => electron.ipcRenderer.invoke("context-manager:notify-project-close"),
    // Listen for state updates
    onStateUpdate: (callback) => {
      const listener = (_event, state) => callback(state);
      electron.ipcRenderer.on("context-manager:state-update", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:state-update", listener);
    },
    onSceneChanged: (callback) => {
      const listener = (_event, data) => callback(data);
      electron.ipcRenderer.on("context-manager:scene-changed", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:scene-changed", listener);
    },
    onProjectClosed: (callback) => {
      const listener = () => callback();
      electron.ipcRenderer.on("context-manager:project-closed", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:project-closed", listener);
    },
    onTemplatesUpdated: (callback) => {
      const listener = (_event, templates) => callback(templates);
      electron.ipcRenderer.on("context-manager:templates-updated", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:templates-updated", listener);
    },
    onGenerationProgress: (callback) => {
      const listener = (_event, data) => callback(data);
      electron.ipcRenderer.on("context-manager:generation-progress", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:generation-progress", listener);
    },
    onGenerationComplete: (callback) => {
      const listener = (_event, data) => callback(data);
      electron.ipcRenderer.on("context-manager:generation-complete", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:generation-complete", listener);
    },
    onGenerationError: (callback) => {
      const listener = (_event, data) => callback(data);
      electron.ipcRenderer.on("context-manager:generation-error", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:generation-error", listener);
    },
    onConfigurationUpdated: (callback) => {
      const listener = (_event, configuration) => callback(configuration);
      electron.ipcRenderer.on("context-manager:configuration-updated", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:configuration-updated", listener);
    },
    onSceneConfigUpdated: (callback) => {
      const listener = (_event, data) => callback(data);
      electron.ipcRenderer.on("context-manager:scene-config-updated", listener);
      return () => electron.ipcRenderer.removeListener("context-manager:scene-config-updated", listener);
    }
  },
  // Window controls
  window: {
    minimize: () => electron.ipcRenderer.invoke("window:minimize"),
    maximize: () => electron.ipcRenderer.invoke("window:maximize"),
    close: () => electron.ipcRenderer.invoke("window:close"),
    isMaximized: () => electron.ipcRenderer.invoke("window:is-maximized")
  },
  // Platform info
  platform: process.platform
});
