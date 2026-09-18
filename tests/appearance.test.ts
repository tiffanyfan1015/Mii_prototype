import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultsFor } from "../src/lib/avatarDefaults";
import { normalizeAvatar } from "../src/lib/avatarSchema";
import { createAvatarStore } from "../src/store/avatarStore";
import { exportEntries, importEntries } from "../src/lib/avatarStorage";
import type { AvatarConfig } from "../src/types/avatar";

for (const kind of ["mii", "socrates"] as const) {
  test(`${kind}: older saves gain empty accessories without losing their appearance`, () => {
    const old = JSON.parse(JSON.stringify(defaultsFor(kind)));
    delete old.accessories;
    old.hair.color = "#123456";
    const restored = normalizeAvatar(old, kind);
    assert.deepEqual(restored.accessories, defaultsFor(kind).accessories);
    assert.equal(restored.hair.color, "#123456");
    assert.equal(restored.hair.style, old.hair.style);
  });
  test(`${kind}: new styles and accessories survive save, reload and JSON backup`, () => {
    const data = new Map<string, string>();
    const access = () => ({ getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } });
    const store = createAvatarStore(access, kind);
    store.getState().hydrate();
    store.getState().updateHair({ style: kind === "mii" ? "hair_08" : "socrates_tied" });
    store.getState().updateEyes({ style: "eye_06" });
    store.getState().updateNose({ style: "nose_05" });
    store.getState().updateMouth({ style: "mouth_06" });
    store.getState().updateAccessories({ glasses: "cat_eye", earrings: "drop", glassesColor: "#665544", earringColor: "#ddaa77" });
    assert.equal(store.getState().saveAvatar("New look"), true);
    const reload = createAvatarStore(access, kind);
    reload.getState().hydrate();
    assert.deepEqual(reload.getState().config, store.getState().config);
    assert.deepEqual(importEntries(exportEntries(reload.getState().library.entries, kind), kind)[0].config, store.getState().config);
    reload.getState().resetAvatar();
    assert.equal(reload.getState().config.accessories.glasses, "none");
    assert.equal(reload.getState().library.entries[0].config.accessories.glasses, "cat_eye");
  });
}
test("invalid accessory fields are repaired independently", () => {
  const config = normalizeAvatar({ ...defaultsFor("mii"), accessories: { glasses: "bad", earrings: "hoop", glassesColor: "bad", earringColor: "#AABBCC" } });
  assert.deepEqual(config.accessories, { glasses: "none", glassesColor: "#735a36", earrings: "hoop", earringColor: "#aabbcc" });
});
test("every new sculpted style survives normalization and clearing accessories preserves colors", () => {
  const variants = {
    hair: ["hair_10", "hair_11", "hair_12", "socrates_draped", "socrates_ripple"],
    eyes: ["eye_07", "eye_08"], nose: ["nose_07", "nose_08"], mouth: ["mouth_07", "mouth_08"],
    clothes: ["top_04", "top_05", "top_06", "robe_belted", "robe_trim"],
  };
  for (const kind of ["mii", "socrates"] as const) for (const [group, styles] of Object.entries(variants)) for (const style of styles) {
    const defaults = defaultsFor(kind);
    const field = group === "clothes" ? "top" : "style";
    const input = { ...defaults, [group]: { ...defaults[group as keyof AvatarConfig] as object, [field]: style } };
    const restored = normalizeAvatar(input, kind);
    assert.equal((restored[group as keyof AvatarConfig] as unknown as Record<string, string>)[field], style);
  }
  const store = createAvatarStore();
  store.getState().updateAccessories({ glasses: "round", earrings: "drop", glassesColor: "#332211", earringColor: "#ccbbaa" });
  store.getState().updateAccessories({ glasses: "none" });
  assert.equal(store.getState().config.accessories.earrings, "drop");
  store.getState().updateAccessories({ earrings: "none" });
  assert.deepEqual(store.getState().config.accessories, { glasses: "none", earrings: "none", glassesColor: "#332211", earringColor: "#ccbbaa" });
});
