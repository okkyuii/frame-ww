import fs from 'node:fs/promises';
import path from 'node:path';
import { bundleLiquidGlass } from './build-liquid-glass.mjs';
const out='netlify-dist';
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(out,{recursive:true});
for(const name of await fs.readdir('src')){
  if(name==='worker.js'||name.startsWith('dock-qa')||! /\.(html|css|js)$/.test(name)) continue;
  await fs.copyFile(path.join('src',name),path.join(out,name));
}
await fs.writeFile(path.join(out,'liquid-glass-dock.js'),await bundleLiquidGlass());
await fs.cp('public/photos',path.join(out,'photos'),{recursive:true});
await fs.writeFile(path.join(out,'_redirects'),'/admin /admin.html 200\n');
await fs.writeFile(path.join(out,'_headers'),`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com; font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com; script-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'self'
/
  Cache-Control: no-cache, must-revalidate
/index.html
  Cache-Control: no-cache, must-revalidate
/admin*
  Cache-Control: no-store
/photos/*
  Cache-Control: public, max-age=86400
`);
console.log('Built Netlify static assets; backend and secrets are not in the public directory.');
