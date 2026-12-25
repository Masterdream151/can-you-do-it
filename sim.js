// Physics. Runs on Rapier and knows nothing about drawing, so it can also be tested without a screen.
import { KINDS } from './levels.js';
export const G = 22, DT = 1 / 60, ORIGIN = { x: 0, y: 1.75, z: 9.2 };
export const SPEED = [20, 22, 24, 26, 28.5], WEIGHT = [3, 3.8, 4.8, 6, 7.5];
export const POWERS = {
  fire:   { r: .45, m: 4 },
  heavy:  { r: .66, m: 24 },
  split:  { r: .42, m: 3.4 },
  zap:    { r: .42, m: 3.4 },
  vortex: { r: .42, m: 3 }
};
const TIER = { fire: [[2.3, 26], [2.8, 38], [3.4, 54]], heavy: [24, 36, 52], split: [3, 4, 5], zap: [4, 6, 9], vortex: [[2.6, 1.3], [3.2, 1.6], [3.9, 1.9]] };

// Speed needed to pass through a point, low arc. The point is relative to nothing: world x, y at z.
export function solve(tx, ty, tz, v, o = ORIGIN) {
  const dx = tx - o.x, dy = ty - o.y, dz = tz - o.z, d = Math.hypot(dx, dz), v2 = v * v;
  const q = v2 * v2 - G * (G * d * d + 2 * dy * v2);
  const a = q < 0 ? Math.PI / 4 : Math.atan2(v2 - Math.sqrt(q), G * d), c = Math.cos(a) * v;
  return { x: dx / d * c, y: Math.sin(a) * v, z: dz / d * c };
}
export function path(v, wind, steps = 90, o = ORIGIN) {
  const p = { ...o }, u = { ...v }, out = [];
  for (let i = 0; i < steps && p.y > .1 && p.z > -4; i++) { u.y -= G * DT; u.x += wind * DT; p.x += u.x * DT; p.y += u.y * DT; p.z += u.z * DT; out.push(p.x, p.y, p.z); }
  return out;
}

