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
