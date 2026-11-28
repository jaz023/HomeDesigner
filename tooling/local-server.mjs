import http from 'node:http';
import { readFile, stat, mkdir, writeFile, rename } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
const root = fileURLToPath(new URL('../', import.meta.url));
const directory = resolve(root, process.env.HOME_DESIGNER_DIRECTORY || 'build-pages');
const port = Number(process.env.PORT || 5173);
const base = process.env.HOME_DESIGNER_BASE || '';
const instance = randomUUID();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/__homedesigner_health') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ app: 'HomeDesigner', instance, pid: process.pid }));
      return;
    }
    if (url.pathname === '/__homedesigner_stop' && req.method === 'POST') {
      if (req.headers['x-home-designer-instance'] !== instance) {
        res.writeHead(403);
        res.end();
        return;
      }
      res.end('Home Designer stopped');
      server.close(() => process.exit(0));
      server.closeIdleConnections();
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405);
      res.end();
      return;
    }
    if (base && url.pathname !== base && !url.pathname.startsWith(base + '/')) {
      res.writeHead(404);
      res.end();
      return;
    }
    const pathname = decodeURIComponent(base ? url.pathname.slice(base.length) : url.pathname);
    let file = resolve(directory, '.' + (pathname || '/'));
    if (file !== directory && !file.startsWith(directory + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      file = resolve(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info) {
      if (
        extname(pathname) ||
        pathname.startsWith('/api/') ||
        pathname.startsWith('/agent-bridge/')
      ) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      file = resolve(directory, '404.html');
    }
    const bytes = await readFile(file);
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    res.writeHead(500);
    res.end('Home Designer local server error');
  }
});
server.on('error', (e) => {
  console.error(
    e.code === 'EADDRINUSE' ? `Port ${port} is occupied. No other process was stopped.` : e,
  );
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', async () => {
  await mkdir(resolve(root, '.runtime'), { recursive: true });
  const state = { pid: process.pid, port, instance, url: `http://127.0.0.1:${port}${base}/` };
  await writeFile(resolve(root, '.runtime/server.tmp'), JSON.stringify(state));
  await rename(resolve(root, '.runtime/server.tmp'), resolve(root, '.runtime/server.json'));
  console.log(`Home Designer: ${state.url}`);
});
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
  server.closeIdleConnections();
});
