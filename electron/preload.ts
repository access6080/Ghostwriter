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
  },
})
