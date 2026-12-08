/* SANCAK — Krallar Savaşı. Tarayıcıda, eşler arası (PeerJS) özel oda; odayı kuranın tarayıcısı sunucudur. */
'use strict';

// ───────────────────────── Sabitler ─────────────────────────
const W = 3600, H = 3600, TICK = 1 / 20, SNAP_EVERY = 3 /* tick */, ST_EVERY = 5, MAXP = 6, CAP = 60;
const COLORS = ['#d9473b', '#3f7fd9', '#3fae4f', '#e6b927', '#9b59d0', '#e07a2e'];
const NEUTRAL = 7;
const K_UNIT = 0, K_KING = 1, K_BLD = 2, K_ARROW = 3;
// birim tipleri: 0 piyade, 1 okçu, 2 şövalye, 3 kral
const UT = [
  { n: 'Piyade', hp: 60, dmg: 10, rng: 6, cd: 0.8, spd: 150, r: 8, aggro: 150 },
  { n: 'Okçu', hp: 36, dmg: 8, rng: 165, cd: 1.2, spd: 145, r: 7, aggro: 200 },
  { n: 'Şövalye', hp: 130, dmg: 17, rng: 8, cd: 1.0, spd: 195, r: 10, aggro: 170 },
  { n: 'Kral', hp: 420, dmg: 14, rng: 8, cd: 0.9, spd: 175, r: 14, aggro: 0 },
];
// saldıran → savunan çarpanı (şövalye okçuyu, okçu piyadeyi, piyade şövalyeyi ezer)
const BONUS = [[1, 1, 1.4, 1], [1.4, 1, 1, 1], [1, 1.6, 1, 1], [1, 1, 1, 1]];
const BT = [
  { n: 'Kışla', cost: 80, hp: 320, unit: 0, every: 6, r: 30 },
  { n: 'Okçu Evi', cost: 100, hp: 280, unit: 1, every: 8, r: 28 },
  { n: 'Ahır', cost: 170, hp: 360, unit: 2, every: 11, r: 32 },
  { n: 'Kule', cost: 120, hp: 450, tower: true, r: 24, rng: 230, dmg: 14, cd: 1.0 },
];
const MAX_BLD = 14;
const BOT_NAMES = ['Ser Hakan', 'Kont Ömer', 'Baron Selim', 'Dük Kerem', 'Leydi Nil', 'Ser Arda'];

// ───────────────────────── Yardımcılar ─────────────────────────
const $ = (id) => document.getElementById(id);
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ───────────────────────── Harita ─────────────────────────
function genMap(seed) {
  const R = mulberry32(seed);
  const mines = [];
  let guard = 0;
  while (mines.length < 16 && guard++ < 5000) {
    const m = { x: 250 + R() * (W - 500), y: 250 + R() * (H - 500) };
    if (mines.every((o) => dist2(o, m) > 480 * 480)) mines.push(m);
  }
  const spawns = [];
  for (let i = 0; i < MAXP; i++) { const a = i / MAXP * Math.PI * 2 + 0.4; spawns.push({ x: W / 2 + Math.cos(a) * 1350, y: H / 2 + Math.sin(a) * 1350 }); }
  const trees = [], rocks = [], flowers = [];
  for (let c = 0; c < 70; c++) {
    const cx = R() * W, cy = R() * H;
    if (mines.some((m) => (m.x - cx) ** 2 + (m.y - cy) ** 2 < 260 * 260) || spawns.some((s) => (s.x - cx) ** 2 + (s.y - cy) ** 2 < 300 * 300)) continue;
    const n = 3 + Math.floor(R() * 9);
    for (let i = 0; i < n; i++) trees.push({ x: cx + (R() - 0.5) * 260, y: cy + (R() - 0.5) * 260, s: 0.75 + R() * 0.6, v: R() });
  }
  for (let i = 0; i < 120; i++) rocks.push({ x: R() * W, y: R() * H, s: 0.5 + R() * 0.9 });
  for (let i = 0; i < 400; i++) flowers.push({ x: R() * W, y: R() * H, c: ['#f2e9c9', '#e6c84a', '#d86a8a', '#b8a2e0'][Math.floor(R() * 4)] });
  trees.sort((a, b) => a.y - b.y);
  return { mines, spawns, trees, rocks, flowers };
}

// ───────────────────────── Simülasyon (yalnızca oda sahibinde) ─────────────────────────
class Sim {
  constructor(seed, roster, dur) {
    this.seed = seed; this.t = 0; this.dur = dur; this.over = false;
    this.map = genMap(seed);
    this.mines = this.map.mines.map((m) => ({ x: m.x, y: m.y, owner: -1, prog: 0, cap: -1 }));
    this.ents = new Map(); this.nid = 1; this.feed = []; this.tickN = 0;
    this.players = roster.map((p, i) => ({ idx: i, name: p.name, color: COLORS[i], bot: !!p.bot, gold: 150, score: 0, alive: false, left: false,
      respawnAt: 0, king: 0, tx: 0, ty: 0, army: 0, bld: 0, mines: 0, ai: { t: 0, plan: 0 } }));
    this.players.forEach((p) => this.spawnKing(p, this.map.spawns[p.idx]));
  }
  add(e) { e.id = this.nid++; if (this.nid > 65000) this.nid = 1; e.px = e.x; e.py = e.y; this.ents.set(e.id, e); return e; }
  say(txt) { this.feed.push(txt); }
  spawnKing(p, at) {
    let pos = at;
    if (!pos) {
      const mine = [...this.ents.values()].filter((e) => e.k === K_BLD && e.owner === p.idx);
      if (mine.length) { const b = mine[Math.floor(Math.random() * mine.length)]; pos = { x: b.x + 60, y: b.y + 40 }; }
      else pos = { x: 300 + Math.random() * (W - 600), y: 300 + Math.random() * (H - 600) };
    }
    const k = this.add({ k: K_KING, type: 3, owner: p.idx, x: pos.x, y: pos.y, hp: UT[3].hp, mhp: UT[3].hp, cd: 0, tgt: 0, rt: 0 });
    p.king = k.id; p.alive = true; p.tx = pos.x; p.ty = pos.y;
    // başlangıç muhafızları
    for (let i = 0; i < 3; i++) this.add({ k: K_UNIT, type: 0, owner: p.idx, x: pos.x + (Math.random() - 0.5) * 40, y: pos.y + (Math.random() - 0.5) * 40, hp: UT[0].hp, mhp: UT[0].hp, cd: 0, tgt: 0, rt: Math.random() * 0.3 });
  }
  build(pi, kind) {
    const p = this.players[pi]; if (!p || !p.alive || this.over) return;
    const bt = BT[kind]; if (!bt || p.gold < bt.cost || p.bld >= MAX_BLD) return;
    const k = this.ents.get(p.king); if (!k) return;
    const pos = { x: clamp(k.x, 60, W - 60), y: clamp(k.y + 10, 60, H - 60) };
    for (const e of this.ents.values()) if (e.k === K_BLD && dist2(e, pos) < 75 * 75) return;
    for (const m of this.mines) if (dist2(m, pos) < 70 * 70) return;
    p.gold -= bt.cost; p.bld++;
    this.add({ k: K_BLD, type: kind, owner: pi, x: pos.x, y: pos.y, hp: bt.hp, mhp: bt.hp, timer: bt.every ? bt.every * 0.5 : 0, cd: 0 });
  }
  input(pi, x, y) { const p = this.players[pi]; if (p) { p.tx = clamp(x, 20, W - 20); p.ty = clamp(y, 20, H - 20); } }
  leave(pi) {
    const p = this.players[pi]; if (!p || p.left) return;
    p.left = true; p.alive = false;
    for (const e of [...this.ents.values()]) if (e.owner === pi) this.ents.delete(e.id);
    for (const m of this.mines) if (m.owner === pi) m.owner = -1;
    this.say(`<b>${esc(p.name)}</b> savaştan ayrıldı`);
  }

