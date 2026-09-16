"use client";

import { AvatarStoreProvider } from "@/store/AvatarStoreProvider";
import AvatarViewport from "@/components/avatar/AvatarViewport";
import AvatarEditor from "./AvatarEditor";
import type { CharacterKind } from "@/types/avatar";

export default function EditorWorkspace({ kind }: { kind: CharacterKind }) {
  return <AvatarStoreProvider key={kind} kind={kind}>
    <section className="workspace" aria-label="3D 工作區"><AvatarViewport /><AvatarEditor /></section>
  </AvatarStoreProvider>;
}
