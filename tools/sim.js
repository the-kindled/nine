// NINE balance check: runs the real index.html game logic in node with a stubbed page,
// and plays every round with a simulated human (reaction time, aim error, mistakes).
// Use: node businesses/games/nine/tools/sim.js [games]
// Prints, per round, the mean / 90th percentile for an "expert" and an "average" player.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const W = 800, H = 600;

// anything-goes object: every property is callable and returns another one (stands in for Web Audio)
const nop = () => {}; // one shared no-op: the canvas stub is called thousands of times per frame
function deep() { const f = function () { return deep(); }; return new Proxy(f, { get: (t, k) => (k === 'currentTime' || k === 'sampleRate' ? 44100 : k in t ? t[k] : (t[k] = deep())), set: (t, k, v) => { t[k] = v; return true; } }); }

function makePage() {
  const els = {};
  const ctxStub = new Proxy({}, { get: (t, k) => (k in t ? t[k] : /Gradient$/.test(String(k)) ? (() => ({ addColorStop: nop })) : k === 'measureText' ? (s => ({ width: String(s).length * 8 })) : nop), set: (t, k, v) => { t[k] = v; return true; } });
  const el = id => els[id] || (els[id] = { id, style: {}, innerHTML: '', textContent: '', className: '', value: '', children: [],
    getContext: () => ctxStub, getBoundingClientRect: () => ({ left: 0, top: 0, width: W, height: H }),
    addEventListener() {}, appendChild(c) { this.children.push(c); }, focus() {} });
  const store = {};
  const sandbox = {
    document: { getElementById: el, createElement: () => ({ className: '', style: {} }), addEventListener() {}, hidden: false },
    window: { devicePixelRatio: 1 }, addEventListener() {}, requestAnimationFrame() {},
    performance: { now: () => 0 }, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    setTimeout() {}, Math, JSON, Date, console,
    AudioContext: function () { return deep(); },
  };
  sandbox.window = Object.assign(sandbox, sandbox.window);
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return { g: sandbox.__nine, el };
}

const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const PROFILES = {
  expert:  { aim: 430, react: 240, read: 650, tapGap: 360, aimErr: 0.35, holdErr: 0.22, countOK: [1, .85], seqErr: .03, lag: .11, false: .03 },
  average: { aim: 680, react: 330, read: 1050, tapGap: 560, aimErr: 0.6, holdErr: 0.45, countOK: [.92, .55], seqErr: .1, lag: .2, false: .08 },
};

