import { spawn } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

// Uses the installed Edge browser; no browser or package downloads.
const output = join(process.cwd(), "test-results", "appearance");
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "mii-appearance-"));
const browser = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", [
  "--headless=new", "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=0", "--enable-unsafe-swiftshader",
  "--use-angle=swiftshader", "--disable-extensions", "--disable-background-networking",
  "--user-data-dir=" + profile, "about:blank",
], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
let socket;
const timeout = setTimeout(() => { console.error("Browser test timed out."); browser.kill(); socket?.close(); process.exit(1); }, 90000);
try {
  const endpoint = await new Promise((resolve, reject) => {
    let logs = "";
    browser.on("error", reject);
    browser.on("exit", (code) => reject(new Error("Edge exited: " + code + logs)));
    browser.stderr.on("data", (data) => {
      logs += data;
      const match = logs.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) resolve(match[1]);
    });
  });
  console.log("Edge started.");
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const exceptions = [];
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === "Runtime.exceptionThrown") exceptions.push(message.params.exceptionDetails);
    const entry = pending.get(message.id);
    if (entry) {
      pending.delete(message.id);
      if (message.error) entry.reject(message.error);
      else entry.resolve(message.result);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const command = (method, params = {}) => send(method, params, sessionId);
  const evaluate = async (expression) => {
    const response = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
    return response.result.value;
  };
  await command("Runtime.enable");
  await command("Page.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false });
  await command("Page.navigate", { url: "http://127.0.0.1:3000" });
  console.log("Page opened.");
  const settle = () => evaluate("new Promise(resolve => setTimeout(resolve, 1200))");
  for (let attempt = 0; attempt < 30; attempt++) {
    if (await evaluate("!!document.querySelector('canvas') && !!document.querySelector('.gender-options')")) break;
    await settle();
  }
  await settle();
  const screenshot = async (name) => {
    const { data } = await command("Page.captureScreenshot", { format: "png" });
    await writeFile(join(output, name + ".png"), Buffer.from(data, "base64"));
  };
  assert.equal(await evaluate("document.querySelectorAll('.gender-options button').length"), 2);
  assert.equal(await evaluate("document.querySelector('.gender-options button').getAttribute('aria-pressed')"), "true");
  assert.equal(await evaluate("document.querySelectorAll('canvas').length"), 1);
  await screenshot("male-desktop");
  const colors = await evaluate("Array.from(document.querySelectorAll('input[type=color]'), e => e.value)");
  await evaluate("document.querySelectorAll('.gender-options button')[1].click()");
  await settle();
  assert.equal(await evaluate("document.querySelectorAll('.gender-options button')[1].getAttribute('aria-pressed')"), "true");
  assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('input[type=color]'), e => e.value)"), colors);
  assert.equal(await evaluate("document.querySelector('.preset-options .is-active').textContent"), "俐落鮑伯");
  await screenshot("female-desktop");
  for (const label of ["柔順長髮", "雙丸子頭", "學院襯衫", "輕鬆開衫"]) {
    await evaluate("Array.from(document.querySelectorAll('.preset-option')).find(e => e.textContent === " + JSON.stringify(label) + ").click()");
    await settle();
    await screenshot(label === "柔順長髮" ? "long-hair" : label === "雙丸子頭" ? "buns" : label === "學院襯衫" ? "shirt" : "cardigan");
  }
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  await settle();
  assert.equal(await evaluate("document.documentElement.scrollWidth <= innerWidth"), true);
  await screenshot("mobile");
  assert.deepEqual(exceptions, []);
  console.log("PASS: male/female selection, preserved colors, all new long styles, clothing switches, mobile overflow, no uncaught browser exceptions.");
  console.log("Screenshots: " + output);
  await send("Browser.close");
} finally {
  clearTimeout(timeout);
  socket?.close();
  browser.kill();
}
