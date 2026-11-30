# 404 Hackathon submission: The Office of Unmade Roads

Copy-paste text for the haX.baby dashboard. Submit between 05:17 and 17:17 IST on 30 Nov 2026.

## Links

| Field | Value |
|-------|-------|
| Live URL | https://parramnainani.github.io/ |
| Broken link | https://parramnainani.github.io/old/mill/lane/after-dark |
| Second broken link (nested) | https://parramnainani.github.io/wp-admin/login.php |
| Repository | https://github.com/ParramNainani/parramnainani.github.io |
| World | Haunted |

## Project story

**The Office of Unmade Roads** is a survey office for roads that were planned and never built. On this site, every wrong address is one of them.

**The lost destination.** Whatever you typed is the road you were looking for. The page reads your URL and turns it into a place: its words become street names, it gets a district (a `/wp-admin` typo lands in the Gatehouse Quarter, `/asdf` in Keyboard Heath, `/blog/2019/...` in the Library of Unwritten Posts), and the same wrong URL always draws the same fogged survey map. You arrive at warp speed down a road paved with your own typo and stop at a ROAD CLOSED · 404 barrier.

**The haunting.** You carry a lantern across the map to the road's dead end, where a night cartographer has left a note. Another lantern walks a little way ahead of you and leaves footprints that aren't yours. Lightning shows that the road goes on past the barrier, with a figure walking away down it. Knock four times on the barrier and it lifts. Type the road's name and it builds itself for a moment, then crumbles to dust.

**Helpfulness.** The page always explains in plain language what went wrong ("No page lives at /x. It may have been mistyped, moved, or only ever planned"). A **Take the road home** link and a skip link come before any effect, and **Go back** is there too. Words in the broken URL are compared against the real pages, so `/abut` offers "Did you mean /about/?". A box lets you try another address. The page is in English, Hindi and Spanish.

**How it's built.** Plain HTML, CSS and vanilla JavaScript. There's no framework, build step or dependency. Every effect is hand-written canvas 2D, SVG or CSS, and every sound is synthesised with Web Audio. The URL is hashed (FNV-1a) into a seeded random generator (mulberry32) that sets the road shape, landmarks, survey number and whispers. GitHub Pages serves the top-level `404.html` with a real **HTTP 404** for any missing path, at any depth, and all asset paths are absolute so nested URLs render correctly. `node test.js` checks the map generator and URL reader, and `node dev-server.mjs` copies the host's 404 behaviour locally.

**Accessibility.** The page starts silent and has a visible Sound mute that it remembers. It's fully keyboard-operable. The road's lines and the note are announced through `aria-live`. With `prefers-reduced-motion`, the flythrough, smoke, trail, genie, flip, dust and warp effects are all off. It works at 360px with no horizontal scroll.

## Verification (run 30 Nov, 15:50 IST)

```
$ curl -sI https://parramnainani.github.io/this-does-not-exist   → HTTP/2 404
$ curl -sI https://parramnainani.github.io/deep/lost/page        → HTTP/2 404
$ curl -sI https://parramnainani.github.io/                      → HTTP/2 200
  /about/, /built/, /style.css, /roads.js                         → 200
```

The page was loaded in Chromium at 1440px, at 360px and with reduced motion. There was no horizontal overflow and no script errors. The only console line is the browser's own note that the document returned 404, which is expected. Every commit is dated after kickoff (29 Nov, 17:17 IST).

## AI disclosure and credits

- **AI tool: Claude (Anthropic), via Claude Code.** It helped develop the concept and wrote the code with the author: map generation, the 404 page and its effects, styles, the dev server and the tests. It also helped write the README and this submission text.
- **Fonts:** Epilogue, Plus Jakarta Sans and JetBrains Mono, from Google Fonts (SIL Open Font License).
- **Other assets:** none. There are no images, audio files or third-party libraries, and all sound is generated in the browser.
- **Inspiration:** the effect list from a "10 website effects" roundup reel. All code is original.