  grid() {
    const g = new Map();
    for (const e of this.ents.values()) {
      if (e.k === K_ARROW) continue;
      const key = (e.x / 120 | 0) + (e.y / 120 | 0) * 64;
      let a = g.get(key); if (!a) g.set(key, a = []); a.push(e);
    }
    this.g = g;
  }
  near(x, y, r, fn) {
    const x0 = (x - r) / 120 | 0, x1 = (x + r) / 120 | 0, y0 = (y - r) / 120 | 0, y1 = (y + r) / 120 | 0;
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const a = this.g.get(cx + cy * 64); if (a) for (const e of a) fn(e); }
  }
  findTarget(u, r, from) {
    let best = null, bd = r * r;
    this.near(from.x, from.y, r, (e) => {
      if (e.owner === u.owner || e.owner === NEUTRAL || e.hp <= 0) return;
      let d = dist2(from, e); if (e.k === K_BLD) d *= 1.6;            // canlıları önce hedefle
      if (d < bd) { bd = d; best = e; }
    });
    return best;
  }
  damage(t, d, by) {
    if (t.hp <= 0) return;
    t.hp -= d; t.hit = this.t;
    if (t.hp <= 0) this.kill(t, by);
  }
  kill(e, by) {
    this.ents.delete(e.id);
    const kp = this.players[by], vp = this.players[e.owner];
    if (e.k === K_UNIT) { if (kp) { kp.score += 1; kp.gold += 4; } }
    else if (e.k === K_BLD) {
      if (kp) { kp.score += 8; kp.gold += 35; }
      if (vp && kp) this.say(`<b style="color:${kp.color}">${esc(kp.name)}</b>, ${esc(vp.name)} krallığının ${BT[e.type].n.toLowerCase()}sını yıktı`);
    } else if (e.k === K_KING && vp) {
      vp.alive = false; vp.respawnAt = this.t + 6; vp.gold = Math.floor(vp.gold / 2);
      for (const u of [...this.ents.values()]) if (u.k === K_UNIT && u.owner === e.owner) this.ents.delete(u.id);
      if (kp) { kp.score += 20; kp.gold += 80; this.say(`⚔ <b style="color:${kp.color}">${esc(kp.name)}</b>, <b style="color:${vp.color}">${esc(vp.name)}</b> kralını devirdi!`); }
    }
  }
  moveTo(e, x, y, spd, stop) {
    const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy);
    if (d <= stop) return false;
    const s = Math.min(spd * TICK, d - stop);
    e.x += dx / d * s; e.y += dy / d * s; e.fx = dx < 0 ? -1 : 1;
    return true;
  }

  step() {
    if (this.over) return;
    const dt = TICK; this.t += dt; this.tickN++;
    for (const e of this.ents.values()) { e.px = e.x; e.py = e.y; }
    this.grid();
    // oyuncular: gelir, yeniden doğma, bot zekâsı
    const counts = new Array(MAXP).fill(0);
    for (const e of this.ents.values()) if (e.k === K_UNIT) counts[e.owner]++;
    const blds = new Array(MAXP).fill(0);
    for (const e of this.ents.values()) if (e.k === K_BLD) blds[e.owner]++;
    for (const p of this.players) {
      if (p.left) continue;
      p.army = counts[p.idx]; p.mines = this.mines.filter((m) => m.owner === p.idx).length;
      p.bld = blds[p.idx];
      p.gold += (3 + p.mines * 2.2) * dt;
      if (!p.alive && this.t >= p.respawnAt) this.spawnKing(p, null);
      if (p.bot) this.botThink(p, dt);
    }

    // ordu sıraları (formasyon)
    const slots = new Map(), slotN = new Array(MAXP).fill(0);
    for (const e of this.ents.values()) if (e.k === K_UNIT) slots.set(e.id, slotN[e.owner]++);

    for (const e of [...this.ents.values()]) {
      if (!this.ents.has(e.id)) continue;
      const p = this.players[e.owner];
      if (e.k === K_BLD) {
        const bt = BT[e.type];
        if (bt.tower) {
          e.cd -= dt;
          if (e.cd <= 0) { const t = this.findTarget(e, bt.rng, e); if (t) { e.cd = bt.cd; this.fire(e, t, bt.dmg, 3); } }
        } else if (p && p.alive && counts[e.owner] < CAP) {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.timer = bt.every; counts[e.owner]++;
            const u = UT[bt.unit];
            this.add({ k: K_UNIT, type: bt.unit, owner: e.owner, x: e.x + (Math.random() - 0.5) * 30, y: e.y + 26, hp: u.hp, mhp: u.hp, cd: 0, tgt: 0, rt: 0 });
          }
        }
        continue;
      }
      if (e.k === K_ARROW) {
        const t = this.ents.get(e.tgt);
        if (t) { e.tx = t.x; e.ty = t.y; }
        const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), s = 560 * dt;
        e.ang = Math.atan2(dy, dx);
        if (d <= s + 4) { if (t) this.damage(t, e.dmg * BONUS[e.at][t.type === undefined ? 0 : (t.k === K_BLD ? 3 : t.type)], e.owner); this.ents.delete(e.id); }
        else { e.x += dx / d * s; e.y += dy / d * s; }
        if (this.t - e.born > 2) this.ents.delete(e.id);
        continue;
      }
      const ut = UT[e.type], king = p ? this.ents.get(p.king) : null;
      e.cd -= dt;
      if (e.k === K_KING) {
        // kral oyuncunun gösterdiği yere yürür; yakındaki düşmana kendi de vurur
        this.moveTo(e, p.tx, p.ty, ut.spd, 6);
        e.rt -= dt;
        if (e.rt <= 0) { e.rt = 0.3; const t = this.findTarget(e, 40, e); e.tgt = t ? t.id : 0; }
        const t = this.ents.get(e.tgt);
        if (t && e.cd <= 0 && Math.sqrt(dist2(e, t)) <= ut.r + (t.k === K_BLD ? BT[t.type].r : UT[t.type].r) + ut.rng + 6) { e.cd = ut.cd; this.damage(t, ut.dmg, e.owner); }
        continue;
      }
      // asker
      if (!king) { this.kill(e, -1); continue; }
      e.rt -= dt;
      let t = this.ents.get(e.tgt);
      if (t && (dist2(t, king) > 430 * 430)) t = null;                 // krala bağlı kal
      if (e.rt <= 0) {
        e.rt = 0.3 + Math.random() * 0.1;
        if (!t || t.k === K_BLD) { const n = this.findTarget(e, ut.aggro, e); if (n && dist2(n, king) < 330 * 330) t = n; }
      }
      e.tgt = t ? t.id : 0;
      if (t) {
        const tr = t.k === K_BLD ? BT[t.type].r : UT[t.type].r, d = Math.sqrt(dist2(e, t)), reach = ut.r + tr + ut.rng;
        if (d > reach) this.moveTo(e, t.x, t.y, ut.spd, reach - 2);
        else if (e.cd <= 0) {
          e.cd = ut.cd * (0.9 + Math.random() * 0.2); e.fx = t.x < e.x ? -1 : 1; e.atk = this.t;
          const bonus = BONUS[e.type][t.k === K_BLD ? 3 : t.type];
          if (e.type === 1) this.fire(e, t, ut.dmg, 1); else this.damage(t, ut.dmg * bonus, e.owner);
        }
      } else {
        const i = slots.get(e.id) || 0, a = i * 2.39996, rr = 26 + 15 * Math.sqrt(i);
        this.moveTo(e, king.x + Math.cos(a) * rr, king.y + Math.sin(a) * rr, Math.max(ut.spd, UT[3].spd + 25), 3);
      }
    }
    // itişme (üst üste binmesinler)
    this.grid();
    for (const a of this.ents.values()) {
      if (a.k !== K_UNIT && a.k !== K_KING) continue;
      const ra = UT[a.type].r;
      this.near(a.x, a.y, 30, (b) => {
        if (b === a || (b.k !== K_UNIT && b.k !== K_KING) || b.id < a.id) return;
        const rb = UT[b.type].r, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, o = ra + rb - d;
        if (o > 0) {
          const wa = a.k === K_KING ? 0.15 : 0.5, wb = b.k === K_KING ? 0.15 : 0.5, ux = dx / d, uy = dy / d;
          a.x -= ux * o * wa; a.y -= uy * o * wa; b.x += ux * o * wb; b.y += uy * o * wb;
        }
      });
      a.x = clamp(a.x, 10, W - 10); a.y = clamp(a.y, 10, H - 10);
    }
    // madenler
    for (const m of this.mines) {
      const own = new Set();
      this.near(m.x, m.y, 110, (e) => { if ((e.k === K_UNIT || e.k === K_KING) && dist2(e, m) < 110 * 110) own.add(e.owner); });
      if (own.size === 1) {
        const o = [...own][0];
        if (o !== m.owner) {
          if (m.cap !== o) { m.cap = o; m.prog = 0; }
          m.prog += dt / 3;
          if (m.prog >= 1) {
            m.owner = o; m.prog = 0; m.cap = -1; const p = this.players[o]; p.score += 5;
            this.say(`<b style="color:${p.color}">${esc(p.name)}</b> bir altın madeni ele geçirdi`);
          }
        } else m.prog = Math.max(0, m.prog - dt);
      } else m.prog = Math.max(0, m.prog - dt / 2);
    }
    if (this.t >= this.dur) this.over = true;
  }
  fire(from, t, dmg, at) {
    this.add({ k: K_ARROW, type: 0, owner: from.owner, x: from.x, y: from.y - 10, tgt: t.id, tx: t.x, ty: t.y, dmg, at: at === 3 ? 3 : 1, born: this.t, ang: 0 });
  }

  // ── bot zekâsı ──
  botThink(p, dt) {
    const ai = p.ai; ai.t -= dt; if (ai.t > 0 || !p.alive) return; ai.t = 0.6 + Math.random() * 0.4;
    const k = this.ents.get(p.king); if (!k) return;
    const order = [0, 1, 0, 3, 2, 0, 1, 2, 3, 0, 1, 2, 0, 3];
    const want = order[ai.plan % order.length];
    if (p.gold >= BT[want].cost + 20 && p.bld < MAX_BLD) { const before = p.gold; this.build(p.idx, want); if (p.gold < before) ai.plan++; else { p.tx = k.x + (Math.random() - 0.5) * 220; p.ty = k.y + (Math.random() - 0.5) * 220; return; } }
    // tehlike: yakında daha büyük ordu varsa kaç
    let threat = null;
    for (const q of this.players) {
      if (q === p || !q.alive) continue; const qk = this.ents.get(q.king); if (!qk) continue;
      const d = dist2(qk, k);
      if (d < 700 * 700 && q.army > p.army * 1.4 + 4) threat = qk;
      else if (d < 1100 * 1100 && p.army > q.army * 1.3 + 6) { p.tx = qk.x; p.ty = qk.y; return; }
    }
    if (threat) { p.tx = clamp(k.x + (k.x - threat.x), 100, W - 100); p.ty = clamp(k.y + (k.y - threat.y), 100, H - 100); return; }
    // en yakın, bize ait olmayan maden
    let best = null, bd = Infinity;
    for (const m of this.mines) { if (m.owner === p.idx) continue; const d = dist2(m, k) * (m.owner >= 0 ? 1.8 : 1); if (d < bd) { bd = d; best = m; } }
    if (best && (best.owner < 0 || p.army > 10)) { p.tx = best.x + (Math.random() - 0.5) * 60; p.ty = best.y + (Math.random() - 0.5) * 60; }
  }

  // ── ağ paketleri ──
  snapshot() {
    const list = [...this.ents.values()];
    const buf = new ArrayBuffer(8 + list.length * 10), dv = new DataView(buf);
    dv.setUint8(0, 1); dv.setFloat32(1, this.t, true); dv.setUint16(5, list.length, true);
    let o = 8;
    for (const e of list) {
      dv.setUint16(o, e.id, true); dv.setInt16(o + 2, Math.round(e.x), true); dv.setInt16(o + 4, Math.round(e.y), true);
      dv.setUint8(o + 6, e.k * 16 + e.type); dv.setUint8(o + 7, e.owner);
      dv.setUint8(o + 8, e.k === K_ARROW ? 255 : clamp(Math.round(e.hp / e.mhp * 255), 0, 255));
      let x = 0;
      if (e.k === K_ARROW) x = Math.round(((e.ang + Math.PI) / (Math.PI * 2)) * 255) & 255;
      else if (e.k === K_BLD && BT[e.type].every) x = clamp(Math.round((1 - e.timer / BT[e.type].every) * 255), 0, 255);
      else x = ((e.fx || 1) < 0 ? 1 : 0) | (e.atk && this.t - e.atk < 0.25 ? 2 : 0) | (e.hit && this.t - e.hit < 0.15 ? 4 : 0);
      dv.setUint8(o + 9, x);
      o += 10;
    }
    return buf;
  }
  stats() {
    const f = this.feed; this.feed = [];
    return { t: 'st', tl: Math.max(0, this.dur - this.t), fd: f,
      pl: this.players.map((p) => [Math.floor(p.gold), p.score, p.alive ? 1 : 0, p.alive ? 0 : Math.max(0, Math.ceil(p.respawnAt - this.t)), p.army, p.mines, p.left ? 1 : 0, p.bld]),
      mn: this.mines.map((m) => [m.owner, Math.round(m.prog * 100), m.cap]) };
  }
  board() { return this.players.map((p) => ({ name: p.name, color: p.color, score: p.score, bot: p.bot, left: p.left })).sort((a, b) => b.score - a.score); }
}

