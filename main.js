import * as THREE from 'three';
import { getLevel, CAMPAIGN, WORLDS } from './levels.js';
import { Sim, solve, path, ORIGIN, DT, SPEED } from './sim.js';
import { canModel, ballModel, dent, burn, envMap, fairground, stall, standModel, duckModel, Particles, trail } from './art.js';
import { audio, wake, play } from './audio.js';
import { LOOKS, POW, USES, UPS, fresh } from './data.js';

const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const svg = (d, vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" fill="currentColor" aria-hidden="true">${d}</svg>`;
const ln = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  ticket: svg('<path fill="#d8322b" d="M1 7l16-4 1 3.2a2.3 2.3 0 0 0 1.200 4.400L20 14l-16 4-.9-3.300A2.300 2.300 0 0 0 1.900 10.300z" transform="translate(1.500 1.500)"/><path fill="none" stroke="#fff4e0" stroke-width="1.500" stroke-dasharray="1.800 1.600" d="M7.300 8.300l2.300 9"/><path fill="#ffc928" d="M14 7.500l1 1.900 2.100.1-1.500 1.500.6 2-1.900-.9-1.800 1.200.3-2.100-1.700-1.300 2.100-.4z"/>'),
  gem: svg('<path fill="#1aa7d8" d="M6 3h12l5 6.500L12 22 1 9.500z"/><path fill="#8be8ff" d="M6 3h12l-3 6.500H9z"/><path fill="#0b7ba8" d="M15 9.500h8L12 22z"/><path fill="#4fd0f2" d="M9 9.500h6L12 22z"/>'),
  star: svg('<path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.400L12 18.100l-6.500 3.600 1.400-7.400L1.500 9.200l7.300-.9z"/>'),
  gear: svg('<path fill-rule="evenodd" d="M10 1h4l.6 3 2 .9L19.200 3.200 22 6l-1.700 2.500.8 2 2.900.5v3l-3 .6-.8 1.900L21.800 19 19 21.800l-2.500-1.700-1.900.8L14 24h-4l-.6-3.100-1.900-.8L5 21.800 2.200 19l1.600-2.500-.8-1.900L0 14v-3l3-.5.8-2L2.200 6 5 3.200l2.400 1.700 2-.9zM12 8.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>'),
  pause: svg('<rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/>'),
  back: svg(`<path ${ln} stroke-width="3.500" d="M15 4l-8 8 8 8"/>`), lock: svg('<path d="M6 10V7a6 6 0 0 1 12 0v3h1.500v12h-15V10zm3 0h6V7a3 3 0 0 0-6 0z"/>'),
  ball: svg('<circle cx="12" cy="12" r="10.500" fill="#fff" stroke="#2b1412" stroke-width="1.500"/><path fill="none" stroke="#d8322b" stroke-width="1.800" d="M5 4.500c4 4 4 11 0 15M19 4.500c-4 4-4 11 0 15"/>'),
  can: svg('<rect x="5" y="2" width="14" height="20" rx="2.500" fill="#aeb6be"/><rect x="5" y="5" width="14" height="14" fill="#d8322b"/><path fill="#fff4e0" d="M5 13h14v4H5z"/>'),
  grid: svg('<rect x="2" y="2" width="9" height="9" rx="2"/><rect x="13" y="2" width="9" height="9" rx="2"/><rect x="2" y="13" width="9" height="9" rx="2"/><rect x="13" y="13" width="9" height="9" rx="2"/>'),
  code: svg(`<path ${ln} d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>`), box: svg('<path fill="#ffc928" d="M2 9h20v13H2z"/><path fill="#fff4e0" d="M10 9h4v13h-4zM1 5.500h22V10H1z"/><path fill="none" stroke="#fff4e0" stroke-width="2.200" d="M12 5.500C5 6 5 .5 8.500 1.500 11 2.200 12 5.500 12 5.500S13 2.200 15.500 1.500C19 .5 19 6 12 5.500z"/>'),
  fire: svg('<path fill="#ff5a0a" d="M12 1c1 5 7 7 7 13.500A7 7 0 0 1 5 14.500C5 11 7 9.500 7.500 7c1.500.8 2 2 2 3C11.500 8 12 4 12 1z"/><path fill="#ffd23b" d="M12 11c.5 2.500 3.500 3.500 3.500 6.500a3.500 3.500 0 0 1-7 0c0-2 1.200-2.500 1.500-4 .8.4 1 1 1 1.500.8-1 1-2.500 1-4z"/>'),
  heavy: svg('<circle cx="11.500" cy="13" r="9.500" fill="#3a3f47"/><ellipse cx="8" cy="9" rx="3" ry="2" fill="#8d96a2" transform="rotate(-35 8 9)"/>'),
  split: svg('<circle cx="12" cy="6.500" r="5" fill="#ff3d6e"/><circle cx="6" cy="16.500" r="5" fill="#ffb400"/><circle cx="18" cy="16.500" r="5" fill="#1fb6ff"/>'),
  zap: svg('<path fill="#0b8fc4" d="M14 1L4 14h6l-2 9 11-14h-6z"/><path fill="#5ff0ff" d="M12.800 5L7 12.500h5l-1.200 5L16 10.500h-5z"/>'),
  vortex: svg('<circle cx="12" cy="12" r="6" fill="#12061f"/><ellipse cx="12" cy="12" rx="11" ry="4" fill="none" stroke="#9b3dff" stroke-width="2.200" transform="rotate(-24 12 12)"/>'),
  arm: svg(`<path ${ln} d="M2 17h9M4 12h6M2 7h8M14 5l7 7-7 7"/>`), weight: svg('<path d="M8.500 7a4 4 0 1 1 7 0H18l3.500 14h-19L6 7zM12 3.500a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200z"/>'),
  line: svg('<circle cx="3.500" cy="19" r="3"/><circle cx="8.500" cy="13" r="2.400"/><circle cx="13.500" cy="9" r="2"/><circle cx="18" cy="6.500" r="1.600"/><circle cx="22" cy="5" r="1.200"/>'), extra: svg('<circle cx="9" cy="14" r="8"/><path d="M17 1h3v4h4v3h-4v4h-3V8h-4V5h4z"/>')
};
const short = n => n < 10000 ? n.toLocaleString() : n < 1e6 ? Math.floor(n / 100) / 10 + 'K' : Math.floor(n / 1e5) / 10 + 'M';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved game ---------- */
const KEY = 'can-clobber';
let S = fresh(), cloud = null, cloudT = 0;
function adopt(o) { const f = fresh(); S = { ...f, ...o, own: { ...f.own, ...o.own }, use: { ...f.use, ...o.use }, up: { ...f.up, ...o.up }, pw: { ...f.pw, ...o.pw }, set: { ...f.set, ...o.set } }; audio.on = S.set.sound; }
function save() { S.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} clearTimeout(cloudT); cloudT = setTimeout(push, 2500); }
let pushing = false;
async function push() { if (!cloud) return; if (pushing) { cloudT = setTimeout(push, 2000); return; } pushing = true; try { await cloud.set({ save: JSON.stringify(S), t: S.t }); } catch {} pushing = false; }
async function linkCloud() { // the same save on every device the player signs in on
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); const id = await user?.id?.(); if (!db || !id) return;
    const doc = db.doc('data/users/' + id + '/save'), s = await doc.get(), d = s.exists ? s.data() : null; cloud = doc;
    if (d && d.t > S.t && state !== 'play') { adopt(JSON.parse(d.save)); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} purse(); if (state === 'home') { setup(Math.min(S.open, nextLevel())); home(); } } else if (S.t > (d?.t || 0)) push();
  } catch {}
}
const buzz = ms => { if (S.set.buzz) try { navigator.vibrate?.(ms); } catch {} };

