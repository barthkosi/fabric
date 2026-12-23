const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');

const TARGET_DIR = __dirname;

// Live Reload SSE client management
const liveReloadClients = [];
function notifyLiveReload() {
  while (liveReloadClients.length > 0) {
    const client = liveReloadClients.pop();
    try {
      client.write('data: reload\n\n');
      client.end();
    } catch (e) {}
  }
}

// Debounce helper to prevent multiple rapid executions from fs.watch
let debounceTimeout = null;
function triggerReload() {
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }
  debounceTimeout = setTimeout(() => {
    notifyLiveReload();
  }, 300);
}

function shouldIgnoreWatch(filename) {
  if (!filename) return false;
  const normalized = filename.replace(/\\/g, '/');
  if (normalized.startsWith('.') || normalized.includes('/.')) return true;
  if (normalized === 'node_modules' || normalized.startsWith('node_modules/')) return true;
  return false;
}

// Watch the target directory and reload connected browsers on change
console.log(`Watching for changes in ${TARGET_DIR}...`);
fs.watch(TARGET_DIR, { recursive: true }, (eventType, filename) => {
  if (!shouldIgnoreWatch(filename)) {
    triggerReload();
  }
});

// Start a lightweight, zero-dependency static file server with LiveReload
function startServer() {
  const PORT = process.env.PORT || parseInt(process.argv[2], 10) || 5501;
  const server = http.createServer((req, res) => {
    // SSE Endpoint for LiveReload
    if (req.url === '/__livereload') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      });
      liveReloadClients.push(res);
      req.on('close', () => {
        const idx = liveReloadClients.indexOf(res);
        if (idx !== -1) liveReloadClients.splice(idx, 1);
      });
      return;
    }

    // Decode URI and strip query string (e.g. ?t=12345) to handle spaces and cache-busting
    let cleanPath = req.url.split('?')[0];
    try {
      cleanPath = decodeURIComponent(cleanPath);
    } catch (e) {}

    let reqPath = cleanPath === '/' ? 'index.html' : cleanPath.startsWith('/') ? cleanPath.slice(1) : cleanPath;
    let filePath = path.join(TARGET_DIR, reqPath);

    // Path traversal protection
    if (!filePath.startsWith(TARGET_DIR)) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'text/plain');
      res.end('Forbidden');
      return;
    }

    // Resolve target file (direct file, directory index.html, fallback html in folder, or extensionless .html)
    let targetFile = null;

    if (fs.existsSync(filePath)) {
      const stat = fs.statSync(filePath);
      if (stat.isFile()) {
        targetFile = filePath;
      } else if (stat.isDirectory()) {
        const indexPath = path.join(filePath, 'index.html');
        if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
          targetFile = indexPath;
        } else {
          try {
            const dirFiles = fs.readdirSync(filePath);
            const folderBase = path.basename(filePath);
            const matchingNamedFile = dirFiles.find(f => f.toLowerCase() === `${folderBase.toLowerCase()}.html`);
            const fallbackHtmlFile = matchingNamedFile || dirFiles.find(f => f.endsWith('.html'));
            if (fallbackHtmlFile) {
              const candidate = path.join(filePath, fallbackHtmlFile);
              if (fs.statSync(candidate).isFile()) {
                targetFile = candidate;
              }
            }
          } catch (e) {}
        }
      }
    }

    if (!targetFile && fs.existsSync(filePath + '.html')) {
      const htmlPath = filePath + '.html';
      if (fs.statSync(htmlPath).isFile()) {
        targetFile = htmlPath;
      }
    }

    if (!targetFile) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain');
      res.end('Not Found');
      return;
    }

    const ext = path.extname(targetFile).toLowerCase();
    const MIME_TYPES = {
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.webp': 'image/webp',
      '.ico': 'image/x-icon',
      '.webm': 'video/webm',
      '.mp4': 'video/mp4',
      '.woff': 'font/woff',
      '.woff2': 'font/woff2',
      '.html': 'text/html'
    };
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(targetFile, (err, content) => {
      if (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'text/plain');
        res.end(`Server Error: ${err.code}`);
      } else {
        if (ext === '.html') {
          let htmlStr = content.toString('utf-8');
          const liveScript = `<script>(function(){var s=new EventSource('/__livereload');s.onmessage=function(){location.reload()};})();</script>`;
          if (htmlStr.includes('</body>')) {
            htmlStr = htmlStr.replace('</body>', liveScript + '</body>');
          } else {
            htmlStr += liveScript;
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(htmlStr, 'utf-8');
        } else {
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        }
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    const interfaces = os.networkInterfaces();
    let networkIp = null;
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          networkIp = iface.address;
          break;
        }
      }
      if (networkIp) break;
    }

    console.log(`Server running at:`);
    console.log(`  > Local:   http://localhost:${PORT}/`);
    if (networkIp) {
      console.log(`  > Network: http://${networkIp}:${PORT}/`);
    }
  });
}

startServer();