// ───────────────────────── Ağ ─────────────────────────
const NET = { peer: null, host: false, conns: new Map(), conn: null, code: '', me: 0 };
let roster = [];          // lobi: [{name, bot, cid}]
let sim = null;           // oda sahibinde
let game = null;          // herkes: { map, players[{name,color}], me, snaps, st, ... }

const CODE_CH = 'ABCDEFGHJKLMNPRSTUVYZ';
const newCode = () => Array.from({ length: 4 }, () => CODE_CH[Math.floor(Math.random() * CODE_CH.length)]).join('');
const PEER_PREFIX = 'wearedart-sancak-';
const PEER_OPTS = { debug: 1, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] } };

function show(id) { for (const s of ['sMenu', 'sLobby', 'sEnd']) $(s).hidden = s !== id; $('hud').hidden = id !== null; }
function myName() { const n = $('iName').value.trim() || 'Kral ' + Math.floor(Math.random() * 90 + 10); localStorage.setItem('sancak-name', n); return n.slice(0, 14); }

function hostRoom() {
  $('eMenu').textContent = 'Oda kuruluyor…';
  const name = myName(); NET.host = true; NET.code = newCode();
  const peer = new Peer(PEER_PREFIX + NET.code, PEER_OPTS); NET.peer = peer;
  peer.on('open', () => { roster = [{ name, bot: false, cid: 'me' }]; NET.me = 0; enterLobby(); });
  peer.on('error', (e) => {
    if (e.type === 'unavailable-id') { peer.destroy(); hostRoom(); return; }
    $('eMenu').textContent = 'Bağlantı hatası: ' + e.type; $('eLobby').textContent = 'Bağlantı hatası: ' + e.type;
  });
  peer.on('connection', (c) => {
    c.on('data', (d) => hostData(c, d));
    c.on('close', () => hostDrop(c));
    c.on('error', () => hostDrop(c));
  });
}
function hostData(c, d) {
  if (d && d.t === 'hello') {
    if (sim || roster.length >= MAXP) { c.send({ t: 'full', why: sim ? 'Savaş başladı' : 'Oda dolu (6 kişi)' }); setTimeout(() => c.close(), 300); return; }
    NET.conns.set(c.peer, c); roster.push({ name: String(d.name || 'Kral').slice(0, 14), bot: false, cid: c.peer });
    pushLobby(); return;
  }
  if (!sim) return;
  const pi = roster.findIndex((r) => r.cid === c.peer); if (pi < 0) return;
  if (d.t === 'in') sim.input(pi, d.x, d.y);
  else if (d.t === 'b') sim.build(pi, d.k | 0);
}
function hostDrop(c) {
  if (!NET.conns.has(c.peer)) return;
  NET.conns.delete(c.peer);
  const pi = roster.findIndex((r) => r.cid === c.peer); if (pi < 0) return;
  if (sim) { sim.leave(pi); roster[pi].gone = true; }
  else { roster.splice(pi, 1); pushLobby(); }
}
function pushLobby() {
  roster = roster.filter((r) => !r.gone);
  for (const [cid, c] of NET.conns) c.send({ t: 'lobby', roster: roster.map((r) => ({ name: r.name, bot: r.bot })), you: roster.findIndex((r) => r.cid === cid), code: NET.code });
  NET.me = roster.findIndex((r) => r.cid === 'me');
  drawLobby();
}
function joinRoom() {
  const code = $('iCode').value.trim().toUpperCase();
  if (code.length !== 4) { $('eMenu').textContent = '4 harfli oda kodunu yaz'; return; }
  $('eMenu').textContent = 'Bağlanılıyor…';
  const name = myName(); NET.host = false; NET.code = code;
  const peer = new Peer(PEER_OPTS); NET.peer = peer;
  peer.on('open', () => {
    const c = peer.connect(PEER_PREFIX + code, { reliable: true }); NET.conn = c;
    c.on('open', () => c.send({ t: 'hello', name }));
    c.on('data', clientData);
    c.on('close', () => { if (NET.conn === c) backToMenu('Oda sahibiyle bağlantı koptu'); });
  });
  peer.on('error', (e) => { $('eMenu').textContent = e.type === 'peer-unavailable' ? 'Bu kodla bir oda bulunamadı' : 'Bağlantı hatası: ' + e.type; });
}
function clientData(d) {
  if (d instanceof ArrayBuffer || ArrayBuffer.isView(d)) { if (game) onSnap(d instanceof ArrayBuffer ? d : d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)); return; }
  if (d.t === 'full') { backToMenu(d.why); return; }
  if (d.t === 'lobby') { roster = d.roster; NET.me = d.you; NET.code = d.code; game = null; enterLobby(); return; }
  if (d.t === 'start') { startGame(d.seed, d.players, d.you, d.dur); return; }
  if (d.t === 'st') { if (game) onStats(d); return; }
  if (d.t === 'end') { endGame(d.board); return; }
}
function broadcast(m) { for (const c of NET.conns.values()) if (c.open) c.send(m); }
function backToMenu(msg) {
  stopLoop(); sim = null; game = null; roster = [];
  if (NET.peer) { try { NET.peer.destroy(); } catch (e) {} }
  NET.peer = null; NET.conn = null; NET.conns.clear();
  show('sMenu'); $('eMenu').textContent = msg || '';
}

