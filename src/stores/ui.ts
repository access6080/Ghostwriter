import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

interface UIState {
  // Focus Mode: Hides sidebars and distractions
  isFocusMode: boolean
  toggleFocusMode: () => void
  setFocusMode: (value: boolean) => void

  // Stats: Controls visibility of the Zen stats pill
  showStats: boolean
  toggleStats: () => void
  setShowStats: (value: boolean) => void
}

export const useUIStore = create<UIState>()(
  immer((set) => ({
    isFocusMode: false,
    toggleFocusMode: () =>
      set((state) => {
        state.isFocusMode = !state.isFocusMode
      }),
    setFocusMode: (value) =>
      set((state) => {
        state.isFocusMode = value
      }),

    showStats: true,
    toggleStats: () =>
      set((state) => {
        state.showStats = !state.showStats
      }),
    setShowStats: (value) =>
      set((state) => {
        state.showStats = value
      }),
  }))
)
