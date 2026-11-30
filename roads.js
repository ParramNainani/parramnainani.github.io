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

  // ---------- Reading an address: what kind of road is this, and what is each stretch? ----------
  const THEMES = { // [district, what it was going to lead to, what the road says about itself]
    gate: ['the Gatehouse Quarter', 'a door that only opens from the other side', 'Robots walk me every night, looking for a door. There is no door. There was never a door.'],
    market: ['the Closed Market', 'a market that sells things nobody stocked', 'Somewhere ahead a till is still ringing up an order that was never placed.'],
    story: ['the Library of Unwritten Posts', 'a library of posts that were never written', 'Every stretch of me is a draft. None of us were ever published.'],
    people: ['the Empty Office', 'an office where everyone has just stepped out', 'The people you were looking for moved away before I was finished.'],
    water: ['the Drowned Parish', 'a harbour for boats that never came', 'Listen. That is not wind. That is a sea nobody ever dug.'],
    night: ['the Night Parish', 'something that only exists after dark', 'You are walking a haunted road. It is very happy to have company.'],
    meta: ['the Paradox Sorting Office', 'a page that does not exist, which now exists, which is a problem', 'You asked for a road that does not exist, and here I am. Please do not tell the office.'],
    mash: ['Keyboard Heath', 'whatever the cat meant when it walked across the keyboard', 'A cat surveyed me. The cat was very confident.'],
    test: ['the Proving Grounds', 'a test that nobody finished writing', 'Every road is a test road if you squint. You passed.'],
    home: ['the Outskirts of Home', 'home, but slightly to the left', 'You were looking for home. It is close. Follow the green line.'],
    time: ['the Archive of Dates', 'a day that was planned and then cancelled', 'I still think it is the day I was planned. Please do not tell me otherwise.'],
    plain: ['the Unmapped Districts', 'something nobody wrote down', 'Nobody remembers what I was for. You might be the first to ask.'],
  };
  const LEX = {};
  Object.entries({
    gate: 'admin administrator login logout signin sign-in signup register auth dashboard wp-admin wp-login wp-login.php phpmyadmin root config .env env xmlrpc xmlrpc.php cgi-bin console panel secret private password api',
    market: 'shop store cart checkout buy product products price pricing sale order orders pay payment basket',
    story: 'blog post posts article articles news story stories read docs doc wiki journal chapter',
    people: 'about team contact us me careers jobs people staff hello hi founder',
    water: 'sea ocean river lake beach harbour harbor port ferry pier bridge rain water canal',
    night: 'ghost ghosts haunted dark night moon midnight dead lost fog shadow spooky witch grave after-dark',
    meta: '404 error missing notfound not-found does-not-exist doesnt-exist nonexistent nothing null undefined void nowhere broken this-does-not-exist page-not-found',
    test: 'test tests testing demo example sample foo bar baz temp tmp random hello-world lorem ipsum',
    home: 'home index main start default welcome homepage index.html',
    time: 'jan feb mar apr jun jul aug sep sept oct nov dec january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday today yesterday tomorrow',
  }).forEach(([t, words]) => words.split(' ').forEach(w => { LEX[w] = t; }));
  const NOTES = {
    gate: 'a gatehouse. The guard left years ago and took the door with him.',
    market: 'a stall with its shutters down. A price tag flaps in the wind.',
    story: 'a chapter that was planned and never written.',
    people: 'a doorbell that nobody answers.',
    water: 'wet ground. The map is still damp here.',
    night: 'unlit. Do not linger, and do not look back.',
    meta: 'this stretch knows it isn’t real. It is handling it well.',
    test: 'a temporary road that became permanent, like most of them.',
    home: 'almost home. Not quite.',
    time: 'a date. This stretch still thinks it is that day.',
    mash: 'no vowels survived the survey. Keyboard footprints, probably a cat’s.',
  };
  const FILES = {
    php: 'a toll house that runs on PHP. Closed since 2009.', html: 'an old inn built of plain HTML.', htm: 'an even older inn, built of HTM.',
    asp: 'a coaching house nobody has updated.', jpg: 'a painting of a road, hung where a road should be.', jpeg: 'a painting of a road, hung where a road should be.',
    png: 'a transparent road. You can see straight through it.', gif: 'a road that loops forever.', pdf: 'a road printed in a document nobody opened.',
    js: 'a road that runs itself, badly.', css: 'a very well-dressed road that goes nowhere.', txt: 'a road written in plain text, no punctuation.',
    json: 'a road with too many curly brackets.', xml: 'a road wrapped in angle brackets.', env: 'a locked shed. Nothing to see. Move along.',
  };
  const ODD = [
    'where the fog is thickest.', 'the surveyor wrote this name twice, then crossed both out.', 'a bend that bends back on itself.',
    'the milestones here are all blank.', 'a crossing for something with too many legs.', 'the trees here lean toward the road.',
    'something was buried here. Possibly a sign.', 'the gravel is warm at night.', 'no birds.', 'it hums at 40.4 MHz.',
    'the map tore here and was mended with thread.', 'every lamp post here points somewhere else.',
  ];
  function themeOf(s) {
    if (LEX[s]) return LEX[s];
    for (const w of s.replace(/\.[a-z0-9]{2,4}$/, '').split(/[-_+.\s]+/)) if (LEX[w]) return LEX[w];
    if (/^(19|20)\d\d$/.test(s)) return 'time';
    const letters = s.replace(/[^a-z]/g, '');
    if (letters.length >= 3 && (!/[aeiouy]/.test(letters) || /qwer|asdf|zxcv|hjkl|uiop|(.)\1\1/.test(letters))) return 'mash';
    return null;
  }
  function noteFor(seg, s, t, r) {
    const ext = (s.match(/\.([a-z0-9]{2,4})$/) || [])[1];
    if (ext && FILES[ext]) return FILES[ext];
    if (t === 'time' && /^\d+$/.test(s)) return `the year ${s}. The road remembers it fondly.`;
    if (t) return NOTES[t];
    if (/^\d+$/.test(s)) return `milepost ${s}. Nobody knows what it counts.`;
    if (s.length === 1) return 'a stretch so short it is only a letter.';
    if (/[A-Z]{3}/.test(seg) && seg === seg.toUpperCase()) return 'shouted. Roads hear better in lowercase.';
    if (s.length >= 18) return 'a long stretch. The surveyor ran out of ink halfway.';
    return ODD[Math.floor(r() * ODD.length)];
  }
  // Works for any address: classifies the road and annotates every part of it.
  function read(pathname) {
    const r = rng(hash(pathname) ^ 0x404), score = {};
    let first = null;
    const used = new Set();
    const raw = pathname.split('/').filter(Boolean).slice(0, 8).map(s => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    const notes = raw.map(seg => {
      const s = seg.toLowerCase(), t = themeOf(s);
      if (t) { score[t] = (score[t] || 0) + 1; first = first || t; }
      let text = noteFor(seg, s, t, r);
      if (used.has(text)) text = ODD[Math.floor(r() * ODD.length)]; // repeated stretches still read differently
      used.add(text);
      return { seg: '/' + seg, text };
    });
    const theme = Object.keys(score).sort((a, b) => score[b] - score[a] || (b === first) - (a === first))[0] || 'plain';
    const [district, planned, line] = THEMES[theme], yr = raw.find(s => /^(19|20)\d\d$/.test(s));
    return { theme, district, planned, line, notes, year: yr ? +yr : null };
  }

  const api = { hash, rng, segments, lev, guess, survey, read };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Roads = api;
})(this);
