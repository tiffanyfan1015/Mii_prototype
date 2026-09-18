"use client";

import { create } from "zustand";
import { createEditHistory } from "../lib/editHistory";
import { defaultsFor } from "../lib/avatarDefaults";
import { normalizeAvatar, sameAvatar } from "../lib/avatarSchema";
import { cleanName, emptyLibrary, importEntries, readLibrary, writeLibrary } from "../lib/avatarStorage";
import type { AvatarLibrary, StorageAccess } from "../lib/avatarStorage";
import type { AvatarConfig, CharacterKind } from "../types/avatar";

export type AvatarStore = {
  history: ReturnType<typeof createEditHistory<AvatarConfig>>;
  kind: CharacterKind;
  config: AvatarConfig;
  library: AvatarLibrary;
  selectedId: string | null;
  ready: boolean;
  error: string | null;
  notice: string | null;
  hydrate: () => void;
  saveAvatar: (name: string, asNew?: boolean) => boolean;
  loadAvatar: (id: string) => boolean;
  deleteAvatar: (id: string) => boolean;
  resetAvatar: () => void;
  newAvatar: () => void;
  importBackup: (text: string) => boolean;
  reportError: (message: string | null) => void;
  setGender: (gender: AvatarConfig["gender"]) => void;
  isTalking: boolean;
  waveTrigger: number;
  updateFace: (patch: Partial<AvatarConfig["face"]>) => void;
  updateEyes: (patch: Partial<AvatarConfig["eyes"]>) => void;
  updateNose: (patch: Partial<AvatarConfig["nose"]>) => void;
  updateMouth: (patch: Partial<AvatarConfig["mouth"]>) => void;
  updateHair: (patch: Partial<AvatarConfig["hair"]>) => void;
  updateBeard: (patch: Partial<AvatarConfig["beard"]>) => void;
  updateAccessories: (patch: Partial<AvatarConfig["accessories"]>) => void;
  updateBody: (patch: Partial<AvatarConfig["body"]>) => void;
  updateClothes: (patch: Partial<AvatarConfig["clothes"]>) => void;
  setSkinColor: (skinColor: string) => void;
};

