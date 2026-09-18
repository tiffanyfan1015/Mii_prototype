import { test } from "node:test";
import assert from "node:assert/strict";
import { createEditHistory } from "../src/lib/editHistory";
import { createAvatarStore } from "../src/store/avatarStore";

test("history supports undo, redo, no-ops and branching", () => {
  const history = createEditHistory({ x: 0 });
  const h = history.getState;
  h().change({ x: 1 }); h().change({ x: 1 }); h().change({ x: 2 });
  assert.equal(h().past.length, 2);
  h().undo(); assert.equal(h().value.x, 1);
  h().redo(); assert.equal(h().value.x, 2);
  h().undo(); h().change({ x: 3 }); h().redo();
  assert.equal(h().value.x, 3); assert.equal(h().future.length, 0);
});

test("continuous gestures become one step and history is bounded", () => {
  const history = createEditHistory(0), h = history.getState;
  h().begin(); for (let i = 1; i <= 50; i++) h().change(i); h().end();
  assert.equal(h().past.length, 1); h().undo(); assert.equal(h().value, 0);
  h().redo(); assert.equal(h().value, 50);
  for (let i = 51; i < 200; i++) h().change(i);
  assert.equal(h().past.length, 100);
  h().reset(5); assert.equal(h().past.length, 0); assert.equal(h().future.length, 0);
  h().begin(); h().change(6); h().change(5); h().end();
  assert.equal(h().past.length, 0, "a gesture ending at its starting point is not an edit");
});

for (const kind of ["mii", "socrates"] as const) test(`${kind} appearance undo restores configuration without rewriting saved characters`, () => {
  const data = new Map<string, string>();
  const store = createAvatarStore(() => ({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); } }), kind);
  const s = store.getState;
  s().hydrate(); s().saveAvatar("Original");
  const base = s().config, h = s().history.getState;
  s().updateAccessories({ glasses: "round" });
  s().updateMouth({ style: "mouth_08" });
  h().undo(); assert.equal(s().config.mouth.style, base.mouth.style);
  h().undo(); assert.deepEqual(s().config, base);
  h().redo(); assert.equal(s().config.accessories.glasses, "round");
  assert.deepEqual(s().library.entries[0].config, base);
  s().loadAvatar(s().selectedId!); assert.equal(h().past.length, 0);
  s().newAvatar(); assert.equal(h().past.length, 0);
});
