// Pure map logic, shared by 404.html (browser global `Roads`) and test.js (Node).
(function (root) {
  const NAMES = ['E. Vane', 'M. Okonkwo', 'R. Thistlewood', 'A. Mirza', 'H. Lund', 'S. Iyer', 'P. Quill'];
  const REASONS = [
    'the river changed its mind',
    'the money went on a very large compass',
    'the hill refused',
    'nobody could agree what it was for',
    'the town at the far end was never founded',
    'the mapmaker fell asleep halfway through the line',
    'it was moved to a different address and nobody told the road',
  ];
  const GHOSTS = [
    'Bridge (promised)', 'Inn of Missing Links', 'here be no pages', 'Toll booth, unmanned',
    'Well of Typos', 'Orchard (planned)', 'Station 404 · closed', 'Village of Dead Links, pop. 0',
  ];
  // Other unmade roads. None of these pages exist, so each one is another 404 with its own map.
  const PLACES = [
    '/a-ferry-to-thursday', '/the-bridge-over-nothing-in-particular', '/lighthouse/for/an/inland/town',
    '/stairs-down-to-the-sea', '/the-tunnel-under-a-puddle', '/the-station-between-stations',
    '/roundabout/with/no/exits', '/the-pier-that-points-inland', '/an-orchard-of-streetlamps',
    '/the-post-office-for-unsent-letters', '/market/that/sells/yesterdays', '/a-lane-that-only-goes-uphill',
    '/the-bus-stop-for-the-last-bus', '/a-street-named-after-a-typo', '/the-shortcut-that-takes-longer',
  ];
  // What the road says as you walk past each stretch of it.
  const WHISPERS = [
    s => `This stretch is called “${s}”. It was going to have streetlights. It has opinions instead.`,
    s => `Mind “${s}”. It was only ever drawn in pencil, so step lightly.`,
    s => `They planned a bakery on “${s}”. You can still smell the plan.`,
    s => `Every footstep on “${s}” is the first one. Thank you for that.`,
    s => `Left at “${s}” would have been the sea. Nobody ever built left.`,
    s => `“${s}” waited so long it forgot what it was waiting for. Then you came.`,
  ];
  const LOG = [
    '1899 · the surveyor’s ghost: “Drew this road with a pencil that remembers.”',
    '1918 · the mill: “I was never built either. We keep each other company.”',
    '1931 · a postman: “Delivered a letter to the end. There was no end. Delivered it anyway.”',
    '1956 · two people, separately: “We were meant to meet at the end of this road.”',
    '1977 · a tourist: “Five stars. Would get lost again.”',
    '1987 · somebody’s dog: “Woof (lost).”',
    '2003 · a cat: (sat in the middle of the road for eleven hours)',
    '2014 · a web crawler: “GET / … hello? … hello?”',
  ];
  const RIVERS = ['the Seldom', 'R. Forgetting', 'Lethe Brook', 'the Unsent', 'R. Nevermore', 'Little Elsewhere'];
  // Real pages on this site. Keep in sync with the HTML files.
  const ROUTES = ['/built/', '/about/'];

  function hash(str) { // FNV-1a
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function rng(seed) { // mulberry32
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function segments(pathname, max = 16) {
    return pathname.split('/').filter(Boolean).map(s => {
      try { s = decodeURIComponent(s); } catch (e) { /* malformed escape: keep raw */ }
      s = s.replace(/\.html?$/i, '').replace(/[-_+.]+/g, ' ').trim();
      return s.length > max ? s.slice(0, max - 1) + '…' : s;
    }).filter(Boolean).slice(0, 6);
  }

  function lev(a, b) {
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return d[b.length];
  }

  // Closest real page to any word in the broken URL, or null if nothing is close.
  function guess(pathname) {
    const words = pathname.toLowerCase().split('/').filter(Boolean);
    let best = null, bestD = 3;
    for (const r of ROUTES) {
      const name = r.replace(/\//g, '');
      for (const w of words) { const d = lev(w, name); if (d < bestD) { bestD = d; best = r; } }
    }
    return best;
  }

  // Everything about the map is derived from the path, so each wrong URL is its own place.
  function survey(pathname) {
    const r = rng(hash(pathname));
    const pick = a => a[Math.floor(r() * a.length)];
    const segs = segments(pathname);
    if (!segs.length) segs.push('unnamed');
    const pts = [[48, 70 + r() * 140]];
    const step = 312 / segs.length;
    for (let i = 1; i <= segs.length; i++) {
      pts.push([48 + step * i, Math.max(40, Math.min(240, pts[i - 1][1] + (r() - 0.5) * 130))]);
    }
    const shuffle = a => { // Fisher-Yates: same order in every JS engine
      a = a.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    };
    const ghosts = shuffle(GHOSTS).slice(0, 3)
      .map((text, i) => ({ text, x: 30 + r() * 260, y: 30 + i * 90 + r() * 40 }));
    const no = 400 + Math.floor(r() * 9600), year = 1871 + Math.floor(r() * 90);
    const name = pick(NAMES), reason = pick(REASONS);
    const middle = shuffle(WHISPERS), last = segs.length - 1;
    const whispers = segs.map((s, i) =>
      i === 0 ? `“${s}”… that’s me. You typed me. Nobody has typed me since ${year}.`
        : i === last ? `Almost there. “${s}” is where I stop. I always stop there.`
          : middle[(i - 1) % middle.length](s));
    return {
      pts, segs, ghosts, no, year, name, reason, whispers,
      // The secret: type the road's name (letters and digits only) and it tries to exist.
      key: segs[last].toLowerCase().replace(/[^\p{L}\p{N}]/gu, '') || 'road',
      log: shuffle(LOG).slice(0, 2).sort(),
      // Cards for the atlas carousel: other unmade roads, each one a real 404.
      atlas: shuffle(PLACES.filter(p => p !== pathname)).slice(0, 8),
      // Terrain for the map: contour hills, a river and two woods.
      hills: [0, 1, 2].map(() => ({ x: 70 + r() * 260, y: 60 + r() * 170, s: 18 + r() * 22, w: Array.from({ length: 8 }, () => 0.75 + r() * 0.5) })),
      river: { name: pick(RIVERS), xs: Array.from({ length: 6 }, () => 150 + r() * 190) },
      woods: [0, 1].map(() => {
        const cx = 60 + r() * 280, cy = 60 + r() * 180;
        return Array.from({ length: 10 }, () => [cx + (r() - 0.5) * 44, cy + (r() - 0.5) * 26]);
      }),
    };
  }

  const api = { hash, rng, segments, lev, guess, survey };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Roads = api;
})(this);
