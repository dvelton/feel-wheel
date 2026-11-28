import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const root = new URL("../", import.meta.url).pathname;
const chromeCandidates = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const chrome = chromeCandidates.find(existsSync);
if (!chrome) throw new Error("Chrome or Chromium is required for the browser test. Set CHROME_PATH if it is installed elsewhere.");
let profile;
let server;
let browser;

function waitForMatch(child, stream, pattern, label) {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const timer = setTimeout(() => finish(new Error(`Timed out waiting for ${label}.`)), 10000);
    const onData = (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(pattern);
      if (match) finish(null, match);
    };
    const onExit = (code, signal) => finish(new Error(`${label} process exited before readiness (${signal ? `signal ${signal}` : `exit ${code}`}).`));
    const onError = (error) => finish(new Error(`${label} process failed to start: ${error.message}`));
    const finish = (error, match) => {
      clearTimeout(timer);
      stream.off("data", onData);
      child.off("exit", onExit);
      child.off("error", onError);
      if (error) reject(error);
      else resolve(match);
    };
    stream.on("data", onData);
    child.once("exit", onExit);
    child.once("error", onError);
  });
}

async function waitForDevTools(child, activePortPath) {
  let spawnError = null;
  child.once("error", (error) => {
    spawnError = error;
  });
  for (let attempt = 0; attempt < 200; attempt += 1) {
    if (spawnError) throw new Error(`headless Chrome process failed to start: ${spawnError.message}`);
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`headless Chrome process exited before readiness (${child.signalCode ? `signal ${child.signalCode}` : `exit ${child.exitCode}`}).`);
    }
    if (existsSync(activePortPath)) {
      const [port] = readFileSync(activePortPath, "utf8").split(/\r?\n/);
      if (Number(port) > 0) return Number(port);
    }
    await delay(100);
  }
  throw new Error("Timed out waiting for headless Chrome.");
}