export class Sim {
  constructor(R, lv, emit = () => {}) {
    this.R = R; this.lv = lv; this.emit = emit; this.t = 0; this.items = []; this.stands = []; this.balls = []; this.ducks = []; this.fx = []; this.by = new Map();
    const w = this.w = new R.World({ x: 0, y: -G, z: 0 });
    w.timestep = DT; w.numSolverIterations = 8;
    this.q = new R.EventQueue(true);
    const fixed = (x, y, z, a, b, c, f = .8, e = .2) => w.createCollider(R.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setFriction(f).setRestitution(e));
    this.ground = fixed(0, -1, 0, 60, 1, 60).handle;
    fixed(0, .8, -4.6, 7, .8, .2);
    this.low = 99;
    for (const s of lv.stands) {
      const b = w.createRigidBody((s.mv ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.fixed()).setTranslation(s.x, s.y, s.z));
      w.createCollider(R.ColliderDesc.cuboid(s.w / 2, .14, s.d / 2).setTranslation(0, -.14, 0).setFriction(.7), b);
      w.createCollider(R.ColliderDesc.cylinder(Math.max(.1, s.y / 2 - .2), .22).setTranslation(0, -s.y / 2 - .1, 0), b);
      this.stands.push({ ...s, body: b, p: { x: s.x, y: s.y, z: s.z } });
      this.low = Math.min(this.low, s.y - (s.mv?.ax === 'y' ? s.mv.amp : 0));
    }
    for (const d of lv.ducks) {
      const b = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0, d.y, 2.6));
      w.createCollider(R.ColliderDesc.cuboid(.62, .5, .08).setRestitution(.5), b);
      this.ducks.push({ ...d, body: b, p: { x: 0, y: d.y, z: 2.6 } });
    }
    this.place(0, true);
    lv.items.forEach((it, id) => {
      const K = KINDS[it.k], moving = lv.stands[it.s].mv, st = this.stands[it.s];
      const ox = st.p.x - st.x, oy = st.p.y - st.y;
      const b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(it.x + ox, it.y + oy, it.z).setCanSleep(!moving).setAngularDamping(.25).setLinearDamping(.02));
      const add = c => { const col = w.createCollider(c.setFriction(it.k === '=' ? .75 : .55).setRestitution(.18).setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(160), b); this.by.set(col.handle, o); };
      const o = { id, k: it.k, w: it.w, body: b, target: it.k !== '=', down: false, gone: false, p: { x: it.x, y: it.y, z: it.z }, q: { x: 0, y: 0, z: 0, w: 1 } };
      if (it.k === '=') add(R.ColliderDesc.cuboid(it.w / 2, .08, .36).setMass(K.m));
      else if (K.box) add(R.ColliderDesc.cuboid(K.r, .5, K.r).setMass(K.m));
      else if (it.k === 'b') { add(R.ColliderDesc.cylinder(.45, .36).setTranslation(0, -.275, 0).setMass(K.m * .85)); add(R.ColliderDesc.cylinder(.275, .2).setTranslation(0, .45, 0).setMass(K.m * .15)); }
      else add(R.ColliderDesc.cylinder(K.h / 2, K.r).setMass(K.m));
      this.items.push(o);
    });
    this.left = this.items.filter(i => i.target).length;
    this.save();
    if (!lv.stands.some(s => s.mv)) for (const i of this.items) i.body.sleep();
  }
  place(t, now) {
    for (const s of this.stands) if (s.mv) {
      const k = Math.sin(t * s.mv.spd + s.mv.ph) * s.mv.amp, p = { x: s.x + (s.mv.ax === 'x' ? k : 0), y: s.y + (s.mv.ax === 'y' ? k : 0), z: s.z };
      if (now) { s.body.setTranslation(p, true); s.p = p; } else s.body.setNextKinematicTranslation(p);
    }
    for (const d of this.ducks) {
      const p = { x: Math.sin(t * d.spd + d.ph) * d.amp, y: d.y + Math.sin(t * 5 + d.ph) * .06, z: 2.6 };
      if (now) d.body.setTranslation(p, true); else d.body.setNextKinematicTranslation(p);
    }
  }
  save() { // keep the previous pose, so drawing can blend between physics steps
    for (const l of [this.items, this.balls, this.stands, this.ducks]) for (const o of l) if (!o.gone) { o.a = o.p; o.b = o.q; o.p = o.body.translation(); o.q = o.body.rotation(); }
  }
  ball(p, v, r, m, type, tier) {
    const R = this.R, b = this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setLinvel(v.x, v.y, v.z).setAngvel({ x: -8, y: Math.random() * 4 - 2, z: 0 }).setCcdEnabled(true).setAngularDamping(.6));
    const c = this.w.createCollider(R.ColliderDesc.ball(r).setMass(m).setFriction(.6).setRestitution(type === 'heavy' ? .05 : .35).setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(60), b);
    const o = { ball: true, body: b, r, type, tier, born: this.t, hit: false, gone: false, p: { ...p }, q: { x: 0, y: 0, z: 0, w: 1 }, a: { ...p }, b: { x: 0, y: 0, z: 0, w: 1 } };
    this.by.set(c.handle, o); this.balls.push(o); this.emit('ball', o); return o;
  }
  throwBall(v, type = null, tier = 0, weight = 0) {
    const P = POWERS[type];
    return this.ball(ORIGIN, v, P ? P.r + (type === 'heavy' ? tier * .06 : 0) : .42, type === 'heavy' ? TIER.heavy[tier] : P ? Math.max(P.m, WEIGHT[weight]) : WEIGHT[weight], type, tier);
  }
  kill(o) { if (o.gone) return; o.gone = true; this.w.removeRigidBody(o.body); }
  clear(o) { if (!o.target || o.down) return; o.down = true; o.at = this.t; this.left--; this.emit('down', o); }
  smash(o) { if (o.gone) return; this.emit('smash', { o, p: { ...o.body.translation() } }); this.clear(o); this.kill(o); }
  boom(p, R, S, kind) {
    this.emit('boom', { p: { ...p }, R, kind });
    for (const o of this.items) if (!o.gone) {
      const q = o.body.translation(), x = q.x - p.x, y = q.y - p.y, z = q.z - p.z, d = Math.hypot(x, y, z) || .01;
      if (d > R) continue;
      if (o.k === 'j' && d < R * .75) { this.fx.push({ t: this.t + .02, f: () => this.smash(o) }); continue; }
      if (o.k === 'x' && d < R * .9) { this.light(o, .1); }
      const m = o.body.mass(), J = Math.min(S * (1 - d / R * .7), m * 15), k = J / d;
      if (kind === 'fire') o.burn = true;
      o.body.applyImpulse({ x: x * k, y: y * k + J * .35, z: z * k - J * .25 }, true);
      o.body.applyTorqueImpulse({ x: (Math.random() - .5) * J * .2, y: 0, z: (Math.random() - .5) * J * .2 }, true);
    }
  }
  light(o, wait) { if (o.lit || o.gone) return; o.lit = true; this.fx.push({ t: this.t + wait, f: () => { if (o.gone) return; const p = { ...o.body.translation() }; this.clear(o); this.kill(o); this.boom(p, 2.1, 20, 'tnt'); } }); }
  impact(b, other) { // first time a special ball touches something
    const p = { ...b.body.translation() }, T = TIER[b.type]?.[b.tier];
    if (b.type === 'fire') { this.kill(b); this.boom(p, T[0], T[1], 'fire'); }
    if (b.type === 'zap') {
      const near = this.items.filter(o => !o.gone && !o.down && o.target).map(o => { const q = o.body.translation(); return [Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z), o]; }).filter(e => e[0] < 5).sort((a, b) => a[0] - b[0]).slice(0, T);
      let from = p;
      near.forEach(([, o], i) => this.fx.push({ t: this.t + i * .06, f: () => {
        if (o.gone) return;
        const q = { ...o.body.translation() }, m = o.body.mass(); this.emit('zap', { a: from, b: q }); from = q;
        if (o.k === 'x') return this.light(o, .05);
        if (o.k === 'j') return this.smash(o);
        o.body.applyImpulse({ x: (q.x - p.x) * m * 2, y: m * 6, z: -m * 10 }, true); o.body.applyTorqueImpulse({ x: -m, y: 0, z: m * .5 }, true);
      } }));
      if (near.length) this.kill(b);
    }
    if (b.type === 'vortex') this.vortex(b, p, T);
  }
  vortex(b, p, T) { b.hole = true; b.hp = p; b.end = this.t + T[1]; b.R = T[0]; b.body.setBodyType(this.R.RigidBodyType.Fixed, true); b.body.collider(0).setSensor(true); this.emit('hole', b); }
  step() {
    this.t += DT; this.place(this.t); this.save2 = null;
    for (const b of this.balls) if (!b.gone) {
      if (b.hole) {
        for (const o of this.items) if (!o.gone) {
          const q = o.body.translation(), x = b.hp.x - q.x, y = b.hp.y + .5 - q.y, z = b.hp.z - q.z, d = Math.hypot(x, y, z);
          if (d < b.R) { const v = o.body.linvel(), k = 9 / Math.max(.6, d); o.body.setLinvel({ x: v.x * .9 + x * k * .1 - z * .25, y: v.y * .9 + y * k * .1 + .3, z: v.z * .9 + z * k * .1 + x * .25 }, true); }
        }
        if (this.t > b.end) { this.kill(b); this.boom(b.hp, b.R * 1.15, 60, 'hole'); }
        continue;
      }
      if (!b.hit && this.lv.wind) { const v = b.body.linvel(); b.body.setLinvel({ x: v.x + this.lv.wind * DT, y: v.y, z: v.z }, true); }
      const p = b.body.translation();
      if (b.type === 'split' && !b.done && !b.child && this.t - b.born > .16) {
        b.done = true; const v = b.body.linvel(), n = TIER.split[b.tier];
        for (let i = 0; i < n; i++) { const a = i - (n - 1) / 2; if (!a) continue; const c = this.ball({ x: p.x + a * .5, y: p.y + (i % 2) * .3, z: p.z }, { x: v.x + a * 1.9, y: v.y + (i % 2) * 1.6, z: v.z }, .4, b.body.mass(), 'split', b.tier); c.child = true; }
        this.emit('split', { p: { ...p } });
      }
      if (b.type === 'vortex' && !b.hit && p.z < .3) { b.hit = true; this.vortex(b, { ...p }, TIER.vortex[b.tier]); continue; }
      if (this.t - b.born > 6 || p.z < -40 || p.y < -3) this.kill(b);
    }
    this.w.step(this.q);
    const hits = [];
    this.q.drainContactForceEvents(e => hits.push([e.collider1(), e.collider2(), e.totalForceMagnitude()]));
    for (const [h1, h2, f] of hits) {
      const a = this.by.get(h1), b = this.by.get(h2);
      for (const [o, u, uh] of [[a, b, h2], [b, a, h1]]) {
        if (!o || o.gone) continue;
        if (o.ball) { if (!o.hit && uh !== this.ground) { o.hit = true; if (o.type) this.impact(o, u); } continue; }
        if (o.k === 'j' && f > 650) this.smash(o);
        if (o.k === 'x' && f > 600) this.light(o, .05);
        if (f > 900) o.dent = true;
      }
      if (f > 260) this.emit('knock', { f, k: (a && !a.ball ? a : b)?.k, p: (a || b).p, ball: !!(a?.ball || b?.ball) });
    }
    const due = this.fx.filter(e => e.t <= this.t); this.fx = this.fx.filter(e => e.t > this.t); for (const e of due) e.f();
    for (const o of this.items) if (!o.gone) {
      const p = o.body.translation();
      if (!o.down && o.target && (p.y < this.low - .1 || (this.off(p) && o.body.linvel().y < .5))) this.clear(o);
      if (p.y < -5 || Math.abs(p.z) > 50 || Math.abs(p.x) > 50) { this.clear(o); this.kill(o); } // always count a can before removing it
    }
    this.save();
    this.balls = this.balls.filter(b => !b.gone);
  }
  off(p) { return this.stands.every(s => p.y < s.p.y - .1 || Math.abs(p.x - s.p.x) > s.w / 2 + .45 || Math.abs(p.z - s.p.z) > s.d / 2 + .45); } // clear of every stand
  quiet() { // nothing left moving that could still win the level
    if (this.fx.length || this.balls.some(b => b.hole || (!b.hit && b.body.translation().y > .6 && this.t - b.born < 3))) return false;
    return this.items.every(o => { if (o.gone || o.down || !o.target) return true; const v = o.body.linvel(), w = o.body.angvel(); return Math.hypot(v.x, v.y, v.z) < 1.3 && Math.hypot(w.x, w.y, w.z) < .9; });
  }
  free() { this.w.free(); this.q.free(); }
}
