const base = process.env.HOME_DESIGNER_TEST_URL || 'http://127.0.0.1:5173';
import { chromium } from 'playwright-core';
const b = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.addInitScript(() => localStorage.setItem('hasSeenWelcome', 'true'));
  await p.goto(base);
  await p.waitForTimeout(500);
  await p.getByRole('button', { name: '開啟示範住宅', exact: true }).click();
  await p.waitForURL(/editor\?id=/);
  await p.getByRole('button', { name: '裝潢預算', exact: true }).click();
  await p.getByRole('button', { name: '新增預算項目' }).click();
  await p.getByLabel('項目名稱', { exact: true }).fill('測試油漆工程');
  await p.getByLabel('單價 NT$', { exact: true }).fill('2000');
  await p.getByLabel('數量', { exact: true }).fill('5');
  await p.getByLabel('實際金額 NT$', { exact: true }).fill('9000');
  await p.getByRole('button', { name: '套用預算' }).click();
  await p.getByLabel('沙發 實際支出').fill('16000');
  await p.getByRole('heading', { name: '裝潢預算管理' }).click();
  await p.getByRole('button', { name: '儲存專案', exact: true }).click();
  await p.waitForTimeout(1000);
  await p.reload();
  await p.getByRole('button', { name: '編輯 測試油漆工程', exact: true }).waitFor();
  console.log('metrics', await p.locator('.hd-metrics').first().innerText());
  console.log('linkedPaid', await p.getByLabel('沙發 實際支出').inputValue());
  const dl = p.waitForEvent('download');
  await p.getByRole('button', { name: '匯出預算 CSV' }).click();
  console.log('csv', (await dl).suggestedFilename(), 'errors', errors);
  await p.getByLabel('總預算 NT$').fill('1000');
  await p.getByRole('heading', { name: '裝潢預算管理' }).click();
  await p.getByRole('alert').filter({ hasText: '超支提醒' }).waitFor();
  console.log('overspend', true);
  await p.screenshot({ path: '/private/tmp/homedesigner-budget.png' });
} finally {
  await b.close();
}
