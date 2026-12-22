// Oyun kuralları, engel dizilimi, kontroller, çarpışma, kamera
const NF = 700, flames = inst(ball(.2, 8), NF, new T.MeshBasicMaterial()); flames.receiveShadow = false; const FCOL = ['#fff2b0', '#ffd05a', '#ffa03e', '#f2694a', '#a84a48', '#6a5a66', '#5a4e5c'];
const FG = new T.CircleGeometry(1.4, 12).rotateX(-Math.PI / 2), FM = new T.MeshBasicMaterial({ color: '#ff8a1e', transparent: true, opacity: .55, depthWrite: false });
function drawFire() {
  let n = 0; for (const o of obs) { if (!o.fire || o.d0 > S.d + 170) continue; const c = (o.d0 + o.d1) / 2, L = (o.d1 - o.d0) / 2, N = o.fire > 2 ? 90 : 44; for (let i = 0; i < N && n < NF; i++) { const a = Math.sin(i * 91.7) * 43.7, r = a - Math.floor(a), b = Math.sin(i * 37.3) * 91.1, q = b - Math.floor(b), u = (clock * (.9 + r * .7) + q) % 1, h = o.fire * (o.fire > 2 && i % 3 === 0 ? 2.2 : 1), sm = h > o.fire; flames.setMatrixAt(n, _m.compose(_v.set(o.x + (r * 2 - 1) * (1.15 - u * .6) + Math.sin(clock * 6 + i) * .12, .1 + u * h + (o.fire > 2 ? .5 : 0), -(c + (q * 2 - 1) * L)), _q.identity(), _s.setScalar((sm ? .8 + u : 1.5 - u * 1.2) * (o.fire > 2 ? 1.3 : .9)))); flames.setColorAt(n++, _c.set(FCOL[Math.min(6, Math.floor(u * (sm ? 7 : 4.6)))])) } }
  flames.count = n; flames.instanceMatrix.needsUpdate = true; if (flames.instanceColor) flames.instanceColor.needsUpdate = true;
}
// simitler + parçacıklar
const NS = 260, loots = Object.fromEntries(Object.entries(LOOT).map(([k, g]) => [k, inst(g, NS)])), NPt = 160, parts = inst(ball(.11, 8), NPt, new T.MeshBasicMaterial()), pt = [];
function burst(x, y, d, colors, n = 10, sp = 6) { for (let i = 0; i < n; i++) { if (pt.length >= NPt) pt.shift(); pt.push({ x, y, d, vx: rnd(-sp, sp), vy: rnd(1, sp * 1.4), vd: rnd(-sp, sp) + S.v * .6, l: rnd(.35, .8), c: pick(colors) }) } }

// ---------- SES: 9/8 darbuka + hicaz ezgi ----------
// Yol: ses → efekt kanalı (LV ile dengelenmiş) ya da müzik kanalı → genel → sınırlayıcı
let AC, out, mus, fx, dest, muted = store.get('mute') === '1', nextT = 0, stepN = 0, noise;
// her efektin dengesi (dB): büyük olaylar kısık, küçük sesler duyulur
const LV = { simit: 6, jump: 3, slide: 6, rope: 3, let: 5, crash: -7, power: -6, horn: -3, wind: -5, roar: -16, ferry: -6, gull: -5, slam: -13, land: -4 };
function sesKur() {
  out = AC.createGain(); mus = AC.createGain(); fx = AC.createGain(); mus.connect(out); fx.connect(out); dest = fx;
  const lim = AC.createDynamicsCompressor(); lim.threshold.value = -20; lim.knee.value = 10; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .2; const trim = AC.createGain(); trim.gain.value = .55; out.connect(lim); lim.connect(trim); trim.connect(AC.destination); // trim: sınırlayıcının kendi yükseltmesini geri alır
  noise = AC.createBuffer(1, AC.sampleRate * 1.5, AC.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; levels(true);
}
function levels(now) { if (!AC) return; const sq = v => (v / 100) ** 2; for (const [n, v] of [[out, muted ? 0 : sq(SET.genel)], [mus, sq(SET.muzik) * .62], [fx, sq(SET.efekt) * 1.02]]) now ? n.gain.value = v : n.gain.setTargetAtTime(v, AC.currentTime, .04) }
function audio() {
  if (AC) { AC.resume(); return } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  AC = new C(); sesKur(); AC.resume(); nextT = AC.currentTime + .1;
}
function tone(f, t, l, v, type = 'triangle', f2, at = .008) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g); g.connect(dest); o.start(t); o.stop(t + l + .02) }
function hiss(t, l, v, f, q = 1, at = .008) { if (!AC) return; const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + l); s.connect(b); b.connect(g); g.connect(dest); s.start(t); s.stop(t + l) }
function music() { // her şehrin kendi ritmi ve dizisi: STAGES[].mus
  if (!AC || state !== 'run' && !setOpen) return; dest = mus; const M = ST(S.d).mus, n = M.n, e = M.e - Math.min(.03, S.d / 160000);
  if (nextT < AC.currentTime) nextT = AC.currentTime + .05;
  while (nextT < AC.currentTime + .15) {
    const i = stepN % n, bar = Math.floor(stepN / n), k = M.dr[i], root = M.root / 4;
    if (k === 'D') tone(150, nextT, .24, .3, 'sine', 58); if (k === 'T') { hiss(nextT, .07, .28, 3200, 2); tone(420, nextT, .05, .1) } if (k === 't') hiss(nextT, .04, .14, 4200, 2);
    if (i === 0 || i === (n >> 1)) tone(root * (bar % 4 === 2 ? 1.335 : 1), nextT, .32, .22, 'triangle'); if (M.drone && i === 0) tone(root / 1.5, nextT, e * n, .16, 'sawtooth', root / 1.55);
    const q = M.mel[bar % M.mel.length][i]; if (q !== '.' && bar > 0) { const f = M.root * 2 ** (M.sc[+q] / 12), v = M.w === 'triangle' ? .2 : M.w === 'square' ? .055 : .09; tone(f, nextT, .3, v, M.w); tone(f * 2.003, nextT, .16, .05) }
    nextT += e; stepN++;
  }
  dest = fx;
}
const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19], sfx = {
  simit() { S.combo = Math.min(S.combo + 1, 12); S.comboT = .8; const t = AC?.currentTime; tone(620 * 2 ** (SC[S.combo % 9] / 12), t, .12, .16, 'sine') }, jump() { tone(260, AC?.currentTime, .16, .16, 'sine', 560) }, slide() { AC && hiss(AC.currentTime, .3, .25, 900) },
  rope() { AC && (hiss(AC.currentTime, .2, .5, 2400, 1.5), tone(900, AC.currentTime, .14, .1, 'sawtooth', 240)) }, let() { AC && hiss(AC.currentTime, .35, .25, 700) }, crash() { AC && (hiss(AC.currentTime, .4, .9, 500, .5, .015), tone(130, AC.currentTime, .35, .4, 'triangle', 40, .015)) },
  power() { [0, 4, 7, 12].forEach((n, i) => AC && tone(440 * 2 ** (n / 12), AC.currentTime + i * .07, .2, .16)) }, horn() { AC && [392, 494].forEach(f => tone(f, AC.currentTime, .4, .09, 'square')) },  wind() { AC && [0, .8, 1.7].forEach((q, i) => hiss(AC.currentTime + q, 1.5, .5, 500 + i * 250, 3, .5)) }, roar() { if (!AC) return; const t = AC.currentTime; hiss(t, 1.3, 1.2, 300, .7, .25); [55, 58, 83].forEach(f => tone(f * 1.6, t, 1.3, .32, 'sawtooth', f, .22)) },
  slam() { if (!AC) return; const t = AC.currentTime; hiss(t, .6, 1, 260, .4, .02); tone(70, t, .6, .8, 'sine', 26, .02) }, land() { AC && hiss(AC.currentTime, .2, .6, 900) }, ferry() { AC && [98, 123].forEach(f => tone(f, AC.currentTime, 1.6, .05, 'sawtooth', undefined, .3)) },
  gull() { AC && [0, .16, .3].forEach(q => tone(1250, AC.currentTime + q, .13, .13, 'sawtooth', 800)) }
};
for (const k in sfx) { const f = sfx[k]; let lastT = -9; sfx[k] = () => { if (!AC || AC.currentTime - lastT < .05 && AC.currentTime >= lastT) return; lastT = AC.currentTime; const g = AC.createGain(); g.gain.value = 10 ** (LV[k] / 20); g.connect(fx); dest = g; f(); dest = fx } }

