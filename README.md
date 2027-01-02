# Sibi V. Kaitharath

Personal website of Sibi V. Kaitharath, live at [www.sibikaitharath.com](https://www.sibikaitharath.com).

A single-page, dark, cinematic portfolio: a splash screen, an animated hero, and a scroll through who I am, what I build and the systems I run. No framework, no build step, no runtime dependencies; plain HTML, CSS and vanilla JavaScript.

## Sections

| Section | What it is |
| --- | --- |
| Splash | "Enter" screen. The click is what lets the background music start reliably in browsers. |
| Hero | Outlined name with an ink-drop animation: a ball drops, bounces on the baseline and settles as the final period. |
| About | Short profile: systems thinking, high-complexity architectures, deterministic frameworks. |
| Core Capabilities | Six capability items. |
| Areas of Focus | Six focus items. |
| Incarnations | Cards for my projects: SVK (The Origin), God Mode (The Catalyst), The Ark (The Sentinel), Zion (The Dominion), Eden (The Observer) and Nehemiah (The Steward). |
| In Lab | The project currently in development. |

## Features

- Scroll progress bar, nav that changes on scroll, reveal-on-scroll animations, custom cursor.
- Background music with a splash gate.
- Talking portrait: tap the About text, a Core Capabilities or Areas of Focus item, or an Incarnations card. A round portrait appears and reads that text from a pre-recorded voice clip (`assets/*-voice.mp3`). Lip sync is drawn on a canvas from each clip's loudness envelope. Music fades while it talks and returns afterwards (through a Web Audio gain on iPhone/iPad, where `audio.volume` is ignored).
- Responsive layout, with phone-specific placement of the portrait and cards.
- Self-hosted fonts (Bebas Neue, Inter); no third-party requests except privacy-friendly Cloudflare analytics.

## Layout

```
index.html        the whole page
css/style.css     all styling
js/main.js        scroll, nav, reveal, splash, music
js/decrypt.js     hero name decrypt + lens focus
js/avatar.js      talking portrait and lip sync
assets/           images, GIFs, fonts, music and voice clips
security.txt, SECURITY.md, pgp-key.txt   vulnerability disclosure
_headers, _redirects                     static-host header and redirect rules
CNAME, .nojekyll                         GitHub Pages config
```

## Run locally

Any static file server works:

```
python3 -m http.server 9000
```

then open <http://localhost:9000>.

## Build and serve

The site is static. It is served either by GitHub Pages (`CNAME`, `.nojekyll`) or packaged as a small container image: the files are copied into an `nginx:alpine` image that serves them on port 80, behind a TLS-terminating proxy and Cloudflare. The nginx and Docker build files are kept out of this repository (see `.gitignore`).

## Security

- Strict Content-Security-Policy: scripts, styles, fonts, images and media from the site itself only (plus Cloudflare analytics). No inline scripts or styles, no frames, no forms.
- Subresource Integrity on every script. **If you edit any file under `js/`, update its `integrity="sha256-..."` hash in `index.html`, or the browser will block the script and the page will not work** (the splash "Enter" button, for example, will do nothing).
- HSTS, `X-Frame-Options: DENY`, `nosniff`, strict referrer policy, restrictive Permissions-Policy, cross-origin isolation headers (set in `_headers` and the server config).
- GET and HEAD only; server version hidden.
- `robots.txt` disallows crawling.

To compute a new hash:

```
openssl dgst -sha256 -binary js/main.js | openssl base64 -A
```

Report vulnerabilities as described in [SECURITY.md](SECURITY.md): email security@sibikaitharath.com, encrypted with the key in `pgp-key.txt`.

## License

All content, text, images and recordings (c) Sibi V. Kaitharath. All rights reserved.
