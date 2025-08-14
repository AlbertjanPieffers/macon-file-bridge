import express from 'express';
import path from 'path';
import fs from 'fs';

const app = express();
const PORT = Number(process.env.PORT || 5100);
const ROOT = process.env.MACON_ROOT || 'C:\\MACON';
const WL = (process.env.WHITELIST || 'Products').split(',').map(s=>s.trim());
const ALLOW_RANGE = process.env.ALLOW_RANGE === 'true';
const BIND = process.env.BIND || '0.0.0.0';

function safeJoin(sub, rest='') {
  if (!WL.includes(sub)) throw new Error('sub_not_allowed');
  const base = path.join(ROOT, sub);
  const full = path.normalize(path.join(base, rest));
  if (!full.startsWith(base)) throw new Error('path_escape');
  return full;
}

app.get('/list', (req,res)=>{
  try {
    const sub = String(req.query.sub||'Products');
    const dir = safeJoin(sub);
    const entries = fs.readdirSync(dir).map(n=>{
      const p = path.join(dir,n);
      const s = fs.statSync(p);
      return { name:n, isDir:s.isDirectory(), size: s.size, mtime: s.mtime, relPath: path.join(sub,n).replaceAll('\\','/') };
    });
    res.json(entries);
  } catch(e){
    res.status(400).json({error:String(e.message||e)});
  }
});

app.get('/download', (req,res)=>{
  try {
    const rel = String(req.query.path||'');
    const [sub, ...rest] = rel.split('/');
    const fp = safeJoin(sub, rest.join('/'));
    if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) return res.status(404).end();
    const stat = fs.statSync(fp);
    let start=0, end=stat.size-1;
    if (ALLOW_RANGE && req.headers.range) {
      const m = /bytes=(\d+)-(\d+)?/.exec(req.headers.range);
      if (m) { start = parseInt(m[1],10); if (m[2]) end = parseInt(m[2],10); }
      res.status(206).set({
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(end-start+1)
      });
    } else {
      res.setHeader('Content-Length', String(stat.size));
    }
    const stream = fs.createReadStream(fp, { start, end });
    res.setHeader('Content-Type', 'application/octet-stream');
    stream.pipe(res);
  } catch(e){
    res.status(400).json({error:String(e.message||e)});
  }
});

app.listen(PORT, BIND, ()=> console.log(`File-Bridge on ${BIND}:${PORT}`));
