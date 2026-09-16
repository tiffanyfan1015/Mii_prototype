"use client";

import { useAvatarStore } from "@/store/AvatarStoreProvider";
import FacePanel from "./FacePanel";
import StylePanel from "./StylePanel";
import GenderSelector from "./GenderSelector";
import AvatarLibraryPanel from "./AvatarLibraryPanel";

export default function AvatarEditor() {
  const socrates = useAvatarStore((state) => state.kind === "socrates");
  return (
    <aside className="editor-panel">
      <h2>{socrates ? "蘇格拉底造型" : "角色設定"}</h2>
      <AvatarLibraryPanel />
      {!socrates && <GenderSelector />}
      <StylePanel />
      <details className="face-details"><summary>微調臉部比例</summary><FacePanel /></details>
    </aside>
  );
}
