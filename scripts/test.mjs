import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(await fs.readFile('manifest.json','utf8'));
for(const [name,{hash,size}] of Object.entries(manifest)){
 const bytes=await fs.readFile('public'+name);assert.equal(bytes.length,size,name);assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,32),hash,name);
}
for(const name of ['index.html','concerts.html','admin.html'])assert((await fs.readFile('public/'+name,'utf8')).includes('yui.hhh'),name);
console.log('PASS: public release asset integrity and page branding.');
