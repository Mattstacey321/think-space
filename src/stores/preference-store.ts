import { create } from "zustand";
import { persist } from "zustand/middleware";

type Panel = {
    mode?: 'docked' | 'floating';
    open: boolean;
}

interface PreferenceStore {
    theme: 'light' | 'dark';
    setTheme?: (theme: 'light' | 'dark') => void;
    leftPanel: Panel;
    setLeftPanel: (panel: Panel) => void;
    rightPanel: Panel;
    setRightPanel: (panel: Panel) => void;
    toggleLeftPanel: () => void;
    toggleRightPanel: () => void;
}

const initialState: PreferenceStore = {
    theme: 'light',
    setTheme: undefined,
    leftPanel: {
        mode: 'docked',
        open: true,
    },
    setLeftPanel: ({mode, open}) => ({ leftPanel: { mode, open } }),
    rightPanel: {
        mode: 'docked',
        open: false,
    },
    setRightPanel: ({mode, open}) => ({ rightPanel: { mode, open } }),
    toggleLeftPanel: () => {},
    toggleRightPanel: () => {},
}


export const usePreferenceStore = create<PreferenceStore>()(
  persist(
    (set) => ({
      ...initialState,
      setTheme: (theme) => set({ theme }),
      setLeftPanel: (panel) => set({ leftPanel: panel }),
      setRightPanel: (panel) => set({ rightPanel: panel }),
      toggleLeftPanel: () => set((state) => ({ leftPanel: { ...state.leftPanel, open: !state.leftPanel.open } })),
      toggleRightPanel: () => set((state) => ({ rightPanel: { ...state.rightPanel, open: !state.rightPanel.open } })),
    }),
    {
      name: 'preference-storage',
    }
  )
)
