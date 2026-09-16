"use client";

import { createContext, useContext, useState } from "react";
import { useStore } from "zustand";
import { createAvatarStore } from "./avatarStore";
import type { AvatarStore } from "./avatarStore";
import type { CharacterKind } from "@/types/avatar";

const Context = createContext<ReturnType<typeof createAvatarStore> | null>(null);
export function AvatarStoreProvider({ kind, children }: { kind: CharacterKind; children: React.ReactNode }) {
  const [store] = useState(() => createAvatarStore(undefined, kind));
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function useAvatarStore(): AvatarStore;
export function useAvatarStore<T>(selector: (state: AvatarStore) => T): T;
export function useAvatarStore<T = AvatarStore>(selector?: (state: AvatarStore) => T) {
  const store = useContext(Context);
  if (!store) throw new Error("AvatarStoreProvider is required.");
  return useStore(store, selector ?? ((state) => state as unknown as T));
}
