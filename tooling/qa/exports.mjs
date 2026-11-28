const base = process.env.HOME_DESIGNER_TEST_URL || 'http://127.0.0.1:5173';
import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';
const b = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(15000);
  const errors = [],
    external = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(base).origin) external.push(r.url());
  });
  await p.addInitScript(() => localStorage.setItem('hasSeenWelcome', 'true'));
  await p.goto(base);
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: '開啟示範住宅', exact: true }).click();
  await p.waitForURL(/editor\?id=/);
  async function downloadMenu(label) {
    await p.getByRole('button', { name: '匯出', exact: true }).click();
    const d = p.waitForEvent('download', { timeout: 45000 });
    await p.getByRole('button', { name: label, exact: true }).click();
    return await d;
  }
  const json = await downloadMenu('匯出 JSON');
  const raw = await readFile(await json.path(), 'utf8');
  const project = JSON.parse(raw);
  console.log(
    'json',
    project.floors[0].walls.length,
    project.homeDesigner.version,
    project.homeDesigner.budget.length,
  );
  await p.getByRole('button', { name: '匯出', exact: true }).click();
  const chooser = p.waitForEvent('filechooser');
  await p.getByRole('button', { name: '匯入 JSON', exact: true }).click();
  await (
    await chooser
  ).setFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
  await p.waitForTimeout(700);
  const round = await downloadMenu('匯出 JSON');
  const restored = JSON.parse(await readFile(await round.path(), 'utf8'));
  if (JSON.stringify(restored.homeDesigner) !== JSON.stringify(project.homeDesigner))
    throw new Error('Extension roundtrip mismatch');
  if (restored.floors[0].walls.length !== 14) throw new Error('Walls mismatch');
  const png2 = await downloadMenu('匯出 2D 格局圖 PNG');
  await png2.saveAs('/private/tmp/homedesigner-plan.png');
  console.log('2dPNG', png2.suggestedFilename());
  const png3 = await downloadMenu('匯出 3D 畫面 PNG');
  await png3.saveAs('/private/tmp/homedesigner-preview.png');
  console.log('3dPNG', png3.suggestedFilename());
  const pdf = p.waitForEvent('download', { timeout: 60000 });
  await p.getByRole('button', { name: '設計報告 PDF', exact: true }).click();
  await (await pdf).saveAs('/private/tmp/homedesigner-report.pdf');
  console.log(
    'PDF',
    await p.getByRole('alert').allTextContents(),
    'errors',
    errors,
    'external',
    external,
  );
  await writeFile(
    '/private/tmp/homedesigner-export-results.json',
    JSON.stringify(
      { jsonRoundtrip: true, png2: true, png3: true, pdf: true, errors, external },
      null,
      2,
    ),
  );
} finally {
  await b.close();
}