export function createAvatarStore(access: StorageAccess = () => window.localStorage, kind: CharacterKind = "mii") {
  const defaultAvatarConfig = defaultsFor(kind);
  let raw: string | null = null;
  const history = createEditHistory(structuredClone(defaultAvatarConfig));
  const store = create<AvatarStore>((set, get) => {
    const persist = (library: AvatarLibrary) => {
      if (!get().ready) { set({ error: "存檔尚未讀取完成，請稍候。" }); return false; }
      try {
        raw = writeLibrary(access, library, raw, kind);
        set({ library, error: null });
        return true;
      } catch (error) {
        set({ error: error instanceof Error && error.message.startsWith("其他分頁")
          ? error.message : "無法寫入瀏覽器儲存空間，可能已滿或被停用。目前角色仍保留，請匯出備份。", notice: null });
        return false;
      }
    };
    return {
  history,
  kind,
  config: structuredClone(defaultAvatarConfig),
  library: emptyLibrary(),
  selectedId: null,
  ready: false,
  error: null,
  notice: null,
  reportError: (error) => set({ error }),
  hydrate: () => {
    if (get().ready) return;
    try {
      const result = readLibrary(access, kind);
      raw = result.raw;
      const active = result.library.entries.find((entry) => entry.id === result.library.activeId);
      set({ library: result.library, selectedId: active?.id ?? null, config: structuredClone(active?.config ?? defaultAvatarConfig), ready: true, error: result.warning });
    } catch {
      set({ ready: true, error: "無法讀取瀏覽器存檔。你仍可編輯角色並匯出備份。" });
    }
  },
  saveAvatar: (name, asNew = false) => {
    const trimmed = cleanName(name);
    if (!trimmed) { set({ error: "請先輸入角色名稱。" }); return false; }
    const state = get();
    const existing = asNew ? undefined : state.library.entries.find((entry) => entry.id === state.selectedId);
    const now = new Date().toISOString();
    const entry = { id: existing?.id ?? crypto.randomUUID(), name: trimmed, createdAt: existing?.createdAt ?? now, updatedAt: now, config: normalizeAvatar(state.config, kind) };
    const entries = existing ? state.library.entries.map((item) => item.id === entry.id ? entry : item) : [...state.library.entries, entry];
    if (!persist({ version: 1, activeId: entry.id, entries })) return false;
    set({ selectedId: entry.id, config: structuredClone(entry.config), notice: asNew || !existing ? "已新增角色存檔。" : "已儲存角色。" });
    return true;
  },
  loadAvatar: (id) => {
    const state = get();
    const entry = state.library.entries.find((item) => item.id === id);
    if (!entry) { set({ error: "找不到這個角色存檔。" }); return false; }
    if (!persist({ ...state.library, activeId: id })) return false;
    set({ selectedId: id, config: structuredClone(entry.config), isTalking: false, waveTrigger: 0, notice: "已載入「" + entry.name + "」。" });
    history.getState().reset(get().config);
    return true;
  },
  deleteAvatar: (id) => {
    const state = get();
    if (!state.library.entries.some((entry) => entry.id === id)) return false;
    const entries = state.library.entries.filter((entry) => entry.id !== id);
    if (!persist({ ...state.library, entries, activeId: state.library.activeId === id ? entries[0]?.id ?? null : state.library.activeId })) return false;
    set({ selectedId: state.selectedId === id ? null : state.selectedId, notice: "存檔已刪除；目前畫面的角色仍保留。" });
    return true;
  },
  resetAvatar: () => set({ config: structuredClone(defaultAvatarConfig), isTalking: false, waveTrigger: 0, notice: "已重設；按儲存後才會覆寫存檔。" }),
  newAvatar: () => { set({ config: structuredClone(defaultAvatarConfig), selectedId: null, isTalking: false, waveTrigger: 0, notice: null }); history.getState().reset(get().config); },
  importBackup: (text) => {
    try {
      const imported = importEntries(text, kind).map((entry) => ({ ...entry, id: crypto.randomUUID() }));
      const state = get();
      const activeId = state.library.activeId ?? imported[0].id;
      if (!persist({ ...state.library, entries: [...state.library.entries, ...imported], activeId })) return false;
      set({ notice: "已匯入 " + imported.length + " 個角色，原有存檔已保留。" });
      return true;
    } catch (error) {
      set({ error: error instanceof Error ? error.message : "匯入失敗。", notice: null });
      return false;
    }
  },
  setGender: (gender) => set((state) => state.config.gender === gender ? state : ({
    config: {
      ...state.config,
      gender,
      hair: { ...state.config.hair, style: gender === "female" ? "hair_04" : "hair_01" },
    },
  })),
  isTalking: false,
  waveTrigger: 0,
  updateFace: (patch) => set((state) => ({ config: { ...state.config, face: { ...state.config.face, ...patch } } })),
  updateEyes: (patch) => set((state) => ({ config: { ...state.config, eyes: { ...state.config.eyes, ...patch } } })),
  updateNose: (patch) => set((state) => ({ config: { ...state.config, nose: { ...state.config.nose, ...patch } } })),
  updateMouth: (patch) => set((state) => ({ config: { ...state.config, mouth: { ...state.config.mouth, ...patch } } })),
  updateHair: (patch) => set((state) => ({ config: { ...state.config, hair: { ...state.config.hair, ...patch } } })),
  updateBeard: (patch) => set((state) => ({ config: { ...state.config, beard: { ...state.config.beard, ...patch } } })),
  updateAccessories: (patch) => set((state) => ({ config: { ...state.config, accessories: { ...state.config.accessories, ...patch } } })),
  updateBody: (patch) => set((state) => ({ config: { ...state.config, body: { ...state.config.body, ...patch } } })),
  updateClothes: (patch) => set((state) => ({ config: { ...state.config, clothes: { ...state.config.clothes, ...patch } } })),
  setSkinColor: (skinColor) => set((state) => ({ config: { ...state.config, skinColor } })),
    };
  });
  let restoring = false;
  store.subscribe((state, previous) => {
    if (restoring) return;
    if (state.ready !== previous.ready) {
      history.getState().reset(state.config);
    } else if (state.config !== previous.config) history.getState().change(state.config);
  });
  history.subscribe((state) => {
    if (store.getState().config === state.value) return;
    restoring = true;
    store.setState({ config: state.value, notice: null });
    restoring = false;
  });
  return store;
}

export const useAvatarStore = createAvatarStore();
export function hasUnsavedChanges(state: Pick<AvatarStore, "config" | "library" | "selectedId">) {
  const saved = state.library.entries.find((entry) => entry.id === state.selectedId);
  return !sameAvatar(state.config, saved?.config ?? defaultsFor(state.config.characterKind));
}
