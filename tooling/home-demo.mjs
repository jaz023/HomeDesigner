import { createServer } from 'vite';
import { writeFile } from 'node:fs/promises';
const server = await createServer({ server: { middlewareMode: true } });
try {
  const { createHomeDemo } = await server.ssrLoadModule('/src/lib/home/demo.ts');
  await writeFile(
    'static/home-designer-demo.json',
    JSON.stringify(createHomeDemo(), null, 2) + '\n',
  );
} finally {
  await server.close();
}
