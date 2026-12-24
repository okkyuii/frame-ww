# Yamada Yui — Photography
An original responsive photography portfolio inspired by tactile camera controls and editorial studio websites. The site includes a public filterable gallery, a keyboard-operable lightbox, device-local favorites, a three-state theme, private client collections, inquiries, and the studio admin.

## Local preview
Node.js 22+ recommended. No third-party npm dependencies.
```sh
npm run dev
```
Open http://localhost:3000. Restart after source changes. `npm run build` builds the deployable Worker.

## Google SSO for the self-hosted Node preview
Create an OAuth web application in Google Cloud, enable the email/profile/OpenID scopes, and register the exact redirect URI `http://localhost:3000/auth/google/callback`. Copy `.env.example` to `.env`, fill the authorized Google email, client ID and client secret, and restart. Use /admin. The Google secret must remain server-side. Set APP_ORIGIN and the redirect URI to your own HTTPS base URL if self-hosting. The local server stores images and metadata in .local/storage and sessions in memory.
 
## Hosted Sites
The hosted version uses Sites-managed ChatGPT sign-in and checks the owner email on the server. If your ChatGPT login uses Google, you can use that account; direct Google OAuth is available only in the Node version. Hosting configuration requires ADMIN_EMAIL in the runtime environment and R2 BUCKET for photo storage. Client access codes are random bearer secrets; keep them private and delete a gallery to revoke its link. Do not use a public site URL for confidential material without checking access settings.

## Sample photographs
The hero is an AI-generated demo visual. Other placeholders are Unsplash photographs: [Slava Auchynnikau](https://unsplash.com/photos/VZEeuSFdK40), [mountain valley](https://unsplash.com/photos/wTNHub_B1co), [night street](https://unsplash.com/photos/IzXTR79nph0), [Farshad Sheikhzadeh](https://unsplash.com/photos/Z6we7HIAusA). The site marks these as preview imagery; replace with your own photography via the studio. Inquiries appear in the admin inbox, not email delivery.

### frame.ww visual integration
The portfolio now uses the owner's original frame.ww HTML/CSS and animation system, with a compiled local utility stylesheet, real photo archive data, private client galleries and server-backed inquiries. Original image proportions are retained in the gallery and lightbox. Theme and motion preferences are client-local; the like control is a personal bookmark-like reaction, not a fabricated global count. External font styles require network access; system fallbacks are provided. The liquid-glass dock uses the original CSS rather than adding a React/WebGL dependency. Inspiration: [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass), [unslop](https://github.com/heydamir/unslop).

## Netlify full-stack deployment (free plan compatible)

Use the Netlify GitHub import, choose the `netlify-migration` branch, and keep the free plan. The repository's `netlify.toml` builds static public files and routes API, authenticated admin and private media requests to a Netlify edge function backed by a private site-wide Blobs store. It does not publish the Worker source or credentials.

Configure the following as **runtime-only environment variables** in Netlify (do not commit values):
- `APP_ORIGIN` — the exact HTTPS Netlify site origin (no path)
- `ADMIN_EMAIL` — authorized owner's Google account
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google OAuth credentials from the owner's Google Cloud project; add the exact callback `APP_ORIGIN/auth/google/callback`
- `SESSION_SECRET` — random 32+ character secret (e.g. generate 32 random bytes and encode as hex)

The Google OAuth callback validates a signed state cookie and PKCE, verifies the account email, then issues a signed HttpOnly Secure session. Admin routes reject untrusted client authentication headers. The existing photo and gallery API uses a private Netlify Blobs adapter; public portfolio JSON excludes private-gallery photos. The bundled public portfolio is available without OAuth credentials; administration is disabled until the owner configures sign-in. The currently published ChatGPT Site has separate storage, so any existing private galleries, uploaded photos and inquiries need an explicitly authorized, owner-authenticated export and migration, not a copy to GitHub. Do not switch the public link until that has been checked.

```sh
npm install
npm run build:netlify
node tests/netlify-adapter.test.mjs
```

Local tests exercise the adapter with mocked OAuth and storage; production OAuth and Netlify Blobs must also be verified on the deployed site.

### GitHub owner login option (recommended on Netlify)
Set the runtime-only variables `AUTH_PROVIDER=github`, `ADMIN_GITHUB_ID` (the owner's numeric GitHub user ID), `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `APP_ORIGIN`, and `SESSION_SECRET`. Register a GitHub OAuth app with callback `APP_ORIGIN/auth/github/callback`. This requests read-only identity access, not repository access. A signed session admits only the configured numeric GitHub account ID. Existing Google OAuth remains supported when AUTH_PROVIDER is not github. Never commit the OAuth client secret or session secret.
