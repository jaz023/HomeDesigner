import { readFile } from 'node:fs/promises';
const file = new URL('../.runtime/server.json', import.meta.url);
try {
  const state = JSON.parse(await readFile(file, 'utf8'));
  const health = await fetch(`http://127.0.0.1:${state.port}/__homedesigner_health`, {
    signal: AbortSignal.timeout(2000),
  }).then((r) => r.json());
  if (
    health.instance !== state.instance ||
    health.pid !== state.pid ||
    health.app !== 'HomeDesigner'
  )
    throw new Error('Process identity differs; no action taken.');
  const response = await fetch(`http://127.0.0.1:${state.port}/__homedesigner_stop`, {
    method: 'POST',
    headers: { 'x-home-designer-instance': state.instance },
    signal: AbortSignal.timeout(2000),
  });
  if (!response.ok) throw new Error('Stop refused.');
  console.log('Home Designer 已停止。其他服務未受影響。');
} catch (e) {
  console.log('Home Designer 未在執行，或程序識別不符；未停止任何其他程序。');
}