/* ---------- scene ---------- */
let R, renderer, scene, camera, parts, fair, booth, env, sim, lv, state = 'load', cur = 1, world = -1, boothKey = '';
let models = new Map(), stage, held, dots, rims, ring, aim = { x: 0, y: 3 }, dragging = null, power = null, uses = {}, balls = 0, used = 0, reload = 0, combo = 0, comboT = -9, earned = 0, gemsGot = 0, endT = 0, idleT = 0, lastThrow = 0, slow = 1, slowT = 0, shake = 0, time = 0, acc = 0, flashes = [], view = { w: 6, y: 3 };
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
const nextLevel = () => S.open;

function setup(n) {
  cur = n; lv = getLevel(n); sim?.free(); if (stage) scene.remove(stage); stage = new THREE.Group(); scene.add(stage); models.clear(); flashes.forEach(f => scene.remove(f.m)); flashes = [];
  $('fly').textContent = '';
  if (world !== lv.world) { if (fair) { scene.remove(fair); fair.traverse(o => { o.geometry?.dispose(); if (o.shadow?.map) o.shadow.map.dispose(); }); } fair = fairground(lv.world); scene.add(fair); scene.fog = fair.userData.fog; world = lv.world; }
  sim = new Sim(R, lv, event);
  let half = 1.6, top = 0; for (const s of lv.stands) half = Math.max(half, Math.abs(s.x) + s.w / 2 + (s.mv?.ax === 'x' ? s.mv.amp : 0)); for (const i of lv.items) top = Math.max(top, i.y + .5);
  view = { half: half + .55, top }; const bt = Math.max(6.6, top + 1.7), key = [S.use.stall, view.half, bt, world].join();
  if (key !== boothKey) { if (booth) { scene.remove(booth); booth.traverse(o => o.geometry?.dispose()); } booth = stall(S.use.stall, view.half, bt, fair.userData.theme.night); scene.add(booth); boothKey = key; }
  sim.stands.forEach(s => { const m = standModel(s, S.use.stall); stage.add(m); models.set(s, m); });
  sim.ducks.forEach(d => { const m = duckModel(); stage.add(m); models.set(d, m); });
  sim.items.forEach((o, i) => { const m = canModel(o.k, S.use.can, i, o.w); if (o.k !== '=' && o.k !== 'c') m.rotation.y = 0; stage.add(m); models.set(o, m); });
  let ys = 0; for (const i of lv.items) ys += i.y; aim = { x: 0, y: ys / lv.items.length }; power = null; dragging = null; uses = {}; for (const p of POW) uses[p.id] = USES[S.pw[p.id]];
  balls = lv.balls + S.up.extra; used = 0; reload = 0; combo = 0; comboT = -9; earned = 0; gemsGot = 0; endT = 0; idleT = 0; acc = 0; slow = 1; slowT = 0; lastThrow = 0;
  hold(); fit(); hud();
}
function fit() {
  const w = innerWidth, h = innerHeight, a = w / h; renderer.setSize(w, h, false); camera.aspect = a;
  const f = Math.max(50, 2 * Math.atan(Math.tan(Math.atan((view.half + .35) / 15)) / a) * 180 / Math.PI); camera.fov = Math.min(74, f); camera.updateProjectionMatrix(); parts.mat.uniforms.k.value = h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360));
}
function hold() { if (held) scene.remove(held); held = null; if (balls <= 0) return; held = ballModel(S.use.ball, power, power === 'heavy' ? .62 : .42); held.userData.r = held.scale.x; scene.add(held); }

