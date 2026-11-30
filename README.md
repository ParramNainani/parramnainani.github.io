# The Office of Unmade Roads

A 404 page for the haX.baby 404 Hackathon (**Haunted** world).

**Live:** https://parramnainani.github.io/ · try https://parramnainani.github.io/old/mill/lane/after-dark

Every missing URL is a road that was surveyed and never built. The server returns a real **HTTP 404** and draws a fogged survey map made from that exact URL: its words become street names, and the same wrong URL always draws the same map. Drag a lantern (or use the arrow keys) to follow the dotted road to its dead end and read the night cartographer's note. The road home is marked in green, and a plain **Take the road home** link is always visible above the map.

## What's in it

Nine creative-web effects, each one doing a job in the story:

| Effect | Where |
|--------|-------|
| 3D flythrough + hyperspace tunnel | The page opens at warp speed down a road paved with the URL you typed. Green signs for each part of the address rush past, and you stop at a "ROAD CLOSED · 404" barrier (canvas, hand-rolled perspective). |
| Object click momentum | Kick the traffic cones at the barrier and they fly, spin and bounce. |
| Liquid cursor reveal | The lantern is a wobbling pool of light that trails through drifting smoke and closes behind you (canvas `destination-out`). |
| Genie | Reach the ✕ and the fog gets sucked back into the lamp. |
| 3D card flip | A wax-sealed survey card flips over to show the cartographer's note. |
| Particle disintegration | Say the road's name and it builds itself (tarmac, streetlights), then crumbles to dust. |
| Cylinder carousel | A 3D atlas of other unmade roads, draggable with momentum and keyboard-reachable. |
| Hyperspace jump | Opening a road from the atlas jumps there through a warp tunnel. |
| Clip-path reveal | Sections wipe in as you scroll. |

The map itself is an antique survey: contour hills, a river, woods, a compass rose, a title cartouche and a scale bar, all generated from the URL. Next to it sits a field instrument: a compass that points home (not north), a warmer/colder meter and live coordinates.

- **You summon the road:** the headline names the road you typed ("The road to “after dark” was never built"), and a counter shows how long it has existed. It lasts until you close the tab.
- **Paved with your typo:** the road on the map is literally made of the letters of the URL you typed, set along the path.
- **The road talks:** as the lantern passes each stretch, the road whispers about itself in the first person, using the words from your URL. The whispers are announced to screen readers.
- **A labyrinth of 404s:** the atlas holds eight more roads that were never built. Each one is another real 404 with its own map, so you can stay lost as long as you like. The road home is always on every map.
- **Secret:** type the road's name on your keyboard (or press the button in the note) and it briefly builds itself, with tarmac and a population of one, before admitting that roads can't be built from inside a 404.
- **It notices:** switch tabs and the tab title says the road is still waiting. Get lost on 3 different roads and the office hires you.
- **Seeded map:** the URL is hashed (FNV-1a) into a random seed (mulberry32), which sets the road shape, landmarks, survey number, year, surveyor, whispers, a fictional visitor log and the signposts.
- **It knows the way back:** words in the broken URL are compared with the real pages (edit distance), so `/abut` offers "Did you mean /about/?".
- **The fog remembers:** come back to the same wrong URL and the note says so. The ✦ Compass in the footer lists every wrong road this browser has been lost on. It's stored in `localStorage` only and never sent anywhere.
- **Three languages:** the "this page doesn't exist, the way home is above" message is also given in Hindi and Spanish.
- **Sound, with a mute:** wind, whispers, kicks and a warp sweep, all made with Web Audio. It's silent until you press the button.
- **Accessible:** text, the road-sign escape links and the explanation come first. The map is keyboard-operable, the road's lines and the note are announced through `aria-live` regions, there's a "light every lamp" skip button, carousel cards rotate to the front when focused, and it works at 360px. With `prefers-reduced-motion` the flythrough, smoke drift, trail, genie, flip, dust and warp are all turned off.

## Stack

Plain HTML, CSS and vanilla JS. No framework, no build step, no dependencies. Every effect is canvas 2D, SVG or CSS, with no WebGL or animation libraries.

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
- **Fonts:** IM Fell English and IBM Plex Mono, both from Google Fonts under the SIL Open Font License.
- **Other assets:** none. No images, audio files or third-party libraries. All sounds are generated in the browser.
- **Inspiration:** the effect list from a "10 website effects" roundup reel (Lando Norris, Lusion, igloo.inc, Shopify Editions and others). All code here is original.
