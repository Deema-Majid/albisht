// أداة صغيرة لتشغيل كروم والتحكم فيه
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function launch(port = 9300 + Math.floor(Math.random() * 600)) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'albisht-'));
  const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => fs.existsSync(f));
  const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
  process.on('exit', () => proc.kill());
  for (let i = 0; i < 60; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(250); } }
  return { port };
}
export async function newPage(br) {
  const t = await (await fetch(`http://127.0.0.1:${br.port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pend = new Map(); const errors = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)(m); pend.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  const p = { send, errors,
    async eval(x) { const r = (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async goto(url) { await send('Page.navigate', { url }); await sleep(800); },
    async waitFor(x, ms = 10000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await p.eval(x)) return; } catch {} await sleep(100); } throw new Error('timeout ' + x + ' ' + errors.slice(0, 2)); },
    close() { fetch(`http://127.0.0.1:${br.port}/json/close/${t.id}`).catch(() => {}); } };
  return p;
}
