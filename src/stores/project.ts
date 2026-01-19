import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { v4 as uuidv4 } from 'uuid'
import type {
  GhostFile,
  ManuscriptNode,
  CodexEntry,
  EntityType,
  EntityState,
  NodeType,
} from '../../electron/project/types'
import { getVectorDbSettings } from '../features/settings/GeneralSettings'

interface ProjectState {
  // Current project data
  currentProject: GhostFile | null
  filePath: string | null
  isDirty: boolean
  lastSaved: string | null
  
  // Active scene for prose editor
  activeSceneId: string | null
  
  // Auto-save
  autoSaveEnabled: boolean
  autoSaveInterval: number // in milliseconds
  
  // Actions - Project Management
  createProject: (title: string, author: string, location?: string) => Promise<void>
  loadProject: (filePath?: string) => Promise<void>
  saveProject: (filePath?: string) => Promise<void>
  closeProject: () => void
  
  // Actions - UI State
  setActiveScene: (sceneId: string | null) => void
  
  // Actions - Manifest
  updateManifest: (updates: Partial<GhostFile['manifest']>) => void
  
  // Actions - Codex
  addCodexEntry: (type: EntityType, data: Omit<CodexEntry, 'id' | 'type' | 'createdAt' | 'updatedAt'>) => string
  updateCodexEntry: (id: string, data: Partial<CodexEntry>) => void
  deleteCodexEntry: (id: string) => void
  getCodexEntry: (id: string) => CodexEntry | null
  
  // Actions - Manuscript
  addManuscriptNode: (
    parentId: string | null,
    type: NodeType,
    title: string,
    description?: string,
    metadata?: Record<string, string>,
    insertIndex?: number
  ) => string
  updateManuscriptNode: (id: string, data: Partial<ManuscriptNode>) => void
  deleteManuscriptNode: (id: string) => void
  moveManuscriptNode: (nodeId: string, newParentId: string | null, index: number) => void
  getManuscriptNode: (id: string) => ManuscriptNode | null
  
  // Actions - Timeline (State Management)
  setEntityStateForScene: (sceneId: string, entityId: string, state: EntityState) => void
  getEntityStateForScene: (sceneId: string, entityId: string) => EntityState
  clearEntityStateForScene: (sceneId: string, entityId: string) => void
  
  // Utility
  markDirty: () => void
  markClean: () => void
}

