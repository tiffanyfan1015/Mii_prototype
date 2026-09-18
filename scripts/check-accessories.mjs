import { spawn } from "node:child_process";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const output = join(process.cwd(), "test-results", "appearance");
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "mii-appearance-"));
const browser = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--no-first-run", "--remote-debugging-port=0", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-extensions", "--disable-background-networking", "--user-data-dir=" + profile, "about:blank"], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
let socket;
const timeout = setTimeout(() => { browser.kill(); socket?.close(); process.exit(1); }, 180000);
try {
  const endpoint = await new Promise((resolve, reject) => {
    browser.on("error", reject);
    browser.stderr.on("data", (data) => { const match = data.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/); if (match) resolve(match[1]); });
  });
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails);
    const request = pending.get(message.id);
    if (request) { pending.delete(message.id); if (message.error) request.reject(message.error); else request.resolve(message.result); }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const requestId = ++id; pending.set(requestId, { resolve, reject }); socket.send(JSON.stringify({ id: requestId, method, params, sessionId })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const command = (method, params) => send(method, params, sessionId);
  const evaluate = async (expression) => { const result = await command("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails)); return result.result.value; };
  const pause = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
  const waitFor = async (expression) => { for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await pause(200); } throw Error("Timed out: " + expression); };
  const click = async (label) => { await evaluate(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === ${JSON.stringify(label)}).click()`); await pause(); };
  const pixels = () => evaluate("document.querySelector('.viewport canvas').toDataURL()");
  const undo = async (redo = false) => {
    await command("Input.dispatchKeyEvent", { type: "keyDown", key: "z", code: "KeyZ", modifiers: redo ? 10 : 2, windowsVirtualKeyCode: 90 });
    await command("Input.dispatchKeyEvent", { type: "keyUp", key: "z", code: "KeyZ", modifiers: 0, windowsVirtualKeyCode: 90 });
    await pause();
  };
  const screenshot = async (name) => { const { data } = await command("Page.captureScreenshot", { format: "png" }); await writeFile(join(output, name), Buffer.from(data, "base64")); };
  await command("Page.enable"); await command("Runtime.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  for (const route of ["/", "/socrates"]) {
    await command("Page.navigate", { url: "http://127.0.0.1:3000" + route });
    await waitFor("!!document.querySelector('.viewport canvas') && !!document.querySelector('#avatar-name') && !document.querySelector('#avatar-name').disabled");
    await pause(1500);
    const base = await pixels();
    await click("復古圓框");
    const withGlasses = await pixels();
    await undo(); assert.equal(await pixels(), base, "Ctrl+Z restores avatar");
    await undo(true); assert.equal(await pixels(), withGlasses, "Ctrl+Shift+Z restores edit");
    await click("拍照分享");
    await waitFor("!!document.querySelector('.share-preview canvas')");
    await pause(800);
    const sharePixels = () => evaluate("document.querySelector('.share-preview canvas').toDataURL()");
    const shareBefore = await sharePixels();
    await evaluate(`(() => {
      const input = document.querySelector('.share-controls input[type=color]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '#334455');
      input.dispatchEvent(new Event('input', {bubbles:true})); input.dispatchEvent(new Event('change', {bubbles:true}));
    })()`);
    await pause();
    assert.notEqual(await sharePixels(), shareBefore);
    await undo(); assert.equal(await sharePixels(), shareBefore, "share background undo repaints");
    assert.equal(await pixels(), withGlasses, "share undo never changes avatar");
    await click("照片");
    const rect = await evaluate("(() => { const r=document.querySelector('.share-preview canvas').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height*.4}; })()");
    await command("Input.dispatchMouseEvent", {type:"mousePressed", x:rect.x,y:rect.y,button:"left",clickCount:1});
    for (let n=1;n<=5;n++) await command("Input.dispatchMouseEvent", {type:"mouseMoved",x:rect.x+n*8,y:rect.y+n*4,button:"left",buttons:1});
    await command("Input.dispatchMouseEvent", {type:"mouseReleased",x:rect.x+40,y:rect.y+20,button:"left",clickCount:1});
    await pause(); assert.notEqual(await sharePixels(), shareBefore);
    await undo(); assert.equal(await sharePixels(), shareBefore, "whole drag undone in one step");
    await click("文字");
    await evaluate("document.querySelector('.share-controls textarea').focus()");
    await command("Input.dispatchKeyEvent", {type:"keyDown", key:"a",code:"KeyA",modifiers:2,windowsVirtualKeyCode:65});
    await command("Input.dispatchKeyEvent", {type:"keyUp",key:"a",code:"KeyA",modifiers:0,windowsVirtualKeyCode:65});
    await command("Input.insertText", {text:"分享測試文字"});
    await pause();
    await undo();
    assert.equal(await evaluate("document.querySelector('.share-controls textarea').value"), "看看我的新造型！", "text input keeps native undo");
    await evaluate("document.querySelector('.share-controls textarea').blur()");
    await evaluate("document.querySelector('[aria-label=\"關閉分享圖編輯器\"]').click()");
    await pause(); await undo(); assert.equal(await pixels(), base, "avatar history survives share modal");
    console.log(route, "avatar/share undo, redo and grouped dragging passed");
    await click("復古圓框"); await click("圓圈耳環");
    const wearing = await pixels();
    await click("不戴眼鏡");
    const noGlasses = await pixels();
    await click("不戴耳環");
    const removed = await pixels();
    console.log(route, { ui: await evaluate("Array.from(document.querySelectorAll('.accessory-panel [aria-pressed=true]'), b=>b.textContent.trim())"), addedChanged: base !== wearing, glassesRemovedChanged: wearing !== noGlasses, earringsRemovedChanged: noGlasses !== removed, returnedToBase: base === removed });
    await screenshot(route === "/" ? "mii-removed.png" : "socrates-removed.png");
    assert.ok(wearing !== noGlasses, "removing glasses must repaint without orbiting");
    assert.ok(noGlasses !== removed, "removing earrings must repaint without orbiting");
    assert.ok(base === removed, "removing both must restore the unadorned render");
    await click("儲存");
    const key = route === "/" ? "mii-avatar-library-v1" : "socrates-avatar-library-v1";
    assert.deepEqual(await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)})).entries[0].config.accessories`), { glasses: "none", glassesColor: "#735a36", earrings: "none", earringColor: "#d5aa60" });
    for (const [i, label] of ["微笑", "開心", "平靜", "驚喜", "露齒笑", "花瓣唇", "俏皮歪嘴笑", "柔和淺笑"].entries()) {
      await click(label);
      await screenshot((route === "/" ? "mii" : "socrates") + `-mouth-${i + 1}.png`);
    }
    const looks = route === "/" ? [
      ["中分弧線短髮", "口袋帽衫", "星光圓眼", "秀氣鼻", "柔和淺笑"],
      ["法式波浪長髮", "高領針織", "溫柔垂眼", "古典直鼻", "俏皮歪嘴笑"],
      ["俐落後梳", "休閒西裝", "杏仁眼", "俏皮翹鼻", "微笑"],
    ] : [
      ["自然披髮", "束腰長袍", "星光圓眼", "秀氣鼻", "柔和淺笑"],
      ["銀絲短捲", "金邊禮袍", "溫柔垂眼", "古典直鼻", "俏皮歪嘴笑"],
      ["雕像捲髮", "休閒西裝", "慵懶眼", "圓鼻", "微笑"],
    ];
    for (const [i, look] of looks.entries()) {
      for (const label of look) await click(label);
      await evaluate("Array.from(document.querySelectorAll('legend')).find(e=>e.textContent==='服裝').scrollIntoView({block:'center'})");
      await pause(500);
      await screenshot((route === "/" ? "mii" : "socrates") + `-look-${i}.png`);
    }
    await click("儲存");
    await command("Page.reload");
    await waitFor("document.querySelector('#avatar-name') && !document.querySelector('#avatar-name').disabled && Array.from(document.querySelectorAll('.preset-option.is-active')).some(e=>e.textContent==='休閒西裝')");
    assert.equal(await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)})).entries[0].config.clothes.top`), "top_06");
    await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
    await evaluate("document.querySelector('.accessory-panel').scrollIntoView()");
    await pause();
    assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"));
    await screenshot((route === "/" ? "mii" : "socrates") + "-mobile.png");
    await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  }
  assert.deepEqual(exceptions, []);
  await send("Browser.close");
} finally { clearTimeout(timeout); socket?.close(); browser.kill(); }
