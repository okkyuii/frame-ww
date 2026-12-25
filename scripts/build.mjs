import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(await fs.readFile('manifest.json','utf8'));
for(const [name,{hash,size}] of Object.entries(manifest)){
  const bytes=await fs.readFile('public'+name);
  if(bytes.length!==size||createHash('sha256').update(bytes).digest('hex').slice(0,32)!==hash)throw Error('Asset integrity failed: '+name);
}
await fs.mkdir('dist',{recursive:true});await fs.cp('public','dist/assets',{recursive:true});
console.log('Verified and built '+Object.keys(manifest).length+' public assets. No deployment performed.');