// ───────────────────────── Lobi ─────────────────────────
function enterLobby() {
  show('sLobby'); $('lCode').textContent = NET.code;
  $('lHost').hidden = !NET.host; $('lWait').hidden = NET.host; $('eLobby').textContent = '';
  drawLobby();
}
function drawLobby() {
  $('lList').innerHTML = roster.map((r, i) => `<li><span class="dot" style="background:${COLORS[i]}"></span>${esc(r.name)}
    <span class="tag">${i === 0 ? 'oda sahibi' : r.bot ? 'bot' : i === NET.me ? 'sen' : ''}</span>${NET.host && r.bot ? `<span class="x" data-i="${i}">✕</span>` : ''}</li>`).join('');
  $('lList').querySelectorAll('.x').forEach((x) => x.onclick = () => { roster.splice(+x.dataset.i, 1); pushLobby(); });
  if (NET.host) { $('lBot').disabled = roster.length >= MAXP; $('lStart').disabled = roster.length < 2; $('lStart').textContent = roster.length < 2 ? 'En az 2 kral gerekli' : 'Savaşı Başlat'; }
}
$('lBot').onclick = () => { if (roster.length >= MAXP) return; const used = roster.map((r) => r.name); roster.push({ name: BOT_NAMES.find((n) => !used.includes(n)) || 'Bot', bot: true, cid: 'bot' + Math.random() }); pushLobby(); };
$('lCopy').onclick = (ev) => { ev.preventDefault(); const u = location.origin + location.pathname + '?oda=' + NET.code; navigator.clipboard?.writeText(u); $('lCopy').textContent = 'Kopyalandı ✓'; setTimeout(() => $('lCopy').textContent = 'Davet linkini kopyala', 1500); };
$('lStart').onclick = () => {
  if (!NET.host || roster.length < 2) return;
  const seed = Math.floor(Math.random() * 1e9), dur = +$('lDur').value;
  sim = new Sim(seed, roster, dur);
  const players = roster.map((r, i) => ({ name: r.name, color: COLORS[i], bot: r.bot }));
  for (const [cid, c] of NET.conns) c.send({ t: 'start', seed, players, you: roster.findIndex((r) => r.cid === cid), dur });
  startGame(seed, players, NET.me, dur);
};
$('eAgain').onclick = () => { if (!NET.host) return; sim = null; game = null; stopLoop(); pushLobby(); show('sLobby'); };
$('bHost').onclick = hostRoom;
$('bJoin').onclick = joinRoom;
$('iCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(); });

// ───────────────────────── Oyun durumu (istemci + oda sahibi) ─────────────────────────
function startGame(seed, players, me, dur) {
  game = { map: genMap(seed), players, me, dur, snaps: [], off: null, st: null, mines: genMap(seed).mines.map((m) => ({ ...m, owner: -1, prog: 0, cap: -1 })),
    face: new Map(), cam: { x: W / 2, y: H / 2 }, mouse: { x: 0, y: 0, sx: 0, sy: 0, has: false }, lastIn: 0, flash: 0 };
  NET.me = me;
  $('feed').innerHTML = '';
  buildBar(); show(null); startLoop();
}
function onSnap(buf) {
  const dv = new DataView(buf); if (dv.getUint8(0) !== 1) return;
  const t = dv.getFloat32(1, true), n = dv.getUint16(5, true), ents = new Map();
  let o = 8;
  for (let i = 0; i < n; i++) {
    const id = dv.getUint16(o, true), kt = dv.getUint8(o + 6);
    ents.set(id, { id, x: dv.getInt16(o + 2, true), y: dv.getInt16(o + 4, true), k: kt >> 4, type: kt & 15, owner: dv.getUint8(o + 7), hp: dv.getUint8(o + 8) / 255, x8: dv.getUint8(o + 9) });
    o += 10;
  }
  const now = performance.now() / 1000;
  const off = t - now; game.off = game.off === null ? off : Math.max(off, game.off * 0.98 + off * 0.02);
  game.snaps.push({ t, ents }); if (game.snaps.length > 30) game.snaps.shift();
}
function onStats(s) {
  game.st = s;
  s.mn.forEach((m, i) => { game.mines[i].owner = m[0]; game.mines[i].prog = m[1] / 100; game.mines[i].cap = m[2]; });
  for (const f of s.fd) { const d = document.createElement('div'); d.innerHTML = f; $('feed').appendChild(d); setTimeout(() => d.remove(), 6200); }
  while ($('feed').children.length > 5) $('feed').firstChild.remove();
  updateHud();
}
function endGame(board) {
  stopLoop();
  show('sEnd');
  const w = board[0];
  $('eWin').innerHTML = `ZAFER: <span style="color:${w.color}">${esc(w.name)}</span>`;
  $('eList').innerHTML = board.map((p, i) => `<li><span class="dot" style="background:${p.color}"></span>${i + 1}. ${esc(p.name)}${p.left ? ' <small>(ayrıldı)</small>' : ''}<span class="tag" style="font-size:14px; color:#6b1f17">${p.score}</span></li>`).join('');
  $('eAgain').hidden = !NET.host; $('eWait').hidden = NET.host;
}

// oda sahibinin döngüsü: arka plan sekmesinde de yavaşlamasın diye Worker zamanlayıcı
let worker = null, raf = 0;
function startLoop() {
  stopLoop();
  if (NET.host && sim) {
    const blob = new Blob(['setInterval(()=>postMessage(0),' + (TICK * 1000) + ')'], { type: 'text/javascript' });
    worker = new Worker(URL.createObjectURL(blob));
    worker.onmessage = hostTick;
  }
  const loop = () => { raf = requestAnimationFrame(loop); render(); };
  raf = requestAnimationFrame(loop);
}
function stopLoop() { if (worker) { worker.terminate(); worker = null; } cancelAnimationFrame(raf); }
let lastTickAt = 0;
function hostTick() {
  if (!sim) return;
  // yerel oyuncunun girdisi
  if (game.mouse.has) sim.input(NET.me, game.mouse.x, game.mouse.y);
  sim.step(); lastTickAt = performance.now();
  if (sim.tickN % SNAP_EVERY === 0 && NET.conns.size) { const b = sim.snapshot(); for (const c of NET.conns.values()) if (c.open) c.send(b); }
  if (sim.tickN % ST_EVERY === 0) { const s = sim.stats(); broadcast(s); onStats(s); }
  if (sim.over) { const b = sim.board(); broadcast({ t: 'end', board: b }); endGame(b); }
}

// ───────────────────────── Girdi ─────────────────────────
const cv = $('cv'), ctx = cv.getContext('2d');
let DPR = 1, VW = 0, VH = 0, ZOOM = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
  cv.width = VW * DPR; cv.height = VH * DPR;
  ZOOM = Math.max(VH / 1050, VW / 1700);
}
addEventListener('resize', resize); resize();
function setMouse(ev) { if (!game) return; game.mouse.sx = ev.clientX; game.mouse.sy = ev.clientY; game.mouse.has = true; }
cv.addEventListener('pointermove', setMouse);
cv.addEventListener('pointerdown', setMouse);
addEventListener('keydown', (e) => { if (!game || e.target.tagName === 'INPUT') return; const k = '1234'.indexOf(e.key); if (k >= 0) doBuild(k); });
function doBuild(k) {
  if (!game) return;
  if (NET.host) sim && sim.build(NET.me, k); else NET.conn && NET.conn.send({ t: 'b', k });
}
function sendInput() {
  if (!game || NET.host || !NET.conn || !game.mouse.has) return;
  const now = performance.now(); if (now - game.lastIn < 66) return; game.lastIn = now;
  NET.conn.send({ t: 'in', x: Math.round(game.mouse.x), y: Math.round(game.mouse.y) });
}

