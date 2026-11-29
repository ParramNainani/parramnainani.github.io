// Run: node test.js
const assert = require('node:assert');
const R = require('./roads.js');

assert.deepStrictEqual(R.survey('/sea/road'), R.survey('/sea/road'), 'same URL, same map');
assert.notDeepStrictEqual(R.survey('/sea/road'), R.survey('/sea/roads'), 'different URL, different map');
assert.deepStrictEqual(R.segments('/old/mill%20lane/after-dark.html'), ['old', 'mill lane', 'after dark']);
assert.doesNotThrow(() => R.survey('/%E0%A4%A'), 'malformed escapes do not crash');
assert.strictEqual(R.survey('/').segs[0], 'unnamed');
assert.ok(R.survey('/a/b/c/d/e/f/g/h').pts.every(([x, y]) => x >= 0 && x <= 400 && y >= 40 && y <= 240), 'map stays on paper');

assert.strictEqual(R.guess('/abut'), '/about/');
assert.strictEqual(R.guess('/blog/buit'), '/built/');
assert.strictEqual(R.guess('/ABOUT/team'), '/about/');
assert.strictEqual(R.guess('/zebra'), null);
assert.strictEqual(R.guess('/blog'), null);

console.log('ok');