// ---------- OYUN DURUMU ----------
state = 'menu'; let S, obs = [], coins = [], items = [], gaps = [], deb = [], K = null, best = +store.get('best') || 0, spaceHeld = false, msgT = 0;
const drop = o => scene.remove(o.m);
function reset() {
  obs.forEach(drop); items.forEach(drop); obs = []; coins = []; items = []; gaps = []; deb = []; K = null; pt.length = 0;
  S = { d: D0, x: 0, y: 0, vy: 0, v: CFG.v0, bonus: 0, lane: 0, prev: 0, slide: 0, air: 0, sw: null, float: false, ropes: H.max || 3, simit: 0, tea: 0, mag: 0, shield: 0, life: H.life || 0, hops: 0, inv: 0, stumble: 0, side: 0, next: 0, row: 0, fall: false, dead: 0, phase: 0, seg: 0, combo: 0, comboT: 0, alt: 1, jbuf: 0, ground: 0, lastItem: 0, sinceRope: 0, why: '', kongAt: -1, nextGull: 330, carry: null, ev: [], wind: null, nextWind: 760, nextMad: 850, gust: 0 };
  spawn(); mood(S.d, 0, true); size();
}
let CARS, VANS, BUSES, MOTO, LOW, SPEC; const kit = d => { const s = ST(d); CARS = s.cars; VANS = s.vans; BUSES = s.buses; MOTO = s.moto; LOW = s.low; SPEC = s.special }; kit(0);
const hole = (d, x = 0) => { const b = 1 << clamp(Math.round(x / CFG.lane) + 1, 0, 2); return gaps.some(g => d > g[0] && d < g[1] && g[2] & b) };
const X = l => l * CFG.lane;
function add(kind, lane, d, extra = {}) {
  const m = F[kind](), dim = DIMS[kind], L = dim[1] * 2;
  m.position.set(X(lane), 0, -(d + dim[1])); scene.add(m); const o = { m, kind, x: X(lane), w: dim[0], d0: d, d1: d + L, y0: 0, y1: dim[2], top: true, ...extra }; obs.push(o); return o;
}
const barrier = (lane, d) => { const m = F.barrier(); m.position.set(X(lane), 0, -d); scene.add(m); obs.push({ m, kind: 'barrier', x: X(lane), w: 1.3, d0: d - .15, d1: d + .15, y0: 0, y1: 1, top: false }) };
const low = d => { const m = F[LOW](); m.position.set(0, 0, -d); scene.add(m); obs.push({ m, kind: 'low', x: 0, w: 9, d0: d - .12, d1: d + .12, y0: 1.38, y1: 2.35, top: false }) };
const line = (lane, d, n, y = .95, step = 2) => { for (let i = 0; i < n; i++) coins.push({ d: d + i * step, x: X(lane), y }) };
const arc = (lane, d, n, h, len) => { for (let i = 0; i < n; i++) { const t = i / (n - 1); coins.push({ d: d + t * len, x: X(lane), y: .95 + h * 4 * t * (1 - t) }) } };
function makeGap(d, len) { // 10 m'lik döşemelere hizalı
  d = Math.ceil((d + 5) / TL) * TL - 5; gaps.push([d, d + len, 7]);
  for (const l of [-1.4, -.5, .5, 1.4]) { const m = F.cone(); m.position.set(l * 3.2, 0, -(d - 1.2)); scene.add(m); obs.push({ m, kind: 'cone', x: 99, w: 0, d0: d - 1, d1: d, y0: 0, y1: 0 }) }
  const s = textPlane(3, 1.5, C.hardal, C.murekkep, ['YOL YOK', 'İP AT']); s.position.set(-6.6, 2.4, -(d - 4)); scene.add(s); obs.push({ m: s, kind: 'sign', x: 99, w: 0, d0: d - 4, d1: d, y0: 0, y1: 0 });
  arc(0, d + 2, 12, 6, len + 8); return d + len;
}
const at = (d, fn) => S.ev.push({ d, fn });
function flyer(d) { // rampadan üstüne uçan araba: alçaksa kay, yüksekse altından koş
  const vel = 17, v = S.v + 1, T0 = d - 62, k = (v + vel) / v, p = T0 + 62 * k, all = S.d > 1500 && Math.random() < .35, L = [-1, 0, 1].sort(() => Math.random() - .5), R = d + Math.max(11, v * .62 + 3), low = all || Math.random() < .6;
  for (const l of all ? L : [L[0]]) {
    const o = add(pick(CARS), l, p); o.m.rotation.y = Math.PI; o.vel = vel; o.trig = T0; o.on = 1; o.top = false; o.kind = 'fly'; o.fly = { R, A: (R - d) / .38, peak: low ? 1.75 : 4.6, h: 1.45 };
    const m = F.ramp(); m.position.set(X(l), 0, -(R + 2)); scene.add(m); obs.push({ m, kind: 'ramp', x: X(l), w: 1.3, d0: R, d1: R + 3.6, y0: 0, y1: 1, top: true });
  }
  if (!all) { fire(L[1], R - 2, Math.random() < .5); line(L[2], d - 6, 10) } at(T0 + 8, () => say(low ? 'UÇAN ARABA: KAY!' : 'UÇAN ARABA!', 1)); return p + 6;
}
function fire(l, d, wreck) { // yanan araç (atlanmaz) ya da yerde alev (atlanır)
  if (wreck) { const o = add(pick(CARS.concat(VANS)), l, d); o.top = false; o.y1 = 4.2; o.fire = 4; o.kind = 'fire'; return o.d1 }
  const m = new T.Mesh(FG, FM); m.position.set(X(l), .03, -(d + .8)); scene.add(m); obs.push({ m, kind: 'fire', x: X(l), w: 1.25, d0: d, d1: d + 1.6, y0: 0, y1: 1.05, top: false, fire: 1.5 }); return d + 2;
}
function blaze(d) {
  const L = [-1, 0, 1].sort(() => Math.random() - .5); if (Math.random() < .4) { L.forEach(l => fire(l, d)); arc(L[0], d - 4, 7, 1.9, 10); return d + 3 }
  const e = fire(L[0], d, true); fire(L[1], d + 2, Math.random() < .5); if (Math.random() < .5) { fire(L[2], d + 3); arc(L[2], d - 1, 7, 1.9, 10) } else line(L[2], d - 3, 7); return e + 1;
}
const laneFree = (l, t) => { const v = S.v + S.bonus, D = v * t; return !obs.some(o => o.kind !== 'gull' && Math.abs(X(l) - o.x) < o.w + .5 && o.d1 > S.d - 1 && o.d0 - S.d < D + (o.vel || 0) * t) && !gaps.some(g => g[2] & 1 << l + 1 && g[1] > S.d - 1 && g[0] < S.d + D) };
function windStep(dt) { // lodos: şeritten savurur ama yalnızca boş şeride
  const w = S.wind; if (!w) { if (S.d > S.nextWind && !S.carry && !(K && K.end > S.d && K.start < S.d + 160) && local(S.d) < P - 280) { S.wind = { t: 0, dir: pick([-1, 1]), p: 1.2 }; S.nextWind = S.d + rnd(600, 950); say(ST(S.d).wind, 1.4); sfx.wind() } return }
  w.t += dt; w.p -= dt; if (Math.random() < dt * 90) { if (pt.length >= NPt) pt.shift(); pt.push({ x: -w.dir * rnd(8, 14), y: S.y + rnd(.2, 7), d: S.d + rnd(-3, 26), vx: w.dir * rnd(24, 38), vy: rnd(-1, 2), vd: 0, l: .8, c: pick(ST(S.d).dust), g: 0 }) }
  if (w.p <= 0 && w.t < 5.4) { const n = S.lane + w.dir; if (Math.abs(n) > 1) { w.dir *= -1; w.p = .5 } else if (H.wind || S.sw || S.carry || !laneFree(n, .85)) w.p = .12; else { S.prev = S.lane; S.lane = n; S.gust = .45; S.shake = Math.max(S.shake || 0, .16); w.p = rnd(.95, 1.5); if (Math.random() < .5) w.dir *= -1; sfx.let() } }
  if (w.t > 6) S.wind = null;
}
function wave(d, mad) { // ters yönden gelen trafik: hep bir şerit açık
  const vel = 11 + clamp(S.d / 500, 0, 7) + (mad ? 5 : 0), v = S.v + 1, T0 = d - 58, k = (v + vel) / v; let p = T0 + 58 * k, free = pick([-1, 0, 1]), e = p; const n = mad ? 7 : 2 + Math.floor(rnd(1 + clamp(S.d / 900, 0, 2))); if (mad) at(T0 - 6, () => { say('TRAFİK ÇILDIRDI!', 1.8); sfx.horn() });
  for (let i = 0; i < n; i++) {
    const L = [-1, 0, 1].filter(l => l !== free), two = Math.random() < .3 + clamp(S.d / 4000, 0, .5);
    for (const l of two ? L : [pick(L)]) {
      const kind = Math.random() < .18 ? MOTO : pick(Math.random() < .3 ? VANS : CARS), q = p + rnd(2); let o;
      if (kind === MOTO) { o = add(kind, l, q, { top: false, hop: kind === 'roo' }) } else { o = add(kind, l, q); o.m.rotation.y = Math.PI }
      o.vel = vel; o.trig = T0; o.on = 1; if (mad || Math.random() < .25) { const s = pick([-1, 1]); if (Math.abs(l + s) < 2) { o.tx = X(l); o.x = X(l + s) } } e = Math.max(e, o.d1);
    }
    line(free, T0 + (p - T0) / k - 3, 4); free = clamp(free + pick([-1, 1]), -1, 1); p += (v * .78 + 5) * k;
  }
  return e + 4;
}
// ---------- DEV GORİL: yandan tırmanır, köprüyü yumrukla parçalar ----------
function kongZone(d) {
  const sl = [], v = S.v + 2, n = Math.min(8, 5 + S.seg); let p = Math.ceil(d / 2.5) * 2.5 + 30;
  for (let i = 0; i < n; i++) {
    const full = i % 2 === 0, len = full ? (v > 25 ? 7.5 : 5) : 7.5, safe = pick([-1, 0, 1]), mask = full ? 7 : 7 & ~(1 << safe + 1); sl.push({ d: p, len, mask });
    full ? arc(pick([-1, 0, 1]), p - 3, 7, 1.9, len + 6) : line(safe, p - 2, 6); p = Math.ceil((p + len + v * 1.05 + 9) / 2.5) * 2.5;
  }
  p = Math.ceil(p / 10) * 10 + 5; sl.push({ d: p, len: 20, mask: 7, big: 1 }); arc(0, p + 1, 12, 6, 28);
  K = { id: ST(d).id, side: pick([-1, 1]), sl, i: 0, d: sl[0].d + 6, y: -52, start: d, end: p + 20, on: false, hit: 9, t: 0, out: 0 }; return p + 20 + 14;
}
function slam(o) {
  o.done = 1; gaps.push([o.d, o.d + o.len, o.mask]); S.shake = Math.max(S.shake || 0, .55); K.hit = 0;
  for (let e = o.d + 1.25; e < o.d + o.len; e += 2.5) for (let l = -1; l < 2; l++) if (o.mask & 1 << l + 1) deb.push({ x: l * 3.6, y: 0, d: e, vy: rnd(1, 9), a: 0, w: rnd(-4, 4) });
  burst(0, .5, o.d + o.len / 2, ['#d9cbb4', '#b7a896', '#8a7f88', C.hardal], 34, 11); sfx.slam(); if (o.big) say(TOUCH ? 'İP DÜĞMESİNE BAS!' : 'SPACE: İP AT!', 1.4);
}
function kongStep(dt) {
  if (!K) return; K.t += dt; K.hit += dt; if (!K.on) { if (S.d > K.start - 45) { K.on = true; say(ST(S.d).boss + '! ZIPLA, KAÇ!', 2.2); sfx.roar(); S.shake = .8 } else return }
  const o = K.sl[K.i]; K.y = lerp(K.y, K.out ? -70 : 0, 1 - Math.exp(-dt * (K.out ? 1.1 : 2.6)));
  if (o) { K.d = lerp(K.d, o.d + o.len / 2 + 5, 1 - Math.exp(-dt * 5)); const g = (o.d - S.d) / (S.v + S.bonus * .5); K.wind = clamp((2.3 - g) / .7, 0, 1); if (g < 1.5) { slam(o); K.i++; K.wind = 0 } }
  else if (S.d > K.end - 6 && !K.out) { K.out = 1; sfx.roar(); say('Kurtuldun! +15', 1.6); S.simit += 15 } else if (K.out && S.d > K.d + 90) K = null;
}
// ---------- DEV MARTI: kapar, ileri bırakır ----------
function gullStep(dt) {
  const w = S.carry; if (!w) { if (S.d > S.nextGull && !S.sw && !S.air && !(K && K.end > S.d && K.start < S.d + 230) && local(S.d) > 170 && local(S.d) < P - 300 && !gaps.some(g => g[1] > S.d && g[0] < S.d + 45)) { S.carry = { t: -.9 }; S.nextGull = S.d + rnd(620, 950); sfx.gull(); say(ST(S.d).bird + '!', 1.3) } return }
  const was = w.t; w.t += dt; if (w.t < 0) return;
  if (was < 0) { if (S.sw) release(); S.slide = 0; w.y = S.y; sfx.gull(); let l = S.lane; for (let i = 0; i < 26; i++) { if (i % 7 === 6) l = clamp(l + pick([-1, 1]), -1, 1); coins.push({ d: S.d + 24 + i * 3, x: X(l), y: 12.4 + Math.sin(i * .5) * .5 }) } }
  if (w.t > 3.7 && !gaps.some(g => g[1] > S.d && g[0] < S.d + 48) || w.t > 6) { S.carry = null; S.vy = 2; S.air = 1; S.float = true; S.inv = 1.5; S.gone = { t: 0, x: S.x, y: S.y + 2.6, d: S.d }; say('Bıraktı!', .7) }
}
function special(d) { // şehre özgü engeller
  const L = [-1, 0, 1].sort(() => Math.random() - .5), k = pick(SPEC), o = add(k, L[0], d, { top: false }), low = o.y1 < 1.3;
  if (low && Math.random() < .4) { add(k, L[1], d, { top: false }); add(k, L[2], d + .5, { top: false }); arc(L[0], d - 3, 7, 1.9, 9) } else { if (Math.random() < .6) add(pick(SPEC), L[1], d + rnd(1, 4), { top: false }); line(L[2], d - 3, 6) } return o.d1 + 3;
}
function row(d) { // bir engel sırası kurar, bittiği mesafeyi döndürür
  const lv = clamp(S.row / 40, 0, 1), L = [-1, 0, 1].sort(() => Math.random() - .5), r = Math.random(); S.row++; S.sinceRope++;
  const w = local(d); if (w > P - 200) return Math.random() < .5 ? special(d) : (add(pick(CARS), L[0], d), line(L[1], d - 4, 6), d + 5);
  if (Math.random() < .16) return special(d);
  if (S.d > 390) { const q = Math.random(); if (q < .13) return flyer(d); if (q < .27) return blaze(d) }
  if (S.sinceRope > 7 && r < .6 || r < .05) {
    S.sinceRope = 0; if (Math.random() < .6) { const e = makeGap(d + 6, pick([20, 30, 30])); return e + 12 }
    for (const l of L) add(pick(BUSES), l, d); arc(L[0], d - 6, 12, 7, 30); return d + 20; // otobüs duvarı: üstünden uç
  }
  if (r < .26) { add(pick(CARS), L[0], d); line(L[1], d - 4, 6); if (Math.random() < lv) barrier(L[2], d + 2); return d + 5 }
  if (r < .44) { const k = pick(CARS.concat(VANS)), o = add(k, L[0], d), q = add(pick(CARS.concat(VANS)), L[1], d + rnd(3)); if (Math.random() < .35 + lv * .3) { barrier(L[2], d + 3); arc(L[2], d - 3, 7, 1.7, 12) } else line(L[2], d - 3, 6); return Math.max(o.d1, q.d1) }
  if (r < .6) { const a = pick(BUSES), o = add(a, L[0], d); line(L[0], d + 1, 5, 4); if (Math.random() < .6) add(pick(BUSES), L[1], d + rnd(4)); if (Math.random() < .5) { line(L[2], d, 7) } else barrier(L[2], d + 6); return o.d1 + 3 }
  if (r < .7) { L.forEach(l => barrier(l, d)); arc(L[0], d - 5, 7, 1.8, 10); return d }
  if (r < .8) { low(d); line(L[0], d - 4, 5, .6); return d }
  if (r < .86) return wave(d);
  for (const l of L) add(pick(CARS), l, d + rnd(2)); arc(L[0], d - 4, 8, 2.2, 14); return d + 7; // sıkışık trafik: arabaların üstünden atla
}
function spawn() {
  if (!S.next) { // öğretici açılış
    kit(0); const o = D0; add(CARS[0], 0, o + 62); line(-1, o + 52, 8); line(1, o + 52, 8);[-1, 0, 1].forEach(l => barrier(l, o + 112)); arc(0, o + 107, 7, 1.8, 10); low(o + 158); line(0, o + 152, 6, .6); S.next = makeGap(o + 206, 20) + 45; return;
  }
  while (S.next < S.d + 330) {
    const w = local(S.next), n = Math.floor(S.next / P); kit(S.next); if (w > P - 90) { const e = (n + 1) * P; for (let i = 0; i < 14; i++) coins.push({ d: e - 36 + i * 5.4, x: Math.sin(i * .55) * 3.2, y: .95 }); S.next = e + 72; continue } // tünel: engelsiz geçiş
    if (!K && S.kongAt < n && w > 440 && w < 800) { S.next = kongZone(S.next); S.kongAt = n; continue }
    const d = S.next, e = S.row === 0 ? (S.row++, wave(d)) : S.next > S.nextMad && w > 160 && w < P - 420 ? (S.nextMad = S.next + 900, wave(d, true)) : row(d), mid = e + 8 + S.v * .2; if (local(mid) > P - 80) { S.next = e + 10; continue }
    if (d - S.lastItem > 330) { S.lastItem = d; const k = pick(['tea', 'nazar', 'magnet']), m = ITEM[k](), l = pick([-1, 0, 1]); scene.add(m); items.push({ m, k, d: mid, x: X(l), y: 1.2 }) }
    if (d > 500 && Math.random() < .3) { const m = gull(), l = pick([-1, 0, 1]); m.position.set(X(l), 6, -(e + 6)); scene.add(m); obs.push({ m, kind: 'gull', x: X(l), w: .8, d0: e + 5.4, d1: e + 6.6, y0: 5, y1: 6.8, top: false, vel: 3 }) }
    S.next = e + lerp(17, 12, clamp(S.d / 5000, 0, 1)) + S.v * .62;
  }
}
const say = (t, s = 1.8) => { $('msg').textContent = t; $('msg').classList.add('on'); msgT = s };