// ───────────────────────── HUD ─────────────────────────
function buildBar() {
  $('build').innerHTML = BT.map((b, i) => `<button class="bb" data-k="${i}"><canvas width="60" height="44"></canvas><div class="n">${b.n}</div><div class="c">${b.cost} altın</div><div class="k">tuş ${i + 1}</div></button>`).join('');
  $('build').querySelectorAll('.bb').forEach((b) => {
    const k = +b.dataset.k, c = b.querySelector('canvas').getContext('2d');
    c.translate(30, 30); c.scale(0.75, 0.75); drawBuilding(c, k, COLORS[NET.me], 1, -1);
    b.onclick = (e) => { e.stopPropagation(); doBuild(k); };
  });
}
function fmt(s) { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function updateHud() {
  const s = game.st; if (!s) return;
  const me = s.pl[NET.me]; if (!me) return;
  $('gold').textContent = me[0]; $('army').textContent = me[4] + ' / ' + CAP; $('mines').textContent = me[5];
  $('timer').textContent = fmt(s.tl);
  $('respawn').hidden = !!me[2] || !!me[6]; $('rsec').textContent = me[3] + ' saniye içinde yeniden doğacaksın';
  document.querySelectorAll('.bb').forEach((b) => b.classList.toggle('no', me[0] < BT[+b.dataset.k].cost || me[7] >= MAX_BLD));
  const order = s.pl.map((p, i) => [i, p]).sort((a, b) => b[1][1] - a[1][1]);
  $('board').innerHTML = order.map(([i, p]) => `<div class="r ${i === NET.me ? 'me' : ''} ${p[6] ? 'dead' : ''}"><span class="dot" style="background:${game.players[i].color}"></span><span class="${p[2] ? '' : 'dead'}">${esc(game.players[i].name)}</span><b>${p[1]}</b></div>`).join('');
}

// ───────────────────────── Çizim ─────────────────────────
let grassPat = null;
function makeGrass() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), R = mulberry32(7);
  g.fillStyle = '#5f8f3e'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = R() < 0.5 ? 'rgba(80,130,50,.35)' : 'rgba(120,160,70,.25)'; g.beginPath(); g.ellipse(R() * 512, R() * 512, 20 + R() * 70, 14 + R() * 50, R() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(40,80,30,.35)'; g.lineWidth = 1.4;
  for (let i = 0; i < 900; i++) { const x = R() * 512, y = R() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 4, y - 4 - R() * 4); g.stroke(); }
  return ctx.createPattern(c, 'repeat');
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = clamp(Math.round(r * f), 0, 255); g = clamp(Math.round(g * f), 0, 255); b = clamp(Math.round(b * f), 0, 255); return `rgb(${r},${g},${b})`; }

