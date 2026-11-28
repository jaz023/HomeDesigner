const base = process.env.HOME_DESIGNER_TEST_URL || 'http://127.0.0.1:5173';
import { chromium } from 'playwright-core';
const b = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.addInitScript(() => localStorage.setItem('hasSeenWelcome', 'true'));
  await p.goto(base);
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: '開啟示範住宅', exact: true }).click();
  await p.waitForURL(/editor\?id=/);
  await p.waitForTimeout(1000);
  console.log('2D', await p.locator('canvas').count(), await p.locator('.home-tools').innerText());
  await p.screenshot({ path: '/private/tmp/homedesigner-demo-2d.png' });
  await p.getByRole('button', { name: '3D 預覽', exact: true }).click();
  await p.waitForTimeout(4000);
  console.log(
    '3D',
    await p
      .locator('canvas')
      .evaluateAll((es) =>
        es.map((e) => ({
          width: e.width,
          height: e.height,
          webgl: !!(e.getContext('webgl2') || e.getContext('webgl')),
        })),
      ),
  );
  await p.screenshot({ path: '/private/tmp/homedesigner-demo-3d.png' });
  await p.getByRole('button', { name: '2D 編輯', exact: true }).click();
  await p.waitForTimeout(500);
  await p.reload();
  await p.waitForTimeout(1200);
  console.log('reload', await p.locator('.home-tools').innerText(), 'errors', errors);
} finally {
  await b.close();
}