const COL = { t: '#d9dde2', s: '#ffc21a', i: '#8b95a1', x: '#ff6a2a', g: '#ffcf33', b: '#fff7e8', j: '#d6f3ff', c: '#d9a05c', '=': '#d9a662' };
function event(type, d) {
  if (type === 'knock') {
    const v = clamp(d.f / 2600, .08, 1); play({ t: 'tin', g: 'tin', x: 'tin', s: 'steel', i: 'steel', j: 'tin' }[d.k] || 'wood', v, 28);
    if (d.ball && d.f > 1200) { const p = d.p; parts.burst(p, 6, (p, a) => parts.dot(p.x, p.y, p.z + .5, Math.cos(a) * 4, Math.sin(a) * 4, 2, .25, .35, '#fff2b8', { glow: .7 })); shake = Math.max(shake, .06 + v * .12); buzz(12); }
  }
  if (type === 'ball') { const m = ballModel(S.use.ball, d.type, d.r); stage.add(m); models.set(d, m); }
  if (type === 'smash') { play('glass', 0, 60); for (let i = 0; i < 16; i++) parts.bit(d.p.x + rnd(-.2, .2), d.p.y + rnd(-.4, .4), d.p.z, rnd(-4, 4), rnd(0, 6), rnd(-2, 5), rnd(1, 1.8), [rnd(.05, .2), rnd(.05, .2), .02], i % 3 ? '#d6f3ff' : '#e23b63'); }
  if (type === 'boom') {
    const p = d.p, c = d.kind === 'hole' ? ['#9b3dff', '#e0a6ff', '#5a1fd0'] : ['#ff6a12', '#ffd23b', '#ff2a00']; play('boom'); shake = Math.max(shake, d.kind === 'tnt' ? .4 : .55); buzz(45);
    parts.dot(p.x, p.y, p.z + .6, 0, 0, 0, .28, d.R * 2.6, '#ffe9a8', { glow: .9, grow: .5, al: .8 });
    for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28, b = rnd(-1, 1), v = rnd(2, 9) * d.R / 2.4, k = Math.sqrt(1 - b * b); parts.dot(p.x, p.y, p.z, Math.cos(a) * k * v, b * v + 1, Math.sin(a) * k * v, rnd(.35, .8), rnd(.8, 1.9), c[i % 3], { glow: .55, grow: -.5 }); }
    if (d.kind !== 'hole') for (let i = 0; i < 12; i++) parts.dot(p.x + rnd(-.6, .6), p.y + rnd(-.3, .6), p.z, rnd(-1.2, 1.2), rnd(1, 2.6), 0, rnd(.8, 1.5), rnd(1, 1.8), '#8b7a72', { grow: 1.3, al: .32 });
  }
  if (type === 'zap') { play('zap', 0, 40); const pts = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? .22 : 0; pts.push(new THREE.Vector3(d.a.x + (d.b.x - d.a.x) * u + rnd(-j, j), d.a.y + (d.b.y - d.a.y) * u + rnd(-j, j), d.a.z + (d.b.z - d.a.z) * u + .3)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 28, .055, 5), new THREE.MeshBasicMaterial({ color: '#d8fbff', transparent: true })); scene.add(m); flashes.push({ m, t: .22 }); parts.burst(d.b, 8, (p, a) => parts.dot(p.x, p.y, p.z + .4, Math.cos(a) * 5, Math.sin(a) * 5, 0, .3, .5, '#5ff0ff', { glow: 1 })); shake = Math.max(shake, .15); }
  if (type === 'hole') play('hole');
  if (type === 'split') { play('throw'); parts.burst(d.p, 12, (p, a) => parts.dot(p.x, p.y, p.z, Math.cos(a) * 5, Math.sin(a) * 5, 0, .35, .4, ['#ff3d6e', '#ffc51f', '#1fb6ff'][Math.random() * 3 | 0])); }
  if (type === 'down' && state === 'play') {
    combo = time - comboT < 1.1 ? combo + 1 : 1; comboT = time; const t = 2 + Math.min(6, combo >> 1); earned += t; play('down', combo - 1, 50); const p = d.body.translation();
    if (d.k === 'g') { if (!S.gold[cur]) { S.gold[cur] = 1; gemsGot++; S.gems++; save(); purse(1); play('gem'); fly(p, '+1 gem', 1); } parts.burst(p, 14, (p, a) => parts.dot(p.x, p.y + .4, p.z + .4, Math.cos(a) * 4, Math.sin(a) * 4 + 3, 1, .8, .5, '#ffe58a', { shape: 1, grav: 8 })); }
    else fly(p, '+' + t); if (combo === 5 || combo === 10 || combo === 20) fly({ x: 0, y: view.top + .3, z: 0 }, combo + ' in a row', 1);
    hud();
    if (sim.left === 0 && !endT) { endT = time + 1.2; if (!calm) { slow = .3; slowT = .55; } winParty(); }
  }
}
const world2 = p => { V.set(p.x, p.y, p.z).project(camera); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; };
function fly(p, text, big) { const e = document.createElement('span'), [x, y] = world2(p); e.textContent = text; if (big) e.className = 'c'; e.style.left = clamp(x, 60, innerWidth - 60) + 'px'; e.style.top = clamp(y, 120, innerHeight - 150) + 'px'; $('fly').append(e); setTimeout(() => e.remove(), 900); while ($('fly').children.length > 14) $('fly').firstChild.remove(); }
function winParty() { play('win'); buzz([30, 40, 30, 40, 80]); const c = ['#d8322b', '#ffc928', '#1aa7d8', '#fff4e0', '#2fb457', '#ff6bb0']; for (const s of [-1, 1]) for (let i = 0; i < 75; i++) parts.bit(s * (view.half - .3), 3 + rnd(-1, 1), 2, -s * rnd(1, 9), rnd(8, 20), rnd(-3, 5), rnd(2.5, 4.2), [rnd(.12, .26), rnd(.08, .15), .012], c[Math.random() * 6 | 0], { drag: .55, grav: 13 }); }

/* ---------- throwing ---------- */
const speed = () => SPEED[S.up.arm];
function throwAt(x, y) {
  if (state !== 'play' || balls <= 0 || reload > 0 || endT || !held) return;
  intro = 9; const id = power, v = solve(x, y, .3, speed()); sim.throwBall(v, id, id ? S.pw[id] - 1 : 0, S.up.weight); play('throw'); buzz(10);
  if (id) { uses[id]--; power = null; } used++; if (!S.inf) balls--; lastThrow = time; idleT = 0; reload = .42; scene.remove(held); held = null; $('hint').hidden = true; hud();
}
const down = e => {
  wake(); if (state !== 'play' || (dragging && !e.isPrimary)) return; dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: aim.x, ay: aim.y, moved: false, pts: [[e.clientX, e.clientY, performance.now()]] }; try { $('view').setPointerCapture(e.pointerId); } catch {}
};
const cancelZone = y => y > innerHeight - 96;
const move = e => {
  const d = dragging; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 7) d.moved = true;
  d.pts.push([e.clientX, e.clientY, performance.now()]); if (d.pts.length > 12) d.pts.shift(); d.cancel = d.moved && !S.set.flick && cancelZone(e.clientY) && d.y < innerHeight - 110;
  if (S.set.flick) return; const k = 30 * Math.tan(camera.fov * Math.PI / 360) / innerHeight * 1.25;
  aim.x = clamp(d.ax + dx * k, -view.half - 2.5, view.half + 2.5); aim.y = clamp(d.ay - dy * k, .6, view.top + 2.5);
};
const up = e => {
  const d = dragging; if (!d || d.id !== e.pointerId) return; dragging = null; if (e.type === 'pointercancel') return;
  if (S.set.flick) {
    const now = performance.now(), p = d.pts.find(q => now - q[2] < 130) || d.pts[0], t = Math.max(16, now - p[2]), vx = (e.clientX - p[0]) / t, vy = (p[1] - e.clientY) / t; if (vy < .25) return;
    const s = vy * 1000 / innerHeight, y = clamp(1 + (s - .5) * 1.7, .8, view.top + 3), x = clamp(vx / vy * 9 * .8, -view.half - 3, view.half + 3); aim = { x, y }; throwAt(x, y); return;
  }
  if (d.cancel) { aim = { x: d.ax, y: d.ay }; return; } if (d.moved) throwAt(aim.x, aim.y);
};
function keys(e) {
  if (e.target.tagName === 'INPUT') return; const k = e.key; if (k === 'Escape') { if (state === 'play') pause(); else if (state === 'pause') resume(); else if (state === 'page') leave(); return; } if (state !== 'play') return; wake();
  const st = e.shiftKey ? .08 : .25; if (k === 'ArrowLeft') aim.x -= st; else if (k === 'ArrowRight') aim.x += st; else if (k === 'ArrowUp') aim.y += st; else if (k === 'ArrowDown') aim.y -= st; else if (k === ' ') { if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur(); if (!e.repeat) throwAt(aim.x, aim.y); } else return; keyAim = time + 3; e.preventDefault(); aim.x = clamp(aim.x, -view.half - 2.5, view.half + 2.5); aim.y = clamp(aim.y, .6, view.top + 2.5);
}
let keyAim = -1, auto = null, intro = 9, errors = 0;
// After a win or a loss the game moves on by itself: a = { t: seconds left, all, f: what to do }
const later = (sec, f) => { auto = { t: sec, all: sec, f }; };

