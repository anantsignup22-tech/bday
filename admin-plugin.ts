import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import type { IncomingMessage } from 'node:http';

/**
 * Dev-server-only endpoints used by the hidden editor (#/edit):
 *   POST /__admin/content            body: JSON  → writes public/content.json
 *   POST /__admin/upload?name=x.jpg  body: raw image bytes → writes public/photos/<name>
 * `apply: 'serve'` means none of this exists in the production build.
 */
const MAX_JSON = 30 * 1024 * 1024;
const MAX_IMG = 20 * 1024 * 1024;
const IMG_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

function readBody(req: IncomingMessage, limit: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('Payload too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** block cross-site requests: require our custom header (forces a CORS preflight) and a same-host Origin */
function allowed(req: IncomingMessage) {
  if (req.method !== 'POST' || req.headers['x-birthday-admin'] !== '1') return false;
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export function adminPlugin(): Plugin {
  return {
    name: 'birthday-admin',
    apply: 'serve',
    configureServer(server) {
      const pub = path.resolve(server.config.root, 'public');
      const photos = path.join(pub, 'photos');

      server.middlewares.use('/__admin/content', async (req, res) => {
        if (!allowed(req)) return void ((res.statusCode = 403), res.end('forbidden'));
        try {
          const body = await readBody(req, MAX_JSON);
          const parsed = JSON.parse(body.toString('utf8')); // validate before writing
          fs.writeFileSync(path.join(pub, 'content.json'), JSON.stringify(parsed, null, 2));
          res.end('ok');
        } catch (e) {
          res.statusCode = 400;
          res.end(String(e));
        }
      });

      server.middlewares.use('/__admin/upload', async (req, res) => {
        if (!allowed(req)) return void ((res.statusCode = 403), res.end('forbidden'));
        try {
          const url = new URL(req.url ?? '', 'http://x');
          const raw = path.basename(url.searchParams.get('name') ?? 'photo.jpg');
          const ext = path.extname(raw).toLowerCase();
          if (!IMG_EXT.has(ext)) throw new Error('Only image files are allowed');
          const base = raw.slice(0, -ext.length).replace(/[^a-z0-9_-]+/gi, '-').slice(0, 40) || 'photo';
          fs.mkdirSync(photos, { recursive: true });
          let name = `${base}${ext}`;
          for (let i = 2; fs.existsSync(path.join(photos, name)); i++) name = `${base}-${i}${ext}`;
          fs.writeFileSync(path.join(photos, name), await readBody(req, MAX_IMG));
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ src: `photos/${name}` }));
        } catch (e) {
          res.statusCode = 400;
          res.end(String(e));
        }
      });
    },
  };
}
