// SPDX-License-Identifier: Apache-2.0
// Selected options for the 14 architecture layers.
import { create } from 'zustand';
import type { ArchSelection } from '@/types/architecture';

interface ArchitectureState {
  selections: ArchSelection[];
  selectedLayerNum: string | null;
}

interface ArchitectureActions {
  setSelection: (layerNum: string, optionId: string) => void;
  replaceSelection: (layerNum: string, optionId: string) => void;
  clearSelection: (layerNum: string) => void;
  clearAll: () => void;
  getSelectionsForLayer: (layerNum: string) => string[];
  setSelectedLayer: (layerNum: string | null) => void;
}

interface ArchitectureComputed {
  selectionsComplete: number;
}

type ArchitectureStore = ArchitectureState & ArchitectureActions & ArchitectureComputed;

export const useArchitectureStore = create<ArchitectureStore>((set, get) => ({
  // State (memory-only, not persisted)
  selections: [],
  selectedLayerNum: null,

  // Computed
  get selectionsComplete() {
    const uniqueLayers = new Set(get().selections.map((s) => s.layerNum));
    return uniqueLayers.size;
  },

  // Actions
  setSelection: (layerNum, optionId) => set((state) => {
    const existing = state.selections.find(
      (s) => s.layerNum === layerNum && s.optionId === optionId
    );
    if (existing) {
      // Toggle off - remove this specific selection
      return {
        selections: state.selections.filter(
          (s) => !(s.layerNum === layerNum && s.optionId === optionId)
        ),
      };
    }
    // Add new selection (allows multiple per layer)
    return {
      selections: [...state.selections, { layerNum, optionId }],
    };
  }),

  replaceSelection: (layerNum, optionId) => set((state) => ({
    selections: [...state.selections.filter((selection) => selection.layerNum !== layerNum), { layerNum, optionId }],
  })),

  clearSelection: (layerNum) => set((state) => ({
    selections: state.selections.filter((s) => s.layerNum !== layerNum),
  })),

  clearAll: () => set({ selections: [], selectedLayerNum: null }),

  getSelectionsForLayer: (layerNum) => {
    return get().selections
      .filter((s) => s.layerNum === layerNum)
      .map((s) => s.optionId);
  },

  setSelectedLayer: (layerNum) => set({ selectedLayerNum: layerNum }),
}));