function drawTree(c, t) {
  const s = 26 * t.s;
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(t.x + 6, t.y + 6, s * 0.95, s * 0.55, 0, 0, 7); c.fill();
  c.fillStyle = '#5a3b22'; c.fillRect(t.x - 3, t.y - 4, 6, 12);
  const g = t.v < 0.5 ? ['#2f6b2c', '#3f8a37', '#58a447'] : ['#2b5e35', '#3a7a44', '#4f9757'];
  c.fillStyle = g[0]; c.beginPath(); c.arc(t.x, t.y - s * 0.7, s, 0, 7); c.fill();
  c.fillStyle = g[1]; c.beginPath(); c.arc(t.x - s * 0.2, t.y - s * 0.85, s * 0.75, 0, 7); c.fill();
  c.fillStyle = g[2]; c.beginPath(); c.arc(t.x - s * 0.35, t.y - s * 1.0, s * 0.35, 0, 7); c.fill();
}
function drawMine(c, m, players) {
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(m.x, m.y + 10, 70, 30, 0, 0, 7); c.fill();
  const rocks = [[-34, 0, 26], [22, -6, 30], [-4, -20, 24], [34, 14, 18], [-20, 18, 16]];
  for (const [dx, dy, r] of rocks) { c.fillStyle = '#7d7a72'; c.beginPath(); c.arc(m.x + dx, m.y + dy, r, 0, 7); c.fill(); c.fillStyle = '#9c988e'; c.beginPath(); c.arc(m.x + dx - r * 0.25, m.y + dy - r * 0.3, r * 0.55, 0, 7); c.fill(); }
  c.fillStyle = '#f2c94c';
  for (const [dx, dy] of [[-30, -4], [18, -14], [-2, -26], [30, 8], [6, 4], [-16, 14]]) { c.beginPath(); c.moveTo(m.x + dx, m.y + dy - 6); c.lineTo(m.x + dx + 5, m.y + dy); c.lineTo(m.x + dx, m.y + dy + 6); c.lineTo(m.x + dx - 5, m.y + dy); c.fill(); }
  // sancak
  const col = m.owner >= 0 ? players[m.owner].color : '#d8d0bd';
  c.strokeStyle = '#4a3320'; c.lineWidth = 3; c.beginPath(); c.moveTo(m.x, m.y - 30); c.lineTo(m.x, m.y - 92); c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(m.x, m.y - 92); c.lineTo(m.x + 34, m.y - 82); c.lineTo(m.x, m.y - 70); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.arc(m.x, m.y, 110, 0, 7); c.stroke(); c.setLineDash([]);
  if (m.prog > 0 && m.cap >= 0) { c.strokeStyle = players[m.cap].color; c.lineWidth = 6; c.beginPath(); c.arc(m.x, m.y, 110, -Math.PI / 2, -Math.PI / 2 + m.prog * Math.PI * 2); c.stroke(); }
}
function drawBuilding(c, type, col, hp, prog) {
  c.save();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(4, 22, 38, 14, 0, 0, 7); c.fill();
  if (type === 3) { // kule
    c.fillStyle = '#8a8478'; c.beginPath(); c.ellipse(0, 18, 24, 10, 0, 0, 7); c.fill(); c.fillRect(-24, -34, 48, 52);
    c.fillStyle = '#a7a194'; c.beginPath(); c.ellipse(0, -34, 24, 10, 0, 0, 7); c.fill();
    c.fillStyle = '#8a8478'; for (let i = -2; i <= 2; i++) c.fillRect(i * 10 - 4, -50, 8, 12);
    c.fillStyle = '#3b3328'; c.fillRect(-4, -14, 8, 14);
    c.strokeStyle = '#4a3320'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -48); c.lineTo(0, -76); c.stroke();
    c.fillStyle = col; c.beginPath(); c.moveTo(0, -76); c.lineTo(22, -69); c.lineTo(0, -61); c.fill();
  } else {
    const w = type === 2 ? 66 : type === 1 ? 48 : 58, h = 34;
    c.fillStyle = type === 2 ? '#8a5a30' : '#cdb994'; c.fillRect(-w / 2, -h / 2 + 6, w, h);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-w / 2, h / 2 - 4, w, 6);
    c.fillStyle = shade(col, 0.8); c.beginPath(); c.moveTo(-w / 2 - 6, -h / 2 + 8); c.lineTo(0, -h / 2 - 22); c.lineTo(w / 2 + 6, -h / 2 + 8); c.closePath(); c.fill();
    c.fillStyle = shade(col, 1.05); c.beginPath(); c.moveTo(0, -h / 2 - 22); c.lineTo(w / 2 + 6, -h / 2 + 8); c.lineTo(0, -h / 2 + 8); c.closePath(); c.fill();
    c.fillStyle = '#4a3320'; c.fillRect(-7, 6, 14, 17);
    if (type === 0) { c.strokeStyle = '#d8d8d8'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2 - 14, -2); c.lineTo(w / 2 - 4, 14); c.moveTo(w / 2 - 4, -2); c.lineTo(w / 2 - 14, 14); c.stroke(); }
    if (type === 1) { c.fillStyle = '#f3e6c8'; c.beginPath(); c.arc(w / 2 + 10, 4, 8, 0, 7); c.fill(); c.fillStyle = '#b8382c'; c.beginPath(); c.arc(w / 2 + 10, 4, 4, 0, 7); c.fill(); }
    if (type === 2) { c.fillStyle = '#d9c38a'; c.fillRect(-w / 2 - 12, 10, 12, 12); c.fillStyle = '#c4ad72'; c.fillRect(-w / 2 - 10, 12, 8, 3); }
  }
  if (hp < 1) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(-26, 30, 52, 6); c.fillStyle = hp > 0.4 ? '#7bd36a' : '#e0584a'; c.fillRect(-26, 30, 52 * hp, 6); }
  if (prog >= 0) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-20, -62, 40, 4); c.fillStyle = '#f3e6c8'; c.fillRect(-20, -62, 40 * prog, 4); }
  c.restore();
}
function drawUnit(c, e, col, face, now) {
  const t = e.type, r = UT[t].r, flip = face < 0 ? -1 : 1, atk = e.x8 & 2, hit = e.x8 & 4;
  c.save(); c.translate(e.x, e.y);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, r * 0.9, r * (t === 2 ? 1.7 : 1.1), r * 0.45, 0, 0, 7); c.fill();
  c.scale(flip, 1);
  if (t === 2) { // at
    c.fillStyle = '#6b4526'; c.beginPath(); c.ellipse(0, 3, r * 1.5, r * 0.7, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(r * 1.4, -3, r * 0.55, r * 0.35, -0.6, 0, 7); c.fill();
    c.fillStyle = '#3a2412'; c.fillRect(-r * 1.2, 7, 3, 6); c.fillRect(r * 0.9, 7, 3, 6);
  }
  const by = t === 2 ? -r * 0.6 : 0;
  c.fillStyle = hit ? '#fff' : col; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, by, t === 3 ? r : r * 0.85, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#f0cfa0'; c.beginPath(); c.arc(r * 0.25, by - r * 0.55, r * 0.45, 0, 7); c.fill();
  const sw = atk ? 0.9 : 0;
  if (t === 0) { c.fillStyle = '#9aa0a6'; c.fillRect(-r * 1.05, by - 4, 5, 10); c.strokeStyle = '#dfe3e6'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(r * 0.7, by); c.lineTo(r * 0.7 + Math.cos(-1 + sw) * r * 1.3, by + Math.sin(-1 + sw) * r * 1.3); c.stroke(); }
  if (t === 1) { c.strokeStyle = '#7a4a22'; c.lineWidth = 2; c.beginPath(); c.arc(r * 0.6, by, r * 0.9, -1.2, 1.2); c.stroke(); c.strokeStyle = '#eee'; c.lineWidth = 1; c.beginPath(); c.moveTo(r * 0.6 + Math.cos(-1.2) * r * 0.9, by + Math.sin(-1.2) * r * 0.9); c.lineTo(r * 0.6 + Math.cos(1.2) * r * 0.9, by + Math.sin(1.2) * r * 0.9); c.stroke(); }
  if (t === 2) { c.strokeStyle = '#c9b48a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-r * 0.2, by + 2); c.lineTo(r * 2.2 + sw * 4, by - r * 0.4); c.stroke(); }
  if (t === 3) {
    c.fillStyle = shade(col, 0.6); c.beginPath(); c.moveTo(-r * 0.9, by - 2); c.lineTo(-r * 1.4, by + r * 1.1); c.lineTo(r * 0.2, by + r * 0.9); c.fill();
    c.fillStyle = '#f2c94c'; c.strokeStyle = '#8a6a1a'; c.lineWidth = 1.2; const cy = by - r * 1.05;
    c.beginPath(); c.moveTo(-r * 0.35, cy + 5); c.lineTo(-r * 0.4, cy - 4); c.lineTo(-r * 0.15, cy); c.lineTo(r * 0.25, cy - 6); c.lineTo(r * 0.4, cy); c.lineTo(r * 0.75, cy - 4); c.lineTo(r * 0.7, cy + 5); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#e3e6ea'; c.lineWidth = 3; c.beginPath(); c.moveTo(r * 0.8, by + 2); c.lineTo(r * 0.8 + Math.cos(-1 + sw) * r * 1.4, by + 2 + Math.sin(-1 + sw) * r * 1.4); c.stroke();
  }
  c.restore();
  if (e.hp < 0.999) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(e.x - r, e.y - r * 2 - 6, r * 2, 3); c.fillStyle = e.hp > 0.4 ? '#7bd36a' : '#e0584a'; c.fillRect(e.x - r, e.y - r * 2 - 6, r * 2 * e.hp, 3); }
}

