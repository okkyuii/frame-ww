import assert from 'node:assert/strict';
import { createHandler } from '../netlify/lib/adapter.mjs';
const db=new Map();
const store={async get(key){const b=db.get(key);return b===undefined?null:new Response(b).body},async set(key,v){db.set(key,v)},async delete(key){db.delete(key)}};
const origin='https://frame-qa.example', env={APP_ORIGIN:origin,ADMIN_EMAIL:'owner@example.com',GOOGLE_CLIENT_ID:'test-id',GOOGLE_CLIENT_SECRET:'test-credential',SESSION_SECRET:'test-only-secret-'.repeat(4)};
const fakeFetch=async url=>String(url).includes('token')?Response.json({access_token:'test'}):Response.json({email:'owner@example.com',email_verified:true,sub:'owner-id'});
const call=createHandler(store,env,{fetcher:fakeFetch});
const request=(path,opts={})=>call(new Request(origin+path,opts));
let res=await request('/api/portfolio');assert.equal(res.status,200);assert.equal((await res.json()).photos.find(p=>p.id==='yui-3271').title,'Dan Heng');
res=await request('/api/admin',{headers:{'oai-authenticated-user-id':'forged','oai-authenticated-user-email':'owner@example.com'}});assert.equal(res.status,403);
res=await request('/api/client?code=invalid');assert.equal(res.status,404);
res=await request('/auth/google');assert.equal(res.status,302);
let stateCookie=res.headers.getSetCookie()[0].split(';')[0];let state=new URL(res.headers.get('location')).searchParams.get('state');
res=await request('/auth/google/callback?state=bad&code=test',{headers:{cookie:stateCookie}});assert.equal(res.status,400);
res=await request('/auth/google/callback?state='+state+'&code=test',{headers:{cookie:stateCookie}});assert.equal(res.status,302);
let session=res.headers.getSetCookie()[0].split(';')[0];
res=await request('/api/admin',{headers:{cookie:session}});assert.equal(res.status,200);
res=await request('/api/admin/gallery',{method:'POST',headers:{cookie:session,origin,'Content-Type':'application/json'},body:JSON.stringify({title:'QA private gallery'})});assert.equal(res.status,200);
res=await request('/api/admin',{headers:{cookie:session}});let data=await res.json();const g=data.galleries[0];assert.ok(g.code);
let form=new FormData();form.set('title','QA photo');form.set('category','Portrait');form.set('gallery',g.id);form.set('file',new File([new Uint8Array([255,216,255,0,0,0,0,0,0,0,0,0,0,0])],'test.jpg',{type:'image/jpeg'}));
res=await request('/api/admin/photo',{method:'POST',headers:{cookie:session,origin},body:form});assert.equal(res.status,200);
res=await request('/api/client?code='+g.code);let gallery=await res.json();assert.equal(gallery.photos.length,1);
const photo=gallery.photos[0];
res=await request('/media/'+photo.id);assert.equal(res.status,404);
res=await request('/media/'+photo.id+'?code='+g.code);assert.equal(res.status,200);assert.equal(res.headers.get('Cache-Control'),'private, no-store');
res=await request('/api/portfolio');assert.equal((await res.json()).photos.some(x=>x.id===photo.id),false);
res=await request('/api/admin/gallery',{method:'POST',headers:{cookie:session,origin:'https://attacker.example','Content-Type':'application/json'},body:JSON.stringify({title:'bad'})});assert.equal(res.status,403);
console.log('PASS: public portfolio, Dan Heng metadata, spoofed identity rejected, OAuth state validation, owner session, private gallery creation and access, private media protection, private assets excluded from public data and cross-origin write rejected.');
const githubEnv={...env,AUTH_PROVIDER:'github',ADMIN_GITHUB_ID:'123456',GITHUB_CLIENT_ID:'test-id',GITHUB_CLIENT_SECRET:'test-only-credential'};
let githubUser={id:987654,login:'not-owner'};
const githubFetch=async url=>String(url).includes('access_token')?Response.json({access_token:'test-token'}):Response.json(githubUser);
const gHandle=createHandler(store,githubEnv,{fetcher:githubFetch});
const gReq=(p,opts={})=>gHandle(new Request(origin+p,opts));
res=await gReq('/api/session');assert.equal((await res.json()).authProvider,'github');
res=await gReq('/auth/github');assert.equal(res.status,302);
let gStateCookie=res.headers.getSetCookie()[0].split(';')[0];let gState=new URL(res.headers.get('location')).searchParams.get('state');
assert.ok(new URL(res.headers.get('location')).searchParams.get('code_challenge'));
res=await gReq('/auth/github/callback?state='+gState+'&code=test',{headers:{cookie:gStateCookie}});assert.equal(res.status,403);
githubUser={id:123456,login:'owner'};
res=await gReq('/auth/github/callback?state='+gState+'&code=test',{headers:{cookie:gStateCookie}});assert.equal(res.status,302);
const gSession=res.headers.getSetCookie()[0].split(';')[0];res=await gReq('/api/admin',{headers:{cookie:gSession}});assert.equal(res.status,200);
res=await gReq('/api/admin',{headers:{'oai-authenticated-user-id':'github:123456','oai-authenticated-user-email':'@owner'}});assert.equal(res.status,403);
console.log('PASS: GitHub OAuth with PKCE, exact account ID restriction, forged identity rejection, and authorized owner access.');
// Synthetic inquiry: local in-memory store only, never sends an email.
res=await request('/api/inquiry',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({name:'QA sample',email:'qa@example.invalid',message:'Character: Sample\nDate: 2027-01-15'})});assert.equal(res.status,200);
res=await request('/api/admin',{headers:{cookie:session}});assert.equal((await res.json()).inquiries[0].email,'qa@example.invalid');
res=await request('/api/portfolio');assert.equal('inquiries' in (await res.json()),false);
res=await request('/api/inquiry',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({name:'QA sample',email:'not-an-email',message:'invalid'})});assert.equal(res.status,400);
console.log('PASS: inquiry received privately, invalid email rejected, and public portfolio excludes inquiries.');
// Bulk queue sends each file sequentially with a stable retry ID.
const sampleBulkBytes=new Uint8Array([255,216,255,0,4,5,6,7,8,9,10,11,12,13]);
const bulkId=crypto.randomUUID();
function bulkForm(id,title='Bulk sample',galleryId=g.id){const f=new FormData();f.set('title',title);f.set('category','Portrait');f.set('gallery',galleryId);f.set('upload_id',id);f.set('file',new File([sampleBulkBytes],'sample.jpg',{type:'image/jpeg'}));return f}
for (let i=0;i<2;i++){res=await request('/api/admin/photo',{method:'POST',headers:{cookie:session,origin},body:bulkForm(bulkId)});assert.equal(res.status,200);assert.equal((await res.json()).id,bulkId)}
res=await request('/api/client?code='+g.code);let bulkGallery=await res.json();assert.equal(bulkGallery.photos.filter(x=>x.id===bulkId).length,1);
res=await request('/media/'+bulkId+'?code='+g.code);assert.deepEqual(new Uint8Array(await res.arrayBuffer()),sampleBulkBytes);
res=await request('/api/admin/photo',{method:'POST',headers:{cookie:session,origin},body:bulkForm(bulkId,'Different title')});assert.equal(res.status,409);
res=await request('/api/admin/photo',{method:'POST',headers:{origin},body:bulkForm(crypto.randomUUID())});assert.equal(res.status,403);
res=await request('/api/portfolio');assert.equal((await res.json()).photos.some(x=>x.id===bulkId),false);
console.log('PASS: bulk retry is idempotent, original bytes match, conflicting retry rejected, private media is not public.');
res=await request('/api/admin/photo/'+bulkId,{method:'PUT',headers:{cookie:session,origin,'Content-Type':'application/json'},body:JSON.stringify({title:'Renamed frame',category:'Cinematic',gallery:''})});assert.equal(res.status,200);
res=await request('/api/client?code='+g.code);let revised=(await res.json()).photos.find(x=>x.id===bulkId);assert.equal(revised.title,'Renamed frame');assert.equal(revised.category,'Cinematic');assert.equal(revised.gallery,g.id);
res=await request('/media/'+bulkId+'?code='+g.code);assert.deepEqual(new Uint8Array(await res.arrayBuffer()),sampleBulkBytes);
res=await request('/api/admin/photo/'+bulkId,{method:'PUT',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({title:'Unauthorized',category:'Cinematic'})});assert.equal(res.status,403);
console.log('PASS: title and category editing retains gallery, bytes, and owner restriction.');
// Private delivery order must not depend on upload chronology, even beyond frame 09.
for(const title of ['Abang 01','Abang 10','Abang 02','Abang 09']){
 const id=crypto.randomUUID();res=await request('/api/admin/photo',{method:'POST',headers:{cookie:session,origin},body:bulkForm(id,title)});assert.equal(res.status,200);
}
res=await request('/api/client?code='+g.code);const sorted=(await res.json()).photos.filter(p=>p.title.startsWith('Abang ')).map(p=>p.title);assert.deepEqual(sorted,['Abang 01','Abang 02','Abang 09','Abang 10']);
console.log('PASS: private gallery numeric title order independent of upload sequence.');
res=await request('/api/admin/gallery/'+g.id,{method:'PUT',headers:{cookie:session,origin,'Content-Type':'application/json'},body:JSON.stringify({title:'Renamed private gallery'})});assert.equal(res.status,200);
res=await request('/api/client?code='+g.code);const renamed=await res.json();assert.equal(renamed.title,'Renamed private gallery');assert.deepEqual(renamed.photos.filter(p=>p.title.startsWith('Abang ')).map(p=>p.title),sorted);
res=await request('/api/admin/gallery/'+g.id,{method:'PUT',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({title:'Unauthorized'})});assert.equal(res.status,403);
console.log('PASS: gallery rename retains share code, sorted photos, and owner restriction.');

