const initial = {
 settings:{headline:'Characters,\nbrought to life.',tagline:'Cinematic cosplay portraits, in character and beyond the frame.',about:"I'm Yamada Yui, a cosplay photographer based in Malaysia. I enjoy translating the details, personality, and atmosphere of a character into a photograph."},
 photos:[
 {id:'yui-3377',title:'Side by side',category:'Group cosplay',src:'/photos/YUI_3377.webp',bundled:true,orientation:'landscape'},
 {id:'yui-3441',title:'A rose in the woods',category:'Cosplay portraits',src:'/photos/YUI_3441.webp',bundled:true},
 {id:'yui-3375',title:'In tandem',category:'Group cosplay',src:'/photos/YUI_3375.webp',bundled:true},
 {id:'yui-3353',title:'Golden hour',category:'Cinematic',src:'/photos/YUI_3353.webp',bundled:true},
 {id:'yui-3291',title:'Into the shadows',category:'Cinematic',src:'/photos/YUI_3291.webp',bundled:true},
 {id:'yui-3271',title:'Dan Heng',category:'Cosplay portraits',src:'/photos/YUI_3271.webp',bundled:true},
 {id:'yui-3244',title:'Light and armor',category:'Cosplay portraits',src:'/photos/YUI_3244.webp',bundled:true},
 {id:'yui-3166',title:'A little sweetness',category:'Cosplay portraits',src:'/photos/YUI_3166-revised.webp',bundled:true}
 ],galleries:[],inquiries:[],originalPortfolioV1:true
};

// Camera metadata whitelist. Never expose GPS, serial numbers, timestamps or EXIF text.
function cameraSettings(bytes){
 const a=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),v=new DataView(a.buffer,a.byteOffset,a.byteLength);
 const str=(i,n)=>String.fromCharCode(...a.subarray(i,i+n));
 const valid=(i,n)=>Number.isSafeInteger(i)&&Number.isSafeInteger(n)&&i>=0&&n>=0&&i+n<=a.length;
 let start=-1,end=-1;
 try{
  if(a[0]===255&&a[1]===216){
   for(let i=2;valid(i,4)&&a[i]===255;){while(a[i]===255)i++;const marker=a[i++];if(marker===0xda||marker===0xd9)break;if(marker===1||(marker>=0xd0&&marker<=0xd7))continue;if(!valid(i,2))break;const n=v.getUint16(i);if(n<2||!valid(i,n))break;if(marker===0xe1&&n>=8&&str(i+2,6)==='Exif\0\0'){start=i+8;end=i+n;break;}i+=n;}
  }else if(str(0,4)==='RIFF'&&str(8,4)==='WEBP'){
   for(let i=12;valid(i,8);){const n=v.getUint32(i+4,true),j=i+8;if(!valid(j,n))break;if(str(i,4)==='EXIF'){start=j+(str(j,6)==='Exif\0\0'?6:0);end=j+n;break;}i=j+n+(n%2);}
  }else if(a[0]===137&&str(1,3)==='PNG'){
   for(let i=8;valid(i,12);){const n=v.getUint32(i),j=i+8;if(!valid(j,n+4))break;if(str(i+4,4)==='eXIf'){start=j;end=j+n;break;}i=j+n+4;}
  }
  if(start<0||end-start<8)return {};
  const le=str(start,2)==='II';if(!le&&str(start,2)!=='MM')return {};
  const ok=(i,n)=>valid(i,n)&&i>=start&&i+n<=end;
  const u16=i=>{if(!ok(i,2))throw Error();return v.getUint16(i,le)},u32=i=>{if(!ok(i,4))throw Error();return v.getUint32(i,le)};
  if(u16(start+2)!==42)return {};
  const readIFD=offset=>{const pos=start+offset,n=u16(pos),tags={};if(n>1024||!ok(pos+2,n*12))return tags;
   for(let j=0;j<n;j++){const k=pos+2+j*12,tag=u16(k),type=u16(k+2),count=u32(k+4);if(count!==1)continue;const size=({3:2,4:4,5:8})[type];if(!size)continue;const ptr=size<=4?k+8:start+u32(k+8);if(!ok(ptr,size))continue;
    if(![0x8769,0x8827,0x8833,0x829a,0x829d].includes(tag))continue;
    tags[tag]=type===3?u16(ptr):type===4?u32(ptr):[u32(ptr),u32(ptr+4)];}
   return tags;};
  const root=readIFD(u32(start+4)),exif=Number.isInteger(root[0x8769])?readIFD(root[0x8769]):{},tags={...root,...exif},out={};
  const iso=tags[0x8827]??tags[0x8833];if(Number.isInteger(iso)&&iso>0&&iso<=10000000)out.iso=iso;
  const rational=x=>Array.isArray(x)&&x[0]>0&&x[1]>0?x[0]/x[1]:null;
  const exposure=rational(tags[0x829a]),aperture=rational(tags[0x829d]);
  if(exposure&&exposure<=86400&&exposure>=1/1000000)out.shutter=exposure;
  if(aperture&&aperture<=128&&aperture>=0.1)out.aperture=aperture;
  return out;
 }catch{return {};}
}

