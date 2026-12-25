import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('public');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml'};
const port=Number(process.env.PORT||3000);
http.createServer(async(req,res)=>{
 try{
  let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname.startsWith('/api/')||pathname.startsWith('/auth/')||pathname.startsWith('/media/')){res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Static preview only; use a configured Cloudflare Worker for backend features.'}));}
  if(pathname==='/')pathname='/index.html';else if(['/concerts','/admin'].includes(pathname))pathname+='.html';
  const target=path.resolve(root,'.'+pathname);
  if(!target.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  const bytes=await fs.readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Static visual preview: http://localhost:'+port+' (backend features unavailable)'));
