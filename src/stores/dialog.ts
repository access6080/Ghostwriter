import { create } from 'zustand'
import type { NodeType, CodexEntry } from '../../electron/project/types'

type DialogType = 'addNode' | 'editEntity' | 'addEntity' | null

interface AddNodeDialogState {
  parentId: string | null
  suggestedType?: NodeType
  siblingCount?: number
}

interface EntityDialogState {
  entry?: CodexEntry | null
}

interface DialogState {
  activeDialog: DialogType
  addNodeState: AddNodeDialogState | null
  entityState: EntityDialogState | null

  // Actions
  openAddNodeDialog: (parentId: string | null, suggestedType?: NodeType, siblingCount?: number) => void
  openAddEntityDialog: () => void
  openEditEntityDialog: (entry: CodexEntry) => void
  closeDialog: () => void
}

export const useDialogStore = create<DialogState>((set) => ({
  activeDialog: null,
  addNodeState: null,
  entityState: null,

  openAddNodeDialog: (parentId, suggestedType, siblingCount) =>
    set({
      activeDialog: 'addNode',
      addNodeState: { parentId, suggestedType, siblingCount },
    }),

  openAddEntityDialog: () =>
    set({
      activeDialog: 'addEntity',
      entityState: { entry: null },
    }),

  openEditEntityDialog: (entry) =>
    set({
      activeDialog: 'editEntity',
      entityState: { entry },
    }),

  closeDialog: () =>
    set({
      activeDialog: null,
      addNodeState: null,
      entityState: null,
    }),
}))
