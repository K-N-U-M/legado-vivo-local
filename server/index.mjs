import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { readState, writeState, listMediaFiles, resolveSafeMediaPath, getStorageStats } from './store.mjs';
import { handleGeminiChat, handleGeminiTranscribe, handleElevenLabsTTS } from './ai-proxy.mjs';

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const MAX_JSON_BYTES = 18 * 1024 * 1024;
const MAX_MEDIA_BYTES = 150 * 1024 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function readJsonBody(req, limit = MAX_JSON_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Carga demasiado grande'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (e) {
        reject(Object.assign(new Error('JSON inválido'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

async function serveStatic(req, res, pathname) {
  const cleanPath = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== path.join(PUBLIC_DIR, 'index.html')) {
    sendJson(res, 403, { error: 'Acceso denegado' });
    return;
  }
  try {
    const stat = await fsp.stat(resolved);
    if (!stat.isFile()) {
      sendJson(res, 404, { error: 'No encontrado' });
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(resolved).pipe(res);
  } catch (err) {
    if (err.code === 'ENOENT') {
      sendJson(res, 404, { error: 'No encontrado' });
    } else {
      sendJson(res, 500, { error: 'Error al leer recurso estático' });
    }
  }
}

async function handleApi(req, res, url) {
  const { pathname } = url;

  if (req.method === 'GET' && pathname === '/api/health') {
    const stats = await getStorageStats();
    sendJson(res, 200, {
      ok: true,
      mode: 'local-server',
      node: process.version,
      platform: process.platform,
      uptimeSec: Math.round(process.uptime()),
      storage: stats
    });
    return;
  }

  if (pathname === '/api/state') {
    if (req.method === 'GET') {
      const state = await readState();
      sendJson(res, 200, { state });
      return;
    }
    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const saved = await writeState(body?.state ?? body);
      sendJson(res, 200, { ok: true, state: saved });
      return;
    }
  }

  if (pathname === '/api/media' && req.method === 'GET') {
    const files = await listMediaFiles();
    sendJson(res, 200, { files });
    return;
  }

  if (pathname.startsWith('/api/media/')) {
    const rawName = decodeURIComponent(pathname.slice('/api/media/'.length));
    const target = resolveSafeMediaPath(rawName);
    if (!target) {
      sendJson(res, 400, { error: 'Nombre de archivo inválido' });
      return;
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const chunks = [];
      let total = 0;
      await new Promise((resolve, reject) => {
        req.on('data', c => {
          total += c.length;
          if (total > MAX_MEDIA_BYTES) {
            reject(Object.assign(new Error('Archivo demasiado grande'), { status: 413 }));
            req.destroy();
            return;
          }
          chunks.push(c);
        });
        req.on('end', resolve);
        req.on('error', reject);
      });
      await fsp.writeFile(target.full, Buffer.concat(chunks));
      sendJson(res, 201, {
        ok: true,
        name: target.base,
        size: total,
        url: `/api/media/${encodeURIComponent(target.base)}`
      });
      return;
    }

    if (req.method === 'GET') {
      try {
        const stat = await fsp.stat(target.full);
        const ext = path.extname(target.base).toLowerCase();
        const mime = MIME_TYPES[ext] || 'application/octet-stream';
        const range = req.headers.range;
        if (range) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(range);
          if (match) {
            const start = match[1] ? Number(match[1]) : 0;
            const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
            res.writeHead(206, {
              'Content-Type': mime,
              'Content-Range': `bytes ${start}-${end}/${stat.size}`,
              'Accept-Ranges': 'bytes',
              'Content-Length': end - start + 1
            });
            fs.createReadStream(target.full, { start, end }).pipe(res);
            return;
          }
        }
        res.writeHead(200, {
          'Content-Type': mime,
          'Accept-Ranges': 'bytes',
          'Content-Length': stat.size
        });
        fs.createReadStream(target.full).pipe(res);
        return;
      } catch (err) {
        if (err.code === 'ENOENT') sendJson(res, 404, { error: 'Archivo no encontrado' });
        else sendJson(res, 500, { error: 'Error al leer media' });
        return;
      }
    }

    if (req.method === 'DELETE') {
      try {
        await fsp.unlink(target.full);
        sendJson(res, 200, { ok: true });
      } catch (err) {
        if (err.code === 'ENOENT') sendJson(res, 404, { error: 'Archivo no encontrado' });
        else sendJson(res, 500, { error: 'Error al borrar media' });
      }
      return;
    }
  }

  if (req.method === 'POST' && pathname === '/api/ai/chat') {
    const body = await readJsonBody(req);
    const out = await handleGeminiChat(body);
    sendJson(res, out.status, out.payload);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/ai/transcribe') {
    const body = await readJsonBody(req);
    const out = await handleGeminiTranscribe(body);
    sendJson(res, out.status, out.payload);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/ai/tts') {
    const body = await readJsonBody(req);
    const out = await handleElevenLabsTTS(body);
    if (out.buffer) {
      res.writeHead(200, {
        'Content-Type': out.contentType || 'audio/mpeg',
        'Cache-Control': 'no-store'
      });
      res.end(out.buffer);
      return;
    }
    sendJson(res, out.status, out.payload);
    return;
  }

  sendJson(res, 404, { error: 'Ruta API no encontrada' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      await serveStatic(req, res, url.pathname);
    }
  } catch (err) {
    const status = Number(err?.status) || 500;
    sendJson(res, status, { error: err?.message || 'Error interno del servidor local' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  Legado Vivo Local listo en: http://${HOST}:${PORT}`);
  console.log('  Datos guardados de forma local en: ./data/\n');
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
  });
}
