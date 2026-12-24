import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import '../src/client-downloads.js';
const f=globalThis.FrameDownloads;
const paths=['/photos/YUI_3377.webp','/photos/YUI_3244.webp','/photos/YUI_3166-revised.webp'];
const photos=paths.map((src,i)=>({src,title:i===0?'../Sample: frame':'Sample frame'}));
const fetcher=async url=>{const filename=new URL(url).pathname;return new Response(await fs.readFile('public'+filename),{headers:{'Content-Type':'image/webp'}})};
const archive=await f.makeZip(photos,{base:'https://frame.test/',fetcher});
assert.equal(archive.type,'application/zip');
const bytes=Buffer.from(await archive.arrayBuffer());let offset=0;
for(const src of paths){assert.equal(bytes.readUInt32LE(offset),0x04034b50);const size=bytes.readUInt32LE(offset+18),nameLength=bytes.readUInt16LE(offset+26),extraLength=bytes.readUInt16LE(offset+28),start=offset+30+nameLength+extraLength;const name=bytes.subarray(offset+30,offset+30+nameLength).toString('utf8');assert.ok(!name.includes('/')&&!name.includes('\\'));assert.deepEqual(bytes.subarray(start,start+size),await fs.readFile('public'+src));offset=start+size;}
assert.equal(bytes.readUInt32LE(offset),0x02014b50);assert.equal(bytes.readUInt32LE(bytes.length-22),0x06054b50);assert.equal(bytes.readUInt16LE(bytes.length-12),photos.length);
await assert.rejects(f.makeZip(photos,{base:'https://frame.test/',fetcher:async()=>new Response('Not found',{status:404})}),/could not be downloaded/);
await assert.rejects(f.makeZip(photos,{base:'https://frame.test/',fetcher,maxBytes:10}),/too large/);
assert.throws(()=>f.urlFor({src:'https://untrusted.test/a.jpg'},'https://frame.test/'),/Invalid photograph address/);
const ctrl=new AbortController();ctrl.abort();await assert.rejects(f.makeZip(photos,{base:'https://frame.test/',fetcher,signal:ctrl.signal}));
console.log('PASS: ZIP archive, expired access, cross-origin URLs, size limits, and cancellation');