// ---------- KONTROLLER ----------
const act = {
  side(s) { if (state !== 'run' || S.dead) return; const n = clamp(S.lane + s, -1, 1); if (n !== S.lane) { S.prev = S.lane; S.lane = n } },
  up() { if (state === 'run' && !S.dead) S.jbuf = .14 },
  down() { if (state !== 'run' || S.dead) return; if (S.sw) release(); if (S.carry?.t > 0) return; if (S.air) { S.vy = -26; S.float = false } S.slide = .62; sfx.slide() },
  rope(on) { spaceHeld = on; if (state !== 'run' || S.dead) return; if (on) attach(); else if (S.sw) release() }
};
function attach() {
  if (S.sw || S.y < -12 || S.carry?.t > 0) return; const w = local(S.d); if (w > P - 75 || w < 46) { if (S.y > -.5) return } if (S.ropes < 1) { say('İp dolmadı', .7); return }
  S.ropes--; const side = S.lane || (S.alt = -S.alt), ay = Math.max(CFG.anchorH, Math.min(S.y + 11, 24)), ad = S.d + CFG.anchorAhead;
  S.sw = { ax: side * 7.4, ay, ad, L: Math.hypot(CFG.anchorAhead, ay - S.y), th: -Math.atan2(CFG.anchorAhead, ay - S.y), V: (S.v + S.bonus) * 1.1, t: 0 }; S.air = 1; S.slide = 0; S.float = true; sfx.rope();
}
function release() { const w = S.sw; S.sw = null; S.vy = Math.max(5, w.V * Math.sin(w.th) * .85); S.vy = Math.min(S.vy, 17); S.bonus = Math.max(S.bonus, w.V * Math.cos(Math.min(w.th, .5)) - S.v); S.air = 1; S.float = true; sfx.let() }
const KEY = { KeyA: () => act.side(-1), ArrowLeft: () => act.side(-1), KeyD: () => act.side(1), ArrowRight: () => act.side(1), KeyW: act.up, ArrowUp: act.up, KeyS: act.down, ArrowDown: act.down, Space: () => act.rope(true), KeyP: togglePause, Escape: togglePause, KeyM: mute };
const MENU = { KeyA: () => chooseHero(-1), ArrowLeft: () => chooseHero(-1), KeyD: () => chooseHero(1), ArrowRight: () => chooseHero(1), KeyW: () => chooseStage(-1), ArrowUp: () => chooseStage(-1), KeyS: () => chooseStage(1), ArrowDown: () => chooseStage(1), KeyM: mute, KeyO: () => openSet() };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return; if (setOpen) { if (e.code === 'Escape') { e.preventDefault(); closeSet() } else if (e.code === 'KeyM' && !e.repeat) mute(); return } const go = e.code === 'Enter' || e.code === 'Space';
  if (state === 'menu') { if (go) { e.preventDefault(); if (!e.repeat) start() } else if (MENU[e.code]) { MENU[e.code](); e.preventDefault() } return }
  if (state !== 'run' && go && document.activeElement?.closest?.('.panel') && document.activeElement !== document.body) return; // odaktaki düğme kendi işini yapsın
  if (state !== 'run' && go) { e.preventDefault(); if (e.repeat) return; if (state === 'over' && S.dead > .7) { start() } else if (state === 'pause') togglePause(); return }
  const f = KEY[e.code]; if (f && !e.repeat) f(); if (f) e.preventDefault();
});
addEventListener('keyup', e => { if (e.code === 'Space') act.rope(false) });
let tp = null; const cv = $('c'); // dokunmatik: kaydır = hareket, boşluğa basılı tut ya da İP düğmesi = ip
cv.addEventListener('pointerdown', e => { if (tp) return; tp = { pid: e.pointerId, x: e.clientX, y: e.clientY, need: 24 }; tp.id = setTimeout(() => { if (tp && !tp.used) { tp.used = tp.rope = true; act.rope(true) } }, 170) });
addEventListener('pointermove', e => {
  if (!tp || e.pointerId !== tp.pid) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y, ax = Math.abs(dx), ay = Math.abs(dy); if (Math.max(ax, ay) < tp.need) return;
  if (tp.rope) { if (ax > 40 && ax > ay) { act.side(Math.sign(dx)); tp.x = e.clientX; tp.y = e.clientY } return }
  tp.used = true; clearTimeout(tp.id); ax > ay ? act.side(Math.sign(dx)) : dy < 0 ? act.up() : act.down(); tp.x = e.clientX; tp.y = e.clientY; tp.need = 64; // parmağı kaldırmadan yeni hareket
});
const pend = e => { if (!tp || e.pointerId !== tp.pid) return; clearTimeout(tp.id); if (tp.rope) act.rope(false); tp = null }; addEventListener('pointerup', pend); addEventListener('pointercancel', pend);
const rb = $('ropeBtn'); rb.addEventListener('pointerdown', e => { e.preventDefault(); rb.setPointerCapture(e.pointerId); rb.classList.add('on'); act.rope(true) }); for (const n of ['pointerup', 'pointercancel']) rb.addEventListener(n, () => { rb.classList.remove('on'); act.rope(false) });
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'run' && !S.dead) togglePause(); AC?.suspend() } else if (AC) AC.resume() }); addEventListener('pointerup', () => { if (AC && AC.state !== 'running' && !document.hidden) AC.resume() });
addEventListener('blur', () => { spaceHeld = false; if (state === 'run' && !S.dead) togglePause() });
function togglePause() { if (setOpen) return; if (state === 'run' && !S.dead) { state = 'pause'; $('pause').hidden = false } else if (state === 'pause') { state = 'run'; $('pause').hidden = true; spaceHeld = false; if (S.sw) release() } }
function mute() { muted = !muted; store.set('mute', muted ? 1 : 0); levels(); if (setOpen) showSet(); say(muted ? 'Ses kapalı' : 'Ses açık', .8) }
function menu() { reset(); state = 'menu'; for (const i of ['over', 'pause']) $(i).hidden = true; $('start').hidden = false; $('hud').hidden = $('ropes').hidden = $('pauseBtn').hidden = $('ropeBtn').hidden = true; msgT = .01 }
function start() { audio(); reset(); state = 'run'; spaceHeld = false; stepN = 0; for (const i of ['start', 'over', 'pause']) $(i).hidden = true; $('hud').hidden = $('ropes').hidden = $('pauseBtn').hidden = false; $('ropeBtn').hidden = !TOUCH; document.activeElement?.blur?.(); $('bestH').textContent = best ? 'en iyi puan ' + best.toLocaleString('tr') : 'mesafe'; $('ropes').innerHTML = 'İp ' + '<i></i>'.repeat(H.max || 3) }
$('play').onclick = $('again').onclick = start; $('resume').onclick = togglePause; $('menu').onclick = menu;
if (TOUCH) $('keys').innerHTML = [['← →', 'şerit'], ['↑', 'zıpla'], ['↓', 'kay'], ['İP', 'basılı tut']].map(([k, t]) => `<span><kbd>${k}</kbd>${t}</span>`).join('');

