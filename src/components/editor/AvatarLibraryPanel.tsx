"use client";

import { useEffect, useRef, useState } from "react";
import { hasUnsavedChanges } from "@/store/avatarStore";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import { exportEntries, storageKeyFor, MAX_IMPORT_BYTES } from "@/lib/avatarStorage";
import type { SavedAvatar } from "@/lib/avatarStorage";

export default function AvatarLibraryPanel() {
  const state = useAvatarStore();
  const defaultName = state.kind === "socrates" ? "我的蘇格拉底" : "新角色";
  const storageKey = storageKeyFor(state.kind);
  const selected = state.library.entries.find((entry) => entry.id === state.selectedId);
  const nameKey = (selected?.id ?? "new") + ":" + (selected?.updatedAt ?? "");
  const [draftName, setDraftName] = useState({ key: "", value: "" });
  const name = draftName.key === nameKey ? draftName.value : selected?.name ?? defaultName;
  const dirty = state.ready && (hasUnsavedChanges(state) || name !== (selected?.name ?? defaultName));
  const fileInput = useRef<HTMLInputElement>(null);
  const { hydrate, reportError } = state;

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) {
        reportError("其他分頁已更新存檔。請先匯出目前角色備份，再重新整理後操作。");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [reportError, storageKey]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const discardChanges = () => !dirty || window.confirm("目前有未儲存的修改，要放棄修改並繼續嗎？");
  const clearDraft = () => setDraftName({ key: "", value: "" });
  const download = (entries: SavedAvatar[], filename: string) => {
    try {
      const url = URL.createObjectURL(new Blob([exportEntries(entries, state.kind)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { reportError("無法下載備份，請檢查瀏覽器的下載設定。"); }
  };
  const exportCurrent = () => {
    const now = new Date().toISOString();
    download([{ id: selected?.id ?? crypto.randomUUID(), name: name.trim() || "未命名角色", createdAt: selected?.createdAt ?? now, updatedAt: now, config: state.config }], "mii-avatar.json");
  };

  return <section className="avatar-library" aria-labelledby="library-heading">
    <div className="library-heading">
      <h3 id="library-heading">我的角色 <span>({state.library.entries.length})</span></h3>
      <span className={dirty ? "save-state is-dirty" : "save-state"} role="status">
        {!state.ready ? "讀取中…" : dirty ? "尚未儲存" : selected ? "已儲存" : "新角色"}
      </span>
    </div>
    <label className="library-field" htmlFor="saved-avatar">載入存檔
      <select id="saved-avatar" value={state.selectedId ?? ""} disabled={!state.ready || !state.library.entries.length} onChange={(event) => {
        if (event.target.value && discardChanges() && state.loadAvatar(event.target.value)) clearDraft();
      }}>
        <option value="" disabled>選擇角色存檔</option>
        {state.library.entries.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}{state.kind === "mii" ? " · " + (entry.config.gender === "female" ? "女生" : "男生") : ""}</option>)}
      </select>
    </label>
    <label className="library-field" htmlFor="avatar-name">角色名稱
      <input id="avatar-name" value={name} maxLength={60} disabled={!state.ready} onChange={(event) => setDraftName({ key: nameKey, value: event.target.value })} />
    </label>
    <div className="library-actions">
      <button type="button" className="primary-action" disabled={!state.ready || !name.trim()} onClick={() => { if (state.saveAvatar(name)) clearDraft(); }}>儲存</button>
      <button type="button" disabled={!state.ready || !name.trim()} onClick={() => { if (state.saveAvatar(name, true)) clearDraft(); }}>另存新角色</button>
      <button type="button" disabled={!state.ready} onClick={() => { if (discardChanges()) { state.newAvatar(); clearDraft(); } }}>新增空白角色</button>
      <button type="button" disabled={!state.ready} onClick={() => {
        if (discardChanges()) { state.resetAvatar(); clearDraft(); }
      }}>重設外觀</button>
    </div>
    <div className="library-secondary">
      <span>存於此瀏覽器</span>
      <button type="button" disabled={!selected} className="delete-action" onClick={() => {
        if (selected && window.confirm("確定刪除「" + selected.name + "」的存檔？目前畫面會保留，可重新另存。") && state.deleteAvatar(selected.id)) clearDraft();
      }}>刪除存檔</button>
    </div>
    {state.error && <div className="storage-error" role="alert"><span>{state.error}</span><button type="button" aria-label="關閉儲存提示" onClick={() => reportError(null)}>×</button></div>}
    {!state.error && state.notice && <p className="storage-notice" role="status">{state.notice}</p>}
    <details className="backup-controls">
      <summary>備份與匯入</summary>
      <div className="library-actions">
        <button type="button" onClick={exportCurrent}>匯出目前角色</button>
        <button type="button" disabled={!state.library.entries.length} onClick={() => download(state.library.entries, "mii-avatars-backup.json")}>備份全部存檔</button>
        <button type="button" disabled={!state.ready} onClick={() => fileInput.current?.click()}>匯入備份</button>
      </div>
      <p>匯入會新增角色，不覆蓋原有存檔。清除網站資料會移除本機存檔，建議先備份。</p>
      <input ref={fileInput} type="file" accept=".json,application/json" hidden aria-label="選擇角色備份檔" onChange={async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        if (file.size > MAX_IMPORT_BYTES) { reportError("備份檔案超過 2 MB。"); return; }
        try { state.importBackup(await file.text()); } catch { reportError("無法讀取這個備份檔。"); }
      }} />
    </details>
  </section>;
}
