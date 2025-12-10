/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string
    /** /dist/ or /public/ */
    VITE_PUBLIC: string
  }
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
  ipcRenderer: import('electron').IpcRenderer
  ghostwriter: {
    project: {
      create: (title: string, author: string) => Promise<any>
      open: (filePath?: string) => Promise<any>
      save: (filePath: string | undefined, data: any) => Promise<any>
      validate: (data: unknown) => Promise<any>
    }
    assets: {
      copyImage: (sourcePath: string | undefined, projectPath: string) => Promise<any>
    }
    file: {
      create: (path: string, content: string) => Promise<any>
      write: (path: string, content: string) => Promise<any>
      read: (path: string) => Promise<any>
      chooseDirectory: () => Promise<any>
      createDirectory: (path: string) => Promise<any>
      delete: (path: string) => Promise<any>
    }
    ai: {
      searchLore: (projectId: string, query: string, limit?: number, entityType?: string) => Promise<{
        success: boolean
        results?: Array<{
          entityId: string
          name: string
          type: string
          description: string
          score: number
          aliases?: string[]
        }>
        error?: string
      }>
      indexCodex: (projectId: string, entries: any[]) => Promise<{ success: boolean; count?: number; error?: string }>
      rebuildIndex: (projectId: string, entries: any[]) => Promise<{ success: boolean; count?: number; error?: string }>
      getIndexStats: (projectId: string) => Promise<{
        success: boolean
        stats?: { totalEntries: number; byType: Record<string, number> }
        error?: string
      }>
      deleteEntry: (projectId: string, entityId: string) => Promise<{ success: boolean; error?: string }>
    }
  }
}
