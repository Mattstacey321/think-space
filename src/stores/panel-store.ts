import { create } from 'zustand';

export type PanelId = 'CHAT' | string;

interface PanelConfig {
  width?: number;
  mode?: 'docked' | 'floating';
  side?: 'left' | 'right';
}

interface PanelState {
  activePanelId: PanelId | null;
  panelProps: Record<string, any>;
  config: PanelConfig;
  
  openPanel: (id: PanelId, props?: Record<string, any>, config?: PanelConfig) => void;
  closePanel: () => void;
  togglePanel: (id: PanelId, props?: Record<string, any>, config?: PanelConfig) => void;
}

export const usePanelStore = create<PanelState>((set, get) => ({
  activePanelId: null,
  panelProps: {},
  config: {
    width: 400,
    mode: 'floating',
    side: 'right',
  },

  openPanel: (id, props = {}, config = {}) => 
    set((state) => ({
      activePanelId: id,
      panelProps: props,
      config: { ...state.config, ...config }
    })),

  closePanel: () => 
    set({ activePanelId: null, panelProps: {} }),

  togglePanel: (id, props = {}, config = {}) => {
    const { activePanelId } = get();
    if (activePanelId === id) {
      set({ activePanelId: null, panelProps: {} });
    } else {
      set((state) => ({
        activePanelId: id,
        panelProps: props,
        config: { ...state.config, ...config }
      }));
    }
  },
}));
