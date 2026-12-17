/**
 * Local preview, behaving like GitHub Pages. Edit content.js and refresh: the
 * page is rebuilt each time, and mistakes are explained in the terminal.
 *   npm start             only this computer can open it
 *   npm run start:phone   anyone on your Wi-Fi can open it
 */
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Always the latest builder, so an old copy in memory can never overwrite newer pages. */
async function build() {
  const { mtimeMs } = await stat(new URL('build.mjs', import.meta.url));
  return (await import(`./build.mjs?at=${mtimeMs}`)).build();
}

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT ?? 4173);
const phone = process.argv.includes('--phone');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

const server = createServer(async (request, response) => {
  const send = (status, type, body) => {
    response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    response.end(body);
  };
  try {
    let path = normalize(decodeURIComponent(new URL(request.url ?? '/', 'http://local').pathname));
    if (path.endsWith('/')) path += 'index.html';
    // Hidden files such as .git are never served.
    if (path.split(/[\\/]/).some((part) => part.startsWith('.'))) throw new Error('hidden');
    if (/index\.html$|llms\.txt$|sitemap\.xml$/.test(path)) {
      try {
        if (await build()) console.log('Updated the page from content.js');
      } catch (error) {
        console.error(`\n${error.message}\n`);
      }
    }
    send(200, TYPES[extname(path)] ?? 'application/octet-stream', await readFile(join(ROOT, path)));
  } catch {
    send(404, TYPES['.html'], await readFile(join(ROOT, '404.html')));
  }
});

server.listen(PORT, phone ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`On this computer: http://127.0.0.1:${PORT}`);
  if (!phone) return;
  for (const { address, family, internal } of Object.values(networkInterfaces()).flat()) {
    if (family === 'IPv4' && !internal) console.log(`On your phone:    http://${address}:${PORT}`);
  }
});