/* ---------- frame loop ---------- */
let prev = 0, fps = 60, slowFrames = 0;
function pose(o, k) { const m = models.get(o); if (!m) return; const a = o.a || o.p, p = o.p; m.position.set(a.x + (p.x - a.x) * k, a.y + (p.y - a.y) * k, a.z + (p.z - a.z) * k); if (o.q) { Q.set(o.b.x, o.b.y, o.b.z, o.b.w); Q2.set(o.q.x, o.q.y, o.q.z, o.q.w); m.quaternion.copy(Q.slerp(Q2, k)); }
  if (intro < 1.6 && o.id !== undefined) { const u = clamp((intro - .05 - (p.y - 1.4) * .11) / .3, 0, 1); m.position.y += (1 - u * u) * 7; if (u >= 1 && !o.landed) { o.landed = true; if (o.target) play(o.k === 's' || o.k === 'i' ? 'steel' : 'tin', .22, 45); } } }
export function frame(ms) {
  const dt = Math.min(.05, (ms - prev) / 1000 || .016); prev = ms; fps += (1 / Math.max(.004, dt) - fps) * .05;
  try { tick(dt); renderer.render(scene, camera); errors = 0; } catch (e) { console.error(e); if (++errors === 3) { if (state === 'play' || state === 'end') begin(cur); else setup(cur); } } // never let one bad frame stop the game
  if (dt > .03) { if (++slowFrames > 90 && renderer.getPixelRatio() > 1.1) { renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() * .75)); fit(); slowFrames = 0; } } else slowFrames = Math.max(0, slowFrames - 1);
}
export function tick(dt) {
  if (auto) { if (state !== 'end') auto = null; else { auto.t -= dt; const b = $('auto'); if (b) b.style.width = clamp(1 - auto.t / auto.all, 0, 1) * 100 + '%'; if (auto.t <= 0) { const f = auto.f; auto = null; f(); } } }
  intro += dt; const run = state === 'play' || state === 'home' || state === 'end'; time += dt; if (slowT > 0) { slowT -= dt; if (slowT <= 0) slow = 1; }
  if (run) {
    acc += dt * slow; let n = 0; while (acc >= DT && n++ < 4) { sim.step(); acc -= DT; } if (acc > DT) acc = 0; const k = acc / DT;
    for (const o of sim.stands) pose(o, k); for (const o of sim.ducks) pose(o, k);
    for (const [o, m] of models) {
      if (o.gone) { stage.remove(m); models.delete(o); continue; } if (o.ball || o.id !== undefined) pose(o, k);
      if (o.dent && !o.dented) { o.dented = true; dent(m); } if (o.burn && !o.burnt) { o.burnt = true; burn(m); }
      if (o.burnt && Math.random() < .12) parts.dot(m.position.x, m.position.y + .3, m.position.z, 0, 1.2, 0, .7, .6, '#5b4a44', { grow: 1, al: .4 });
      if (o.ball && o.hole) { m.scale.setScalar(o.r * (1.6 + Math.sin(time * 18) * .15)); m.rotation.set(time * 3, time * 6, 0); for (let i = 0; i < 3; i++) { const a = rnd(0, 6.28), r = o.R; parts.dot(o.hp.x + Math.cos(a) * r, o.hp.y + Math.sin(a) * r, o.hp.z + rnd(-1, 1), -Math.cos(a) * r * 2.2 - Math.sin(a) * 3, -Math.sin(a) * r * 2.2 + Math.cos(a) * 3, 0, .42, .5, i ? '#a14dff' : '#ff7be5', { glow: .9 }); } }
      else if (o.ball && !o.hit) trail(parts, ['fire', 'zap', 'vortex'].includes(o.type) ? o.type : S.use.trail, m.position, time);
    }
  }
  if (reload > 0 && (reload -= dt) <= 0 && balls > 0) hold();
  if (held) { const pop = Math.min(1, held.userData.a = (held.userData.a || 0) + dt * 5); held.position.set(ORIGIN.x, ORIGIN.y + Math.sin(time * 2.4) * .04, ORIGIN.z); held.scale.setScalar(held.userData.r * (.4 + .6 * pop)); held.rotation.set(-.15, Math.sin(time * .8) * .45, 0); held.visible = state === 'play' || state === 'pause'; if (power === 'fire' || power === 'zap' || power === 'vortex') if (Math.random() < .5) trail(parts, power, held.position, time, 2); }
  // aiming line
  const show = state === 'play' && held && !endT && !S.set.flick && ((dragging?.moved && !dragging.cancel) || time < keyAim); dots.visible = rims.visible = !!show; ring.visible = false;
  if (show) {
    const p = path(solve(aim.x, aim.y, .3, speed()), lv.wind), total = p.length / 3; let endI = total; for (let i = 0; i < total; i++) if (p[i * 3 + 2] < .5) { endI = i; break; }
    const part = [.62, .75, .88, 1][S.up.line], N = 13, o = new THREE.Object3D(); for (let i = 0; i < N; i++) { const u = (.12 + .88 * (i + (time * 2 % 1)) / N) * part * endI, j = Math.min(total - 1, u | 0); o.position.set(p[j * 3], p[j * 3 + 1], p[j * 3 + 2]); const q = .0105 * (15 - o.position.z) * (1 - .35 * i / N); o.scale.setScalar(q); o.updateMatrix(); dots.setMatrixAt(i, o.matrix); o.scale.setScalar(q * 1.4); o.updateMatrix(); rims.setMatrixAt(i, o.matrix); } dots.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
    if (S.up.line >= 3) { ring.visible = true; const j = Math.min(total - 1, endI); ring.position.set(p[j * 3], p[j * 3 + 1], p[j * 3 + 2] + .15); }
  }
  if (dragging?.cancel) hint('Let go here to cancel the throw'); else if ($('hint').dataset.c) { $('hint').hidden = true; delete $('hint').dataset.c; }
  for (const f of flashes) { f.t -= dt; f.m.material.opacity = f.t / .22; if (f.t <= 0) { scene.remove(f.m); f.m.geometry.dispose(); } } flashes = flashes.filter(f => f.t > 0);
  if (state !== 'pause' && state !== 'page') parts.update(dt * slow); fair.userData.spin.forEach(f => f(time)); const w = lv.wind / 6; booth.userData.flags.forEach((f, i) => { f.rotation.z = w * .55 + Math.sin(time * 2.5 + i) * .09; f.rotation.y = Math.sin(time * 3 + i * .7) * .3; });
  if (world === 3 && Math.random() < .5) parts.dot(rnd(-7, 7), 10, rnd(-4, 6), rnd(-.3, .3) + lv.wind * .3, -1.6, 0, 5, rnd(.08, .17), '#fff', { al: .9 });
  if (lv.wind && Math.random() < .12) parts.dot(-Math.sign(lv.wind) * 6, rnd(2, 7), rnd(0, 5), lv.wind * 2.2, 0, 0, 2.2, .14, '#fff', { al: .55 });
  // camera
  shake *= Math.exp(-dt * 7); const s = calm ? 0 : shake, sway = state === 'home' ? Math.sin(time * .35) * 1.6 : aim.x * .06; camera.position.set(camera.position.x + (sway - camera.position.x) * Math.min(1, dt * 4), 4.2, 15); const lift = Math.max(0, view.top - 6) * .16; camera.lookAt(sway * .2, 2.2 + lift + (state === 'home' ? 1.1 : 0), 0); camera.position.x += rnd(-s, s) * .4; camera.position.y += rnd(-s, s) * .4;
  if (state === 'play') { if (endT && time > endT) win(); else if (!endT && balls <= 0) { if (sim.quiet()) idleT += dt; else idleT = Math.max(0, idleT - dt); if (idleT > .5 || time - lastThrow > 5) lose(); } }
}

