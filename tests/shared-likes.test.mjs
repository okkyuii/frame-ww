import assert from 'node:assert/strict';
import {createHandler} from '../netlify/lib/adapter.mjs';
const db=new Map();let version=0,conflicts=0;
const store={async get(k){const r=db.get(k);return r?new Response(r.value).body:null},async set(k,v){db.set(k,{value:v,etag:String(++version)});return{modified:true}},async delete(k){db.delete(k)},async getWithMetadata(k){const r=db.get(k),snapshot=r?{data:JSON.parse(r.value),etag:r.etag}:null;await new Promise(resolve=>setTimeout(resolve,8));return snapshot},async setJSON(k,value,options){const old=db.get(k);if(options.onlyIfNew&&old||options.onlyIfMatch&&old?.etag!==options.onlyIfMatch){conflicts++;return{modified:false};}db.set(k,{value:JSON.stringify(value),etag:String(++version)});return{modified:true}}};
const origin='https://frame-qa.example';let handler=createHandler(store,{APP_ORIGIN:origin});const tokenA='a'.repeat(32),tokenB='b'.repeat(32);
const get=async token=>{const r=await handler(new Request(origin+'/api/likes',{headers:token?{'X-Frame-Visitor':token}:{}}));assert.equal(r.status,200);return r.json()};
const put=async (token,shoot,liked,from=origin)=>handler(new Request(origin+'/api/likes',{method:'PUT',headers:{origin:from,'X-Frame-Visitor':token,'Content-Type':'application/json'},body:JSON.stringify({shoot,liked})}));
assert.deepEqual(await get(tokenA),{counts:{},liked:{}});
const simultaneous=await Promise.all([put(tokenA,'duo',true),put(tokenB,'duo',true)]);assert.ok(simultaneous.every(x=>x.status===200));assert.equal((await get(tokenA)).counts.duo,2);assert.equal((await get(tokenB)).liked.duo,true);assert.equal((await get()).counts.duo,2);assert.ok(conflicts>0,'CAS should retry one concurrent creation');
assert.equal((await (await put(tokenA,'duo',true)).json()).count,2);assert.equal((await (await put(tokenA,'duo',false)).json()).count,1);assert.equal((await get(tokenA)).liked.duo,undefined);assert.equal((await get(tokenB)).liked.duo,true);
// New handler instance on the same storage retains the count.
handler=createHandler(store,{APP_ORIGIN:origin});assert.equal((await get(tokenB)).counts.duo,1);
assert.equal((await put(tokenA,'detail',true)).status,200);assert.equal((await get(tokenB)).counts.detail,1);assert.equal((await get(tokenB)).liked.detail,undefined);
assert.equal((await put('invalid','duo',true)).status,400);assert.equal((await put(tokenA,'no-such-public-shoot',true)).status,404);assert.equal((await put(tokenA,'duo',true,'https://other.test')).status,403);
const persisted=db.get('metrics/likes-v1.json').value;assert.ok(!persisted.includes(tokenA)&&!persisted.includes(tokenB));assert.ok(!JSON.stringify(await get()).includes(tokenB));assert.equal(db.has('portfolio/state.json'),false,'likes must never mutate gallery or photo storage');
console.log('PASS: shared totals, idempotence, independent visitors, concurrent CAS retry, persisted counts, unlike, shoot validation, origin restriction, hashed tokens, and storage separation.');
