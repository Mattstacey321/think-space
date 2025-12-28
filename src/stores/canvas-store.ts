import type { AppState } from '@/types/canvas'
import { create } from 'zustand'

interface CanvasStore {
  appState: Partial<AppState>
  isDirty: boolean
  lastSavedAt: Date | null
  isReady: boolean

  setAppState: (appState: Partial<AppState>) => void
  setReady: () => void
  markClean: () => void
  markDirty: () => void
  reset: () => void
}

const initialState = {
  appState: {} as Partial<AppState>,
  isDirty: false,
  lastSavedAt: null as Date | null,
  isReady: false,
}

export const useCanvasStore = create<CanvasStore>((set) => ({
  ...initialState,

  setAppState: (appState) => set({ appState }),

  setReady: () => set({ isReady: true }),

  markClean: () => set({ isDirty: false, lastSavedAt: new Date() }),

  markDirty: () => set({ isDirty: true }),

  reset: () => set(initialState),
}))
