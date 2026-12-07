/**
 * Local static HTTP server for Midnight Pawnshop v2 (`./game`).
 * Binds strictly to 127.0.0.1 with traversal guards and no-store caching.
 */

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TABLE: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
};

function parsePort(argv: readonly string[]): number {
  let port = 8080;
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--port' && i + 1 < argv.length) {
      const parsed = Number.parseInt(argv[i + 1], 10);
      if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) {
        port = parsed;
      }
      i++;
    } else if (token.startsWith('--port=')) {
      const parsed = Number.parseInt(token.slice('--port='.length), 10);
      if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) {
        port = parsed;
      }
    }
  }
  return port;
}

function resolveSafeFilePath(rootDir: string, rawUrl: string): string | null {
  const pathname = rawUrl.split('?')[0] || '/';
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decoded.includes('\0')) return null;
  const relativePath = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const normalized = normalize(relativePath);
  const candidate = resolve(rootDir, normalized);
  const rootPrefix = rootDir.endsWith(sep) ? rootDir : `${rootDir}${sep}`;

  if (candidate !== rootDir && !candidate.startsWith(rootPrefix)) {
    return null;
  }

  if (existsSync(candidate) && statSync(candidate).isDirectory()) {
    const indexCandidate = join(candidate, 'index.html');
    return existsSync(indexCandidate) ? indexCandidate : null;
  }
  return existsSync(candidate) ? candidate : null;
}

function handleStaticRequest(rootDir: string, req: IncomingMessage, res: ServerResponse): void {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Method Not Allowed');
    return;
  }

  const filePath = resolveSafeFilePath(rootDir, req.url ?? '/');
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end('Not Found');
    return;
  }

  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TABLE[ext] ?? 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });

  if (method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(filePath).pipe(res);
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const gameRoot = resolve(scriptDir, 'game');
const listenPort = parsePort(process.argv.slice(2));

const server = createServer((req, res) => {
  handleStaticRequest(gameRoot, req, res);
});

server.listen(listenPort, '127.0.0.1', () => {
  process.stdout.write(`http://127.0.0.1:${listenPort}/\n`);
});
