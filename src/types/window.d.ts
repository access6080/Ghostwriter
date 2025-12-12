import { GhostFile } from '../../electron/project/types'

export interface ProjectResult {
  success: boolean
  data?: GhostFile
  filePath?: string
  savedAt?: string
  canceled?: boolean
  error?: string
}

export interface ValidationResult {
  valid: boolean
  errors?: string[]
}

export interface AssetResult {
  success: boolean
  relativePath?: string
  absolutePath?: string
  canceled?: boolean
  error?: string
}

export interface FileResult {
  success: boolean
  path?: string
  content?: string
  canceled?: boolean
  error?: string
}

declare global {
  interface Window {
    ipcRenderer: {
      on(channel: string, listener: (event: any, ...args: any[]) => void): void
      off(channel: string, listener?: (...args: any[]) => void): void
      send(channel: string, ...args: any[]): void
      invoke(channel: string, ...args: any[]): Promise<any>
    }
    
    ghostwriter: {
      project: {
        create(title: string, author: string): Promise<ProjectResult>
        open(filePath?: string): Promise<ProjectResult>
        save(filePath: string | undefined, data: GhostFile): Promise<ProjectResult>
        validate(data: unknown): Promise<ValidationResult>
      }
      assets: {
        copyImage(sourcePath: string | undefined, projectPath: string): Promise<AssetResult>
      }
      file: {
        create(path: string, content: string): Promise<FileResult>
        write(path: string, content: string): Promise<FileResult>
        read(path: string): Promise<FileResult>
        delete(path: string): Promise<FileResult>
        chooseDirectory(): Promise<FileResult>
        createDirectory(path: string): Promise<FileResult>
      }
      ai: {
        searchLore(projectId: string, query: string, limit?: number, entityType?: string): Promise<any>
        indexCodex(projectId: string, entries: any[]): Promise<any>
        rebuildIndex(projectId: string, entries: any[]): Promise<any>
        getIndexStats(projectId: string): Promise<any>
        deleteEntry(projectId: string, entityId: string): Promise<any>
        getSettings(): Promise<any>
        updateSettings(settings: any): Promise<any>
        setApiKey(provider: string, apiKey: string): Promise<any>
        setModel(provider: string, model: string): Promise<any>
        setActiveProvider(provider: string): Promise<any>
        testConnection(provider: string): Promise<any>
        getModels(provider: string): Promise<any>
        complete(options: any): Promise<any>
        resetUsage(): Promise<any>
        getContextPreview(options: {
          projectId: string
          sceneId: string
          beat?: string
        }): Promise<{
          success: boolean
          context?: any
          formattedPrompt?: string
          error?: string
        }>
        generateProse(options: {
          projectId: string
          sceneId: string
          beat?: string
          userPrompt?: string
          temperature?: number
          maxTokens?: number
        }): Promise<any>
        cancelGeneration(sceneId: string): Promise<any>
        analyzeStateChanges(options: {
          projectId: string
          sceneId: string
          prose: string
        }): Promise<any>
        onGenerationProgress(callback: (progress: any) => void): () => void
      }
      window: {
        minimize(): Promise<void>
        maximize(): Promise<void>
        close(): Promise<void>
        isMaximized(): Promise<boolean>
      }
      contextManager: {
        // Window management
        open(options?: { projectId?: string; sceneId?: string }): Promise<{ success: boolean; windowId?: number; error?: string }>
        close(): Promise<{ success: boolean }>
        isOpen(): Promise<{ isOpen: boolean }>
        focus(): Promise<{ success: boolean; error?: string }>
        
        // State management
        getState(): Promise<any>
        setScene(projectId: string, sceneId: string): Promise<{ success: boolean }>
        
        // Template management
        getTemplates(category?: string): Promise<any[]>
        getTemplate(templateId: string): Promise<any>
        createTemplate(template: any): Promise<{ success: boolean; template?: any; errors?: string[] }>
        updateTemplate(templateId: string, updates: any): Promise<{ success: boolean; template?: any; errors?: string[] }>
        deleteTemplate(templateId: string): Promise<{ success: boolean; error?: string }>
        selectTemplate(templateId: string | null): Promise<{ success: boolean }>
        
        // Context building
        buildContext(options: {
          projectId: string
          sceneId: string
          beat?: string
          templateId?: string
        }): Promise<{
          success: boolean
          context?: any
          templateContext?: any
          compiledPrompt?: string
          error?: string
        }>
        
        // AI Generation
        generate(options: {
          projectId: string
          sceneId: string
          type: 'generation' | 'rewrite' | 'analysis'
          templateId?: string
          userPrompt?: string
          temperature?: number
          maxTokens?: number
          existingProse?: string
        }): Promise<{ success: boolean; jobId?: string; error?: string }>
        cancelGeneration(jobId: string): Promise<{ success: boolean }>
        getJob(jobId: string): Promise<any>
        getHistory(sceneId: string): Promise<any[]>
        applyOutput(options: { sceneId: string; output: string }): Promise<{ success: boolean }>
        
        // Manuscript access
        getManuscript(projectId: string): Promise<{ success: boolean; manuscript?: any; error?: string }>
        
        // Cross-window sync
        notifySceneChange(projectId: string, sceneId: string): Promise<{ success: boolean }>
        notifyProjectClose(): Promise<{ success: boolean }>
        
        // Event listeners
        onStateUpdate(callback: (state: any) => void): () => void
        onSceneChanged(callback: (data: any) => void): () => void
        onProjectClosed(callback: () => void): () => void
        onTemplatesUpdated(callback: (templates: any[]) => void): () => void
        onGenerationProgress(callback: (data: any) => void): () => void
        onGenerationComplete(callback: (data: any) => void): () => void
        onGenerationError(callback: (data: any) => void): () => void
      }
      platform: string
    }
  }
}

export {}
