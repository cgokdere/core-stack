import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

export async function startFrontend(apiTarget) {
  const server = await createServer({
    root: fileURLToPath(new URL('.', import.meta.url)),
    server: {
      host: '127.0.0.1',
      port: 0,
      proxy: { '/api': apiTarget },
      watch: null,
    },
  });
  try {
    return await server.listen();
  } catch (error) {
    await server.close();
    throw error;
  }
}