// görüntülenecek varlıklar: oda sahibi doğrudan simden (ara değerleme ile), istemci snapshot'lardan
function viewEnts() {
  if (NET.host && sim) {
    const a = clamp((performance.now() - lastTickAt) / (TICK * 1000), 0, 1), out = [];
    for (const e of sim.ents.values()) {
      const v = { id: e.id, k: e.k, type: e.type, owner: e.owner, x: e.px + (e.x - e.px) * a, y: e.py + (e.y - e.py) * a, hp: e.k === K_ARROW ? 1 : e.hp / e.mhp, x8: 0 };
      if (e.k === K_ARROW) v.ang = e.ang;
      else if (e.k === K_BLD) v.prog = BT[e.type].every ? 1 - e.timer / BT[e.type].every : -1;
      else v.x8 = (e.atk && sim.t - e.atk < 0.25 ? 2 : 0) | (e.hit && sim.t - e.hit < 0.15 ? 4 : 0) | ((e.fx || 1) < 0 ? 1 : 0);
      out.push(v);
    }
    return out;
  }
  const S = game.snaps; if (!S.length || game.off === null) return [];
  const rt = performance.now() / 1000 + game.off - 0.12;
  let i = S.length - 1; while (i > 0 && S[i - 1].t > rt) i--;
  const b = S[i], a = S[i - 1] || b, f = b.t === a.t ? 1 : clamp((rt - a.t) / (b.t - a.t), 0, 1), out = [];
  for (const e of b.ents.values()) {
    const p = a.ents.get(e.id), v = { ...e };
    if (p) { v.x = p.x + (e.x - p.x) * f; v.y = p.y + (e.y - p.y) * f; }
    if (e.k === K_ARROW) v.ang = e.x8 / 255 * Math.PI * 2 - Math.PI;
    else if (e.k === K_BLD) v.prog = BT[e.type].every ? e.x8 / 255 : -1;
    out.push(v);
  }
  return out;
}

