const base = process.env.HOME_DESIGNER_TEST_URL || 'http://127.0.0.1:5173';
import { chromium } from 'playwright-core';
const b = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.addInitScript(() => localStorage.setItem('hasSeenWelcome', 'true'));
  await p.goto(base);
  await p.waitForTimeout(600);
  await p.getByRole('button', { name: '開啟示範住宅', exact: true }).click();
  await p.waitForURL(/editor\?id=/);
  await p.getByRole('button', { name: '家具清單', exact: true }).click();
  await p.getByRole('button', { name: '新增自訂家具' }).click();
  await p.getByLabel('名稱', { exact: true }).fill('測試橡木櫃');
  await p.getByLabel('寬度 cm').fill('125');
  await p.getByLabel('深度 cm').fill('45');
  await p.getByLabel('高度 cm').fill('180');
  await p.getByLabel('單價 NT$').fill('8000');
  await p.getByRole('button', { name: '套用家具' }).click();
  await p.getByRole('button', { name: '儲存專案', exact: true }).click();
  await p.waitForTimeout(900);
  await p.reload();
  await p.getByRole('button', { name: '編輯 測試橡木櫃', exact: true }).waitFor();
  console.log('record', await p.getByRole('row').filter({ hasText: '測試橡木櫃' }).innerText());
  const dl = p.waitForEvent('download');
  await p.getByRole('button', { name: '匯出家具 CSV' }).click();
  console.log('csv', (await dl).suggestedFilename(), 'errors', errors);
  await p.screenshot({ path: '/private/tmp/homedesigner-inventory.png' });
} finally {
  await b.close();
}
