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
