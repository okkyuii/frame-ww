import worker from '../../src/worker.js';
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const unb64=str=>Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-str.length%4)%4)),x=>x.charCodeAt(0));
const nonce=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const sessionCookie='__Host-frame_session',stateCookie='__Host-frame_oauth';
function cookie(name,value,age){return name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age}
function cookies(req){return Object.fromEntries((req.headers.get('cookie')||'').split(';').map(x=>x.trim().split('=')).filter(x=>x.length===2))}
function response(text,status=400){return new Response(text,{status,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'}})}
function redirect(to,values=[]){const h=new Headers({'Location':to,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});for(const value of values)h.append('Set-Cookie',value);return new Response(null,{status:302,headers:h})}
async function key(secret){return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
async function sign(value,secret){const body=b64(enc.encode(JSON.stringify(value)));return body+'.'+b64(new Uint8Array(await crypto.subtle.sign('HMAC',await key(secret),enc.encode(body))))}
async function verify(token,secret,kind){if(!token||!secret||secret.length<32)return null;try{const [body,sig,extra]=token.split('.');if(extra||!body||!sig||!(await crypto.subtle.verify('HMAC',await key(secret),unb64(sig),enc.encode(body))))return null;const v=JSON.parse(dec.decode(unb64(body)));return v.kind===kind&&Number.isFinite(v.exp)&&v.exp>Date.now()?v:null}catch{return null}}
function bucketAdapter(store){return{
 async get(k){const stream=await store.get(k,{type:'stream',consistency:'strong'});return stream===null||stream===undefined?null:{body:stream,text:()=>new Response(stream).text()}},
 async put(k,v,{httpMetadata}={}){const body=ArrayBuffer.isView(v)?v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength):v;await store.set(k,body,{metadata:{contentType:httpMetadata?.contentType||'application/octet-stream'}})},
 async delete(k){await store.delete(k)}
}}
// Like data stays separate from private photographs and client records. Use
// Netlify Blobs conditional writes, not a non-atomic read/modify/write counter.
function likesAdapter(store){return {
 async read(){const r=await store.getWithMetadata('metrics/likes-v1.json',{type:'json',consistency:'strong'});return r?{value:r.data,etag:r.etag}:null},
 async compareAndSet(previous,value){const r=await store.setJSON('metrics/likes-v1.json',value,previous?{onlyIfMatch:previous.etag}:{onlyIfNew:true});return r.modified===true;}
};}
export function createHandler(store,env,{fetcher=fetch}={}){
  const origin=env.APP_ORIGIN?.replace(/\/$/,'');
  const provider=env.AUTH_PROVIDER==='github'?'github':'google';
  const github=provider==='github';
  const clientID=github?env.GITHUB_CLIENT_ID:env.GOOGLE_CLIENT_ID;
  const clientSecret=github?env.GITHUB_CLIENT_SECRET:env.GOOGLE_CLIENT_SECRET;
  const configured=env.SESSION_SECRET?.length>=32&&(github?/^\d+$/.test(env.ADMIN_GITHUB_ID||''):!!env.ADMIN_EMAIL)&&clientID&&clientSecret&&origin?.startsWith('https://');
  const callback=origin+'/auth/'+provider+'/callback';
  const emailAllowed=email=>typeof email==='string'&&email.toLowerCase()===env.ADMIN_EMAIL?.toLowerCase();
  const validSession=s=>s?.id&&(github?s.id==='github:'+env.ADMIN_GITHUB_ID:emailAllowed(s.email));
  return async function handle(req){
    const u=new URL(req.url),p=u.pathname,c=cookies(req);
    if(p.startsWith('/auth/')){
      if(!configured||u.origin!==origin)return response('Owner sign-in is not configured yet.',503);
      if(p==='/auth/'+provider&&req.method==='GET'){
        const state=nonce(),verifier=nonce(),challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(verifier))));
        const signed=await sign({kind:'oauth',state,verifier,exp:Date.now()+600000},env.SESSION_SECRET);
        const url=new URL(github?'https://github.com/login/oauth/authorize':'https://accounts.google.com/o/oauth2/v2/auth');
        url.search=new URLSearchParams({client_id:clientID,redirect_uri:callback,response_type:'code',scope:github?'read:user':'openid email profile',state,code_challenge:challenge,code_challenge_method:'S256',...(github?{}:{prompt:'select_account'})});
        return redirect(url.toString(),[cookie(stateCookie,signed,600)]);
      }
      if(p==='/auth/'+provider+'/callback'&&req.method==='GET'){
        const state=await verify(c[stateCookie],env.SESSION_SECRET,'oauth');
        if(!state||u.searchParams.get('state')!==state.state||!u.searchParams.get('code'))return response('Sign-in expired or was cancelled.');
        try{
          const t=await fetcher(github?'https://github.com/login/oauth/access_token':'https://oauth2.googleapis.com/token',{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams({client_id:clientID,client_secret:clientSecret,code:u.searchParams.get('code'),code_verifier:state.verifier,grant_type:'authorization_code',redirect_uri:callback})});
          if(!t.ok)return response('Owner sign-in failed.',401);
          const token=await t.json();
          if(!token.access_token)return response('Owner sign-in failed.',401);
          const person=await fetcher(github?'https://api.github.com/user':'https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+token.access_token,Accept:'application/json','User-Agent':'Frame-WW-Owner-Login'}});
          if(!person.ok)return response('Identity verification failed.',401);
          const user=await person.json();
          if(github?String(user.id)!==env.ADMIN_GITHUB_ID||!user.login:user.email_verified!==true||!emailAllowed(user.email)||!user.sub)return response('This account is not authorized.',403);
          const signed=await sign({kind:'session',id:github?'github:'+String(user.id):user.sub,email:github?'@'+user.login:user.email,exp:Date.now()+86400000},env.SESSION_SECRET);
          return redirect('/admin',[cookie(sessionCookie,signed,86400),cookie(stateCookie,'',0)]);
        }catch{return response('Sign-in could not be completed.',502)}
      }
      if(p==='/auth/logout'&&req.method==='GET') return redirect('/',[cookie(sessionCookie,'',0),cookie(stateCookie,'',0)]);
      return response('Not found',404);
    }
    if(!p.startsWith('/api/')&&!p.startsWith('/media/'))return response('Not found',404);
    const headers=new Headers(req.headers);
    // Only this adapter may set trusted identity headers. Never trust visitor headers.
    for(const name of [...headers.keys()])if(name.toLowerCase().startsWith('oai-authenticated-'))headers.delete(name);
    const session=configured&&u.origin===origin?await verify(c[sessionCookie],env.SESSION_SECRET,'session'):null;
    if(validSession(session)){headers.set('oai-authenticated-user-id',session.id);headers.set('oai-authenticated-user-email',session.email)}
    if(p.startsWith('/api/admin')&&!validSession(session))return Response.json({error:'Owner access required'},{status:403,headers:{'Cache-Control':'no-store'}});
    const safe=new Request(req,{headers});
    return worker.fetch(safe,{BUCKET:bucketAdapter(store),LIKES:likesAdapter(store),ADMIN_EMAIL:env.ADMIN_EMAIL||'',ADMIN_GITHUB_ID:github?env.ADMIN_GITHUB_ID:'',AUTH_PROVIDER:provider,LOCAL:true});
  }
}