/* ---------- screens ---------- */
const only = (...ids) => { for (const i of ['home', 'hud', 'over', 'page']) $(i).hidden = !ids.includes(i); };
function purse(pop) { document.querySelectorAll('[data-tickets]').forEach(e => { e.innerHTML = I.ticket + short(S.tickets); }); document.querySelectorAll('[data-gems]').forEach(e => { e.innerHTML = I.gem + short(S.gems); if (pop) { e.classList.remove('pop'); e.offsetWidth; e.classList.add('pop'); } }); }
function hint(t) { const h = $('hint'); h.textContent = t; h.hidden = false; h.dataset.c = 1; }
function hud() {
  $('lvl').textContent = 'Level ' + cur; $('balls').innerHTML = I.ball + (S.inf ? 'Free' : balls); $('cans').innerHTML = I.can + sim?.left; $('wind').hidden = !lv.wind;
  $('wind').innerHTML = `<svg viewBox="0 0 30 20" style="transform:scaleX(${lv.wind < 0 ? -1 : 1})"><path d="M2 10h20M15 3l9 7-9 7" fill="none" stroke="#0f7f94" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>Wind ` + Math.abs(lv.wind).toFixed(0);
  $('pows').innerHTML = POW.map(p => { const own = S.pw[p.id], n = uses[p.id] || 0; return own ? `<button data-p="${p.id}" class="${power === p.id ? 'on' : ''}" ${n ? '' : 'disabled'} aria-label="${p.name}, ${n} left">${I[p.id]}<b>${n}</b></button>` : `<button data-p="${p.id}" class="lock" aria-label="${p.name}, costs ${p.cost[0]} gems">${I[p.id]}<b>${I.gem}${p.cost[0]}</b></button>`; }).join('');
}
function home() { state = 'home'; only('home'); purse(); const w = WORLDS[lv.world]; $('play').innerHTML = `Play level ${cur}<small>${w.name}</small>`; $('devbtn').hidden = !S.dev; if (held) held.visible = false; }
function begin(n) { auto = null; setup(n); intro = calm ? 9 : 0; state = 'play'; only('hud'); hud(); const w = WORLDS[lv.world], first = (n - 1) % 8 === 0 && n <= CAMPAIGN && n > 1; const t = n === 1 ? (S.set.flick ? 'Swipe up from the ball to throw. Faster goes higher.' : 'Drag up to aim along the dots, then let go to throw. Knock every can off the stand.') : n === 2 && !S.set.flick ? 'Changed your mind? Drag down to the bottom of the screen to cancel.' : first ? `${w.name}. New here: ${w.note.toLowerCase()}.` : lv.boss ? 'Big stack! Clear it for 3 gems.' : ''; $('hint').textContent = t; $('hint').hidden = !t; delete $('hint').dataset.c; }
function pause() { state = 'pause'; only('hud', 'over'); $('card').innerHTML = `<h2>Paused</h2><p>Level ${cur}, ${sim.left} left to knock down</p><button class="go" data-a="resume">Keep playing</button><div class="two"><button data-a="again">Restart</button><button data-a="home">Home</button></div>${settings()}`; }
function resume() { state = 'play'; only('hud'); }
const settings = () => `<div class="set"><span>Sound</span><button data-a="sound">${S.set.sound ? 'On' : 'Off'}</button></div><div class="set"><span>Vibration</span><button data-a="buzz">${S.set.buzz ? 'On' : 'Off'}</button></div><div class="set"><span>Throwing</span><button data-a="flick">${S.set.flick ? 'Swipe' : 'Aim line'}</button></div>`;
let taps = 0;
function sets() { only('home', 'over'); state = 'sets'; $('card').innerHTML = `<h2>Settings</h2>${settings()}<div class="two"><claude-share style="flex:1"></claude-share><claude-comment style="flex:1"></claude-comment></div><button class="go" data-a="close">Done</button><button data-a="ver" style="background:none;box-shadow:none;color:#7a4b3a;font:500 14px Outfit,sans-serif;min-height:44px;padding:6px">Can You Do It version 1.2</button>`; }
let boxes = [], picked = false;
function win() {
  state = 'end'; const first = !S.stars[cur], old = S.stars[cur] || 0, stars = used <= lv.par ? 3 : used <= Math.ceil((lv.par + lv.balls) / 2) ? 2 : 1;
  let t = earned + 20 + cur * 2 + Math.max(0, S.inf ? 0 : balls) * 6; if (!first) t = Math.ceil(t / 2); let g = gemsGot; if (stars === 3 && old < 3) { g++; S.gems++; } if (lv.boss && first) { g += 3; S.gems += 3; }
  S.tickets += t; S.stars[cur] = Math.max(old, stars); if (cur === S.open) S.open++; const m = 1 + cur * .04, v = [30, 45, 60, 80, 110, 160]; boxes = [0, 1, 2].map(() => Math.random() < .06 ? { g: 1 } : { t: Math.round(v[Math.random() ** 1.5 * 6 | 0] * m / (first ? 1 : 2) / 5) * 5 }); picked = false; save(); purse(1);
  only('over'); $('card').innerHTML = `<h2>${lv.boss ? 'Big stack beaten!' : stars === 3 ? 'All down!' : 'Level clear!'}</h2><div class="stars">${[0, 1, 2].map(i => I.star.replace('<svg', `<svg class="${i < stars ? 'on' : ''}" style="animation-delay:${.15 + i * .22}s"`)).join('')}</div><p>${used} ${used === 1 ? 'ball' : 'balls'} used. ${stars < 3 ? `Use ${lv.par} or fewer for three stars.` : 'Perfect throwing.'}</p><div class="won num"><span>${I.ticket}<b id="tn" style="font-weight:400">0</b></span>${g ? `<span>${I.gem}+${g}</span>` : ''}</div><p style="font-weight:700" id="pk">Pick a prize box</p><div class="boxes">${[0, 1, 2].map(i => `<button data-box="${i}" aria-label="Prize box ${i + 1}">${I.box}<span>&nbsp;</span></button>`).join('')}</div><button class="go auto" data-a="next"><i id="auto"></i><span>Next level</span></button><div class="two"><button data-a="again">Replay</button><button data-a="looks">Spend</button><button data-a="home">Home</button></div>`;
  for (let i = 0; i < stars; i++) setTimeout(() => play('star', i, 0), 150 + i * 220); const t0 = performance.now(), el = $('tn'); const f = () => { if (!el.isConnected) return; const k = Math.min(1, (performance.now() - t0) / 900); el.textContent = '+' + Math.round(t * k); if (k < 1) { play('ticket', k * 11 | 0, 70); requestAnimationFrame(f); } }; f(); if (g) setTimeout(() => play('gem'), 950);
  later(5, () => { pick(Math.random() * 3 | 0); }); // nobody picked: open one for them, then go on
}
function pick(i) { if (picked) return; picked = true; const b = boxes[i]; if (b.g) { S.gems++; play('gem'); } else { S.tickets += b.t; play('buy'); } buzz(30); save(); purse(1); document.querySelectorAll('[data-box]').forEach((e, j) => { const q = boxes[j]; e.disabled = true; if (j === i) e.className = 'hit'; e.innerHTML = (q.g ? I.gem : I.ticket) + `<span>+${q.g || q.t}</span>`; }); later(1.6, () => begin(cur + 1)); $('pk').textContent = b.g ? 'A gem! Lucky pick.' : `You won ${b.t} tickets!`; for (let k = 0; k < 40; k++) parts.bit(rnd(-1, 1), 4, 6, rnd(-4, 4), rnd(3, 11), rnd(-1, 2), 2.4, [.26, .14, .01], k % 2 ? '#d8322b' : '#ffc928', { grav: 12 }); }
function lose() {
  state = 'end'; const t = Math.ceil(earned / 2); S.tickets += t; save(); purse(); play('lose'); only('over');
  const next = POW.find(p => !S.pw[p.id]); $('card').innerHTML = `<h2>${sim.left <= 3 ? 'So close!' : 'Out of balls'}</h2><p>${sim.left} still standing. You keep ${t} tickets.</p><div class="won num"><span>${I.ticket}${S.tickets.toLocaleString()}</span><span>${I.gem}${S.gems}</span></div><button class="go auto" data-a="again"><i id="auto"></i><span>Trying again</span></button><div class="two"><button data-a="power">${next && S.gems >= next.cost[0] ? 'Get ' + next.name : 'Power shop'}</button><button data-a="home">Home</button></div>`;
  later(2.6, () => begin(cur));
}

