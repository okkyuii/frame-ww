import { getStore } from '@netlify/blobs';
import { createHandler } from '../lib/adapter.mjs';
export default async function (request) {
  const store=getStore({name:'frame-ww-private',consistency:'strong'});
  const env=Object.fromEntries(['ADMIN_EMAIL','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','ADMIN_GITHUB_ID','GITHUB_CLIENT_ID','GITHUB_CLIENT_SECRET','AUTH_PROVIDER','SESSION_SECRET','APP_ORIGIN'].map(k=>[k,Netlify.env.get(k)||'']));
  return createHandler(store,env)(request);
}
