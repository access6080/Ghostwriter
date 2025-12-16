import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

/**
 * Tab types for the editor
 * - scene: Single scene editing
 * - chapter: Combined view of all scenes in a chapter (read-only combined, editable scenes)
 * - act: Combined view of all chapters in an act
 * - description: Scene/Chapter/Act description editing
 */
export type TabType = 'scene' | 'chapter' | 'act' | 'book' | 'description'

export interface EditorTab {
  id: string
  nodeId: string
  nodeType: TabType
  title: string
  isDirty: boolean
  contentType?: 'prose' | 'description' // What content this tab edits
}

interface EditorState {
  // Open tabs
  tabs: EditorTab[]
  activeTabId: string | null
  
  // Actions
  openTab: (nodeId: string, nodeType: TabType, title: string, contentType?: 'prose' | 'description') => void
  closeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
  markTabDirty: (tabId: string, isDirty: boolean) => void
  closeAllTabs: () => void
  closeOtherTabs: (tabId: string) => void
  getActiveTab: () => EditorTab | null
}

export const useEditorStore = create<EditorState>()(
  immer((set, get) => ({
    tabs: [],
    activeTabId: null,

    openTab: (nodeId, nodeType, title, contentType = 'prose') => {
      set((state) => {
        // Check if tab already exists with same content type
        const tabKey = contentType === 'description' ? `desc-${nodeId}` : `tab-${nodeId}`
        const existingTab = state.tabs.find((t) => t.id === tabKey)
        
        if (existingTab) {
          // Just activate the existing tab
          state.activeTabId = existingTab.id
        } else {
          // Create new tab
          const newTab: EditorTab = {
            id: tabKey,
            nodeId,
            nodeType,
            title,
            isDirty: false,
            contentType,
          }
          state.tabs.push(newTab)
          state.activeTabId = newTab.id
        }
      })
    },

    closeTab: (tabId) => {
      set((state) => {
        const tabIndex = state.tabs.findIndex((t) => t.id === tabId)
        if (tabIndex === -1) return

        // Remove the tab
        state.tabs.splice(tabIndex, 1)

        // If closing the active tab, activate another
        if (state.activeTabId === tabId) {
          if (state.tabs.length > 0) {
            // Activate the previous tab, or the first if at index 0
            const newIndex = Math.max(0, tabIndex - 1)
            state.activeTabId = state.tabs[newIndex]?.id || null
          } else {
            state.activeTabId = null
          }
        }
      })
    },

    setActiveTab: (tabId) => {
      set((state) => {
        state.activeTabId = tabId
      })
    },

    markTabDirty: (tabId, isDirty) => {
      set((state) => {
        const tab = state.tabs.find((t) => t.id === tabId)
        if (tab) {
          tab.isDirty = isDirty
        }
      })
    },

    closeAllTabs: () => {
      set((state) => {
        state.tabs = []
        state.activeTabId = null
      })
    },

    closeOtherTabs: (tabId) => {
      set((state) => {
        const tab = state.tabs.find((t) => t.id === tabId)
        if (tab) {
          state.tabs = [tab]
          state.activeTabId = tabId
        }
      })
    },

    getActiveTab: () => {
      const { tabs, activeTabId } = get()
      return tabs.find((t) => t.id === activeTabId) || null
    },
  }))
)
