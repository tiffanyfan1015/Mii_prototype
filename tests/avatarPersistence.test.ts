import { test } from "node:test";
import assert from "node:assert/strict";
import { createAvatarStore, hasUnsavedChanges } from "../src/store/avatarStore";
import { defaultAvatarConfig as defaults } from "../src/lib/avatarDefaults";
import { normalizeAvatar } from "../src/lib/avatarSchema";
import { decodeLibrary, emptyLibrary, exportEntries, importEntries, LEGACY_KEY, LIBRARY_KEY, readLibrary } from "../src/lib/avatarStorage";

class MemoryStorage {
  data = new Map<string, string>();
  failRead = false;
  failWrite = false;
  writes = 0;
  getItem(key: string) { if (this.failRead) throw new Error("SecurityError"); return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.failWrite) throw new Error("QuotaExceededError"); this.data.set(key, value); this.writes++; }
}
function setup(storage = new MemoryStorage()) {
  const store = createAvatarStore(() => storage);
  store.getState().hydrate();
  return { storage, store };
}
test("missing and invalid known-version fields are repaired independently", () => {
  const value = normalizeAvatar({ version: 1, gender: "female", skinColor: "#ABCDEF", face: { width: 1.15 }, hair: { style: "hair_06", color: "red" }, eyes: { style: "invalid", size: "1.4" } });
  assert.equal(value.gender, "female");
  assert.equal(value.skinColor, "#abcdef");
  assert.equal(value.face.width, 1.15);
  assert.equal(value.face.height, defaults.face.height);
  assert.equal(value.hair.style, "hair_06");
  assert.equal(value.hair.color, defaults.hair.color);
  assert.deepEqual(value.eyes, defaults.eyes);
});
test("all numeric ranges clamp and non-finite values fall back", () => {
  const value = normalizeAvatar({ ...defaults, body: { scale: 10 }, face: { width: -2, height: 8 }, eyes: { ...defaults.eyes, size: 4, spacing: 0, height: -9, rotation: 90 }, nose: { ...defaults.nose, size: -2, height: 9 }, mouth: { ...defaults.mouth, width: 9, height: -9 } });
  assert.deepEqual(value.body, { scale: 1.2 });
  assert.deepEqual(value.face, { width: 0.75, height: 1.25 });
  assert.equal(value.eyes.size, 1.4);
  assert.equal(value.eyes.spacing, 0.7);
  assert.equal(value.eyes.height, -0.25);
  assert.equal(value.eyes.rotation, 30);
  assert.equal(value.nose.size, 0.6);
  assert.equal(value.nose.height, 0.2);
  assert.equal(value.mouth.width, 1.4);
  assert.equal(value.mouth.height, -0.25);
  assert.equal(normalizeAvatar({ version: 1, face: { width: NaN, height: Infinity } }).face.width, 1);
  assert.equal(normalizeAvatar({ version: 1, face: { height: Infinity } }).face.height, 1);
});
test("unknown versions and non-objects fall back to independent default copies", () => {
  for (const value of [null, [], "bad", { ...defaults, version: 2 }, {}]) assert.deepEqual(normalizeAvatar(value), defaults);
  const copy = normalizeAvatar(null);
  copy.hair.color = "#ffffff";
  assert.notEqual(copy.hair.color, defaults.hair.color);
});
test("store creation is server-safe and hydration is idempotent", () => {
  let reads = 0;
  const storage = new MemoryStorage();
  const store = createAvatarStore(() => { reads++; return storage; });
  assert.equal(reads, 0);
  store.getState().hydrate();
  store.getState().updateFace({ width: 1.2 });
  store.getState().hydrate();
  assert.equal(reads, 1);
  assert.equal(store.getState().config.face.width, 1.2);
  assert.equal(storage.writes, 0);
});
test("multiple named avatars persist; reload discards unsaved edits", () => {
  const { storage, store } = setup();
  store.getState().updateFace({ width: 1.1 });
  assert.equal(store.getState().saveAvatar("  男生 A  "), true);
  const firstId = store.getState().selectedId!;
  store.getState().setGender("female");
  store.getState().saveAvatar("女生 B", true);
  assert.equal(store.getState().library.entries.length, 2);
  assert.equal(store.getState().library.entries[0].name, "男生 A");
  store.getState().updateEyes({ size: 1.4 });
  assert.equal(hasUnsavedChanges(store.getState()), true);
  const reloaded = setup(storage).store;
  assert.equal(reloaded.getState().config.gender, "female");
  assert.equal(reloaded.getState().config.eyes.size, 1);
  assert.equal(reloaded.getState().loadAvatar(firstId), true);
  assert.equal(setup(storage).store.getState().config.gender, "male");
});
test("saving an existing avatar renames and overwrites only that entry", () => {
  const { store } = setup();
  store.getState().saveAvatar("A");
  const first = structuredClone(store.getState().library.entries[0]);
  store.getState().saveAvatar("B", true);
  store.getState().setSkinColor("#123456");
  store.getState().saveAvatar("B renamed");
  assert.equal(store.getState().library.entries.length, 2);
  assert.deepEqual(store.getState().library.entries[0], first);
  assert.equal(store.getState().library.entries[1].config.skinColor, "#123456");
});
test("Reset changes memory only; saving after Reset persists defaults", () => {
  const { storage, store } = setup();
  store.getState().setGender("female");
  store.getState().saveAvatar("A");
  const before = storage.getItem(LIBRARY_KEY);
  store.getState().resetAvatar();
  assert.deepEqual(store.getState().config, defaults);
  assert.equal(storage.getItem(LIBRARY_KEY), before);
  assert.equal(setup(storage).store.getState().config.gender, "female");
  assert.equal(hasUnsavedChanges(store.getState()), true);
  store.getState().saveAvatar("A");
  assert.deepEqual(setup(storage).store.getState().config, defaults);
});
test("new blank avatar does not replace the last active saved avatar", () => {
  const { storage, store } = setup();
  store.getState().setGender("female");
  store.getState().saveAvatar("A");
  store.getState().newAvatar();
  assert.equal(store.getState().selectedId, null);
  assert.equal(setup(storage).store.getState().config.gender, "female");
  store.getState().saveAvatar("B");
  assert.equal(store.getState().library.entries.length, 2);
});
test("quota failure preserves current changes and the saved library", () => {
  const { storage, store } = setup();
  store.getState().saveAvatar("A");
  const library = structuredClone(store.getState().library);
  store.getState().setGender("female");
  storage.failWrite = true;
  assert.equal(store.getState().saveAvatar("B", true), false);
  assert.deepEqual(store.getState().library, library);
  assert.equal(store.getState().config.gender, "female");
  assert.ok(store.getState().error);
  storage.failWrite = false;
  assert.equal(store.getState().saveAvatar("B", true), true);
});
test("read errors and storage access errors are non-blocking", () => {
  const storage = new MemoryStorage();
  storage.failRead = true;
  const { store } = setup(storage);
  assert.equal(store.getState().ready, true);
  assert.deepEqual(store.getState().config, defaults);
  assert.ok(store.getState().error);
  const denied = createAvatarStore(() => { throw new Error("Storage disabled"); });
  denied.getState().hydrate();
  denied.getState().setGender("female");
  assert.equal(denied.getState().saveAvatar("A"), false);
  assert.equal(denied.getState().config.gender, "female");
});
test("malformed and unknown library versions stay untouched until explicit save", () => {
  for (const text of ["{broken", '{"version":99,"entries":[]}']) {
    const storage = new MemoryStorage();
    storage.data.set(LIBRARY_KEY, text);
    const { store } = setup(storage);
    assert.deepEqual(store.getState().config, defaults);
    assert.ok(store.getState().error);
    assert.equal(storage.getItem(LIBRARY_KEY), text);
    store.getState().saveAvatar("Recovered");
    assert.equal(setup(storage).store.getState().library.entries.length, 1);
  }
});
test("legacy config migrates on explicit save without deleting the old key", () => {
  const storage = new MemoryStorage();
  storage.data.set(LEGACY_KEY, JSON.stringify({ version: 1, gender: "female" }));
  const { store } = setup(storage);
  assert.equal(store.getState().config.gender, "female");
  assert.equal(storage.getItem(LIBRARY_KEY), null);
  assert.equal(store.getState().saveAvatar("Migrated"), true);
  assert.ok(storage.getItem(LEGACY_KEY));
  assert.equal(setup(storage).store.getState().library.entries.length, 1);
});
test("invalid records are skipped, duplicate IDs removed, bad config repaired", () => {
  const entry = { id: "a", name: " A ", config: { version: 10 } };
  const result = decodeLibrary({ version: 1, activeId: "missing", entries: [null, entry, entry, { name: "no id" }] });
  assert.equal(result.library.entries.length, 1);
  assert.equal(result.library.activeId, "a");
  assert.deepEqual(result.library.entries[0].config, defaults);
  assert.equal(result.repaired, true);
});
test("clean saved library has no repair warning", () => {
  const { storage, store } = setup();
  store.getState().saveAvatar("A");
  assert.equal(readLibrary(() => storage).warning, null);
});
test("deleting one avatar preserves other entries and current canvas config", () => {
  const { storage, store } = setup();
  store.getState().saveAvatar("A");
  store.getState().setGender("female");
  store.getState().saveAvatar("B", true);
  const id = store.getState().selectedId!;
  const config = structuredClone(store.getState().config);
  assert.equal(store.getState().deleteAvatar(id), true);
  assert.equal(store.getState().library.entries.length, 1);
  assert.equal(store.getState().selectedId, null);
  assert.deepEqual(store.getState().config, config);
  assert.equal(setup(storage).store.getState().library.entries[0].name, "A");
  assert.equal(store.getState().deleteAvatar(store.getState().library.entries[0].id), true);
  assert.deepEqual(setup(storage).store.getState().library, emptyLibrary());
});
test("failed delete and failed load never change selection or current character", () => {
  const { storage, store } = setup();
  store.getState().saveAvatar("A");
  const firstId = store.getState().selectedId!;
  store.getState().setGender("female");
  store.getState().saveAvatar("B", true);
  const selectedId = store.getState().selectedId;
  storage.failWrite = true;
  assert.equal(store.getState().loadAvatar(firstId), false);
  assert.equal(store.getState().deleteAvatar(selectedId!), false);
  assert.equal(store.getState().selectedId, selectedId);
  assert.equal(store.getState().config.gender, "female");
  assert.equal(store.getState().library.entries.length, 2);
});
test("a stale tab cannot overwrite another tab's saved characters", () => {
  const { storage, store } = setup();
  store.getState().saveAvatar("A");
  const stale = setup(storage).store;
  store.getState().saveAvatar("B", true);
  stale.getState().setGender("female");
  assert.equal(stale.getState().saveAvatar("C", true), false);
  assert.match(stale.getState().error!, /其他分頁/);
  assert.equal(stale.getState().config.gender, "female");
  assert.equal(setup(storage).store.getState().library.entries.length, 2);
});
test("backup round trip appends with new IDs and never overwrites existing saves", () => {
  const { store, storage } = setup();
  store.getState().saveAvatar("A");
  store.getState().setGender("female");
  store.getState().saveAvatar("B", true);
  const text = exportEntries(store.getState().library.entries);
  assert.equal(importEntries(text).length, 2);
  assert.equal(store.getState().importBackup(text), true);
  assert.equal(store.getState().library.entries.length, 4);
  assert.equal(new Set(store.getState().library.entries.map((entry) => entry.id)).size, 4);
  assert.equal(setup(storage).store.getState().library.entries.length, 4);
});
test("invalid backups and failed imports leave saved characters intact", () => {
  const { store, storage } = setup();
  store.getState().saveAvatar("A");
  const before = storage.getItem(LIBRARY_KEY);
  for (const invalid of ["garbage", '{"version":1}', '{"format":"mii-studio-backup","version":99}', exportEntries([]), "x".repeat(2 * 1024 * 1024 + 1)]) {
    assert.equal(store.getState().importBackup(invalid), false);
    assert.equal(storage.getItem(LIBRARY_KEY), before);
  }
  storage.failWrite = true;
  assert.equal(store.getState().importBackup(exportEntries(store.getState().library.entries)), false);
  assert.equal(store.getState().library.entries.length, 1);
});
test("blank names are rejected, long names bounded, runtime animation state is never saved", () => {
  const { storage, store } = setup();
  assert.equal(store.getState().saveAvatar("   "), false);
  assert.equal(storage.writes, 0);
  store.setState({ isTalking: true, waveTrigger: 42 });
  store.getState().saveAvatar("a".repeat(100));
  assert.equal(store.getState().library.entries[0].name.length, 60);
  assert.equal(storage.getItem(LIBRARY_KEY)!.includes("isTalking"), false);
  assert.equal(storage.getItem(LIBRARY_KEY)!.includes("waveTrigger"), false);
});
