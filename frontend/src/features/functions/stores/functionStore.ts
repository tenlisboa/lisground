import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Dimension, FunctionConfig } from '../types';

interface FunctionState {
  // Current function config
  config: FunctionConfig;
  // UI state
  autoUpdate: boolean;
  showGrid: boolean;
  splitMode: boolean;
  theme: 'light' | 'dark';
  // History
  history: string[];
  
  // Actions
  setExpression: (expr: string) => void;
  setDimension: (dim: Dimension) => void;
  setXRange: (range: [number, number]) => void;
  setYRange: (range: [number, number]) => void;
  setResolution: (res: number) => void;
  toggleAutoUpdate: () => void;
  toggleGrid: () => void;
  toggleSplitMode: () => void;
  toggleTheme: () => void;
  addToHistory: (expr: string) => void;
  clearHistory: () => void;
  loadPreset: (
    expression: string,
    dimension: Dimension,
    xRange?: [number, number],
    yRange?: [number, number]
  ) => void;
}

const initialConfig: FunctionConfig = {
  id: 'default',
  expression: 'x**2 + y**2',
  dimension: '3D',
  color: '#2dd4bf',
  xRange: [-10, 10],
  yRange: [-10, 10],
  resolution: 200,
};

export const useFunctionStore = create<FunctionState>()(
  persist(
    (set) => ({
      config: initialConfig,
      autoUpdate: true,
      showGrid: true,
      splitMode: false,
      theme: 'dark',
      history: [],

      setExpression: (expr) =>
        set((state) => ({
          config: { ...state.config, expression: expr },
        })),

      setDimension: (dim) =>
        set((state) => ({
          config: { ...state.config, dimension: dim },
        })),

      setXRange: (range) =>
        set((state) => ({
          config: { ...state.config, xRange: range },
        })),

      setYRange: (range) =>
        set((state) => ({
          config: { ...state.config, yRange: range },
        })),

      setResolution: (res) =>
        set((state) => ({
          config: { ...state.config, resolution: res },
        })),

      toggleAutoUpdate: () =>
        set((state) => ({ autoUpdate: !state.autoUpdate })),

      toggleGrid: () =>
        set((state) => ({ showGrid: !state.showGrid })),

      toggleSplitMode: () =>
        set((state) => ({ splitMode: !state.splitMode })),

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      addToHistory: (expr) =>
        set((state) => ({
          history: [expr, ...state.history.filter((e) => e !== expr).slice(0, 19)],
        })),

      clearHistory: () =>
        set({ history: [] }),

      loadPreset: (expression, dimension, xRange, yRange) =>
        set((state) => ({
          config: {
            ...state.config,
            expression,
            dimension,
            xRange: xRange ?? state.config.xRange,
            yRange: yRange ?? state.config.yRange,
          },
        })),
    }),
    {
      name: 'lisground-function-store',
      partialize: (state) => ({
        history: state.history,
        theme: state.theme,
        splitMode: state.splitMode,
        showGrid: state.showGrid,
        autoUpdate: state.autoUpdate,
      }),
    }
  )
);