// Minimal EXIF-bearing JPEG header: TIFF root, EXIF IFD, 3 numeric values,
// a GPS pointer and focal length deliberately ignored.
const tiff=new Uint8Array(116),dv=new DataView(tiff.buffer);
tiff.set([73,73,42,0]);dv.setUint32(4,8,true);dv.setUint16(8,1,true);
function entry(off,tag,type,val){dv.setUint16(off,tag,true);dv.setUint16(off+2,type,true);dv.setUint32(off+4,1,true);dv.setUint32(off+8,val,true);}
entry(10,0x8769,4,26);dv.setUint16(26,5,true);
entry(28,0x8827,3,640);entry(40,0x829a,5,94);entry(52,0x829d,5,102);entry(64,0x920a,5,102);entry(76,0x8825,4,90);
dv.setUint32(94,1,true);dv.setUint32(98,320,true);dv.setUint32(102,28,true);dv.setUint32(106,10,true);
const exifJpeg=new Uint8Array(2+4+6+tiff.length+2);exifJpeg.set([255,216,255,225,0,2+6+tiff.length,69,120,105,102,0,0]);exifJpeg.set(tiff,12);exifJpeg.set([255,217],12+tiff.length);
const camera={iso:640,shutter:1/320,aperture:2.8};
let cameraForm=new FormData();cameraForm.set('title','EXIF test');cameraForm.set('category','Portrait');cameraForm.set('gallery',g.id);cameraForm.set('file',new File([exifJpeg],'exif.jpg',{type:'image/jpeg'}));
res=await request('/api/admin/photo',{method:'POST',headers:{cookie:session,origin},body:cameraForm});assert.equal(res.status,200);const cameraId=(await res.json()).id;
res=await request('/api/client?code='+g.code);assert.deepEqual((await res.json()).photos.find(p=>p.id===cameraId).camera,camera);
res=await request('/api/portfolio');const publicPhotos=(await res.json()).photos;assert.equal(publicPhotos.some(p=>p.id===cameraId),false);assert.deepEqual(publicPhotos.find(p=>p.id==='yui-3291').camera,{iso:100,shutter:1/200,aperture:2.8});
let editCamera=new FormData();editCamera.set('title','Renamed frame');editCamera.set('category','Cinematic');editCamera.set('original',new File([exifJpeg],'original.jpg',{type:'image/jpeg'}));
res=await request('/api/admin/photo/'+bulkId,{method:'PUT',headers:{origin},body:editCamera});assert.equal(res.status,403);
res=await request('/api/admin/photo/'+bulkId,{method:'PUT',headers:{cookie:session,origin},body:editCamera});assert.equal(res.status,200);
res=await request('/api/client?code='+g.code);assert.deepEqual((await res.json()).photos.find(p=>p.id===bulkId).camera,camera);
res=await request('/media/'+bulkId+'?code='+g.code);assert.deepEqual(new Uint8Array(await res.arrayBuffer()),sampleBulkBytes);
console.log('PASS: camera settings imported from EXIF, only three requested tags retained, owner-provided bundled settings, original media unchanged, private access preserved.');
