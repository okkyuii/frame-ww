<div align="center">

<img src="branding/app-icon-rounded.png" width="112" alt="yui.hhh app icon">

# yui.hhh

[日本語](README.md) · **English**

**Photography by Yamada Yui · Cosplay &amp; concerts**

<em>Good light spotted. Camera ready. Let's go.</em>

[![Live portfolio](https://img.shields.io/badge/live-portfolio-b92b39?style=flat)](https://light.yui-hhh.workers.dev/)
![Release](https://img.shields.io/badge/release-v1.0.0-c9ab74?style=flat)
![Branding](https://img.shields.io/badge/branding-revision%2081-b92b39?style=flat)
![Hosting](https://img.shields.io/badge/cloudflare-workers-e8dfd0?style=flat)

<p align="center">
  <a href="https://light.yui-hhh.workers.dev/"><img src="branding/chasing-the-light-bilingual.gif" width="780" alt="Chasing the light — gently floating viewfinder, explore the cosplay portfolio"></a>
</p>

<p align="center">
  <a href="https://light.yui-hhh.workers.dev/concerts"><img src="branding/concerts-motion-bilingual.gif" width="376" alt="Sound, captured — explore concert photography"></a>&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://light.yui-hhh.workers.dev/admin"><img src="branding/studio-motion-bilingual.gif" width="376" alt="Your studio — private owner workspace"></a>
</p>

[Explore Cosplay](https://light.yui-hhh.workers.dev/) &nbsp; · &nbsp; [Explore Concerts](https://light.yui-hhh.workers.dev/concerts) &nbsp; · &nbsp; [Studio](https://light.yui-hhh.workers.dev/admin)

</div>

## Behind the lens

> Chasing the light, one frame at a time.

Cosplay, concerts, and a Lingyang cosplayer with a camera. Always ready to pounce on good light.

**yui.hhh** is Yamada Yui's photography portfolio and private delivery workspace. The public galleries celebrate the characters, performers, and fleeting moments that make a photograph worth keeping. Studio brings the other side of that process into one place.

<div align="center">

| Cosplay | Concerts | Iterations |
| :---: | :---: | :---: |
| **8** character collections | **24** concert frames | **149** design revisions |
| Chasing the light | Feeling the rhythm | Finally made it! |

</div>

## Three experiences, one identity

| Explore | Experience |
| :--- | :--- |
| [**Cosplay** ↗](https://light.yui-hhh.workers.dev/) | An interactive character carousel, responsive collections, fullscreen photography and camera metadata. |
| [**Concerts** ↗](https://light.yui-hhh.workers.dev/concerts) | 24 live music photographs, staged reveals on mobile and immersive fullscreen viewing. |
| [**Studio** ↗](https://light.yui-hhh.workers.dev/admin) | A private owner workspace for organizing the archive, client collections, uploads and inquiries. |

<div align="center"><img src="branding/little-lion-energy-bilingual.gif" width="780" alt="Little lion energy — playful crimson and gold pawprints chase a light in the viewfinder"></div>

### A photographer's tiny field guide

| 01 · Spot it | 02 · Catch it | 03 · Keep it |
| :--- | :--- | :--- |
| Find the good light. | Wait for the right moment. | Give the frame a home. |

A little patience, a little courage, and a lot of *pounce-on-the-light* energy.

### Designed to feel like an app

- **Editorial photography.** Large type, natural image proportions and room for every picture to breathe.
- **Purposeful motion.** Soft transitions, a responsive gesture-driven character carousel, and Liquid Glass navigation connecting Cosplay, Concerts, and Studio.
- **One visual language.** Lingyang-inspired warm ivory, crimson and soft gold, reflected in the three share cards and app icon.
- **Made for different screens.** Responsive layouts, mobile-friendly photo browsing and installable web-app artwork.

<details>
<summary><b>How to use the portfolio</b></summary>

<br>

- **Browse:** choose Cosplay, Concerts or Studio from the bottom dock. On touch devices, swipe left or right across the dock to move one page at a time. Tap the collapsed circle to expand it again.
- **View photographs:** scroll through the Cosplay collection or Concerts gallery and open a frame for fullscreen viewing. Use the viewer controls to move between images or close it.
- **Book:** select Book in the shared dock to open the inquiry drawer on the current page. Concerts defaults to concert coverage; closing returns to the same page.
- **Appearance:** use the appearance controls to choose light, dark or automatic appearance and adjust the accent and motion preferences.
- **Private delivery:** use your supplied client-gallery link and access code; Studio is reserved for the signed-in owner.

</details>

## Under the hood

| Layer | Technology |
| :--- | :--- |
| Interface | HTML, CSS, JavaScript |
| Photography | Public WebP assets, responsive layouts and fullscreen viewers |
| Brand | Original artwork, matching social previews, web app manifest |
| Hosting | Cloudflare Workers |
| Delivery | Protected client collections and owner-only Studio access |

The public repository contains the published frontend and public photography assets. Live backend infrastructure, private client photographs, access codes, database records and credentials are intentionally excluded.

### Performance field notes

<p align="center"><picture><source media="(prefers-reduced-motion: reduce)" srcset="branding/yui-v141-memory-field-notes.png"><img src="branding/memory-field-notes-bilingual.gif" width="780" alt="V141 estimated decoded photo memory: iPhone 171 MiB; iPad and Mac 392 MiB. Cosplay 81 MiB, Concerts 69 or 290 MiB, Studio cover 21 MiB."></picture></p>

<p align="center"><sub><a href="branding/yui-v141-memory-field-notes.png">View the still chart</a> · Estimated decoded photographs only, not measured total browser RAM. All three pages open; browser caches may reuse or unload images.</sub></p>

<details>
<summary><b>Project structure & local development</b></summary>

<br>

- [`public/`](public/) — deployed HTML, CSS, JavaScript, public photos and web-app assets.
- [`branding/`](branding/) — original README artwork, animated preview cards and performance chart.
- [`scripts/`](scripts/) — static preview and release-integrity checks.
- `vendor/sileo/` — source for the bundled toast UI, with notices in `public/sileo-notices.txt`.
- [`manifest.json`](manifest.json) — release asset hashes and byte counts.

Node.js 22 or newer is recommended. No third-party packages are required for the integrity build or static preview.

```sh
npm test
npm run build
npm run dev
```

The local visual preview runs at `http://localhost:3000`. If that port is already in use, try `PORT=3001 npm run dev`. The Node preview binds to the local computer only. It does not access live client records or enable backend features. The live site uses a separately maintained Cloudflare Worker for portfolio state, protected client delivery, and owner sign-in.

</details>

## Release notes

**v1.0.0 · First stable release (revision 149).** The browser favicon is generated from the exact rounded ivory GitHub wordmark with transparent corners. Installed icons, layout and booking are unchanged.

Earlier alpha and beta labels are retrospective development milestones, not previously published GitHub releases.

| Version | Recent milestone |
| :--- | :--- |
| **v1.0.0 (revision 149)** | Use the exact rounded GitHub wordmark artwork for the favicon. |
| **v0.9.0-beta.8** (rev. 148) | Match browser favicon to Home Screen and Dock wordmark. |
| **v0.9.0-beta.7** (rev. 147) | Center the collapsed desktop dock in the left content gutter; bottom and mobile spacing unchanged. |
| **v0.9.0-beta.6** (rev. 146) | Integrated Book control, in-place booking, consistent system type, mobile date field containment and desktop collapsed dock alignment. |
| **v0.9.0-beta.5** (rev. 141) | iPad-only dock safe-area spacing and collapsed-circle alignment across all three pages; iPhone and desktop unchanged. |
| **v0.9.0-beta.4** (rev. 140) | Mobile Studio: the Private workspace label stays sharp near the fixed header, retaining its entrance reveal. Desktop unchanged. |
| **v0.9.0-beta.3** (rev. 139) | Streamlined collection caption; adjacent-page dock swipes; smoother booking drawer and dock fade; adaptive Studio bottom-dock contrast; consistent, crisp light/dark controls and inset-only glass highlights. |

<details>
<summary><b>Earlier alpha and beta milestones</b></summary>

| Version | Milestone |
| :--- | :--- |
| **v0.9.0-beta.2** (rev. 130) | Smoother desktop dock opening and closing, with all mobile behavior preserved. |
| **v0.9.0-beta.1** (rev. 129) | Three-page Liquid Glass dock with touch navigation, one-time intro, smooth tab transitions, adaptive Studio glass and text contrast, matching footers and native mobile spring-back. |
| **v0.8.0-alpha.4** (rev. 111) | Refined fullscreen motion, contextual cursor hints, theme-aware Studio, mobile morph toast, artist credits and a success chime. |
| **v0.8.0-alpha.3** (rev. 81) | Unified light-mode social previews and a matching app icon. |
| **v0.8.0-alpha.2** (rev. 80) | Original branded link-preview artwork. |
| **v0.8.0-alpha.1** (rev. 79) | Final portfolio interface, mobile gallery refinements, smooth fullscreen controls and Studio polish. |

</details>

One hundred and forty-nine revisions later, the light finally hit just right.

The live portfolio is available at the stable Workers address above. The animated README artwork is a GitHub-only presentation enhancement.

## Special thanks

To the cosplayers, performers, and everyone who has trusted me to capture their moments. And to the people who have encouraged this little photography project along the way. Special thanks to Rei for the design and technical help throughout the long journey.

Third-party credits are retained in their respective notices, including the bundled Sileo toast component.

---

<div align="center">

<img src="branding/app-icon-rounded.png" width="48" alt="yui.hhh">

**© 2026 okkyuii. All photographs and original branding reserved.**

Please ask for permission before reusing or redistributing the photographs. Third-party components retain their respective rights and licenses.

[Visit yui.hhh](https://light.yui-hhh.workers.dev/) · [Back to top](#yuihhh)

</div>