async function waitForJson(url, child, attempts = 50) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Child process exited before ${url} became ready (${child.signalCode ? `signal ${child.signalCode}` : `exit ${child.exitCode}`}).`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {}
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class Cdp {
  constructor(url) {
    this.nextId = 1;
    this.pending = new Map();
    this.socket = new WebSocket(url);
  }

  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener("open", resolve, { once: true });
      this.socket.addEventListener("error", reject, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (!message.id || !this.pending.has(message.id)) return;
      const { resolve, reject } = this.pending.get(message.id);
      this.pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }
}

async function run(serverPort, browserPort) {
  await Promise.all([
    waitForJson(`http://127.0.0.1:${serverPort}/manifest.webmanifest`, server),
    waitForJson(`http://127.0.0.1:${browserPort}/json/version`, browser),
  ]);
  const targets = await waitForJson(`http://127.0.0.1:${browserPort}/json`, browser);
  const page = targets.find((target) => target.type === "page");
  const cdp = new Cdp(page.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `http://127.0.0.1:${serverPort}/` });

  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await cdp.evaluate("document.readyState === 'complete' && document.documentElement.dataset.appReady === 'true'")) break;
    await delay(100);
  }

  assert.equal(await cdp.evaluate("document.title"), "Feel Wheel - Find the words for the vibe");
  assert.equal(await cdp.evaluate("document.querySelectorAll('[data-vibe-slug]').length >= 48"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-testid=search]').value = 'assured'; document.querySelector('[data-testid=search]').dispatchEvent(new Event('input', { bubbles: true })); document.querySelectorAll('[data-testid=search-result]').length > 0"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-testid=search-result]').click(); document.querySelector('[data-testid=blend-item]')?.textContent.includes('Assured')"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-testid=domain-writing]').click(); document.querySelector('[data-testid=compiled-output]').textContent.includes('Writing')"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-testid=preview]').textContent.length > 40"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-testid=share]').click(); new URLSearchParams(location.hash.slice(1)).has('v')"), true);
  assert.equal(await cdp.evaluate("const shared = location.hash; document.querySelector('a[href=\"#workspace\"]').click(); location.hash === shared"), true);
  assert.equal(await cdp.evaluate("document.querySelector('.skip-link').click(); document.activeElement?.id === 'workspace'"), true);
  assert.equal(await cdp.evaluate("new Promise((resolve) => { localStorage.setItem('feel-wheel-state', JSON.stringify({ domain: 'code', blend: [{ slug: 'assured', weight: 100 }], avoid: [] })); location.hash = 'd=image&v=haunting%3A100&a=cheerful'; requestAnimationFrame(() => requestAnimationFrame(() => resolve(document.querySelector('[data-testid=blend-item]')?.textContent.includes('Haunting') && document.querySelector('[data-domain=image]').classList.contains('is-active') && JSON.parse(localStorage.getItem('feel-wheel-state')).domain === 'code'))); })"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-view=list]').click(); document.querySelector('#wheel-stage').hidden && !document.querySelector('#vibe-list').hidden && getComputedStyle(document.querySelector('#wheel-stage')).display === 'none'"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-view=wheel]').click(); !document.querySelector('#wheel-stage').hidden && document.querySelector('#vibe-list').hidden && getComputedStyle(document.querySelector('#vibe-list')).display === 'none'"), true);
  assert.equal(await cdp.evaluate("new Promise((resolve) => { const family = document.querySelector('[data-testid=wheel] .wheel-segment:not([data-vibe-slug])'); family.focus(); family.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); requestAnimationFrame(() => requestAnimationFrame(() => resolve(document.activeElement?.id?.startsWith('family-') || false))); })"), true);
  await cdp.evaluate("document.querySelector('[data-view=wheel]').click()");
  const wheelFocus = await cdp.evaluate("new Promise((resolve) => { const segment = document.querySelector('[data-testid=wheel] [data-vibe-slug=precise]'); segment.focus(); segment.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); requestAnimationFrame(() => resolve({ tag: document.activeElement?.tagName, slug: document.activeElement?.dataset?.vibeSlug || null })); })");
  assert.equal(wheelFocus.slug, "precise", JSON.stringify(wheelFocus));
  assert.equal(await cdp.evaluate("new Promise((resolve) => { const slider = document.querySelector('[data-weight-slug=precise]'); slider.value = '75'; slider.dispatchEvent(new Event('change', { bubbles: true })); requestAnimationFrame(() => resolve(document.querySelector('[data-weight-slug=precise]').value === '75' && document.activeElement?.dataset.weightSlug === 'precise')); })"), true);
  assert.equal(await cdp.evaluate("let removals = 0; while (document.querySelector('[data-testid=blend-item] .remove-button') && removals < 5) { document.querySelector('[data-testid=blend-item] .remove-button').click(); removals += 1; } document.querySelectorAll('[data-testid=blend-item]').length === 0"), true);
  await cdp.evaluate("localStorage.setItem('feel-wheel-state', JSON.stringify({ domain: 'writing', blend: [null, { slug: 'assured', weight: '1e308' }], avoid: [{ toString: null }] }))");
  const malformedToken = Date.now();
  await cdp.send("Page.navigate", { url: `http://127.0.0.1:${serverPort}/?malformed=${malformedToken}` });
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await cdp.evaluate(`location.search === '?malformed=${malformedToken}' && document.documentElement.dataset.appReady === 'true'`)) break;
    await delay(100);
  }
  assert.equal(await cdp.evaluate("document.querySelectorAll('[data-vibe-slug]').length >= 48"), true);
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: "Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Storage denied', 'SecurityError'); } });",
  });
  const storageToken = Date.now();
  await cdp.send("Page.navigate", { url: `http://127.0.0.1:${serverPort}/?storage=${storageToken}` });
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await cdp.evaluate(`location.search === '?storage=${storageToken}' && document.documentElement.dataset.appReady === 'true'`)) break;
    await delay(100);
  }
  assert.equal(await cdp.evaluate("document.querySelectorAll('[data-vibe-slug]').length >= 48"), true);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  assert.equal(await cdp.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"), true);
  assert.equal(await cdp.evaluate("document.querySelector('[data-testid=wheel]').getBoundingClientRect().width <= document.documentElement.clientWidth"), true);
  assert.equal(await cdp.evaluate("(() => { document.documentElement.style.fontSize = '200%'; const pickerNode = document.querySelector('.domain-picker'); const picker = pickerNode.getBoundingClientRect(); return picker.left >= 0 && picker.right <= document.documentElement.clientWidth && [...pickerNode.querySelectorAll('button')].every((button) => { const rect = button.getBoundingClientRect(); return rect.left >= picker.left - 1 && rect.right <= picker.right + 1 && button.scrollWidth <= button.clientWidth; }); })()"), true);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1100, height: 900, deviceScaleFactor: 1, mobile: false });
  assert.equal(await cdp.evaluate("(() => { document.documentElement.style.fontSize = '150%'; const pickerNode = document.querySelector('.domain-picker'); const picker = pickerNode.getBoundingClientRect(); return picker.left >= 0 && picker.right <= document.documentElement.clientWidth && [...pickerNode.querySelectorAll('button')].every((button) => button.scrollWidth <= button.clientWidth); })()"), true);
  process.stdout.write("Browser user-flow test passed.\n");
}

async function stopChild(child) {
  if (!child || !child.pid || child.exitCode !== null || child.signalCode !== null) return;
  const exited = new Promise((resolve) => child.once("exit", resolve));
  try {
    child.kill("SIGTERM");
  } catch {
    return;
  }
  await Promise.race([exited, delay(2000)]);
}

try {
  profile = mkdtempSync(join(tmpdir(), "feel-wheel-chrome-"));
  server = spawn(process.execPath, ["scripts/serve.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  browser = spawn(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ], { stdio: "ignore" });
  const [serverMatch, browserPort] = await Promise.all([
    waitForMatch(server, server.stdout, /http:\/\/127\.0\.0\.1:(\d+)/, "test server"),
    waitForDevTools(browser, join(profile, "DevToolsActivePort")),
  ]);
  await run(Number(serverMatch[1]), browserPort);
} finally {
  await Promise.all([stopChild(server), stopChild(browser)]);
  if (profile) {
    await delay(250);
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

