import { readFile, mkdir, open, stat } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
if (Number(process.versions.node.split('.')[0]) !== 24) {
  console.error('此專案使用 Node.js 24。');
  process.exit(1);
}
let url = 'http://127.0.0.1:5173/';
let running = false;
try {
  const s = JSON.parse(await readFile('.runtime/server.json', 'utf8'));
  const h = await fetch(`http://127.0.0.1:${s.port}/__homedesigner_health`, {
    signal: AbortSignal.timeout(1000),
  }).then((r) => r.json());
  running = h.app === 'HomeDesigner' && h.instance === s.instance && h.pid === s.pid;
  if (running) url = s.url;
} catch {}
if (!running) {
  const npm = '.tools/npm/bin/npm-cli.js';
  if (!(await stat('node_modules').catch(() => null))) {
    const localNpm = await stat(npm).catch(() => null);
    const r = localNpm
      ? spawnSync(process.execPath, [npm, 'ci', '--cache', '.tools/npm-cache'], {
          stdio: 'inherit',
        })
      : spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['ci'], { stdio: 'inherit' });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
  const build = spawnSync(process.execPath, ['tooling/build-pages.mjs'], {
    stdio: 'inherit',
    env: { ...process.env, HOME_DESIGNER_BASE: '' },
  });
  if (build.status !== 0) process.exit(build.status ?? 1);
  await mkdir('.runtime', { recursive: true });
  const log = await open('.runtime/server.log', 'a');
  const child = spawn(process.execPath, ['tooling/local-server.mjs'], {
    cwd: root,
    detached: true,
    stdio: ['ignore', log.fd, log.fd],
    env: { ...process.env, PORT: '5173', HOME_DESIGNER_BASE: '' },
  });
  child.unref();
  await log.close();
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 100));
    try {
      const s = JSON.parse(await readFile('.runtime/server.json', 'utf8'));
      if (s.pid !== child.pid) continue;
      const h = await fetch(`http://127.0.0.1:${s.port}/__homedesigner_health`, {
        signal: AbortSignal.timeout(1000),
      }).then((r) => r.json());
      if (h.instance === s.instance) {
        running = true;
        url = s.url;
        break;
      }
    } catch {}
  }
  if (!running) {
    console.error('啟動失敗；請檢查 .runtime/server.log。若 5173 已被占用，未停止其他服務。');
    process.exit(1);
  }
}
console.log(`Home Designer：${url}`);
if (!process.argv.includes('--no-open')) {
  if (process.platform === 'darwin') {
    spawnSync('open', [url]);
    const localCode = '.tools/vscode/Visual Studio Code.app';
    if (await stat(localCode).catch(() => null)) spawnSync('open', ['-a', localCode, root]);
    else spawnSync('open', ['-a', 'Visual Studio Code', root]);
  } else if (process.platform === 'win32')
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
}