// one policy per round name; called every frame before the game steps
function policy(name, S, P, pr, now, mem) {
  const press = (x, y) => { P.x = x; P.y = y; P.down = true; P.pressed = true; };
  const tap = (x, y) => { press(x, y); mem.relAt = now + 0.06; };
  if (mem.relAt && now >= mem.relAt && name !== 'HOLD' && name !== 'TRACK') { P.down = false; P.released = true; mem.relAt = 0; }
  if (name === 'FLICK') {
    const g = S.tg; if (!g) return;
    if (mem.tg !== g) { mem.tg = g; mem.at = now + Math.max(.2, (pr.aim + gauss() * 90) / 1000); }
    if (now >= mem.at) { const r = g.r * Math.min(W, H); tap(g.x + gauss() * pr.aimErr * r / W, g.y + gauss() * pr.aimErr * r / H); mem.at = now + 0.25; } // a miss: correct and tap again
  } else if (name === 'HOLD') {
    if (S.c !== mem.c) { mem.c = S.c; mem.goal = S.c + gauss() * pr.holdErr * S.w; mem.wait = now + 0.15; P.down = false; }
    if (!P.down && now >= mem.wait && S.v < 0.01) { press(.5, .5); }
    else if (P.down && S.v >= mem.goal) { P.down = false; P.released = true; mem.goal = 9; }
  } else if (name === 'COUNT') {
    const showing = S.t - S.at < S.show;
    if (S.at !== mem.at) { mem.at = S.at; mem.ans = 0; }
    if (!showing && !mem.ans) mem.ans = now + (pr.read + gauss() * 150) / 1000;
    if (mem.ans && now >= mem.ans) {
      const ok = Math.random() < (S.k <= 6 ? pr.countOK[0] : pr.countOK[1]);
      const pick = ok ? S.k : Math.max(1, Math.min(9, S.k + (Math.random() < .5 ? -1 : 1)));
      tap((pick - .5) / 9, .84); mem.ans = 1e9;
    }
  } else if (name === 'TRACK') {
    mem.hist = mem.hist || []; mem.hist.push([now, S.gx, S.gy]);
    while (mem.hist.length > 2 && mem.hist[1][0] <= now - pr.lag) mem.hist.shift();
    const [, x, y] = mem.hist[0];
    P.down = S.t > pr.react / 1000; P.x = x + gauss() * .004; P.y = y + gauss() * .004;
  } else if (name === 'PEEK') {
    if (S.st === 'wait') { mem.go = 0; if (Math.random() < pr.false * 0.016) tap(.5, .5); }
    else if (S.st === 'show') { if (!mem.go) mem.go = now + Math.max(.15, (pr.react + gauss() * 40) / 1000); if (now >= mem.go) { tap(.5, .5); mem.go = 1e9; } }
  } else if (name === 'CALL') {
    if (S.ph === 'in') {
      if (mem.seq !== S.seq) { mem.seq = S.seq; mem.k = 0; mem.next = now + pr.tapGap / 1000; }
      if (now >= mem.next && mem.k < S.seq.length) {
        let p = S.seq[mem.k]; if (Math.random() < pr.seqErr) p = (p + 1) % 4;
        tap(p % 2 ? .75 : .25, p >= 2 ? .75 : .25); mem.k++; mem.next = now + (pr.tapGap + gauss() * 60) / 1000;
      }
    }
  } else if (name === 'SPRAY') {
    // aims at the ring, and pulls against the climb it saw a moment ago (a human corrects with a lag)
    mem.h = mem.h || []; mem.h.push([now, S.rec, S.rx, S.tx, S.ty]);
    while (mem.h.length > 2 && mem.h[1][0] <= now - pr.lag) mem.h.shift();
    const [, rec, rx, tx, ty] = mem.h[0];
    if (S.tx !== mem.tx) { mem.tx = S.tx; mem.rest = now + pr.react / 1000; P.down = false; P.released = true; }
    if (now >= (mem.rest || 0)) { P.down = true; P.x = tx - rx + gauss() * pr.aimErr * .05; P.y = ty + rec + gauss() * pr.aimErr * .05; }
  } else if (name === 'ECO') {
    if (mem.T !== S.T || mem.cards !== S.cards) { mem.T = S.T; mem.cards = S.cards; mem.plan = null; mem.at = now + (pr.read * .9 + gauss() * 120) / 1000; }
    if (!mem.plan && now >= mem.at) {
      const c = S.cards; let pair = [[0, 1], [0, 2], [1, 2]].find(([i, j]) => c[i] + c[j] === S.T);
      if (Math.random() < (pr.countOK[1] < .7 ? .12 : .04)) pair = [[0, 1], [0, 2], [1, 2]].find(([i, j]) => c[i] + c[j] !== S.T);
      mem.plan = [...pair]; mem.next = now;
    }
    if (mem.plan && mem.plan.length && now >= mem.next) { const i = mem.plan.shift(); tap(.06 + (i + .5) * .88 / 3, .6); mem.next = now + pr.tapGap / 1000; }
  } else if (name === 'CLUTCH') {
    if (!S.sub) return;
    if (mem.sub !== S.sub) { mem.sub = S.sub; mem.inner = {}; }
    policy(S.cur.name, S.sub, P, pr, now, mem.inner);
  }
}

const N = +process.argv[2] || 40;
const rows = {};
for (const pr of Object.keys(PROFILES)) {
  for (let i = 0; i < N; i++) {
    const { g, el } = makePage(); const p = PROFILES[pr];
    el('go').onclick();
    let now = 0, mem = {}, lastRi = -1, scores = [];
    for (let f = 0; f < 60 * 400; f++) {
      now += 1 / 60;
      if (g.ri !== lastRi) { mem = {}; lastRi = g.ri; }
      if (g.mode === 'play') { policy(g.ROUNDS[g.ri].name, g.S, g.P, p, now, mem); }
      const prevMode = g.mode, prevRi = g.ri, pts = g.S && g.S.pts;
      g.step(now * 1000);
      if (prevMode === 'play' && g.mode !== 'play') scores[prevRi] = Math.round(pts);
      if (g.mode === 'end') break;
    }
    if (g.mode !== 'end') throw new Error('game did not reach the end (stuck in ' + g.mode + ' round ' + g.ri + ')');
    g.ROUNDS.forEach((r, k) => { (rows[r.name] = rows[r.name] || { expert: [], average: [] })[pr].push(scores[k] || 0); });
  }
}
const stat = a => { const s = [...a].sort((x, y) => x - y); const m = Math.round(s.reduce((x, y) => x + y, 0) / s.length); return m + ' / p90 ' + s[Math.floor(s.length * .9)] + ' / max ' + s[s.length - 1]; };
console.log('round    expert (mean / p90 / max)        average (mean / p90 / max)');
let te = 0, ta = 0;
for (const [n, r] of Object.entries(rows)) {
  console.log(n.padEnd(8), stat(r.expert).padEnd(32), stat(r.average));
  te += r.expert.reduce((x, y) => x + y, 0) / N; ta += r.average.reduce((x, y) => x + y, 0) / N;
}
console.log('TOTAL    expert ' + Math.round(te) + '   average ' + Math.round(ta) + '   (games ' + N + ' each)');
