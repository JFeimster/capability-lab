import {spawn} from 'node:child_process';
import {once} from 'node:events';
import net from 'node:net';
import {fileURLToPath} from 'node:url';

export async function startPreview() {
  const port = await new Promise((resolve, reject) => {
    const socket = net.createServer();
    socket.once('error', reject);
    socket.listen(0, '127.0.0.1', () => {
      const {port} = socket.address();
      socket.close(error => error ? reject(error) : resolve(port));
    });
  });

  const origin = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [fileURLToPath(new URL('serve.mjs', import.meta.url))], {
    env: {...process.env, PORT: String(port)},
    stdio: ['ignore', 'pipe', 'inherit']
  });
  const closed = once(child, 'close');
  async function stop() {
    child.kill();
    await closed;
  }

  let timeout;
  try {
    await Promise.race([
      once(child.stdout, 'data'),
      closed.then(() => { throw new Error('Local preview exited before startup.'); }),
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Local preview startup timed out.')), 5000);
      })
    ]);
    return {origin, stop};
  } catch (error) {
    await stop().catch(() => {});
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