let tab = 'ball', kind = '', from = 'home';
function page(k) { if (state !== 'page') from = state === 'play' || state === 'pause' ? 'play' : 'home'; state = 'page'; kind = k; only('page'); purse(); draw(); $('pbody').parentNode.scrollTop = 0; if (k === 'levels') document.querySelector('.lv .now')?.scrollIntoView({ block: 'center' }); }
function leave() { if (from === 'play' && !endT) { for (const p of POW) if (!uses[p.id] && S.pw[p.id] && !spent[p.id]) uses[p.id] = USES[S.pw[p.id]]; resume(); hud(); } else { setup(S.open); home(); } }
let spent = {};
function draw() {
  const B = $('pbody'), T = $('tabs'); T.hidden = kind !== 'looks';
  if (kind === 'levels') { $('ptitle').textContent = 'Levels'; const upto = Math.max(CAMPAIGN, Math.ceil((S.open + 1) / 8) * 8); let h = ''; for (let w = 0; w * 8 < upto; w++) { const W = WORLDS[w % 5]; h += `<h3 class="sec">${w < 5 ? W.name : 'Endless: ' + W.name}</h3><p class="sub">${w < 5 ? W.note : 'Bigger stacks, new every level'}</p><div class="lv">`; for (let n = w * 8 + 1; n <= w * 8 + 8; n++) { const s = S.stars[n] || 0, ok = n <= S.open; h += `<button data-l="${n}" class="${n === S.open ? 'now' : n % 8 === 0 && ok ? 'boss' : ''}" ${ok ? '' : 'disabled'} aria-label="Level ${n}${ok ? ', ' + s + ' stars' : ', locked'}">${n}<span>${ok ? [0, 1, 2].map(i => I.star.replace('<svg', `<svg class="${i < s ? 'on' : ''}"`)).join('') : I.lock}</span></button>`; } h += '</div>'; } B.innerHTML = h; }
  if (kind === 'looks') { $('ptitle').textContent = 'Prize booth'; T.innerHTML = Object.entries(LOOKS).map(([k, v]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${v.name}</button>`).join(''); B.innerHTML = `<div class="grid">${LOOKS[tab].items.map(i => { const own = S.own[tab].includes(i.id), on = S.use[tab] === i.id; return `<button class="item ${on ? 'on' : own || S.tickets >= i.cost ? '' : 'no'}" data-i="${i.id}"><canvas width="168" height="168" data-th="${tab}:${i.id}"></canvas>${i.name}<em>${on ? 'Using' : own ? 'Tap to use' : I.ticket + i.cost.toLocaleString()}</em></button>`; }).join('')}</div>`; thumbs(); }
  if (kind === 'power') { $('ptitle').textContent = 'Power shop'; const row = (ic, name, text, lvl, cost, key) => `<div class="pow">${ic}<h3>${name}<span class="pips">${cost.map((_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</span></h3><p>${text}</p><button data-buy="${key}" ${lvl >= cost.length || S.gems < cost[lvl] ? 'disabled' : ''}>${lvl >= cost.length ? 'Max' : I.gem + cost[lvl]}</button></div>`;
    B.innerHTML = `<h3 class="sec" style="margin-top:4px">Power balls</h3><p class="sub">Use one in place of a normal throw. They refill every level.</p>` + POW.map(p => row(`<canvas width="168" height="168" data-th="pow:${p.id}"></canvas>`, p.name, S.pw[p.id] >= 3 ? 'Fully powered, two per level' : (S.pw[p.id] ? 'Next: ' + p.tiers[S.pw[p.id]].toLowerCase() : p.tiers[0]), S.pw[p.id], p.cost, 'pw:' + p.id)).join('') + `<h3 class="sec">Upgrades</h3><p class="sub">Always on, for every ball.</p>` + UPS.map(u => row(I[u.id], u.name, u.text, S.up[u.id], u.cost, 'up:' + u.id)).join('') + `<h3 class="sec">Where gems come from</h3><p class="sub">Knock down a golden can (1), get three stars for the first time (1), beat a big stack every eighth level (3), and now and then a prize box.</p>`; thumbs(); }
  if (kind === 'dev') { $('ptitle').textContent = 'Dev mode'; B.innerHTML = `<div class="dev"><button data-d="t1">+1,000 tickets</button><button data-d="t2">+50,000 tickets</button><button data-d="g1">+25 gems</button><button data-d="g2">+1,000 gems</button><button class="full ${S.inf ? 'on' : ''}" data-d="inf">Unlimited balls: ${S.inf ? 'on' : 'off'}</button><button data-d="max">Max all powers</button><button data-d="nopow">Clear all powers</button><button data-d="own">Own every look</button><button data-d="lv">Unlock 40 levels</button><button data-d="zero">Set both to 0</button><button class="red" data-d="wipe">Reset the game</button><div class="full jump"><input id="jump" type="number" inputmode="numeric" min="1" max="999" placeholder="Level number" aria-label="Level number"><button class="go" data-d="jump">Go to level</button></div><button class="full" data-d="off">Turn developer mode off</button></div><p class="sub" style="margin-top:14px" id="dmsg">Everything here is free and saved to your game.</p>`; }
}
let wipe = 0;
function devDo(d) {
  if (d === 't1') S.tickets += 1000; if (d === 't2') S.tickets += 50000; if (d === 'g1') S.gems += 25; if (d === 'g2') S.gems += 1000; if (d === 'inf') S.inf = !S.inf; if (d === 'zero') S.tickets = S.gems = 0;
  if (d === 'max') { for (const p of POW) S.pw[p.id] = 3; for (const u of UPS) S.up[u.id] = u.cost.length; } if (d === 'nopow') { for (const p of POW) S.pw[p.id] = 0; for (const u of UPS) S.up[u.id] = 0; }
  if (d === 'own') for (const k in LOOKS) S.own[k] = LOOKS[k].items.map(i => i.id); if (d === 'lv') S.open = Math.max(S.open, CAMPAIGN);
  if (d === 'jump') { const n = clamp(parseInt($('jump').value) || 1, 1, 999); S.open = Math.max(S.open, n); save(); begin(n); return; } if (d === 'off') { S.dev = S.inf = false; save(); from = 'home'; leave(); return; }
  if (d === 'wipe') { if (!wipe) { wipe = 1; setTimeout(() => wipe = 0, 3500); $('dmsg').textContent = 'Tap Reset again to wipe everything. This cannot be undone.'; return; } const s = S.set; S = fresh(); S.set = s; S.dev = true; wipe = 0; }
  play('buy'); save(); purse(1); draw(); $('dmsg').textContent = 'Done and saved.';
}
// little 3D pictures for the shops, drawn once each
const pics = {}; let rt, ts, tc;
function thumbs() {
  const list = [...document.querySelectorAll('canvas[data-th]')], next = () => { const c = list.shift(); if (!c || !c.isConnected) return; const k = c.dataset.th; pics[k] ??= shoot(k); c.getContext('2d').drawImage(pics[k], 0, 0); requestAnimationFrame(next); }; for (const c of list) if (pics[c.dataset.th]) c.getContext('2d').drawImage(pics[c.dataset.th], 0, 0); next();
}
function shoot(k) {
  const [t, id] = k.split(':'), N = 168, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  if (t === 'stall') { const s = LOOKS.stall.items.find(i => i.id === id); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? s.b : s.a; g.fillRect(i * 24, 30, 24, 58); g.beginPath(); g.arc(i * 24 + 12, 88, 12, 0, 7); g.fill(); } g.fillStyle = s.a; g.fillRect(6, 88, 9, 62); g.fillRect(153, 88, 9, 62); g.fillRect(0, 134, 168, 20); g.fillStyle = s.b; g.fillRect(0, 141, 168, 6); return c; }
  if (t === 'trail') { const m = { smoke: ['#c9beb2', 0], bubbles: ['#53b7d8', 3], stars: ['#f7b100', 1], hearts: ['#ff3f7a', 2] }[id]; if (id === 'rainbow') ['#ff3b3b', '#ff9a1f', '#ffe72f', '#2fd467', '#2aa3ff', '#9b4dff'].forEach((q, i) => { g.strokeStyle = q; g.lineWidth = 9; g.beginPath(); g.arc(20, 150, 112 - i * 9, -1.5, -.35); g.stroke(); }); else if (m) for (let i = 0; i < 6; i++) { const x = 20 + i * 20, y = 140 - i * 17, r = 6 + i * 2.2; g.fillStyle = g.strokeStyle = m[0]; g.lineWidth = 3; g.beginPath(); if (m[1] === 1) for (let j = 0; j < 10; j++) { const a = j * .628 - 1.57, q = j % 2 ? r * .5 : r * 1.2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } else if (m[1] === 2) { g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * .4, x - r * .8, y - r * 1.6, x, y - r * .4); g.bezierCurveTo(x + r * .8, y - r * 1.6, x + r * 2, y - r * .4, x, y + r); } else g.arc(x, y, r, 0, 7); g.closePath(); m[1] === 3 ? g.stroke() : g.fill(); } g.drawImage(pics['ball:' + S.use.ball] ??= shoot('ball:' + S.use.ball), 100, 8, 64, 64); return c; }
  if (!rt) { rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); ts = new THREE.Scene(); ts.environment = env; const l = new THREE.DirectionalLight('#fff', 2.4); l.position.set(-2, 4, 5); ts.add(l, new THREE.HemisphereLight('#fff', '#c9a98a', 1.4)); tc = new THREE.PerspectiveCamera(26, 1, .1, 20); tc.position.set(0, .7, 5); tc.lookAt(0, 0, 0); }
  let m; if (t === 'can') { m = new THREE.Group(); [[-.42, -.5, 0], [.42, -.5, 1], [0, .5, 2]].forEach(([x, y, i]) => { const q = canModel('t', id, i); q.position.set(x, y, 0); q.rotation.y = 0; m.add(q); }); m.scale.setScalar(.92); } else { m = ballModel(id, t === 'pow' ? id : null, id === 'planet' || id === 'vortex' ? .6 : .92); m.rotation.set(.12, -.2, 0); }
  ts.add(m); const col = renderer.getClearColor(new THREE.Color()), al = renderer.getClearAlpha(); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(ts, tc); const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); renderer.setRenderTarget(null); renderer.setClearColor(col, al); ts.remove(m);
  const im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, al = px[a + 3] / 255 || 1; for (let i = 0; i < 3; i++) im.data[b + i] = 255 * Math.min(1, px[a + i] / 255 / al) ** .4545; im.data[b + 3] = px[a + 3]; } g.putImageData(im, 0, 0); return c;
}

function clicks(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); const D = b.dataset; if (!D.i && !D.buy && !D.box && !D.d) play('tap');
  if (b.id === 'play') return begin(cur); if (b.id === 'setbtn') return sets(); if (b.id === 'devbtn') return page('dev'); if (b.id === 'tolevels') return page('levels'); if (b.id === 'tolooks') return page('looks'); if (b.id === 'topower') return page('power'); if (b.id === 'pause') return pause(); if (b.id === 'back') return leave();
  if (D.p) { const p = D.p; if (!S.pw[p]) { spent = Object.fromEntries(POW.map(q => [q.id, S.pw[q.id] > 0])); return page('power'); } power = power === p ? null : p; if (balls > 0 && reload <= 0) hold(); return hud(); }
  if (D.l) return begin(+D.l); if (D.t) { tab = D.t; return draw(); } if (D.box) return pick(+D.box); if (D.d) return devDo(D.d);
  if (D.i) { const it = LOOKS[tab].items.find(i => i.id === D.i); if (!S.own[tab].includes(it.id)) { if (S.tickets < it.cost) { play('no'); b.querySelector('em').textContent = `Need ${(it.cost - S.tickets).toLocaleString()} more`; return; } S.tickets -= it.cost; S.own[tab].push(it.id); play('buy'); } else play('tap'); S.use[tab] = it.id; save(); purse(); boothKey = ''; return draw(); }
  if (D.buy) { const [g, id] = D.buy.split(':'), it = (g === 'pw' ? POW : UPS).find(i => i.id === id), l = S[g][id]; if (l >= it.cost.length || S.gems < it.cost[l]) return play('no'); S.gems -= it.cost[l]; S[g][id]++; play('buy'); buzz(25); save(); purse(1); const y = $('pbody').parentNode.scrollTop; draw(); $('pbody').parentNode.scrollTop = y; return; }
  const a = D.a; if (a === 'resume') resume(); if (a === 'again') begin(cur); if (a === 'home') { setup(S.open); home(); } if (a === 'next') { if (!picked) pick(Math.random() * 3 | 0); begin(cur + 1); } if (a === 'close') home(); if (a === 'looks') page('looks'); if (a === 'power') page('power');
  if (a === 'sound' || a === 'buzz' || a === 'flick') { S.set[a] = !S.set[a]; audio.on = S.set.sound; save(); state === 'sets' ? sets() : pause(); }
  if (a === 'ver' && ++taps >= 5) { taps = 0; S.dev = true; save(); play('gem'); page('dev'); }
}

export function start(rapier, data) {
  R = rapier; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) adopt(o); } catch {} if (data?.save && data.save.t > S.t) adopt(data.save); audio.on = S.set.sound;
  renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  scene = new THREE.Scene(); env = envMap(renderer); scene.environment = env; camera = new THREE.PerspectiveCamera(50, 1, .1, 200); camera.position.set(0, 4.2, 15); parts = new Particles(scene);
  dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true, fog: false }), 13); dots.frustumCulled = false; dots.renderOrder = 9; rims = new THREE.InstancedMesh(dots.geometry, new THREE.MeshBasicMaterial({ color: '#2b1412', depthTest: false, transparent: true, fog: false }), 13); rims.frustumCulled = false; rims.renderOrder = 8; scene.add(rims); ring = new THREE.Mesh(new THREE.RingGeometry(.34, .46, 32), new THREE.MeshBasicMaterial({ color: '#ffc928', depthTest: false, transparent: true })); ring.renderOrder = 8; scene.add(dots, ring);
  $('setbtn').innerHTML = I.gear; $('devbtn').innerHTML = I.code; $('pause').innerHTML = I.pause; $('back').innerHTML = I.back; $('tolevels').innerHTML = I.grid + 'Levels'; $('tolooks').innerHTML = I.ticket + 'Prize booth'; $('topower').innerHTML = I.gem + 'Power shop';
  const c = $('view'); c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); addEventListener('click', clicks); addEventListener('keydown', keys); addEventListener('resize', fit); addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play' && !endT) pause(); push(); } prev = performance.now(); });
  setup(data?.level || S.open); if (data?.playing) begin(cur); else home(); $('load').hidden = true;
  window.claude?.hot?.snapshot?.(() => ({ save: S, level: cur, playing: state === 'play' || state === 'pause' }));
  if (!window.__test) renderer.setAnimationLoop(frame); else Object.assign(window.__test, { tick, draw: () => renderer.render(scene, camera), get: () => ({ cur, state, S, sim, lv, balls, used, aim, uses, camera, renderer }), throwAt, begin, page, home });
  linkCloud();
}