// ---------- SİMÜLASYON ----------
Object.assign(NAMES, { barrier: 'Bariyere takıldın', low: 'Kafayı çarptın', fly: 'Uçan araba üstüne indi', ramp: 'Rampaya çarptın', fire: 'Alevlere yakalandın' });
function smash(o) { burst(o.x, 1.2, o.d0 + 1, ['#fff', '#ffcb1f', '#d8322a', '#8f99a3'], 22, 9); drop(o); obs.splice(obs.indexOf(o), 1); sfx.crash(); S.shake = .3 }
function die(why) { S.dead = .001; S.why = why; S.sw = null; S.shake = .5; sfx.crash() }
const LINK = 'https://wearedart.co/crossingthebridge/';
function share(m, sc) { // WhatsApp mesajı
  const t = `🌉 Crossing the Bridge\nPuanım: ${sc.toLocaleString('tr')} (${m.toLocaleString('tr')} m, ${S.simit} toplanan)\n${H.name} ile son durak: ${ST(S.d).bridge}, ${ST(S.d).city}\nBeni geçebilir misin?\n${LINK}`; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(t);
}
function finish() {
  state = 'over'; const m = Math.floor(S.d - D0), sc = m + S.simit * 10, nb = sc > best; if (nb) { best = sc; store.set('best', sc) }
  $('why').textContent = nb ? S.why + ' ama rekor kırdın!' : S.why + '!'; $('oM').textContent = m.toLocaleString('tr') + ' m'; $('oS').textContent = S.simit; $('oW').textContent = ST(S.d).bridge + ' · ' + H.name; $('oP').textContent = sc.toLocaleString('tr'); $('oB').textContent = best.toLocaleString('tr'); $('over').hidden = false; $('hud').hidden = $('ropes').hidden = $('pauseBtn').hidden = $('ropeBtn').hidden = true; share(m, sc); $('pow').textContent = '';
}
const TIPS = [[14, 46, TOUCH ? 'Sağa ya da sola kaydır' : 'A / D ile şerit değiştir'], [80, 104, TOUCH ? 'Yukarı kaydır: zıpla' : 'W ile zıpla'], [126, 150, TOUCH ? 'Aşağı kaydır: kay' : 'S ile altından kay'], [174, 204, TOUCH ? 'İP düğmesini basılı tut' : 'SPACE basılı tut: ip at']];
function step(dt) {
  if (S.dead) {
    S.dead += dt; if (S.fall) { S.vy -= CFG.g * dt; if (S.y > SEA) { S.y += S.vy * dt; S.d += S.v * .4 * dt; if (S.y <= SEA) burst(S.x, SEA + 1, S.d, ['#fff', '#cfeef5'], 40, 14) } } else { S.d -= Math.max(0, 7 - S.dead * 12) * dt; S.vy -= CFG.g * dt; S.y = Math.max(S.ground > -9 ? Math.min(S.ground, S.y) : 0, S.y + S.vy * dt) }
    if (S.dead > (S.fall ? 1.5 : 1.1) && state === 'run') finish(); return;
  }
  for (const k of ['tea', 'mag', 'inv', 'stumble', 'side', 'comboT', 'jbuf']) S[k] = Math.max(0, S[k] - dt); if (!S.comboT) S.combo = 0;
  S.ropes = Math.min(H.max || 3, S.ropes + dt / CFG.ropeRefill);
  S.v = lerp(S.v, CFG.v0 + (CFG.vMax - CFG.v0) * (1 - Math.exp(-S.d / CFG.vRamp)), dt * 2); S.bonus *= Math.exp(-dt * (S.air ? .25 : 2.2));
  const pd = S.d, tip = TIPS.find(t => S.d - D0 > t[0] && S.d - D0 < t[1]); if (tip && SET.tips) say(tip[2], .15);
  kongStep(dt); gullStep(dt); windStep(dt); S.gust = Math.max(0, S.gust - dt); S.ev = S.ev.filter(e => S.d < e.d || (S.carry?.t > 0 || e.fn(), false));
  // yaklaşan boşluk/otobüs duvarında ipsiz bırakma
  if (S.ropes < 1 && (gaps.some(g => g[1] - g[0] > 12 && g[0] > S.d && g[0] < S.d + 35) || obs.filter(o => o.y1 > 3 && o.d0 > S.d && o.d0 < S.d + 35).length > 2)) S.ropes = 1;
  if (local(S.d) > P - 72) { if (S.sw) release(); if (S.carry) { S.carry = null; S.air = 1; S.float = false; S.inv = 1.5 } if (S.y > 7) S.vy = Math.min(S.vy, -9) }
  if (S.carry?.t > 0) { S.d += (S.v + 9) * dt; S.y = lerp(S.y, 11.5 + Math.sin(S.carry.t * 5) * .4, 1 - Math.exp(-dt * 3.2)); S.vy = 0; S.air = 1 }
  else if (S.sw) {
    const w = S.sw; w.t += dt; const L = Math.max(CFG.ropeLen, w.ay - 12); w.L = lerp(w.L, L, 1 - Math.exp(-dt * 7)); w.V = lerp(w.V, (S.v + 1) * CFG.swingBoost - Math.sin(w.th) * 3, dt * 4);
    w.th += w.V / w.L * dt; S.d = Math.max(S.d + S.v * .5 * dt, w.ad + w.L * Math.sin(w.th)); S.y = w.ay - w.L * Math.cos(w.th); S.vy = 0; if (w.th > CFG.thetaMax) release();
  } else {
    S.d += (S.v + S.bonus + (S.tea ? 9 : 0)) * dt; S.vy -= (S.float ? CFG.airG : CFG.g) * dt; S.y += S.vy * dt;
  }
  const px = S.x; S.x = lerp(S.x, X(S.lane), 1 - Math.exp(-dt * 13)); S.vx = (S.x - px) / dt; S.slide = S.air && S.vy > 0 ? 0 : Math.max(0, S.slide - (S.air ? 0 : dt));
  // çarpışma
  const h = S.slide ? .85 : 1.75; let gr = hole(S.d, S.x) || S.y < -.7 ? -99 : 0;
  for (let i = obs.length; i--;) {
    const o = obs[i];
    if (o.vel && S.d > (o.trig ?? o.d0 - 62)) { const q = o.vel * dt; o.d0 -= q; o.d1 -= q; o.m.position.z += q;
      if (o.tx !== undefined && (o.d0 - S.d) / (S.v + o.vel) < 1.75) { const dx = o.tx - o.x; o.x += clamp(dx, -9 * dt, 9 * dt); o.m.rotation.y = Math.PI + clamp(dx, -1, 1) * .35 } if (o.tx !== undefined) o.m.position.x = o.x;
      if (o.fly) { const f = o.fly, u = (f.R - (o.d0 + o.d1) / 2) / f.A, y = u > 0 && u < 1 ? .9 * (1 - u) + 4 * u * (1 - u) * f.peak * .86 : u <= 0 && u > -.13 ? (u + .13) / .13 * .9 : 0; if (o.y0 > .1 && !y) { burst(o.x, .3, o.d0, ['#ffcb1f', '#fff', '#ff7a1f'], 14, 7); sfx.land() } o.y0 = y; o.y1 = y + f.h; o.m.position.y = y; o.m.rotation.x = y ? -(1 - 2 * u) * .32 * (f.peak > 3 ? 1.5 : 1) : 0 }
      if (o.hop) o.m.position.y = Math.abs(Math.sin(clock * 6 + o.x)) * .9; if (o.on && !o.horn && o.d0 - S.d < 34) { o.horn = 1; if (Math.random() < .6) sfx.horn() } }
    if (S.carry?.t > 0 && S.d < o.d1 + 14) { if (o.kind === 'gull') flap(o.m, clock); continue }
    if (o.kind === 'gull') flap(o.m, clock + o.x);
    if (S.d > o.d1 + 14) { drop(o); obs.splice(i, 1); continue }
    if (S.d < o.d0 - .35 || pd > o.d1 + .35 || Math.abs(S.x - o.x) > o.w + .34) continue;
    if (o.top && S.y >= o.y1 - .7) { gr = Math.max(gr, o.y1); continue }
    if (S.y > o.y1 || S.y + h < o.y0 || S.inv) continue;
    if (o.kind === 'gull') { const n = Math.min(10, S.simit); S.simit -= n; drop(o); obs.splice(i, 1); burst(o.x, 6, o.d0, ['#fff', '#dfe5ea'], 14); sfx.gull(); say(n ? `Martı ${n} simit kaptı!` : 'Martı!', 1.2); continue }
    if (S.tea) { smash(o); continue }
    if (pd > o.d0 + .5 && o.top) { // yandan sürtme: bir kez affedilir
      if (S.side) continue; S.side = .4; S.lane = S.prev; sfx.crash(); S.shake = .2; if (S.stumble && !S.shield) { S.stumble = 0; if (S.life) { S.life = 0; S.inv = 1.4; say('Yedek can gitti!', 1.2); continue } return die(NAMES[o.kind] || 'Arabaya çarptın') } S.stumble = 4; say('Dikkat!', .7); continue
    }
    if (S.life && !S.shield) { S.life = 0; S.inv = 1.4; smash(o); say('Mırnav dört ayak üstüne düştü!', 1.3); continue }
    if (S.shield) { S.shield = 0; S.inv = 1; smash(o); say('Nazar değdi, boncuk kırıldı', 1.3); continue }
    return die(NAMES[o.kind] || 'Arabaya çarptın');
  }
  S.ground = gr;
  if (S.y <= gr) { if (S.air && S.vy < -8) burst(S.x, gr, S.d, ['#d9d4c8'], 5, 3); S.y = gr; S.vy = 0; if (!S.sw) S.air = 0; S.float = false } else if (S.y > gr + .05) S.air = 1;
  if (!S.air) S.hops = 0;
  if (S.jbuf && (!S.air || H.jumps && S.hops < 1 && !S.sw && !(S.carry?.t > 0) && S.y > .4)) { if (S.air) { S.hops = 1; burst(S.x, S.y, S.d, ['#fff', '#a98ad0', C.hardal], 10, 4); S.float = false } S.vy = CFG.jump; S.air = 1; S.slide = 0; S.jbuf = 0; sfx.jump() }
  if (S.y < -13) { S.fall = true; return die('Suya düştün') }
  // toplama
  for (let i = coins.length; i--;) {
    const c = coins[i]; if (c.d < S.d - 8) { coins.splice(i, 1); continue } if (c.d > S.d + 20) continue; const dx = S.x - c.x, dy = S.y + .9 - c.y, dd = S.d - c.d;
    if (S.mag && Math.abs(dd) < 13) { const k = 1 - Math.exp(-dt * 11); c.x += dx * k; c.y += dy * k; c.d += (dd + S.v * dt * 3) * k }
    if (Math.abs(dx) < 1.1 && Math.abs(dy) < 1.4 && Math.abs(dd) < 1.1) { coins.splice(i, 1); S.simit += (S.tea ? 2 : 1) * (H.mul || 1); burst(c.x, c.y, c.d, ['#fff1c4', C.hardal], 3, 3); sfx.simit() }
  }
  for (let i = items.length; i--;) { const o = items[i]; if (o.d < S.d - 8) { drop(o); items.splice(i, 1) } else if (Math.abs(o.d - S.d) < 1.4 && Math.abs(o.x - S.x) < 1.4 && Math.abs(o.y - S.y - .9) < 1.8) { drop(o); items.splice(i, 1); sfx.power(); if (o.k === 'tea') { S.tea = CFG.tea; say('Çay molası: durdurulamazsın') } if (o.k === 'nazar') { S.shield = 1; say('Nazar boncuğu: bir kaza bedava') } if (o.k === 'magnet') { S.mag = CFG.magnet * (H.mag || 1); say('Mıknatıs!') } } }
  gaps = gaps.filter(g => g[1] > S.d - 30);
  const sg = Math.floor(S.d / P); if (sg > S.seg) { S.seg = sg; S.simit += 25; say(ST(S.d).city + '! +25', 2.8); sfx.power() }
  spawn();
}