export const useProjectStore = create<ProjectState>()(
  immer((set, get) => ({
    // Initial state
    currentProject: null,
    filePath: null,
    isDirty: false,
    lastSaved: null,
    activeSceneId: null,
    autoSaveEnabled: true,
    autoSaveInterval: 2000,

    // =============================================================================
    // PROJECT MANAGEMENT
    // =============================================================================

    createProject: async (title: string, author: string, location?: string) => {
      try {
        const result = await window.ghostwriter.project.create(title, author)
        if (result.success && result.data) {
          // Deep clone to ensure clean object for Immer
          const projectData = JSON.parse(JSON.stringify(result.data))
          
          set((state) => {
            state.currentProject = projectData
            state.filePath = null
            state.isDirty = true
            state.lastSaved = null
          })
          
          // If location is provided, create project directory and save
          if (location) {
            const sanitizedTitle = title.replace(/[^a-zA-Z0-9-_ ]/g, '_')
            const projectDir = `${location}/${sanitizedTitle}`
            const savePath = `${projectDir}/${sanitizedTitle}.ghost`
            
            // Create project directory via IPC
            await window.ghostwriter.file.createDirectory(projectDir)
            
            // Save project file inside the directory
            await get().saveProject(savePath)
          }
        } else {
          throw new Error(result.error || 'Failed to create project')
        }
      } catch (error) {
        console.error('Failed to create project:', error)
        throw error
      }
    },

    loadProject: async (filePath?: string) => {
      try {
        const result = await window.ghostwriter.project.open(filePath)
        if (result.success && result.data) {
          const projectPath = result.filePath || null
          set((state) => {
            state.currentProject = result.data!
            state.filePath = projectPath
            state.isDirty = false
            state.lastSaved = result.data!.manifest.lastSavedAt
          })

          // Auto-index on load if enabled
          const settings = getVectorDbSettings()
          if (settings.autoIndexMode === 'on-load' && projectPath && result.data.codex) {
            const entries = Object.values(result.data.codex)
            if (entries.length > 0) {
              window.ghostwriter.ai.indexCodex(projectPath, entries)
                .catch((err) => console.error('Failed to auto-index on load:', err))
            }
          }
        } else if (!result.canceled) {
          throw new Error(result.error || 'Failed to load project')
        }
      } catch (error) {
        console.error('Failed to load project:', error)
        throw error
      }
    },

    saveProject: async (filePath?: string) => {
      const { currentProject } = get()
      if (!currentProject) {
        throw new Error('No project to save')
      }

      try {
        const targetPath = filePath || get().filePath
        const result = await window.ghostwriter.project.save(targetPath || undefined, currentProject)
        
        if (result.success) {
          set((state) => {
            state.filePath = result.filePath || state.filePath
            state.isDirty = false
            state.lastSaved = result.savedAt || new Date().toISOString()
          })

          // Auto-index on save if enabled
          const settings = getVectorDbSettings()
          if (settings.autoIndexMode === 'on-save' && targetPath && currentProject.codex) {
            const entries = Object.values(currentProject.codex)
            if (entries.length > 0) {
              window.ghostwriter.ai.indexCodex(targetPath, entries)
                .catch((err) => console.error('Failed to auto-index on save:', err))
            }
          }
        } else if (!result.canceled) {
          throw new Error(result.error || 'Failed to save project')
        }
      } catch (error) {
        console.error('Failed to save project:', error)
        throw error
      }
    },

    closeProject: () => {
      set((state) => {
        state.currentProject = null
        state.filePath = null
        state.isDirty = false
        state.lastSaved = null
        state.activeSceneId = null
      })
    },

    // =============================================================================
    // UI STATE
    // =============================================================================

    setActiveScene: (sceneId) => {
      set((state) => {
        state.activeSceneId = sceneId
      })
    },

    // =============================================================================
    // MANIFEST
    // =============================================================================

    updateManifest: (updates) => {
      set((state) => {
        if (state.currentProject) {
          state.currentProject.manifest = {
            ...state.currentProject.manifest,
            ...updates,
          }
          state.isDirty = true
        }
      })
    },

    // =============================================================================
    // CODEX
    // =============================================================================

    addCodexEntry: (type, data) => {
      const id = uuidv4()
      const now = new Date().toISOString()
      
      set((state) => {
        if (state.currentProject) {
          state.currentProject.codex[id] = {
            ...data,
            id,
            type,
            createdAt: now,
            updatedAt: now,
          }
          state.isDirty = true
        }
      })
      
      return id
    },

    updateCodexEntry: (id, data) => {
      set((state) => {
        if (state.currentProject?.codex[id]) {
          state.currentProject.codex[id] = {
            ...state.currentProject.codex[id],
            ...data,
            updatedAt: new Date().toISOString(),
          }
          state.isDirty = true
        }
      })
    },

    deleteCodexEntry: (id) => {
      const state = get()
      set((draft) => {
        if (draft.currentProject?.codex[id]) {
          delete draft.currentProject.codex[id]
          draft.isDirty = true
        }
      })
      
      // Also delete from vector index
      if (state.filePath) {
        window.ghostwriter.ai.deleteEntry(state.filePath, id).catch((error) => {
          console.error('Failed to delete from vector index:', error)
        })
      }
    },

    getCodexEntry: (id) => {
      return get().currentProject?.codex[id] || null
    },

    // =============================================================================
    // MANUSCRIPT
    // =============================================================================

    addManuscriptNode: (parentId, type, title, description, metadata, insertIndex) => {
      const id = uuidv4()
      const now = new Date().toISOString()
      
      const newNode: ManuscriptNode = {
        id,
        type,
        title,
        children: [],
        createdAt: now,
        updatedAt: now,
        wordCount: 0,
        contextRefs: [],
        ...(description && { description }),
        ...(metadata && { metadata }),
      }

      set((state) => {
        if (!state.currentProject) return

        if (parentId === null) {
          // Add to root
          if (insertIndex !== undefined) {
            state.currentProject.manuscript.splice(insertIndex, 0, newNode)
          } else {
            state.currentProject.manuscript.push(newNode)
          }
        } else {
          // Find parent and add to its children
          const findAndAddToParent = (nodes: ManuscriptNode[]): boolean => {
            for (const node of nodes) {
              if (node.id === parentId) {
                if (insertIndex !== undefined) {
                  node.children.splice(insertIndex, 0, newNode)
                } else {
                  node.children.push(newNode)
                }
                return true
              }
              if (findAndAddToParent(node.children)) return true
            }
            return false
          }
          findAndAddToParent(state.currentProject.manuscript)
        }
        
        state.isDirty = true
      })
      
      return id
    },

    updateManuscriptNode: (id, data) => {
      set((state) => {
        if (!state.currentProject) return

        const findAndUpdate = (nodes: ManuscriptNode[]): boolean => {
          for (const node of nodes) {
            if (node.id === id) {
              Object.assign(node, data, { updatedAt: new Date().toISOString() })
              return true
            }
            if (findAndUpdate(node.children)) return true
          }
          return false
        }
        
        if (findAndUpdate(state.currentProject.manuscript)) {
          state.isDirty = true
        }
      })
    },

    deleteManuscriptNode: (id) => {
      set((state) => {
        if (!state.currentProject) return

        const findAndDelete = (nodes: ManuscriptNode[]): boolean => {
          for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].id === id) {
              nodes.splice(i, 1)
              return true
            }
            if (findAndDelete(nodes[i].children)) return true
          }
          return false
        }
        
        if (findAndDelete(state.currentProject.manuscript)) {
          state.isDirty = true
        }
      })
    },

    moveManuscriptNode: (nodeId, newParentId, index) => {
      set((state) => {
        if (!state.currentProject) return

        let nodeToMove: ManuscriptNode | null = null
        
        // Extract node
        const extractNode = (nodes: ManuscriptNode[]): boolean => {
          for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].id === nodeId) {
              nodeToMove = nodes.splice(i, 1)[0]
              return true
            }
            if (extractNode(nodes[i].children)) return true
          }
          return false
        }
        
        extractNode(state.currentProject.manuscript)
        
        if (!nodeToMove) return
        
        // Insert at new location
        if (newParentId === null) {
          state.currentProject.manuscript.splice(index, 0, nodeToMove)
        } else {
          const insertIntoParent = (nodes: ManuscriptNode[]): boolean => {
            for (const node of nodes) {
              if (node.id === newParentId) {
                node.children.splice(index, 0, nodeToMove!)
                return true
              }
              if (insertIntoParent(node.children)) return true
            }
            return false
          }
          insertIntoParent(state.currentProject.manuscript)
        }
        
        state.isDirty = true
      })
    },

    getManuscriptNode: (id) => {
      const project = get().currentProject
      if (!project) return null

      const findNode = (nodes: ManuscriptNode[]): ManuscriptNode | null => {
        for (const node of nodes) {
          if (node.id === id) return node
          const found = findNode(node.children)
          if (found) return found
        }
        return null
      }
      
      return findNode(project.manuscript)
    },

    // =============================================================================
    // TIMELINE
    // =============================================================================

    setEntityStateForScene: (sceneId, entityId, state) => {
      set((draft) => {
        if (!draft.currentProject) return

        if (!draft.currentProject.timeline[sceneId]) {
          draft.currentProject.timeline[sceneId] = {}
        }
        
        draft.currentProject.timeline[sceneId][entityId] = state
        draft.isDirty = true
      })
    },

    getEntityStateForScene: (sceneId, entityId) => {
      const project = get().currentProject
      if (!project) return {}

      const codexEntry = project.codex[entityId]
      const baseState = codexEntry?.defaultState || {}
      const override = project.timeline[sceneId]?.[entityId] || {}
      
      return { ...baseState, ...override }
    },

    clearEntityStateForScene: (sceneId, entityId) => {
      set((state) => {
        if (state.currentProject?.timeline[sceneId]?.[entityId]) {
          delete state.currentProject.timeline[sceneId][entityId]
          state.isDirty = true
        }
      })
    },

    // =============================================================================
    // UTILITY
    // =============================================================================

    markDirty: () => {
      set((state) => {
        state.isDirty = true
      })
    },

    markClean: () => {
      set((state) => {
        state.isDirty = false
      })
    },
  }))
)

// =============================================================================
// AUTO-SAVE HOOK
// =============================================================================

let autoSaveTimer: NodeJS.Timeout | null = null

export function setupAutoSave() {
  const store = useProjectStore.getState()
  
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer)
  }
  
  if (store.autoSaveEnabled) {
    autoSaveTimer = setInterval(async () => {
      const { isDirty, filePath, saveProject } = useProjectStore.getState()
      
      if (isDirty && filePath) {
        try {
          await saveProject()
          console.log('Auto-save successful')
        } catch (error) {
          console.error('Auto-save failed:', error)
        }
      }
    }, store.autoSaveInterval)
  }
}

export function cleanupAutoSave() {
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer)
    autoSaveTimer = null
  }
}
