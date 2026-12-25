<div align="center">

<img src="branding/app-icon-rounded.png" width="112" alt="yui.hhh full app icon">

# yui.hhh
### Chasing the light.

Photography by Yamada Yui · Cosplay &amp; concerts

[![Live portfolio](https://img.shields.io/badge/live-portfolio-b92b39?style=for-the-badge)](https://yui-portfolio.yui-hhh.workers.dev/)
![Release](https://img.shields.io/badge/release-V79-252523?style=for-the-badge)
![Hosting](https://img.shields.io/badge/cloudflare-workers-F38020?style=for-the-badge)

<img src="public/social-card.png" width="780" alt="yui.hhh — Chasing the light">

</div>

## The portfolio

Cosplay, concerts, and a Lingyang cosplayer with a camera. Always ready to pounce on good light. 📸

| Explore | |
|---|---|
| [Cosplay](https://yui-portfolio.yui-hhh.workers.dev/) | Interactive collection browser and public gallery |
| [Concerts](https://yui-portfolio.yui-hhh.workers.dev/concerts) | 24 live music photographs, responsive gallery and fullscreen viewer |
| [Studio](https://yui-portfolio.yui-hhh.workers.dev/admin) | Owner-only archive, bulk uploads, client collections and inquiries |

V79 brings a cohesive editorial interface, responsive image sizes, restrained motion, Liquid Glass navigation, and consistent full-screen photo controls. Client galleries are protected by access codes; Studio requires the authorized GitHub owner account.

## Project structure

- `public/` — the exact deployed HTML, CSS, JavaScript and public photo assets.
- `scripts/` — static preview and release-integrity checks.
- `vendor/sileo/` — source for the bundled toast UI, with notices in `public/sileo-notices.txt`.
- `manifest.json` — integrity hashes and byte counts for the release.

## Development

Node.js 22 or newer is recommended. No third-party packages are required for the integrity build or static preview.

```sh
npm test
npm run build
npm run dev
```

The local visual preview runs at `http://localhost:3000`. It does not access live client records or enable backend features. The live site uses a separately maintained Cloudflare Worker for portfolio state, protected client delivery, and owner sign-in. To protect client privacy, backend implementation, private records, resource configuration, and credentials are intentionally not included in this public repository. Never commit client codes, private photographs, live data or OAuth secrets.

## Release

V79, with the approved branded social-preview card, is published on Cloudflare Workers. The public site uses the stable Workers address above; this repository is the code and public-asset archive.

All photographs are by Yamada Yui. This repository does not grant permission to reuse or redistribute photographs. 
