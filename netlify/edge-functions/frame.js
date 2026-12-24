import { getStore } from '@netlify/blobs';
import { createHandler } from '../lib/adapter.mjs';
export default async function (request) {
  const store=getStore({name:'frame-ww-private',consistency:'strong'});
  const env=Object.fromEntries(['ADMIN_EMAIL','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET','SESSION_SECRET','APP_ORIGIN'].map(k=>[k,Netlify.env.get(k)||'']));
  return createHandler(store,env)(request);
}
