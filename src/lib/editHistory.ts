import { createStore } from "zustand/vanilla";

export function createEditHistory<T>(initial: T) {
  let grouping = false;
  let recorded = false;
  return createStore<{
    value: T; past: T[]; future: T[];
    change: (value: T) => void; reset: (value: T) => void;
    begin: () => void; end: () => void; undo: () => void; redo: () => void;
  }>((set, get) => ({
    value: initial, past: [], future: [],
    change: (value) => {
      const state = get();
      if (JSON.stringify(value) === JSON.stringify(state.value)) return;
      set({ value, past: grouping && recorded ? state.past : [...state.past, state.value].slice(-100), future: [] });
      if (grouping) recorded = true;
    },
    reset: (value) => { grouping = false; recorded = false; set({ value, past: [], future: [] }); },
    begin: () => { if (!grouping) { grouping = true; recorded = false; } },
    end: () => {
      const state = get();
      if (grouping && recorded && JSON.stringify(state.value) === JSON.stringify(state.past.at(-1))) set({ past: state.past.slice(0, -1) });
      grouping = false; recorded = false;
    },
    undo: () => {
      const state = get();
      if (!state.past.length) return;
      grouping = false; recorded = false;
      set({ value: state.past.at(-1)!, past: state.past.slice(0, -1), future: [state.value, ...state.future] });
    },
    redo: () => {
      const state = get();
      if (!state.future.length) return;
      grouping = false; recorded = false;
      set({ value: state.future[0], past: [...state.past, state.value].slice(-100), future: state.future.slice(1) });
    },
  }));
}
