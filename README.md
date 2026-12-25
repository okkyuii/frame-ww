<div align="center">

<img src="branding/app-icon-rounded.png" width="112" alt="yui.hhh app icon">

# yui.hhh

**Photography by Yamada Yui · Cosplay &amp; concerts**

[![Live portfolio](https://img.shields.io/badge/live-portfolio-b92b39?style=flat-square)](https://yui-portfolio.yui-hhh.workers.dev/)
![Release](https://img.shields.io/badge/release-V79-c9ab74?style=flat-square)
![Hosting](https://img.shields.io/badge/cloudflare-workers-e8dfd0?style=flat-square)

<p align="center"><a href="https://yui-portfolio.yui-hhh.workers.dev/"><img src="branding/chasing-the-light.gif" width="780" alt="Chasing the light — gently floating viewfinder, explore the cosplay portfolio"></a><br><a href="https://yui-portfolio.yui-hhh.workers.dev/concerts"><img src="public/social-concerts.png" width="390" alt="Sound, captured — explore concert photography"></a><a href="https://yui-portfolio.yui-hhh.workers.dev/admin"><img src="public/social-studio.png" width="390" alt="Your studio — private owner workspace"></a></p>

[Explore Cosplay](https://yui-portfolio.yui-hhh.workers.dev/) &nbsp; · &nbsp; [Explore Concerts](https://yui-portfolio.yui-hhh.workers.dev/concerts) &nbsp; · &nbsp; [Studio](https://yui-portfolio.yui-hhh.workers.dev/admin)

</div>

## Behind the lens

Cosplay, concerts, and a Lingyang cosplayer with a camera. Always ready to pounce on good light. 📸

Three experiences, one identity: warm ivory, crimson, soft gold and restrained motion.

| Experience | What to expect |
| :--- | :--- |
| **Cosplay** | Interactive character collections and public photographs |
| **Concerts** | 24 live music photographs, responsive gallery and fullscreen viewer |
| **Studio** | Private owner workspace for managing the archive, client collections and inquiries |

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

V79 is the published portfolio experience on Cloudflare Workers, with a matching light-mode brand identity across all three social previews and the app icon. The public site uses the stable Workers address above; this repository is the code and public-asset archive.

All photographs are by Yamada Yui. This repository does not grant permission to reuse or redistribute photographs.
