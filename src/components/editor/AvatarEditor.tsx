"use client";

import { useAvatarStore } from "@/store/AvatarStoreProvider";
import FacePanel from "./FacePanel";
import StylePanel from "./StylePanel";
import GenderSelector from "./GenderSelector";
import AvatarLibraryPanel from "./AvatarLibraryPanel";
import HistoryControls from "./HistoryControls";

export default function AvatarEditor() {
  const socrates = useAvatarStore((state) => state.kind === "socrates");
  const history = useAvatarStore((state) => state.history);
  return (
    <aside className="editor-panel"
      onPointerDownCapture={(e) => { if (e.target instanceof HTMLInputElement && ["range", "color"].includes(e.target.type)) history.getState().begin(); }}
      onChangeCapture={(e) => { if (e.target instanceof HTMLInputElement && e.target.type === "color") history.getState().begin(); }}
      onPointerUpCapture={() => history.getState().end()} onPointerCancelCapture={() => history.getState().end()} onBlurCapture={() => history.getState().end()}>
      <h2>{socrates ? "蘇格拉底造型" : "角色設定"}</h2>
      <HistoryControls history={history} scope="avatar" />
      <AvatarLibraryPanel />
      {!socrates && <GenderSelector />}
      <StylePanel />
      <details className="face-details"><summary>微調臉部比例</summary><FacePanel /></details>
    </aside>
  );
}
