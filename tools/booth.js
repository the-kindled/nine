// Booth endurance check: one page, many players in a row (PLAY -> 9 rounds -> SAVE -> board -> NEXT PLAYER).
// Checks that each new player starts clean and that nothing keeps growing.
// Use: node tools/booth.js [players]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1] + ';__nine.parts=parts;';
const nop = () => {}; // one shared no-op: the canvas stub is called thousands of times per frame
function deep() { const f = function () { return deep(); }; return new Proxy(f, { get: (t, k) => (k === 'currentTime' || k === 'sampleRate' ? 44100 : k in t ? t[k] : (t[k] = deep())), set: (t, k, v) => { t[k] = v; return true; } }); }
const els = {}, store = {};
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : /Gradient$/.test(String(k)) ? (() => ({ addColorStop: nop })) : k === 'measureText' ? (s => ({ width: String(s).length * 8 })) : nop), set: (t, k, v) => { t[k] = v; return true; } });
const el = id => els[id] || (els[id] = { id, style: {}, innerHTML: '', textContent: '', value: '', getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }), addEventListener() {}, appendChild() {}, focus() {} });
const sb = { document: { getElementById: el, createElement: () => ({ style: {} }), addEventListener() {}, hidden: false }, addEventListener() {}, requestAnimationFrame() {}, performance: { now: () => 0 }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, setTimeout() {}, AudioContext: function () { return deep(); }, Math, JSON, Date, console };
sb.window = sb; vm.createContext(sb); vm.runInContext(code, sb);
const g = sb.__nine;
const N = +process.argv[2] || 30; let T = 0, bad = [], maxParts = 0, frames = 0;
for (let p = 0; p < N; p++) {
  if (g.mode !== 'title') bad.push('player ' + p + ': not on title (' + g.mode + ')');
  if (g.total !== 0 || g.ri !== 0) bad.push('player ' + p + ': leftover total/round');
  el('go').onclick();
  while (g.mode !== 'end' && frames < 1e7) {
    T += 16; frames++;
    // a rough player: taps now and then, sometimes holds
    if (g.mode === 'play') { g.P.x = Math.random(); g.P.y = Math.random(); if (Math.random() < .08) { g.P.pressed = true; g.P.down = true; } if (Math.random() < .05) { g.P.down = false; g.P.released = true; } }
    g.step(T); maxParts = Math.max(maxParts, g.parts.length);
  }
  g.P.down = true; // every player walks away still holding; the next one must not inherit it
  const nm = els.nm; if (nm) nm.value = 'P' + p;
  el('go').onclick();            // SAVE (or AGAIN)
  if (g.mode !== 'board' && g.mode !== 'title') bad.push('player ' + p + ': stuck after end (' + g.mode + ')');
  if (g.mode === 'board') el('go').onclick(); // NEXT PLAYER
  if (g.P.down) bad.push('player ' + p + ': finger still counted as down for the next player');
  for (let i = 0; i < 30; i++) { T += 16; g.step(T); }
}
// walk-aways: someone leaves mid-run, on the score screen, or on the board; the page must find its own way back
const run = (sec, until) => { for (let i = 0; i < sec / .016 && !until(); i++) { T += 16; g.step(T); } };
const leave = where => {
  el('go').onclick();
  if (where === 'mid-run') { run(3, () => false); g.P.down = true; }
  else while (g.mode !== 'end') { T += 16; if (Math.random() < .1) g.P.x = Math.random(); g.step(T); }
  if (where === 'board') el('go').onclick();
  const t0 = T; run(60, () => g.mode === 'title');
  if (g.mode !== 'title') bad.push('walk-away (' + where + '): never came back, still ' + g.mode);
  else console.log('walk-away', where.padEnd(12), 'back on the title after', ((T - t0) / 1000).toFixed(1), 's');
  if (g.P.down || g.total || g.ri) bad.push('walk-away (' + where + '): not clean');
};
['mid-run', 'end', 'board'].forEach(leave);
// the attract loop for 30 minutes: cycles, stays on the title, keeps nothing, scores nothing
const before = store.nine_board, seen = new Set();
for (let i = 0; i < 1800 / .016; i++) { T += 16; g.step(T); if (g.demo.r) seen.add(g.demo.r.name); maxParts = Math.max(maxParts, g.parts.length); if (g.mode !== 'title' || g.total) { bad.push('attract loop left the title'); break; } }
if (store.nine_board !== before) bad.push('attract loop wrote to the board');
console.log('attract loop 30 min | demos shown', [...seen].join(' '));
const board = JSON.parse(store.nine_board || '[]');
console.log('players', N, '| frames', frames, '| most particles at once', maxParts, '| particles now', g.parts.length, '| board rows', board.length, '| finger left down at title:', g.P.down);
console.log(bad.length ? 'PROBLEMS\n' + bad.join('\n') : 'every player started clean');
