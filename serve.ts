import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = '127.0.0.1';
const DEFAULT_PORT = 8080;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.glsl': 'text/plain; charset=utf-8',
  '.vert': 'text/plain; charset=utf-8',
  '.frag': 'text/plain; charset=utf-8',
  '.wgsl': 'text/plain; charset=utf-8',
};

function parsePort(argv: string[]): number {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] ?? '';
    if (arg === '--port' && i + 1 < argv.length) {
      const value = Number.parseInt(argv[i + 1] ?? '', 10);
      if (Number.isInteger(value) && value >= 1 && value <= 65535) return value;
      throw new Error(`Invalid --port value: ${argv[i + 1]}`);
    }
    if (arg.startsWith('--port=')) {
      const raw = arg.slice('--port='.length);
      const value = Number.parseInt(raw, 10);
      if (Number.isInteger(value) && value >= 1 && value <= 65535) return value;
      throw new Error(`Invalid --port value: ${raw}`);
    }
  }
  return DEFAULT_PORT;
}

function sendPlain(res: ServerResponse, status: number, body: string): void {
  const buf = Buffer.from(body, 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': String(buf.length),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(buf);
}

function resolveSafePath(gameRoot: string, rawUrl: string): { status: number; filePath?: string } {
  const qIndex = rawUrl.indexOf('?');
  const hIndex = rawUrl.indexOf('#');
  let cut = rawUrl.length;
  if (qIndex >= 0 && qIndex < cut) cut = qIndex;
  if (hIndex >= 0 && hIndex < cut) cut = hIndex;
  const rawPath = rawUrl.slice(0, cut) || '/';

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    return { status: 400 };
  }

  if (decodedPath.includes('\0')) {
    return { status: 400 };
  }

  const normalized = decodedPath === '/' ? '/index.html' : decodedPath;
  const candidate = resolve(gameRoot, `.${normalized}`);
  const rootPrefix = gameRoot.endsWith(sep) ? gameRoot : `${gameRoot}${sep}`;

  if (candidate !== gameRoot && !candidate.startsWith(rootPrefix)) {
    return { status: 403 };
  }

  let target = candidate;
  try {
    const st = statSync(target);
    if (st.isDirectory()) {
      target = join(target, 'index.html');
      const idxStat = statSync(target);
      if (!idxStat.isFile()) return { status: 404 };
    } else if (!st.isFile()) {
      return { status: 404 };
    }
  } catch {
    return { status: 404 };
  }

  return { status: 200, filePath: target };
}

const entryRoot = dirname(fileURLToPath(import.meta.url));
const gameRoot = resolve(entryRoot, 'game');
const port = parsePort(process.argv.slice(2));

const server = createServer((req: IncomingMessage, res: ServerResponse) => {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendPlain(res, 405, 'Method Not Allowed\n');
    return;
  }

  const resolved = resolveSafePath(gameRoot, req.url ?? '/');
  if (resolved.status !== 200 || !resolved.filePath) {
    const label = resolved.status === 400 ? 'Bad Request' : resolved.status === 403 ? 'Forbidden' : 'Not Found';
    sendPlain(res, resolved.status, `${label}\n`);
    return;
  }

  try {
    const content = readFileSync(resolved.filePath);
    const ext = extname(resolved.filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': String(content.length),
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    if (method === 'HEAD') {
      res.end();
    } else {
      res.end(content);
    }
  } catch {
    sendPlain(res, 500, 'Internal Server Error\n');
  }
});

server.listen(port, HOST, () => {
  process.stdout.write(`Listening on http://${HOST}:${port}\n`);
});