function render() {
  if (!game) return;
  if (!grassPat) grassPat = makeGrass();
  const ents = viewEnts(), players = game.players, now = performance.now() / 1000;
  const myKing = ents.find((e) => e.k === K_KING && e.owner === NET.me);
  if (myKing) { game.cam.x += (myKing.x - game.cam.x) * 0.12; game.cam.y += (myKing.y - game.cam.y) * 0.12; }
  const cam = game.cam, z = ZOOM;
  // fare → dünya koordinatı
  game.mouse.x = cam.x + (game.mouse.sx - VW / 2) / z; game.mouse.y = cam.y + (game.mouse.sy - VH / 2) / z;
  sendInput();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#2d3b22'; ctx.fillRect(0, 0, VW, VH);
  ctx.save();
  ctx.translate(VW / 2, VH / 2); ctx.scale(z, z); ctx.translate(-cam.x, -cam.y);
  const vx0 = cam.x - VW / 2 / z - 100, vx1 = cam.x + VW / 2 / z + 100, vy0 = cam.y - VH / 2 / z - 120, vy1 = cam.y + VH / 2 / z + 120;
  const inV = (o, m = 0) => o.x > vx0 - m && o.x < vx1 + m && o.y > vy0 - m && o.y < vy1 + m;
  ctx.fillStyle = grassPat; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#3b2a18'; ctx.lineWidth = 12; ctx.strokeRect(-6, -6, W + 12, H + 12);
  for (const f of game.map.flowers) if (inV(f)) { ctx.fillStyle = f.c; ctx.fillRect(f.x, f.y, 3, 3); }
  for (const r of game.map.rocks) if (inV(r)) { ctx.fillStyle = '#857f73'; ctx.beginPath(); ctx.ellipse(r.x, r.y, 9 * r.s, 6 * r.s, 0, 0, 7); ctx.fill(); }
  for (const m of game.mines) if (inV(m, 120)) drawMine(ctx, m, players);
  // bölge halkası: kendi binalarının çevresi
  // derinlik sırası ile çiz
  const draw = [];
  for (const e of ents) if (e.k !== K_ARROW && inV(e, 60)) draw.push(e);
  for (const t of game.map.trees) if (inV(t, 60)) draw.push({ tree: t, y: t.y });
  draw.sort((a, b) => a.y - b.y);
  for (const d of draw) {
    if (d.tree) { drawTree(ctx, d.tree); continue; }
    const col = d.owner < MAXP ? players[d.owner].color : '#aaa';
    if (d.k === K_BLD) { ctx.save(); ctx.translate(d.x, d.y); drawBuilding(ctx, d.type, col, d.hp, d.prog); ctx.restore(); continue; }
    let fc = game.face.get(d.id) || 1; fc = d.x8 & 1 ? -1 : 1; game.face.set(d.id, fc);
    drawUnit(ctx, d, col, fc, now);
    if (d.k === K_KING) {
      ctx.font = '700 15px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.6)';
      const nm = players[d.owner].name; ctx.strokeText(nm, d.x, d.y - 40); ctx.fillStyle = '#fff'; ctx.fillText(nm, d.x, d.y - 40);
    }
  }
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 2;
  for (const e of ents) if (e.k === K_ARROW && inV(e)) {
    const a = e.ang, cx = Math.cos(a), sy = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(e.x - cx * 9, e.y - sy * 9); ctx.lineTo(e.x + cx * 9, e.y + sy * 9); ctx.stroke();
    ctx.fillStyle = '#eee'; ctx.fillRect(e.x - cx * 9 - 1.5, e.y - sy * 9 - 1.5, 3, 3);
  }
  // hedef işareti
  if (myKing && game.mouse.has) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, 10, 0, 7); ctx.stroke(); }
  ctx.restore();
  drawMini(ents);
}
function drawMini(ents) {
  const c = $('mm').getContext('2d'), s = 160 / W;
  c.fillStyle = '#4f7a35'; c.fillRect(0, 0, 160, 160);
  for (const m of game.mines) { c.fillStyle = m.owner >= 0 ? game.players[m.owner].color : '#f2c94c'; c.fillRect(m.x * s - 3, m.y * s - 3, 6, 6); c.strokeStyle = '#000'; c.lineWidth = 1; c.strokeRect(m.x * s - 3, m.y * s - 3, 6, 6); }
  for (const e of ents) {
    if (e.k === K_BLD) { c.fillStyle = game.players[e.owner].color; c.fillRect(e.x * s - 2, e.y * s - 2, 4, 4); }
    if (e.k === K_KING) { c.fillStyle = game.players[e.owner].color; c.beginPath(); c.arc(e.x * s, e.y * s, e.owner === NET.me ? 4.5 : 3.5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = e.owner === NET.me ? 2 : 1; c.stroke(); }
  }
  const z = ZOOM; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1;
  c.strokeRect((game.cam.x - VW / 2 / z) * s, (game.cam.y - VH / 2 / z) * s, VW / z * s, VH / z * s);
}

// ───────────────────────── Açılış ─────────────────────────
$('iName').value = localStorage.getItem('sancak-name') || '';
const qp = new URLSearchParams(location.search).get('oda');
if (qp) $('iCode').value = qp.toUpperCase().slice(0, 4);
show('sMenu');
// test kolaylığı: ?test=1 → tek başına, botlarla anında başlar (ağ yok)
if (new URLSearchParams(location.search).get('test')) {
  NET.host = true; NET.me = 0; roster = [{ name: myName(), cid: 'me' }, ...BOT_NAMES.slice(0, 5).map((n) => ({ name: n, bot: true, cid: n }))];
  sim = new Sim(12345, roster, 600);
  startGame(12345, roster.map((r, i) => ({ name: r.name, color: COLORS[i], bot: r.bot })), 0, 600);
}
