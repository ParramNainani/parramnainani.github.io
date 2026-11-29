# The Office of Unmade Roads

A 404 page for the haX.baby 404 Hackathon (**Haunted** world).

**Live:** https://parramnainani.github.io/ · try https://parramnainani.github.io/old/mill/lane/after-dark

Every missing URL is a road that was surveyed and never built. The server returns a real **HTTP 404** and draws a fogged survey map made from that exact URL: its words become street names, and the same wrong URL always draws the same map. Drag a lantern (or use the arrow keys) to follow the dotted road to its dead end and read the night cartographer's note. The road home is marked in green, and a plain **Take the road home** link is always visible above the map.

## What's in it

- **Seeded map:** the URL is hashed (FNV-1a) into a random seed (mulberry32), which sets the road shape, landmarks, survey number, year, surveyor and reason the road was never built.
- **It knows the way back:** words in the broken URL are compared with the real pages (edit distance), so `/abut` offers "Did you mean /about/?".
- **The fog remembers:** come back to the same wrong URL and the note says so. The ✦ Compass in the footer lists every wrong road this browser has been lost on. It's stored in `localStorage` only and never sent anywhere.
- **Sound, with a mute:** a soft wind made with Web Audio. It's silent until you press the button.
- **Accessible:** text, escape links and the explanation come before the map. The map is keyboard-operable, the note is announced through an `aria-live` region, there's a "light every lamp" skip button, `prefers-reduced-motion` is respected, and it works at 360px.

## Stack

Plain HTML, CSS and vanilla JS. No framework, no build step, no dependencies, no external assets.

| File | Purpose |
|------|---------|
| `404.html` | The error page (served for every missing path) |
| `roads.js` | Map generation and URL guessing (shared with the test) |
| `style.css` | All styles |
| `index.html`, `about/`, `built/` | The real pages (return 200) |
| `dev-server.mjs` | Local server that mimics the host's 404 behaviour |
| `test.js` | Self-test for the logic |

All asset paths in `404.html` are absolute (`/style.css`, `/roads.js`), so it renders correctly at nested paths like `/a/b/c`.

## Run locally

Needs Node 20.11+.

```
node test.js          # prints "ok"
node dev-server.mjs   # http://localhost:4040
```

## 404 routing

Netlify, Cloudflare Pages and GitHub Pages all serve a top-level `404.html` **with status 404** for any path that doesn't exist, so no config or redirects are needed. Deploy the folder as-is. The live site is GitHub Pages served from `main` at the domain root. It has to be at the root, because a project subpath like `/repo/` would leave missing root URLs to GitHub's default 404.

There's no SPA catch-all and no redirect to `/404`.

Verify:

```
curl -I https://YOUR-SITE/ghost            # HTTP/2 404
curl -I https://YOUR-SITE/deep/lost/page   # HTTP/2 404
curl -I https://YOUR-SITE/                 # HTTP/2 200
```

## AI disclosure and credits

- **Claude (Anthropic), via Claude Code:** helped with the concept and wrote the code (map generation, page, styles, dev server, tests) with the author.
- **Assets:** none. System fonts only. No images, audio files or third-party libraries. The wind sound is generated in the browser.