const previousSettings={headline:'Moments,\nseen differently.',tagline:'Photography for the things that matter.',about:"I'm Danial Hakeem. This is a space for photographs, stories, and the quiet details that make a moment worth keeping."};
function refreshDefaults(d){
 const danHeng=d.photos.find(p=>p.id==='yui-3271'&&/^framed in detail$/i.test(p.title));
 if(danHeng)danHeng.title='Dan Heng';
 for(const k of Object.keys(previousSettings))if(d.settings[k]===previousSettings[k])d.settings[k]=initial.settings[k];
if(typeof d.settings.about==="string")d.settings.about=d.settings.about.replace(/Danial Hakeem/g,"Yamada Yui");
 if(!d.originalPortfolioV1){
  d.photos=d.photos.filter(p=>!p.sample);
  const ids=new Set(d.photos.map(p=>p.id));
  d.photos.push(...structuredClone(initial.photos.filter(p=>!ids.has(p.id))));
  d.originalPortfolioV1=true;
 }
 return d;
}
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const error=(error,status=400)=>json({error},status);const clean=(s,n)=>String(s??'').trim().slice(0,n);const validEmail=s=>/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s);
const key='portfolio/state.json';
async function read(env){if(!env.BUCKET)return structuredClone(initial);const obj=await env.BUCKET.get(key);return obj?refreshDefaults(JSON.parse(await obj.text())):structuredClone(initial)}
async function save(env,data){if(!env.BUCKET)throw Error('Storage unavailable');await env.BUCKET.put(key,JSON.stringify(data),{httpMetadata:{contentType:'application/json'}})}
function identity(req,env){const email=req.headers.get('oai-authenticated-user-email')||'';const id=req.headers.get('oai-authenticated-user-id');return{email,signedIn:!!id,admin:!!id&&([env.ADMIN_EMAIL,env.HOSTED_OWNER_EMAIL].filter(Boolean).some(allowed=>email.toLowerCase()===allowed.toLowerCase())||(env.ADMIN_GITHUB_ID&&id==='github:'+String(env.ADMIN_GITHUB_ID)))}}
function photo(p,code){const supplied=p.bundled&&initial.photos.some(x=>x.id===p.id)?{iso:100,shutter:1/200,aperture:2.8}:{};return {...p,camera:p.camera??supplied,src:p.bundled?(p.src==='/photos/YUI_3166.webp'?'/photos/YUI_3166-revised.webp':p.src):('/media/'+p.id+(code?'?code='+encodeURIComponent(code):''))}}
const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com; font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com; script-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'self'"};
const shootGroups=new Map([['yui-3377','duo'],['yui-3375','duo'],['yui-3441','rose'],['yui-3291','shinobu'],['yui-3244','cipher'],['yui-3166','marine'],['yui-3353','golden'],['yui-3271','detail']]);
const emptyLikes=()=>({version:1,shoots:{}});
const visitorPattern=/^[a-f0-9]{32}$/i;
async function anonymousLikeHash(token){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('frameww-likes-v1:'+token.toLowerCase()));return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');}
function likesSummary(db,hash){const counts={},liked={};for(const [shoot,voters] of Object.entries(db.shoots||{})){counts[shoot]=Object.keys(voters).length;if(hash&&Object.hasOwn(voters,hash))liked[shoot]=true;}return {counts,liked};}
async function handleLikes(req,env){
 if(!env.LIKES)return error('Like synchronization is temporarily unavailable.',503);
 const token=req.headers.get('x-frame-visitor')||'',hash=visitorPattern.test(token)?await anonymousLikeHash(token):null;
 if(req.method==='GET'){const saved=await env.LIKES.read();return json(likesSummary(saved?.value||emptyLikes(),hash));}
 if(req.method!=='PUT')return error('Method not allowed',405);
 if(req.headers.get('origin')!==new URL(req.url).origin)return error('Invalid origin',403);
 if(!hash)return error('Invalid anonymous visitor token',400);
 if(Number(req.headers.get('content-length')||0)>1024)return error('Like request too large',413);
 let data;try{const body=await req.text();if(body.length>1024)return error('Like request too large',413);data=JSON.parse(body);}catch{return error('Invalid like request',400);}
 const shoot=data?.shoot;if(typeof shoot!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(shoot)||typeof data.liked!=='boolean')return error('Invalid like request',400);
 const portfolio=await read(env);if(!portfolio.photos.some(p=>!p.gallery&&(shootGroups.get(p.id)||p.id)===shoot))return error('Unknown public shoot',404);
 for(let attempt=0;attempt<6;attempt++){
   const previous=await env.LIKES.read(),db=previous?.value||emptyLikes();
   if(previous&&!previous.etag)return error('Like storage unavailable.',503);
   const votes=Object.hasOwn(db.shoots,shoot)?db.shoots[shoot]:{};const already=Object.hasOwn(votes,hash);const count=Object.keys(votes).length;
   if(data.liked===already)return json({shoot,count,liked:already});
   if(data.liked){const total=Object.values(db.shoots).reduce((n,v)=>n+Object.keys(v).length,0);if(total>=20000)return error('Like storage is full.',507);votes[hash]=true;}else delete votes[hash];
   if(Object.keys(votes).length)db.shoots[shoot]=votes;else delete db.shoots[shoot];
   if(await env.LIKES.compareAndSet(previous,db))return json({shoot,count:Object.keys(votes).length,liked:data.liked});
 }
 return error('Another like was being saved. Please try again.',409);
}
async function handler(req,env){const u=new URL(req.url),p=u.pathname,m=req.method,auth=identity(req,env);const sameOrigin=()=>!req.headers.get('origin')||req.headers.get('origin')===u.origin;
 if(p==='/api/likes')return handleLikes(req,env);
 if(p==='/api/session')return json({...auth,local:!!env.LOCAL,authProvider:env.AUTH_PROVIDER||(!env.LOCAL?'chatgpt':'google'),signIn:env.LOCAL?(env.AUTH_PROVIDER==='github'?'/auth/github':'/auth/google'):'/signin-with-chatgpt?return_to=%2Fadmin',signOut:env.LOCAL?'/auth/logout':'/signout-with-chatgpt?return_to=%2F'});
 if(p.startsWith('/api/admin')&&!auth.admin)return error('Owner access required',403);
 if(m!=='GET'&&m!=='HEAD'&&!sameOrigin())return error('Invalid origin',403);
 if(p==='/api/portfolio'&&m==='GET'){const d=await read(env);return json({settings:d.settings,photos:d.photos.filter(x=>!x.gallery).map(x=>photo(x))})}
 if(p==='/api/client'&&m==='GET'){const d=await read(env),code=u.searchParams.get('code')||'',g=d.galleries.find(x=>x.code===code);if(!g)return error('Gallery not found. Check your access code.',404);return json({title:g.title,photos:d.photos.filter(x=>x.gallery===g.id).sort((a,b)=>a.title.localeCompare(b.title,'en',{numeric:true,sensitivity:'base'})).map(x=>photo(x,g.code))})}
 if(p.startsWith('/media/')&&m==='GET'){const d=await read(env),x=d.photos.find(q=>q.id===p.slice(7));if(!x||x.bundled)return error('Not found',404);if(x.gallery&&!auth.admin&&!d.galleries.some(g=>g.id===x.gallery&&g.code===u.searchParams.get('code')))return error('Not found',404);const o=await env.BUCKET.get('images/'+x.id);if(!o)return error('Not found',404);return new Response(o.body,{headers:{...headers,'Content-Type':x.mime,'Cache-Control':x.gallery?'private, no-store':'public, max-age=3600'}})}
 if(p==='/api/inquiry'&&m==='POST'){let b=await req.json(),name=clean(b.name,100),email=clean(b.email,200),message=clean(b.message,3000);if(!name||!validEmail(email)||!message)return error('Name, valid email and message required.');const d=await read(env);if(d.inquiries.length>=500)return error('Inbox is full. Try again later.',503);d.inquiries.unshift({id:crypto.randomUUID(),name,email,message,date:new Date().toISOString()});await save(env,d);return json({ok:true})}
 if(p==='/api/admin'&&m==='GET'){const d=await read(env);return json({...d,photos:d.photos.map(x=>photo(x))})}
 if(p==='/api/admin/settings'&&m==='PUT'){const b=await req.json(),d=await read(env);const settings={headline:clean(b.headline,180),tagline:clean(b.tagline,300),about:clean(b.about,2000)};if(Object.values(settings).some(s=>!s))return error('All fields required.');d.settings=settings;await save(env,d);return json({ok:true})}
 if(p==='/api/admin/gallery'&&m==='POST'){const b=await req.json(),d=await read(env),title=clean(b.title,100);if(!title)return error('Gallery name required');const code=crypto.randomUUID().replaceAll('-','');d.galleries.push({id:crypto.randomUUID(),title,code});await save(env,d);return json({ok:true})}
 if(p==='/api/admin/photo'&&m==='POST'){if(Number(req.headers.get('content-length')||0)>16*1024*1024)return error('Photograph is too large',413);const b=await req.formData(),d=await read(env),f=b.get('file'),title=clean(b.get('title'),100),category=clean(b.get('category'),50),gallery=clean(b.get('gallery'),100);if(!f||typeof f==='string'||!title||!category||f.size<12||f.size>15*1024*1024)return error('Valid photo, title and category required');if(gallery&&!d.galleries.some(x=>x.id===gallery))return error('Unknown gallery');const a=new Uint8Array(await f.arrayBuffer());let mime=a[0]===255&&a[1]===216&&a[2]===255?'image/jpeg':a[0]===137&&a[1]===80&&a[2]===78&&a[3]===71?'image/png':String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WEBP'?'image/webp':null;if(!mime)return error('Only JPEG, PNG and WebP are accepted');const uploadId=clean(b.get('upload_id'),100);if(uploadId&&!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uploadId))return error('Invalid upload ID');const id=uploadId||crypto.randomUUID();const existing=d.photos.find(x=>x.id===id);if(existing){if(existing.title!==title||existing.category!==category||existing.gallery!==gallery||existing.mime!==mime)return error('Upload ID already used',409);return json({ok:true,id})}await env.BUCKET.put('images/'+id,a,{httpMetadata:{contentType:mime}});d.photos.unshift({id,title,category,gallery,mime,camera:cameraSettings(a)});await save(env,d);return json({ok:true,id})}
 if(p.startsWith('/api/admin/photo/')&&m==='PUT'){const d=await read(env),id=p.split('/').pop(),x=d.photos.find(q=>q.id===id);if(!x)return error('Not found',404);const multipart=(req.headers.get('content-type')||'').startsWith('multipart/form-data');if(multipart&&Number(req.headers.get('content-length')||0)>16*1024*1024)return error('Original is too large',413);const b=multipart?await req.formData():await req.json(),title=clean(multipart?b.get('title'):b.title,100),category=clean(multipart?b.get('category'):b.category,50);if(!title||!category)return error('Title and category required');if(multipart){const original=b.get('original');if(!original||typeof original==='string'||original.size<12||original.size>15*1024*1024)return error('Choose an original JPEG, PNG or WebP (up to 15 MB)');const camera=cameraSettings(new Uint8Array(await original.arrayBuffer()));if(!Object.keys(camera).length)return error('No ISO, shutter speed or aperture found in this original');x.camera={...photo(x).camera,...camera};}x.title=title;x.category=category;await save(env,d);return json({ok:true})}
 if(p.startsWith('/api/admin/photo/')&&m==='DELETE'){const d=await read(env),id=p.split('/').pop(),x=d.photos.find(q=>q.id===id);if(!x)return error('Not found',404);d.photos=d.photos.filter(q=>q.id!==id);await save(env,d);if(!x.bundled)await env.BUCKET.delete('images/'+id);return json({ok:true})}
 if(p.startsWith('/api/admin/gallery/')&&m==='PUT'){const d=await read(env),id=p.split('/').pop(),g=d.galleries.find(x=>x.id===id);if(!g)return error('Gallery not found',404);const b=await req.json(),title=clean(b.title,100);if(!title)return error('Gallery name required');g.title=title;await save(env,d);return json({ok:true})}
 if(p.startsWith('/api/admin/gallery/')&&m==='DELETE'){const d=await read(env),id=p.split('/').pop(),photos=d.photos.filter(q=>q.gallery===id);d.galleries=d.galleries.filter(g=>g.id!==id);d.photos=d.photos.filter(q=>q.gallery!==id);await save(env,d);for(const x of photos)await env.BUCKET.delete('images/'+x.id);return json({ok:true})}
 if(p.startsWith('/api/'))return error('Not found',404);
 const route=p==='/'?'/index.html':p==='/admin'?'/admin.html':p;
 const asset=ASSETS[route];if(asset&&(m==='GET'||m==='HEAD')){const [mime,b64]=asset;return new Response(m==='HEAD'?null:Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),{headers:{...headers,'Content-Type':mime,'Cache-Control':route.startsWith('/photos/')?'public, max-age=86400':'no-cache'}})}
 return new Response('Not found',{status:404,headers});
}
export default{async fetch(req,env){try{return await handler(req,env)}catch(e){console.error(e);return error('Request could not be completed.',500)}}};