// ---------- GÖRÜNTÜ ----------
const V1 = new T.Vector3(), V2 = new T.Vector3(), look = new T.Vector3(0, 2, -10);
const set = (l, a, b, z = 0) => { l.a.rotation.set(a, 0, z); l.b.rotation.x = b };
function pose(dt) {
  const { body, torso, aL, aR, lL, lR, chain: scarf } = rig;
  S.phase += dt * (6 + S.v * .42); const p = S.phase, s = Math.sin(p), c = Math.cos(p), k = 1 - Math.exp(-dt * 16); let rx = -.16, by = Math.abs(c) * .08, bz = 0;
  if (S.dead) { rx = S.fall ? S.dead * 5 : Math.min(1.45, S.dead * 6); set(aL, -2.4, -.3, -.5); set(aR, -2.4, -.3, .5); set(lL, .5, -.6); set(lR, -.3, -.4); by = 0 }
  else if (state === 'menu') { const q = Math.sin(clock * 2.2); rx = 0; by = Math.abs(q) * .02; set(aL, .1, .15, -.22); set(aR, 0, 0, 2.45 + Math.sin(clock * 7) * .28); set(lL, 0, 0); set(lR, 0, 0); torso.rotation.y = 0 }
  else if (S.carry?.t > 0) { rx = -.2; set(aL, 2.9, .1, -.25); set(aR, 2.9, .1, .25); set(lL, .6 + s * .5, -.9); set(lR, .3 - s * .5, -.7); by = 0 }
  else if (S.sw) { const r = S.sw.ax > 0, t = S.sw.th; rx = t * .75; set(r ? aR : aL, 2.95 - t * .5, 0, r ? .12 : -.12); set(r ? aL : aR, -.7, .4, r ? -.5 : .5); set(lL, -.35 + t * .9, -.5); set(lR, .55 + t * .6, -1.1); by = 0 }
  else if (S.slide && !S.air) { rx = 1.2; by = .06; set(aL, -.6, .3, -.7); set(aR, -.6, .3, .7); set(lL, .25, -.1); set(lR, .55, -.9) }
  else if (S.air) { rx = S.float ? -.35 - clamp(S.vy, -12, 0) * -.03 : -.1; set(aL, S.vy > 0 ? 2.4 : 1.2, .5, -.7); set(aR, S.vy > 0 ? 2.2 : 1.4, .5, .7); set(lL, 1.1, -1.5); set(lR, -.25, -.8); by = 0 }
  else { set(aL, -s * .95, 1.15, -.1); set(aR, s * .95, 1.15, .1); set(lL, s * 1.05, -.35 - Math.max(0, -c) * 1.25); set(lR, -s * 1.05, -.35 - Math.max(0, c) * 1.25); torso.rotation.y = s * .14 }
  body.rotation.x = lerp(body.rotation.x, rx, k); body.position.y = lerp(body.position.y, by, k); body.rotation.z = lerp(body.rotation.z, clamp(-(S.vx || 0) * .028, -.45, .45), k); body.rotation.y = lerp(body.rotation.y, clamp(-(S.vx || 0) * .03, -.5, .5), k);
  rig.head.rotation.x = S.sw || S.air ? .12 : -.06 + Math.abs(c) * .06; rig.head.rotation.z = Math.sin(p) * .04;
  scarf.forEach((g, i) => { g.rotation.x = (rig.tail ? (i ? -.22 : .3) : i ? 0 : -.2) + Math.sin(clock * 13 - i * .9) * .16 + clamp(S.vy, -14, 14) * .012; g.rotation.y = Math.sin(clock * 8 - i * .7) * .12 + (S.wind ? S.wind.dir * .28 : 0) });
  hero.position.set(S.x, S.y, -S.d); hero.visible = !(S.inv && Math.sin(clock * 40) > .3); bubble.visible = !!S.shield || S.tea > 0; bubble.material.color.set(S.tea ? '#ff9a3c' : '#5cc8ff');
  blob.visible = S.ground > -9 && !S.fall; blob.position.set(S.x, S.ground + .03, -S.d); blob.scale.setScalar(clamp(1.2 - (S.y - S.ground) * .06, .35, 1.2));
  rig.g.rotation.y = state === 'menu' ? Math.PI - .25 + Math.sin(clock * .7) * .25 : 0;
  if (rope.visible = hook.visible = !!S.sw) { const w = S.sw; hero.updateMatrixWorld(true); (w.ax > 0 ? aR : aL).b.localToWorld(V1.set(0, -.18, 0)); V2.set(w.ax, w.ay, -w.ad); hook.position.copy(V2); const L = V1.distanceTo(V2), g = Math.min(1, w.t / .07); rope.scale.set(1, L * g, 1); V2.sub(V1).normalize(); rope.quaternion.setFromUnitVectors(UP, V2); rope.position.copy(V1).addScaledVector(V2, L * g / 2) }
}
function draw(dt) {
  clock += dt; U.t.value = clock; pose(dt); mood(S.d, dt);
  const b = Math.floor((S.d - 15) / TL); let a = 0, q = 0, sl = 0;
  for (let i = 0; i < NT; i++) { const d = (b + i) * TL; _m.makeTranslation(0, 0, -d); if (!gaps.some(g => g[0] < d + 5 && g[1] > d - 5)) { roads.setMatrixAt(a, _m); tiles.setMatrixAt(a++, _m); continue } holes.setMatrixAt(q++, _m);
    for (let j = 0; j < 4; j++) for (let l = -1; l < 2; l++) { const e = d - 3.75 + j * 2.5; if (!hole(e, X(l)) && sl < 360) slabs.setMatrixAt(sl++, _m.makeTranslation(l * 3.6, 0, -e)) } }
  for (let i = deb.length; i--;) { const o = deb[i]; o.vy -= 26 * dt; o.y += o.vy * dt; o.a += o.w * dt; if (o.y < SEA) { burst(o.x, SEA + .5, o.d, ['#fff', '#cfeef5'], 4, 9); deb.splice(i, 1); continue } if (sl < 500) slabs.setMatrixAt(sl++, _m.compose(_v.set(o.x, o.y, -o.d), _q.setFromEuler(_e.set(o.a, 0, o.a * .7)), _s.set(1, 1, 1))) }
  slabs.count = sl; slabs.instanceMatrix.needsUpdate = true; drawKong(dt); drawGull(dt); drawFire(); tiles.count = roads.count = a; roads.instanceMatrix.needsUpdate = true; holes.count = q; tiles.instanceMatrix.needsUpdate = holes.instanceMatrix.needsUpdate = true;
  const ry = clock * 3.2, cnt = {}; for (const k in loots) cnt[k] = 0;
  for (const o of coins) { if (o.d > S.d + 230) continue; const k = o.k ??= ST(o.d).loot; if (cnt[k] < NS) loots[k].setMatrixAt(cnt[k]++, _m.compose(_v.set(o.x, o.y + Math.sin(clock * 4 + o.d) * .07, -o.d), _q.setFromEuler(_e.set(0, ry + o.d * .12, 0)), _s.set(1.1, 1.1, 1.1))) }
  for (const k in loots) { loots[k].count = cnt[k]; loots[k].instanceMatrix.needsUpdate = true }
  for (const o of items) { o.m.position.set(o.x, o.y + Math.sin(clock * 3) * .15, -o.d); o.m.rotation.y = clock * 2 }
  for (let i = pt.length; i--;) { const o = pt[i]; o.l -= dt; if (o.l <= 0) { pt.splice(i, 1); continue } o.vy -= (o.g ?? 20) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.d += o.vd * dt } pt.forEach((o, i) => { parts.setMatrixAt(i, _m.compose(_v.set(o.x, o.y, -o.d), _q.identity(), _s.setScalar(Math.min(1.4, o.l * 3)))); parts.setColorAt(i, _c.set(o.c)) }); parts.count = pt.length; parts.instanceMatrix.needsUpdate = true; if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
  flock.forEach(g => { const [x, y, z, o] = g.o; g.position.set(x + Math.sin(clock * .5 + o) * 8, y + Math.sin(clock * .8 + o) * 2, -(S.d + z + Math.sin(clock * .3 + o * 2) * 18)); g.rotation.set(0, Math.PI + Math.cos(clock * .5 + o) * .7, Math.cos(clock * .5 + o) * .3); flap(g, clock * .7 + o) });
  for (const s of shown.ships) { s.m.position.x += s.v * dt; if (Math.abs(s.m.position.x) > 420) s.m.position.x = -Math.sign(s.v) * 420; s.m.rotation.z = Math.sin(clock + s.v) * .02 }
  if (state === 'run' && Math.random() < dt / 16) pick([sfx.ferry, sfx.gull])();
  world.position.z = -S.d; sun.position.set(state === 'menu' ? -14 : -22, 34, -S.d + (state === 'menu' ? 14 : -12)); sun.target.position.set(0, 0, -S.d - 16);
  // kamera
  if (state === 'menu') { const nar = innerWidth < innerHeight * 1.1, sw = Math.sin(clock * .3) * .2; cam.fov = nar ? 60 : 50; cam.position.set(nar ? .3 + sw : -3.2 + sw, nar ? 2.2 : 1.75, -S.d + (nar ? 6.6 : 4.6)); look.set(nar ? 0 : -2.05, nar ? .9 : 1.5, -S.d - 12) }
  else {
    const k = 1 - Math.exp(-dt * 8), fly = S.sw || S.float || S.carry?.t > 0 ? 1 : 0; S.cy = lerp(S.cy ?? 3, Math.max(S.fall ? 3 : -4, S.y) * (fly ? .86 : .75) + 3.9, k); S.cx = lerp(S.cx ?? 0, S.x * .72, k); S.cz = lerp(S.cz ?? 7, fly ? 8.6 : 7, 1 - Math.exp(-dt * 3)); S.shake = Math.max(0, (S.shake || 0) - dt); const q = !SET.shake ? 0 : S.shake * .7;
    cam.position.set(S.cx + rnd(-q, q), S.cy + rnd(-q, q), -S.d + S.cz * (innerWidth < innerHeight ? 1.3 : 1)); look.set(S.cx * .9, S.cy - 2.1, -S.d - 9); if (S.fall) look.set(S.x, S.y, -S.d);
    cam.fov = lerp(cam.fov, (innerWidth < innerHeight ? 70 : 60) + (S.v - 17) * .5 + (fly || S.tea ? 9 : 0), 1 - Math.exp(-dt * 4)); S.roll = lerp(S.roll || 0, S.sw && SET.shake ? S.sw.th * .09 * Math.sign(S.sw.ax) : 0, k)
  }
  cam.lookAt(look); if (state !== 'menu') cam.rotateZ(S.roll || 0); cam.updateProjectionMatrix(); paint(scene, cam);
}
let hudKey = '';
function hud(dt) {
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on'); if (state !== 'run') return;
  const m = Math.floor(S.d - D0), k = [m, S.simit, Math.ceil(S.tea), Math.ceil(S.mag), S.shield, S.life, S.ropes.toFixed(1)].join(); if (k === hudKey) return; hudKey = k;
  $('m').textContent = m.toLocaleString('tr') + ' m'; $('s').textContent = S.simit; $('dot').style.left = clamp((S.d - stageNo(S.d) * P) / P, 0, 1) * 100 + '%'; const n = stageNo(S.d); $('from').textContent = ST(S.d).bridge; $('to').textContent = STAGES[(startStage + n + 1) % STAGES.length].city; $('lootN').textContent = ST(S.d).lootName;
  document.querySelectorAll('#ropes i').forEach((i, n) => i.style.setProperty('--f', clamp(S.ropes - n, 0, 1)));
  $('pow').innerHTML = [S.tea && `Çay ${Math.ceil(S.tea)} sn`, S.mag && `Mıknatıs ${Math.ceil(S.mag)} sn`, S.shield && 'Nazar boncuğu', S.life && 'Yedek can'].filter(Boolean).map(t => `<div>${t}</div>`).join('');
}
let last = 0, slow = .016;
function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; slow = lerp(slow, dt, .02); if (slow > .026 && sun.castShadow && clock > 4) { sun.castShadow = false; slow = .016 } if (window.CTB?.hold) return; tick(dt) }
function tick(dt) { if (state === 'run') { const n = Math.ceil(dt / .009); for (let i = 0; i < n && state === 'run'; i++) step(dt / n); } if (state === 'run' || setOpen) music(); if (state !== 'pause') draw(dt); hud(dt) }
// ---------- MENÜ: kahraman ve köprü kartları ----------
let heroI = clamp(+store.get('hero') || 0, 0, HEROES.length - 1); startStage = clamp(+store.get('stage') || 0, 0, STAGES.length - 1);
function mark() { document.querySelectorAll('#heroes button').forEach((b, i) => b.setAttribute('aria-pressed', i === heroI)); document.querySelectorAll('#stages button').forEach((b, i) => b.setAttribute('aria-pressed', i === startStage)); $('perk').textContent = HEROES[heroI].name + ': ' + HEROES[heroI].perk; $('where').textContent = STAGES[startStage].bridge + ', ' + STAGES[startStage].city; for (const [q, i] of [['heroes', heroI], ['stages', startStage]]) { const b = $(q).children[i]; if (b) $(q).scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }) } }
function chooseHero(s, abs) { heroI = abs ? s : (heroI + s + HEROES.length) % HEROES.length; setHero(heroI); store.set('hero', heroI); mark() }
function chooseStage(s, abs) { startStage = abs ? s : (startStage + s + STAGES.length) % STAGES.length; store.set('stage', startStage); tunFor = -1; reset(); mark() }
function shoot(w, h) { paint(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(R.domElement, 0, 0, w, h); return c.toDataURL('image/png') }
async function boot() {
  const step = async (i, t) => { $('load').textContent = t; $('loadbar').style.width = i * 100 + '%'; await new Promise(r => setTimeout(r)) };
  for (let i = 0; i < STAGES.length; i++) { await step(i / 8, STAGES[i].bridge + ' kuruluyor'); build(STAGES[i]) }
  await step(.85, 'Kahramanlar ısınıyor'); const keep = startStage; reset(); res(112, 70); const pics = [], heads = []; hero.visible = blob.visible = false; for (const g of flock) g.visible = false; obs.forEach(o => o.m.visible = false);
  for (startStage = 0; startStage < STAGES.length; startStage++) { tunFor = -1; mood(780, 0, true); world.position.z = -780; const ld = STAGES[startStage].id === 'londra'; cam.aspect = 1.6; cam.fov = 58; cam.position.set(ld ? 62 : 58, ld ? 34 : 14, ld ? -370 : -800); cam.lookAt(ld ? -14 : -14, ld ? 14 : 17, ld ? -640 : -1010); cam.updateProjectionMatrix(); sun.position.set(-22, 34, -240); pics.push(shoot(112, 70)) }
  res(70, 77); const hs = new T.Scene(); hs.add(new T.HemisphereLight('#fff6ea', '#d9b9aa', .8)); const hl = new T.DirectionalLight('#fff0d6', .6); hl.position.set(2, 3, 4); hs.add(hl); const hc = new T.PerspectiveCamera(28, 200 / 220, .1, 20); hc.position.set(.7, 1.45, -3.5); hc.lookAt(0, 1.3, 0);
  for (const h of HEROES) { hs.background = new T.Color(h.col).lerp(_c.set('#fff'), .45); hs.add(h.rig.g); paint(hs, hc); const c = document.createElement('canvas'); c.width = 70; c.height = 77; c.getContext('2d').drawImage(R.domElement, 0, 0); heads.push(c.toDataURL('image/png')); hs.remove(h.rig.g) }
  startStage = keep; tunFor = -1; for (const g of flock) g.visible = true; setHero(heroI); reset();
  const card = (box, list, pics, nm, f) => list.forEach((o, i) => { const b = document.createElement('button'), m = new Image(), s = document.createElement('span'); m.src = pics[i]; m.alt = ''; s.textContent = nm(o); b.type = 'button'; b.append(m, s); b.onclick = () => { f(i, true); b.blur() }; box.append(b) });
  card($('heroes'), HEROES, heads, h => h.name, chooseHero); card($('stages'), STAGES, pics, s => s.city, chooseStage); mark(); $('loading').hidden = true; $('start').hidden = false; requestAnimationFrame(frame);
}
window.CTB = { get S() { return S }, get state() { return state }, get obs() { return obs }, get gaps() { return gaps }, get K() { return K }, act, HEROES, STAGES, chooseHero, chooseStage, step, draw, tick, start, CFG, R };
Promise.race([document.fonts ? document.fonts.load('400 40px "Jersey 10"', 'aşğıİĞŞçöü') : 0, new Promise(r => setTimeout(r, 1500))]).then(boot, boot);
