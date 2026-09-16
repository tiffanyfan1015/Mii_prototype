import { normalizeAvatar } from "./avatarSchema";
import type { AvatarConfig, CharacterKind } from "../types/avatar";

export const LIBRARY_KEY = "mii-avatar-library-v1";
export const storageKeyFor = (kind: CharacterKind) => kind === "socrates" ? "socrates-avatar-library-v1" : LIBRARY_KEY;
export const LEGACY_KEY = "mii-avatar-config-v1";
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export type SavedAvatar = { id: string; name: string; createdAt: string; updatedAt: string; config: AvatarConfig };
export type AvatarLibrary = { version: 1; activeId: string | null; entries: SavedAvatar[] };
export type StorageAccess = () => Pick<Storage, "getItem" | "setItem">;
export const emptyLibrary = (): AvatarLibrary => ({ version: 1, activeId: null, entries: [] });
export const cleanName = (name: string) => name.trim().slice(0, 60);
const object = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
const date = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : "1970-01-01T00:00:00.000Z";

export function decodeLibrary(input: unknown, kind: CharacterKind = "mii"): { library: AvatarLibrary; repaired: boolean } {
  const root = object(input);
  if (!root || root.version !== 1 || !Array.isArray(root.entries)) {
    throw new Error("存檔格式或版本不支援。");
  }
  const sourceEntries = root.entries;
  const ids = new Set<string>();
  const entries: SavedAvatar[] = [];
  for (const value of sourceEntries) {
    const entry = object(value);
    if (!entry || typeof entry.id !== "string" || !entry.id || ids.has(entry.id)) continue;
    ids.add(entry.id);
    entries.push({
      id: entry.id,
      name: typeof entry.name === "string" ? cleanName(entry.name) || "未命名角色" : "未命名角色",
      createdAt: date(entry.createdAt),
      updatedAt: date(entry.updatedAt),
      config: normalizeAvatar(entry.config, kind),
    });
  }
  const activeId = entries.some((entry) => entry.id === root.activeId) ? root.activeId as string : entries[0]?.id ?? null;
  const library: AvatarLibrary = { version: 1, entries, activeId };
  const repaired = root.activeId !== activeId || entries.length !== sourceEntries.length || entries.some((entry, index) => {
    const original = object(sourceEntries[index]);
    return !original || entry.name !== original.name || entry.createdAt !== original.createdAt ||
      entry.updatedAt !== original.updatedAt || JSON.stringify(entry.config) !== JSON.stringify(original.config);
  });
  return { library, repaired };
}

export function readLibrary(access: StorageAccess, kind: CharacterKind = "mii") {
  const storage = access(); // Access itself can throw (e.g. blocked storage).
  const raw = storage.getItem(storageKeyFor(kind));
  if (raw !== null) {
    try {
      const { library, repaired } = decodeLibrary(JSON.parse(raw), kind);
      return { library, raw, warning: repaired ? "部分存檔資料已修復，請檢查角色後再儲存。" : null };
    } catch {
      return { library: emptyLibrary(), raw, warning: "存檔無法讀取，已使用預設角色；原始資料尚未覆寫。" };
    }
  }
  const legacy = kind === "mii" ? storage.getItem(LEGACY_KEY) : null;
  if (legacy !== null) {
    try {
      const config = normalizeAvatar(JSON.parse(legacy));
      const entry: SavedAvatar = { id: "legacy-avatar", name: "原有角色", createdAt: date(null), updatedAt: date(null), config };
      return { library: { version: 1 as const, activeId: entry.id, entries: [entry] }, raw, warning: "已載入舊版角色，下次儲存時會轉成多角色存檔。" };
    } catch {
      return { library: emptyLibrary(), raw, warning: "舊版存檔無法讀取，已使用預設角色。" };
    }
  }
  return { library: emptyLibrary(), raw, warning: null };
}

export function writeLibrary(access: StorageAccess, library: AvatarLibrary, expectedRaw: string | null, kind: CharacterKind = "mii") {
  const storage = access();
  if (storage.getItem(storageKeyFor(kind)) !== expectedRaw) {
    throw new Error("其他分頁已更新存檔。請先匯出目前角色備份，再重新整理後操作。");
  }
  const raw = JSON.stringify(library);
  storage.setItem(storageKeyFor(kind), raw);
  return raw;
}

export function importEntries(text: string, kind: CharacterKind = "mii"): SavedAvatar[] {
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES) throw new Error("備份檔案超過 2 MB。");
  let input: unknown;
  try { input = JSON.parse(text); } catch { throw new Error("檔案不是有效的 JSON 備份。"); }
  const root = object(input);
  if (!root || root.format !== "mii-studio-backup" || root.version !== 1) throw new Error("不是支援的 Mii Studio 備份檔。");
  if ((root.characterKind ?? "mii") !== kind) throw new Error("角色種類不同，請到對應的角色頁面匯入。");
  if (Array.isArray(root.entries) && root.entries.some((entry) => {
    const config = object(object(entry)?.config);
    return config?.characterKind !== undefined && config.characterKind !== kind;
  })) throw new Error("備份含有不同種類的角色，請到對應頁面匯入。");
  const { library } = decodeLibrary({ version: 1, activeId: null, entries: root.entries }, kind);
  if (!library.entries.length) throw new Error("備份檔沒有可匯入的角色。");
  return library.entries;
}

export const exportEntries = (entries: SavedAvatar[], kind: CharacterKind = "mii") =>
  JSON.stringify({ format: "mii-studio-backup", version: 1, characterKind: kind, entries }, null, 2);
