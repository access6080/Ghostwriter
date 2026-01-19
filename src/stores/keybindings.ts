import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type KeyBindingAction = 
  | 'project:open'
  | 'project:close'
  | 'project:save'
  | 'settings:open'
  | 'search:global'
  | 'view:toggle-focus'
  | 'view:toggle-stats'
  | 'node:add-scene'
  | 'node:add-chapter'
  | 'node:delete'
  | 'editor:ai-panel'

export interface KeyBinding {
  id: KeyBindingAction
  label: string
  category: 'General' | 'Editor' | 'View' | 'Project'
  defaultKey: string
  currentKey: string
}

interface KeyBindingsState {
  bindings: KeyBinding[]
  updateBinding: (action: KeyBindingAction, newKey: string) => void
  resetDefaults: () => void
  getBinding: (action: KeyBindingAction) => string
}

const DEFAULT_BINDINGS: KeyBinding[] = [
  { id: 'project:open', label: 'Open Project', category: 'Project', defaultKey: 'Mod+O', currentKey: 'Mod+O' },
  { id: 'project:close', label: 'Close Project', category: 'Project', defaultKey: 'Mod+W', currentKey: 'Mod+W' },
  { id: 'project:save', label: 'Save Project', category: 'Project', defaultKey: 'Mod+S', currentKey: 'Mod+S' },
  { id: 'settings:open', label: 'Open Settings', category: 'General', defaultKey: 'Mod+,', currentKey: 'Mod+,' },
  { id: 'search:global', label: 'Search Lore', category: 'General', defaultKey: 'Mod+K', currentKey: 'Mod+K' },
  { id: 'view:toggle-focus', label: 'Toggle Focus Mode', category: 'View', defaultKey: 'Mod+\\', currentKey: 'Mod+\\' },
  { id: 'view:toggle-stats', label: 'Toggle Stats', category: 'View', defaultKey: 'Mod+Shift+S', currentKey: 'Mod+Shift+S' },
  { id: 'node:add-scene', label: 'Add Scene', category: 'Editor', defaultKey: 'Mod+N', currentKey: 'Mod+N' },
  { id: 'node:add-chapter', label: 'Add Chapter', category: 'Editor', defaultKey: 'Mod+Shift+N', currentKey: 'Mod+Shift+N' },
  { id: 'node:delete', label: 'Delete Node', category: 'Editor', defaultKey: 'Delete', currentKey: 'Delete' },
  { id: 'editor:ai-panel', label: 'Open AI Panel', category: 'Editor', defaultKey: 'Mod+J', currentKey: 'Mod+J' },
]

export const useKeyBindingsStore = create<KeyBindingsState>()(
  persist(
    (set, get) => ({
      bindings: DEFAULT_BINDINGS,
      updateBinding: (action, newKey) => set((state) => ({
        bindings: state.bindings.map(b => b.id === action ? { ...b, currentKey: newKey } : b)
      })),
      resetDefaults: () => set({ bindings: DEFAULT_BINDINGS }),
      getBinding: (action) => get().bindings.find(b => b.id === action)?.currentKey || ''
    }),
    {
      name: 'ghostwriter-keybindings',
    }
  )
)
