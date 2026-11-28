import { spawnSync } from 'node:child_process';
import { copyFileSync, writeFileSync } from 'node:fs';
const run = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, HOME_DESIGNER_STATIC: 'true', PUBLIC_ENABLE_ANALYTICS: 'false' },
});
if (run.status !== 0) process.exit(run.status ?? 1);
copyFileSync('build-pages/404.html', 'build-pages/index.html');
writeFileSync('build-pages/.nojekyll', '');
console.log('GitHub Pages static output: build-pages/');
