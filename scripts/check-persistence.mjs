import { spawn } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const output = join(process.cwd(), "test-results", "persistence");
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "mii-storage-test-"));
const browser = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0",
  "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-extensions",
  "--disable-background-networking", "--user-data-dir=" + profile, "about:blank",
], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
let socket;
const timeout = setTimeout(() => { console.error("Browser smoke test timed out."); browser.kill(); socket?.close(); process.exit(1); }, 90000);
try {
  const endpoint = await new Promise((resolve, reject) => {
    let logs = "";
    browser.on("error", reject);
    browser.on("exit", (code) => reject(new Error("Chrome exited: " + code + logs)));
    browser.stderr.on("data", (data) => {
      logs += data;
      const match = logs.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) resolve(match[1]);
    });
  });
  console.log("Chrome started.");
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params, sessionId }));
  });
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails);
    if (message.method === "Page.javascriptDialogOpening") {
      void send("Page.handleJavaScriptDialog", { accept: true }, message.sessionId);
    }
    const entry = pending.get(message.id);
    if (entry) {
      pending.delete(message.id);
      if (message.error) entry.reject(message.error);
      else entry.resolve(message.result);
    }
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const command = (method, params = {}) => send(method, params, sessionId);
  const evaluate = async (expression) => {
    const result = await command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async (expression) => {
    for (let attempt = 0; attempt < 60; attempt++) {
      if (await evaluate(expression)) return;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error("Timed out: " + expression);
  };
  const click = async (label) => {
    await evaluate("Array.from(document.querySelectorAll('button')).find(button => button.textContent.trim() === " + JSON.stringify(label) + ").click()");
    await new Promise((resolve) => setTimeout(resolve, 100));
  };
  const name = async (value) => {
    await evaluate("Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(document.querySelector('#avatar-name'), " + JSON.stringify(value) + "); document.querySelector('#avatar-name').dispatchEvent(new Event('input', {bubbles:true}))");
    await new Promise((resolve) => setTimeout(resolve, 100));
  };
  const stored = () => evaluate("JSON.parse(localStorage.getItem('mii-avatar-library-v1'))");
  await command("Page.enable");
  await command("Runtime.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await command("Page.navigate", { url: "http://127.0.0.1:3000" });
  await waitFor("!!document.querySelector('#avatar-name') && !document.querySelector('#avatar-name').disabled");
  console.log("Editor hydrated.");
  await click("女生");
  await name("角色 A");
  await click("儲存");
  assert.equal((await stored()).entries[0].name, "角色 A");
  assert.equal((await stored()).entries[0].config.gender, "female");
  await click("男生");
  await name("角色 B");
  await click("另存新角色");
  assert.equal((await stored()).entries.length, 2);
  await click("女生"); // Deliberately leave this change unsaved.
  await command("Page.reload");
  await waitFor("!!document.querySelector('#avatar-name') && document.querySelector('#avatar-name').value === '角色 B'");
  assert.equal(await evaluate("document.querySelector('.gender-options button').getAttribute('aria-pressed')"), "true");
  const firstId = (await stored()).entries[0].id;
  await evaluate("document.querySelector('#saved-avatar').value = " + JSON.stringify(firstId) + "; document.querySelector('#saved-avatar').dispatchEvent(new Event('change', {bubbles:true}))");
  await waitFor("document.querySelector('#avatar-name').value === '角色 A'");
  assert.equal(await evaluate("document.querySelectorAll('.gender-options button')[1].getAttribute('aria-pressed')"), "true");
  await click("重設外觀");
  assert.equal((await stored()).entries[0].config.gender, "female");
  assert.equal(await evaluate("document.querySelector('.gender-options button').getAttribute('aria-pressed')"), "true");
  await click("儲存");
  assert.equal((await stored()).entries[0].config.gender, "male");
  await click("女生");
  await click("儲存");
  await waitFor("!!document.querySelector('canvas')");
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const capture = async (filename) => {
    const { data } = await command("Page.captureScreenshot", { format: "png" });
    await writeFile(join(output, filename), Buffer.from(data, "base64"));
  };
  await capture("desktop.png");
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await waitFor("innerWidth === 390 && matchMedia('(max-width: 480px)').matches");
  await new Promise((resolve) => setTimeout(resolve, 800));
  console.log("Mobile layout:", await evaluate("JSON.stringify({width: innerWidth, grid: getComputedStyle(document.querySelector('.workspace')).gridTemplateColumns, panel: document.querySelector('.editor-panel').getBoundingClientRect().width, minimum: getComputedStyle(document.querySelector('.editor-panel')).minWidth})"));
  await capture("mobile-before-scroll.png");
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  assert.equal(await evaluate("document.querySelector('.editor-panel').getBoundingClientRect().width <= innerWidth"), true);
  await evaluate("document.querySelector('.avatar-library').scrollIntoView()");
  await new Promise((resolve) => setTimeout(resolve, 300));
  await capture("mobile-storage.png");
  await click("刪除存檔");
  assert.equal((await stored()).entries.length, 1);
  assert.equal((await stored()).entries[0].name, "角色 B");
  const miiBefore = await evaluate("localStorage.getItem('mii-avatar-library-v1')");
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await command("Page.navigate", { url: "http://127.0.0.1:3000/socrates" });
  await waitFor("!!document.querySelector('#avatar-name') && document.querySelector('#avatar-name').value === '我的蘇格拉底' && !document.querySelector('#avatar-name').disabled");
  assert.equal(await evaluate("document.querySelector('.gender-options') === null"), true);
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.preset-option.is-active'), e => e.textContent).includes('經典稀疏')"), true);
  await waitFor("!!document.querySelector('canvas')");
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await capture("socrates-default.png");
  await click("雕像捲髮");
  await click("儲存");
  await command("Page.reload");
  await waitFor("!!document.querySelector('#avatar-name') && !document.querySelector('#avatar-name').disabled && Array.from(document.querySelectorAll('.preset-option.is-active'), e => e.textContent).includes('雕像捲髮')");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('socrates-avatar-library-v1')).entries[0].config.hair.style"), "socrates_statue");
  await waitFor("!!document.querySelector('canvas')");
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await capture("socrates-statue-hair.png");
  await click("哲人長鬍");
  await click("兩側捲髮");
  await click("披肩長袍");
  await name("蘇格拉底 A");
  await click("儲存");
  const socratesStored = () => evaluate("JSON.parse(localStorage.getItem('socrates-avatar-library-v1'))");
  assert.equal((await socratesStored()).entries[0].config.beard.style, "beard_long");
  assert.equal((await socratesStored()).entries[0].config.clothes.top, "robe_mantle");
  await capture("socrates-mantle.png");
  await click("後梳白髮");
  await click("俐落短鬍");
  await click("現代開衫");
  await capture("socrates-modern.png");
  await name("蘇格拉底 B");
  await click("另存新角色");
  await command("Page.reload");
  await waitFor("!!document.querySelector('#avatar-name') && document.querySelector('#avatar-name').value === '蘇格拉底 B'");
  assert.equal((await socratesStored()).entries.length, 2);
  await click("重設外觀");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.preset-option.is-active'), e => e.textContent).includes('古典長袍')"), true);
  assert.equal((await socratesStored()).entries[1].config.clothes.top, "top_03");
  assert.equal(await evaluate("localStorage.getItem('mii-avatar-library-v1')"), miiBefore);
  await click("儲存");
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await waitFor("innerWidth === 390 && document.querySelector('.editor-panel').getBoundingClientRect().width <= 390");
  await evaluate("document.querySelector('.style-panel').scrollIntoView()");
  await capture("socrates-mobile.png");
  await evaluate("document.querySelector('header a').click()");
  await waitFor("location.pathname === '/' && !!document.querySelector('.gender-options') && document.querySelector('#avatar-name')?.value === '角色 B'");
  assert.equal(await evaluate("localStorage.getItem('mii-avatar-library-v1')"), miiBefore);
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  for (const label of ["雲朵捲髮", "高馬尾", "精靈短髮", "杏仁眼", "慵懶眼", "彎彎笑眼", "立體鼻樑", "寬圓鼻", "俏皮翹鼻", "驚喜", "露齒笑", "花瓣唇", "復古圓框", "文青方框", "貓眼鏡框", "經典墨鏡", "小巧耳釘", "圓圈耳環", "垂墜耳環"]) await click(label);
  await click("雲朵捲髮"); await click("復古圓框"); await click("杏仁眼"); await click("微笑");
  await click("儲存");
  await command("Page.reload");
  await waitFor("document.querySelector('#avatar-name')?.value === '角色 B' && !!document.querySelector('#glasses-color')");
  assert.equal((await stored()).entries[0].config.accessories.glasses, "round");
  assert.equal((await stored()).entries[0].config.accessories.earrings, "drop");
  await waitFor("!!document.querySelector('canvas')");
  await new Promise((resolve) => setTimeout(resolve, 1200));
  await evaluate("document.querySelector('.style-panel').scrollIntoView({block:'start'})");
  await capture("mii-new-accessories.png");
  await command("Page.navigate", { url: "http://127.0.0.1:3000/socrates" });
  await waitFor("!!document.querySelector('#avatar-name') && !document.querySelector('#avatar-name').disabled");
  for (const label of ["古典波浪", "哲人髮髻", "清爽鬢髮", "復古圓框", "圓圈耳環", "慵懶眼", "立體鼻樑", "露齒笑"]) await click(label);
  await click("古典波浪");
  await waitFor("!!document.querySelector('canvas')");
  await new Promise((resolve) => setTimeout(resolve, 700));
  await evaluate("document.querySelector('.accessory-panel').scrollIntoView({block:'start'})");
  await capture("socrates-new-accessories.png");
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await evaluate("document.querySelector('.accessory-panel').scrollIntoView({block:'start'})");
  await new Promise((resolve) => setTimeout(resolve, 250));
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  await capture("accessories-mobile.png");
  assert.deepEqual(exceptions, []);
  console.log("PASS: both routes, independent saves, Socrates hair/beards/outfits, refresh/reset, original Mii preserved, mobile layouts, no browser exceptions.");
  console.log("Screenshots: " + output);
  await send("Browser.close");
} finally {
  clearTimeout(timeout);
  socket?.close();
  browser.kill();
}
