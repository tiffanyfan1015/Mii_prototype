import { test } from "node:test";
import assert from "node:assert/strict";
import { createAvatarStore, hasUnsavedChanges } from "../src/store/avatarStore";
import { socratesDefaults, defaultAvatarConfig } from "../src/lib/avatarDefaults";
import { exportEntries, importEntries, storageKeyFor, LEGACY_KEY } from "../src/lib/avatarStorage";
import { normalizeAvatar } from "../src/lib/avatarSchema";

function stores() {
  const data = new Map<string, string>();
  const access = () => ({ getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } });
  const mii = createAvatarStore(access);
  const socrates = createAvatarStore(access, "socrates");
  mii.getState().hydrate(); socrates.getState().hydrate();
  return { data, access, mii, socrates };
}
test("Socrates starts with its own defaults and reset/new never use Mii defaults", () => {
  const { socrates } = stores();
  assert.deepEqual(socrates.getState().config, socratesDefaults);
  assert.equal(hasUnsavedChanges(socrates.getState()), false);
  socrates.getState().updateBeard({ style: "beard_long" });
  assert.equal(hasUnsavedChanges(socrates.getState()), true);
  socrates.getState().saveAvatar("Philosopher");
  socrates.getState().resetAvatar();
  assert.deepEqual(socrates.getState().config, socratesDefaults);
  assert.equal(socrates.getState().library.entries[0].config.beard.style, "beard_long");
  socrates.getState().newAvatar();
  assert.equal(socrates.getState().selectedId, null);
  assert.deepEqual(socrates.getState().config, socratesDefaults);
});
test("Mii and Socrates reads and writes never touch each other's library", () => {
  const { data, access, mii, socrates } = stores();
  mii.getState().setGender("female");
  mii.getState().saveAvatar("Original Mii");
  const original = data.get(storageKeyFor("mii"));
  socrates.getState().saveAvatar("Socrates");
  socrates.getState().updateBeard({ style: "beard_short", color: "#eeeeee" });
  socrates.getState().updateHair({ style: "socrates_curls" });
  socrates.getState().updateClothes({ top: "robe_mantle" });
  socrates.getState().saveAvatar("Socrates 2", true);
  assert.equal(data.get(storageKeyFor("mii")), original);
  const reload = createAvatarStore(access, "socrates");
  reload.getState().hydrate();
  assert.equal(reload.getState().config.beard.style, "beard_short");
  assert.equal(reload.getState().config.hair.style, "socrates_curls");
  assert.equal(reload.getState().config.clothes.top, "robe_mantle");
  reload.getState().deleteAvatar(reload.getState().selectedId!);
  assert.equal(data.get(storageKeyFor("mii")), original);
  assert.equal(mii.getState().config.gender, "female");
});
test("Socrates backups round-trip but cannot be mixed into Mii or vice versa", () => {
  const { mii, socrates } = stores();
  mii.getState().saveAvatar("A");
  socrates.getState().saveAvatar("B");
  const backup = exportEntries(socrates.getState().library.entries, "socrates");
  assert.equal(socrates.getState().importBackup(backup), true);
  assert.equal(socrates.getState().library.entries.length, 2);
  assert.equal(mii.getState().importBackup(backup), false);
  assert.equal(socrates.getState().importBackup(exportEntries(mii.getState().library.entries)), false);
  assert.throws(() => importEntries(backup));
  const mixed = JSON.stringify({ format: "mii-studio-backup", version: 1, characterKind: "socrates", entries: mii.getState().library.entries });
  assert.equal(socrates.getState().importBackup(mixed), false);
});
test("old Mii configs and backups without kind or beard remain compatible", () => {
  const config = JSON.parse(JSON.stringify(defaultAvatarConfig));
  delete config.characterKind;
  delete config.beard;
  assert.deepEqual(normalizeAvatar(config), defaultAvatarConfig);
  const backup = JSON.stringify({ format: "mii-studio-backup", version: 1, entries: [{ id: "old", name: "Old", config }] });
  assert.equal(importEntries(backup)[0].config.characterKind, "mii");
});
test("Socrates does not migrate legacy Mii storage", () => {
  const { data, access } = stores();
  data.set(LEGACY_KEY, JSON.stringify(defaultAvatarConfig));
  const socrates = createAvatarStore(access, "socrates");
  socrates.getState().hydrate();
  assert.deepEqual(socrates.getState().config, socratesDefaults);
  assert.equal(socrates.getState().library.entries.length, 0);
});
test("Socrates repairs partial and unsupported configs to Socrates defaults", () => {
  assert.deepEqual(normalizeAvatar({ version: 99 }, "socrates"), socratesDefaults);
  assert.deepEqual(normalizeAvatar({ version: 1, characterKind: "socrates" }, "socrates"), socratesDefaults);
  assert.equal(normalizeAvatar({ version: 1, characterKind: "socrates", beard: { style: "invalid", color: "bad" } }, "socrates").beard.style, "beard_full");
});
