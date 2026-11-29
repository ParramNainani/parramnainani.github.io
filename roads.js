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

  function segments(pathname) {
    return pathname.split('/').filter(Boolean).map(s => {
      try { s = decodeURIComponent(s); } catch (e) { /* malformed escape: keep raw */ }
      s = s.replace(/\.html?$/i, '').replace(/[-_+.]+/g, ' ').trim();
      return s.length > 16 ? s.slice(0, 15) + '…' : s;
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
    const ghosts = GHOSTS.slice().sort(() => r() - 0.5).slice(0, 3)
      .map((text, i) => ({ text, x: 30 + r() * 260, y: 30 + i * 90 + r() * 40 }));
    return {
      pts, segs, ghosts,
      no: 400 + Math.floor(r() * 9600),
      year: 1871 + Math.floor(r() * 90),
      name: pick(NAMES),
      reason: pick(REASONS),
    };
  }

  const api = { hash, rng, segments, lev, guess, survey };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Roads = api;
})(this);
