// Run: node test.js
const assert = require('node:assert');
const R = require('./roads.js');

assert.deepStrictEqual(R.survey('/sea/road'), R.survey('/sea/road'), 'same URL, same map');
assert.notDeepStrictEqual(R.survey('/sea/road'), R.survey('/sea/roads'), 'different URL, different map');
assert.deepStrictEqual(R.segments('/old/mill%20lane/after-dark.html'), ['old', 'mill lane', 'after dark']);
assert.deepStrictEqual(R.segments('/the-tunnel-under-a-puddle', 44), ['the tunnel under a puddle']);
assert.doesNotThrow(() => R.survey('/%E0%A4%A'), 'malformed escapes do not crash');
assert.strictEqual(R.survey('/').segs[0], 'unnamed');
assert.ok(R.survey('/a/b/c/d/e/f/g/h').pts.every(([x, y]) => x >= 0 && x <= 400 && y >= 40 && y <= 240), 'map stays on paper');

const s = R.survey('/old/mill/lane/after-dark');
assert.strictEqual(s.whispers.length, s.segs.length, 'one whisper per stretch of road');
assert.strictEqual(s.key, 'afterdark');
assert.strictEqual(R.survey('/!!!').key, 'road', 'nameless roads still have a secret word');
assert.strictEqual(new Set(s.atlas).size, 8);
assert.ok(!R.survey('/a-ferry-to-thursday').atlas.includes('/a-ferry-to-thursday'), 'the atlas never points back at this road');
assert.ok(s.atlas.every(p => p.startsWith('/') && R.guess(p) === null), 'atlas roads are not real pages');
assert.strictEqual(s.hills.length, 3);
assert.ok(s.river.xs.length === 6 && s.river.xs.every(x => x >= 150 && x <= 340), 'river stays left of the map margin');
assert.ok(s.woods.flat().every(([x, y]) => x > 0 && x < 380 && y > 0 && y < 300), 'woods stay on the map');

assert.strictEqual(R.guess('/abut'), '/about/');
assert.strictEqual(R.guess('/blog/buit'), '/built/');
assert.strictEqual(R.guess('/ABOUT/team'), '/about/');
assert.strictEqual(R.guess('/zebra'), null);
assert.strictEqual(R.guess('/blog'), null);

console.log('ok');
