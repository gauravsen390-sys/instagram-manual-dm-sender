const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 4568;
const HOST = '127.0.0.1';
const ROOT_DIR = path.resolve(__dirname, '..');
const RENDERER_DIR = path.join(__dirname, 'renderer');
const CORE_DIR = path.join(__dirname, 'core');
const STATE_FILE = path.join(ROOT_DIR, 'instagram-sender-state.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function readRequestBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) { reject(new Error('Payload too large')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://${HOST}:${PORT}`);
  const pathname = reqUrl.pathname;

  if (pathname === '/api/state') {
    if (req.method === 'GET') {
      try {
        if (!fs.existsSync(STATE_FILE)) return sendJson(res, 200, { ok: true, data: null });
        return sendJson(res, 200, { ok: true, data: JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) });
      } catch (err) { return sendJson(res, 500, { ok: false, error: err.message }); }
    }
    if (req.method === 'POST') {
      try {
        const parsed = JSON.parse(await readRequestBody(req));
        const tmpFile = STATE_FILE + '.tmp';
        fs.writeFileSync(tmpFile, JSON.stringify(parsed, null, 2), 'utf8');
        fs.renameSync(tmpFile, STATE_FILE);
        return sendJson(res, 200, { ok: true });
      } catch (err) { return sendJson(res, 400, { ok: false, error: err.message }); }
    }
    return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  }

  if (pathname === '/core/logic.js') return serveFile(res, path.join(CORE_DIR, 'logic.js'));

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(RENDERER_DIR, relativePath);
  if (!resolved.startsWith(RENDERER_DIR + path.sep) && resolved !== RENDERER_DIR) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  return serveFile(res, resolved);
});

server.listen(PORT, HOST, () => {
  console.log(`Instagram Manual DM Sender running at http://${HOST}:${PORT}`);
});
