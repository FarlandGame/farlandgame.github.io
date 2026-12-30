// Local-only static preview with byte ranges for native media controls.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const base = fileURLToPath(new URL('../dist/', import.meta.url));
const root = resolve(base);
const port = Number(process.argv[2] || 4188);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.pdf':'application/pdf','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.woff2':'font/woff2','.vtt':'text/vtt; charset=utf-8','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
createServer(async (req, res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405, {Allow:'GET, HEAD'}).end(); return; }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let path = resolve(root, '.' + pathname);
    if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
    const {size,mtime,mtimeMs} = await stat(path);
    const headers = {'Content-Type':types[extname(path)] || 'application/octet-stream','Accept-Ranges':'bytes'};
    // Native players cancel and re-open byte ranges while seeking. Keep each
    // media response separate and let the browser identify reusable ranges.
    if (/\.(mp4|mp3|m4a|ogg|webm)$/i.test(path)) {
      headers['Last-Modified'] = mtime.toUTCString();
      headers.ETag = '"' + size.toString(16) + '-' + Math.floor(mtimeMs).toString(16) + '"';
      headers.Connection = 'close';
    }
    let start = 0, end = size - 1, status = 200;
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || (!match[1] && !match[2])) { res.writeHead(416, {'Content-Range':'bytes */' + size}).end(); return; }
      start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
      end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
      if (start > end || start >= size) { res.writeHead(416, {'Content-Range':'bytes */' + size}).end(); return; }
      status = 206; headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
    }
    headers['Content-Length'] = Math.max(0,end-start+1); res.writeHead(status,headers);
    if (req.method === 'HEAD' || !size) { res.end(); return; }
    const stream = createReadStream(path,{start,end});
    res.on('close',()=>stream.destroy()); stream.on('error',()=>res.destroy()); stream.pipe(res);
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
