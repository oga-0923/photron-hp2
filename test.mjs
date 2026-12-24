// node test.mjs — 計算式・候補選定・生成ページの検査
import fs from 'node:fs'; import assert from 'node:assert';
import { cameras, presets } from './data/cameras.mjs'; import { langs } from './data/i18n.mjs';
const { needFps, pick, blurUs } = new Function(fs.readFileSync('src/pick.js', 'utf8') + ';return{needFps,pick,blurUs}')();
// フォトロン公開の計算例: 10m/s・幅1m・100枚 → 1,000fps
assert.equal(needFps({ mode: 'move', speed: 10, width: 1000, frames: 100 }), 1000);
// 回転: rpm と同じ fps で6°ごと、1°ごとなら6倍
assert.equal(needFps({ mode: 'spin', rpm: 3000, deg: 6 }), 3000); assert.equal(needFps({ mode: 'spin', rpm: 3000, deg: 1 }), 18000);
assert.ok(Math.abs(blurUs({ w: 1000 }, { mode: 'move', speed: 10, width: 1000 }) - 100) < 1e-6);
for (const [app, [speed, width]] of Object.entries(presets)) {
  const need = needFps({ mode: 'move', speed, width, frames: 100 }), r = pick(cameras, app, need);
  assert.ok(r.length && r.every(x => !x.c.soon) && r.every(x => x.c.apps.includes(app)), app);
  for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].full >= r[i].full);
  console.log(app.padEnd(11), String(Math.round(need)).padStart(7), 'fps', r.map(x => x.c.name + (x.full ? '' : '(low)')).join(' | '));
}
let links = 0;
for (const [l] of langs) for (const p of ['index', 'cameras', 'contact']) {
  const d = 'docs/' + (l === 'ja' ? '' : l + '/'), h = fs.readFileSync(d + p + '.html', 'utf8');
  assert.equal((h.match(/<h1/g) || []).length, 1); assert.ok(!/undefined|\[object|\{[np]\}(?!')/.test(h.split('<script>const D')[0]), l + p);
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, l + p);
  for (const [, u] of h.matchAll(/href="([^"]+)"/g)) { if (/^(https?|tel|data):/.test(u)) continue; const [f, a] = u.split('#'); const file = f.split('?')[0]; const t = file ? fs.readFileSync(d + file, 'utf8') : h; if (a) assert.ok(t.includes(`id="${a}"`), u); links++; }
}
console.log('OK 内部リンク', links);
