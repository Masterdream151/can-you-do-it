// Models, painted textures, the fairground and the particles.
import * as THREE from 'three';
import { PITCH } from './levels.js';
import { LOOKS } from './data.js';
const TAU = Math.PI * 2, C = c => new THREE.Color(c);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const memo = {}, once = (k, f) => memo[k] ??= f();
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const starPath = (g, x, y, r, n = 5, k = .45) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- cans ---------- */
const PROFILE = [[0, -.46, .02], [.32, -.46, .05], [.345, -.5, .06], [.38, -.49, .07], [.38, -.45, .08], [.362, -.43, .1], [.37, -.4, .11], [.37, -.2, .3], [.37, 0, .5], [.37, .2, .7], [.37, .4, .89], [.362, .43, .9], [.38, .45, .92], [.38, .49, .93], [.345, .5, .94], [.32, .46, .95], [0, .46, .98]];
const lathe = (pts, seg = 28) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), uv = g.attributes.uv, n = pts.length; if (pts[0][2] !== undefined) for (let i = 0; i < uv.count; i++) uv.setY(i, pts[i % n][2]); return g; };
const canGeo = once('can', () => lathe(PROFILE));
const dents = [1, 2, 3].map(s => { const g = canGeo.clone(), p = g.attributes.position, hits = [0, 1, 2].map(i => [s * 2.1 + i * 2.3, (i - 1) * .24, .14 + .05 * ((s + i) % 3)]);
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, z); if (r < .2) continue; const a = Math.atan2(z, x); let k = 0; for (const [ha, hy, d] of hits) { const da = Math.atan2(Math.sin(a - ha), Math.cos(a - ha)); k += d * Math.exp(-(da * da * 5 + (y - hy) ** 2 * 16)); } const q = 1 - Math.min(.5, k / r); p.setXYZ(i, x * q, y + k * .12, z * q); }
  g.computeVertexNormals(); return g; });
// label area is v .1 to .9, the rest is bare metal
function canMat(key, paint, o = {}) {
  return once('m' + key, () => {
    const W = 512, H = 256, a = H * .1, b = H * .9;
    const map = cv(W, H, g => { g.fillStyle = '#d9dde2'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, a, W, b - a); g.clip(); g.translate(0, a); paint(g, W, b - a); g.restore(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, a, W, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, b - 3, W, 3); });
    const mr = cv(4, 64, g => { g.fillStyle = '#004cff'; g.fillRect(0, 0, 4, 64); g.fillStyle = `rgb(0,${o.rough ?? 115},${o.metal ?? 30})`; g.fillRect(0, 6.4, 4, 51.2); });
    const m = tex(mr, false);
    const face = tex(map); face.offset.x = .25; // turn the label to the front
    return new THREE.MeshStandardMaterial({ map: face, metalnessMap: m, roughnessMap: m, metalness: 1, roughness: 1, envMapIntensity: .8 });
  });
}
const HUES = [['#d8322b', '#fff1d6', '#f7b52c'], ['#f2a71b', '#fff6df', '#c92f3b'], ['#13857f', '#fdf3da', '#f26a2e']];
const SKINS = {
  soup(g, w, h, i) { const [a, b, c] = HUES[i]; g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, h * .56, w, h); g.fillStyle = c; g.fillRect(0, h * .52, w, h * .07); for (const x of [w * .25, w * .75]) { disc(g, x, h * .5, h * .33, c); disc(g, x, h * .5, h * .28, b); g.fillStyle = a; starPath(g, x, h * .51, h * .2); g.fill(); } },
  stripes(g, w, h, i) { const c = [['#1d5fd1', '#fff'], ['#e8336d', '#fff'], ['#0d9f6e', '#fff']][i]; for (let k = 0; k < 16; k++) { g.fillStyle = c[k % 2]; g.fillRect(k * w / 16, 0, w / 16 + 1, h); } g.fillStyle = c[0]; g.fillRect(0, h * .36, w, h * .28); g.fillStyle = '#fff'; for (let k = 0; k < 8; k++) { starPath(g, (k + .5) * w / 8, h * .5, h * .1); g.fill(); } },
  dots(g, w, h, i) { const c = [['#ff5f8f', '#fff3b8'], ['#6a4bd8', '#8ff0d8'], ['#ffb400', '#6b2a10']][i]; g.fillStyle = c[0]; g.fillRect(0, 0, w, h); for (let y = 0; y < 5; y++) for (let x = -1; x < 14; x++) disc(g, (x + (y % 2) / 2) * w / 13 + 10, (y + .5) * h / 5, h * .075, c[1]); },
  drip(g, w, h, i) { const c = [['#ff3d2e', '#ffd23f'], ['#18b7e8', '#ff4f9a'], ['#7ed321', '#7a2ce0']][i]; g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, w, h); c.forEach((q, j) => { g.fillStyle = q; for (let x = 0; x < 16; x++) { const l = h * (.25 + .4 * Math.abs(Math.sin(x * 2.7 + i + j * 2))) * (j ? .62 : 1); g.beginPath(); g.roundRect(x * w / 16 - 2, -20, w / 16 + 4, l + 20, 17); g.fill(); } }); },
  robot(g, w, h, i) { const c = ['#8fa7b8', '#e2873c', '#58b09c'][i]; g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .8, w, 6); for (const x of [w * .25, w * .75]) { g.fillStyle = '#20282f'; g.beginPath(); g.roundRect(x - 78, h * .12, 156, h * .6, 18); g.fill(); disc(g, x - 36, h * .36, 21, '#5ff2ff'); disc(g, x + 36, h * .36, 21, '#5ff2ff'); disc(g, x - 36, h * .36, 9, '#063c48'); disc(g, x + 36, h * .36, 9, '#063c48'); g.fillStyle = '#5ff2ff'; for (let k = 0; k < 6; k++) g.fillRect(x - 44 + k * 15, h * .55, 10, 16); } for (let k = 0; k < 12; k++) disc(g, (k + .5) * w / 12, h * .9, 5, '#fff8'); },
  monster(g, w, h, i) { const c = ['#7bc142', '#a457d6', '#ef6b51'][i]; g.fillStyle = c; g.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) disc(g, (k * 97) % w, (k * 53) % h, 6 + k % 5, 'rgba(0,0,0,.1)'); for (const x of [w * .25, w * .75]) { disc(g, x, h * .33, 40, '#fff'); disc(g, x + 5, h * .35, 20, '#26180f'); disc(g, x + 12, h * .3, 6, '#fff'); g.fillStyle = '#3a1020'; g.beginPath(); g.roundRect(x - 62, h * .62, 124, h * .24, 20); g.fill(); g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x - 50 + k * 21, h * .62); g.lineTo(x - 32 + k * 21, h * .62); g.lineTo(x - 41 + k * 21, h * .74); g.fill(); } } },
  galaxy(g, w, h, i) { const c = [['#1a0f45', '#e0489b', '#4a7bff'], ['#062a3f', '#1fd1b2', '#7a5cff'], ['#2b0b33', '#ff8a3d', '#c62bd1']][i]; g.fillStyle = c[0]; g.fillRect(0, 0, w, h); for (let k = 0; k < 14; k++) { const x = (k * 137) % w, y = (k * 71) % h, r = 60 + k * 5 % 50, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c[1 + k % 2] + '99'); q.addColorStop(1, c[1 + k % 2] + '00'); g.fillStyle = q; g.fillRect(0, 0, w, h); } for (let k = 0; k < 110; k++) disc(g, (k * 193) % w, (k * 89) % h, k % 9 ? 1.4 : 3, '#fff'); },
  melt(g, w, h, i) { const c = ['#ff2fb3', '#ffe72f', '#2ff5c8', '#7a3cff', '#ff7a1a']; for (let x = 0; x < w; x += 2) for (let k = 0; k < 9; k++) { const y = k * h / 7 - 30 + Math.sin(x / w * TAU * 3 + k * .6 + i * 2) * 16 + Math.sin(x / w * TAU * 7 + i) * 7; g.fillStyle = c[(k + i * 2) % 5]; g.fillRect(x, y, 2, h); } }
};
const text = (g, s, x, y, size, c) => { g.fillStyle = c; g.font = `900 ${size}px "Titan One", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const wood = (base, line) => once('wood' + base, () => tex(cv(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.strokeStyle = line; g.globalAlpha = .1 + (k % 5) * .05; g.lineWidth = 1 + k % 3; const y = (k * 43) % h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 6 * Math.sin(k), w * .6, y - 6 * Math.cos(k), w, y); g.stroke(); } })));
const MATS = {
  s: () => canMat('steel', (g, w, h) => { g.fillStyle = '#8b939c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { g.fillStyle = k % 2 ? '#fff1' : '#0001'; g.fillRect(0, k * h / 60, w, 2); } g.fillStyle = '#ffc21a'; g.fillRect(0, h * .32, w, h * .36); g.fillStyle = '#23262b'; for (let k = 0; k < 16; k++) { g.beginPath(); const x = k * w / 16; g.moveTo(x, h * .68); g.lineTo(x + 16, h * .68); g.lineTo(x + 46, h * .32); g.lineTo(x + 30, h * .32); g.fill(); } }, { rough: 90, metal: 170 }),
  i: () => canMat('iron', (g, w, h) => { g.fillStyle = '#2b2f36'; g.fillRect(0, 0, w, h); g.fillStyle = '#3c424b'; g.fillRect(0, h * .1, w, 10); g.fillRect(0, h * .84, w, 10); for (const x of [w * .25, w * .75]) { g.strokeStyle = '#aab3bd'; g.lineWidth = 6; g.beginPath(); g.arc(x, h * .5, h * .3, 0, TAU); g.stroke(); text(g, '100', x, h * .53, 58, '#e8edf2'); } }, { rough: 130, metal: 200 }),
  x: () => canMat('tnt', (g, w, h) => { g.fillStyle = '#c71f1f'; g.fillRect(0, 0, w, h); for (let k = 0; k < 12; k++) { g.fillStyle = '#0003'; g.fillRect(k * w / 12, 0, 5, h); } g.fillStyle = '#fff3d9'; g.fillRect(0, h * .27, w, h * .48); for (const x of [w * .25, w * .75]) text(g, 'TNT', x, h * .53, 84, '#1d1512'); }),
  g: () => canMat('gold', (g, w, h) => { g.fillStyle = '#ffbf1f'; g.fillRect(0, 0, w, h); for (const x of [w * .25, w * .75]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 34, h * .36); g.lineTo(x + 34, h * .36); g.lineTo(x + 54, h * .5); g.lineTo(x, h * .82); g.lineTo(x - 54, h * .5); g.fill(); g.fillStyle = '#23b7e5'; g.beginPath(); g.moveTo(x - 28, h * .4); g.lineTo(x + 28, h * .4); g.lineTo(x + 43, h * .5); g.lineTo(x, h * .75); g.lineTo(x - 43, h * .5); g.fill(); } }, { rough: 60, metal: 215 }),
  c: () => once('crate', () => new THREE.MeshStandardMaterial({ roughness: .8, map: tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#c98a45'; g.fillRect(0, 0, w, h); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#bd7d3a' : '#d49a56'; g.fillRect(0, k * h / 5, w, h / 5 - 4); } g.strokeStyle = '#8a5523'; g.lineWidth = 6; g.strokeRect(17, 17, w - 34, h - 34); g.strokeStyle = '#e0ac69'; g.lineWidth = 28; g.strokeRect(14, 14, w - 28, h - 28); g.beginPath(); g.moveTo(24, h - 24); g.lineTo(w - 24, 24); g.stroke(); for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) disc(g, x, y, 5, '#6b4220'); })) })),
  b: () => once('bottle', () => new THREE.MeshStandardMaterial({ roughness: .25, map: tex(cv(64, 256, (g, w, h) => { g.fillStyle = '#fff7e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8322b'; g.fillRect(0, h * .24, w, h * .08); g.fillRect(0, h * .56, w, h * .05); g.fillRect(0, h * .64, w, h * .02); })) })),
  '=': () => once('plank', () => new THREE.MeshStandardMaterial({ map: wood('#d9a662', '#7a4a1c'), roughness: .75 })),
  glass: () => once('glass', () => new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: .34, roughness: .05, metalness: .1, envMapIntensity: 1.6, depthWrite: false })),
  jam: i => once('jam' + i, () => new THREE.MeshStandardMaterial({ color: ['#d61f4e', '#f29b12', '#7a2bbf'][i], roughness: .3 })),
  lid: () => once('lid', () => new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: .45 }))
};
const bottleGeo = once('bg', () => { const p = [[0, -.725], [.33, -.725], [.36, -.69], [.36, .05], [.33, .2], [.2, .38], [.165, .48], [.165, .64], [.2, .66], [.2, .725], [0, .725]]; return lathe(p.map(([r, y]) => [r, y, (y + .725) / 1.45])); });
const jarGeo = once('jg', () => lathe([[0, -.5, 0], [.33, -.5, 0], [.37, -.45, 0], [.37, .26, 0], [.29, .36, 0], [.29, .4, 0]]));
const jamGeo = once('jm', () => new THREE.CylinderGeometry(.33, .33, .6, 20)), lidGeo = once('ld', () => new THREE.CylinderGeometry(.32, .32, .13, 24)), crateGeo = once('cg', () => new THREE.BoxGeometry(.78, 1, .78));
const plankGeo = w => once('pg' + w.toFixed(2), () => new THREE.BoxGeometry(w - .02, .16, .72));
export function canModel(k, skin, i, w) {
  const v = i % 3; let m;
  if (k === '=') m = new THREE.Mesh(plankGeo(w), MATS['=']());
  else if (k === 'c') m = new THREE.Mesh(crateGeo, MATS.c());
  else if (k === 'b') m = new THREE.Mesh(bottleGeo, MATS.b());
  else if (k === 'j') { m = new THREE.Mesh(jamGeo, MATS.jam(v)); m.geometry = jamGeo; const g = new THREE.Mesh(jarGeo, MATS.glass()), l = new THREE.Mesh(lidGeo, MATS.lid()); l.position.y = .435; l.castShadow = true; m.add(g, l); const shift = new THREE.Group(); m.position.y = -.13; shift.add(m); g.position.y = .13; l.position.y += .13; m.castShadow = true; return shift; }
  else m = new THREE.Mesh(canGeo, k === 't' ? canMat(skin + v, (g, W, H) => (SKINS[skin] || SKINS.soup)(g, W, H, v)) : MATS[k]());
  m.castShadow = m.receiveShadow = true; return m;
}
export function dent(m) { if (m.geometry === canGeo) m.geometry = dents[Math.random() * 3 | 0]; }
const burnt = () => once('burnt', () => new THREE.MeshStandardMaterial({ color: '#2a211d', roughness: .7, metalness: .4 }));
export function burn(m) { if (m.isMesh && m.geometry !== plankGeo) m.material = burnt(); }

/* ---------- balls ---------- */
const BW = 512, BH = 256;
const BALL = {
  baseball(g) { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, BW, BH); g.lineWidth = 5; for (const s of [0, 1]) { g.strokeStyle = '#d8322b'; g.beginPath(); for (let x = 0; x <= BW; x += 4) g.lineTo(x, BH / 2 + (s ? 1 : -1) * 46 + Math.sin(x / BW * TAU * 2) * 34); g.stroke(); g.lineWidth = 4; for (let x = 0; x < BW; x += 14) { const y = BH / 2 + (s ? 1 : -1) * 46 + Math.sin(x / BW * TAU * 2) * 34; g.beginPath(); g.moveTo(x - 4, y - 11); g.lineTo(x + 3, y); g.lineTo(x - 4, y + 11); g.stroke(); } } },
  tennis(g) { g.fillStyle = '#cfe82f'; g.fillRect(0, 0, BW, BH); for (let k = 0; k < 2500; k++) { g.fillStyle = k % 2 ? '#fff3' : '#5a6b0022'; g.fillRect(Math.random() * BW, Math.random() * BH, 3, 2); } g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); for (let x = 0; x <= BW; x += 4) g.lineTo(x, BH / 2 + Math.sin(x / BW * TAU * 2) * 62); g.stroke(); },
  beach(g) { ['#e8332c', '#fff', '#ffc928', '#fff', '#1d8fe0', '#fff', '#2fb457', '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * BW / 8, 0, BW / 8 + 1, BH); }); g.fillStyle = '#fff'; g.fillRect(0, 0, BW, 22); g.fillRect(0, BH - 22, BW, 22); },
  basket(g) { g.fillStyle = '#e2701c'; g.fillRect(0, 0, BW, BH); for (let k = 0; k < 1800; k++) disc(g, (k * 61) % BW, (k * 37) % BH, 1.3, '#a8480c'); g.strokeStyle = '#24130a'; g.lineWidth = 8; g.strokeRect(-9, BH / 2, BW + 18, 1); for (const x of [0, BW / 2, BW]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, BH); g.stroke(); } for (const x of [BW / 4, BW * 3 / 4]) { g.beginPath(); g.ellipse(x, BH / 2, 62, 92, 0, 0, TAU); g.stroke(); } },
  melon(g) { g.fillStyle = '#3f9a3a'; g.fillRect(0, 0, BW, BH); g.fillStyle = '#1c5a27'; for (let k = 0; k < 10; k++) { g.beginPath(); for (let y = 0; y <= BH; y += 8) g.lineTo(k * BW / 10 + Math.sin(y * .13 + k) * 9, y); for (let y = BH; y >= 0; y -= 8) g.lineTo(k * BW / 10 + 21 + Math.sin(y * .16 + k * 2) * 9, y); g.fill(); } },
  eight(g) { g.fillStyle = '#15151b'; g.fillRect(0, 0, BW, BH); for (const x of [BW / 4, BW * 3 / 4]) { disc(g, x, BH / 2, 50, '#fff'); text(g, '8', x, BH / 2 + 4, 74, '#15151b'); } },
  smile(g) { g.fillStyle = '#ffd02a'; g.fillRect(0, 0, BW, BH); for (const x of [BW / 4, BW * 3 / 4]) { g.fillStyle = '#3a2208'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 24, 102, 9, 17, 0, 0, TAU); g.fill(); } g.beginPath(); g.arc(x, 128, 44, .15, Math.PI - .15); g.closePath(); g.fill(); g.fillStyle = '#e8486a'; g.beginPath(); g.ellipse(x, 160, 20, 10, 0, 0, TAU); g.fill(); } },
  eye(g) { g.fillStyle = '#fdf6f1'; g.fillRect(0, 0, BW, BH); g.strokeStyle = '#d6334a'; g.lineWidth = 2; for (let k = 0; k < 40; k++) { let x = (k * 67) % BW, y = k % 2 ? 0 : BH; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += rnd(-12, 12); y += (k % 2 ? 1 : -1) * 15; g.lineTo(x, y); } g.stroke(); } for (const x of [BW / 4, BW * 3 / 4]) { disc(g, x, 128, 50, '#0f5f8f'); disc(g, x, 128, 43, '#28b0e0'); disc(g, x, 128, 22, '#0b0b12'); disc(g, x + 13, 112, 10, '#fff'); } },
  planet(g) { ['#e9b872', '#c9793f', '#f4dcae', '#b65a34', '#eec78b', '#d38e52', '#f7e6c4', '#a94f30'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, BH); for (let x = 0; x <= BW; x += 8) g.lineTo(x, i * BH / 8 + Math.sin(x / BW * TAU * 3 + i) * 5); g.lineTo(BW, BH); g.fill(); }); g.fillStyle = '#c23b22'; g.beginPath(); g.ellipse(BW / 4, 158, 42, 19, 0, 0, TAU); g.fill(); },
  swirl(g) { const c = ['#ff2fb3', '#ffe72f', '#2ff5c8', '#7a3cff']; for (let y = 0; y < BH; y += 2) for (let k = 0; k < 9; k++) { g.fillStyle = c[k % 4]; g.fillRect(k * BW / 8 - 64 + Math.sin(y / BH * 9) * 40, y, BW / 8 + 1, 2); } },
  disco(g) { for (let y = 0; y < 14; y++) for (let x = 0; x < 28; x++) { const l = 62 + ((x * 7 + y * 13) % 11) * 3.4; g.fillStyle = `hsl(${(x * 40 + y * 70) % 360} ${(x + y) % 4 ? 8 : 80}% ${l}%)`; g.fillRect(x * BW / 28, y * BH / 14, BW / 28 - 2, BH / 14 - 2); } }
};
const sphere = once('sp', () => new THREE.SphereGeometry(1, 32, 24));
const POWM = {
  fire: () => new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: 1.1, emissiveMap: tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#ff5a0a'; g.fillRect(0, 0, w, h); for (let k = 0; k < 46; k++) { const x = (k * 83) % w, y = (k * 47) % h; for (const q of [-w, 0, w]) disc(g, x + q, y, 6 + k % 13, ['#ffd23b', '#ff8a12', '#b3170a'][k % 3]); } })) }),
  heavy: () => new THREE.MeshStandardMaterial({ color: '#3a3f47', metalness: .9, roughness: .38 }),
  split: () => new THREE.MeshStandardMaterial({ roughness: .4, map: tex(cv(256, 128, (g, w, h) => ['#ff3d6e', '#fff', '#ffc51f', '#fff', '#1fb6ff', '#fff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 6, 0, i % 2 ? 8 : w / 6 + 1, h); if (i % 2) { g.fillStyle = ['#ff3d6e', '#ffc51f', '#1fb6ff'][(i - 1) / 2]; g.fillRect(i * w / 6 + 8, 0, w / 6, h); } }))) }),
  zap: () => new THREE.MeshStandardMaterial({ color: '#04263a', emissive: '#fff', emissiveIntensity: 1, roughness: .3, emissiveMap: tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#063a63'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { g.strokeStyle = k % 2 ? '#fff' : '#5ff0ff'; g.lineWidth = 2 + k % 3; g.beginPath(); let x = (k * 61) % w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 12) g.lineTo(x += rnd(-13, 13), y); g.stroke(); } })) }),
  vortex: () => new THREE.MeshStandardMaterial({ color: '#0a0412', emissive: '#8a2bff', emissiveIntensity: .35, roughness: .15 })
};
export function ballModel(skin, power, r = .42) {
  const mat = power ? once('p' + power, POWM[power]) : once('b' + skin, () => new THREE.MeshStandardMaterial({ map: tex(cv(BW, BH, BALL[skin] || BALL.baseball)), roughness: skin === 'disco' ? .15 : ['eight', 'eye', 'smile'].includes(skin) ? .18 : .6, metalness: skin === 'disco' ? .85 : 0 }));
  const m = new THREE.Mesh(sphere, mat); m.scale.setScalar(r); m.castShadow = true;
  if (!power && skin === 'planet') { const ring = new THREE.Mesh(once('ring', () => new THREE.RingGeometry(1.3, 1.9, 40)), once('ringm', () => new THREE.MeshStandardMaterial({ color: '#f0d3a0', side: THREE.DoubleSide, transparent: true, opacity: .8 }))); ring.rotation.x = 1.25; m.add(ring); }
  if (power === 'vortex') { const ring = new THREE.Mesh(once('tor', () => new THREE.TorusGeometry(1.45, .09, 8, 40)), once('torm', () => new THREE.MeshBasicMaterial({ color: '#c06bff' }))); ring.rotation.x = 1.2; m.add(ring); }
  return m;
}

/* ---------- fairground ---------- */
const THEMES = [
  { sky: ['#1b93d1', '#7fd0ea', '#fdf0cf'], ground: '#c79257', far: ['#5fb7a8', '#8fd0bf'], sun: '#fff1cf', si: 2.6, hemi: ['#cdeeff', '#c79a68', 1.5], sea: '#1fa3b8' },
  { sky: ['#4f9fd0', '#f6cf8c', '#ffe9bd'], ground: '#c9a043', far: ['#c5652b', '#8c8f3a'], sun: '#ffe2a8', si: 2.7, hemi: ['#ffe9c4', '#a87a35', 1.4] },
  { sky: ['#7a2c6e', '#e8544f', '#ffc069'], ground: '#d98750', far: ['#a5414a', '#c9604a'], sun: '#ffc48a', si: 2.6, hemi: ['#ffb99a', '#a5553f', 1.5], mesa: 1 },
  { sky: ['#5b9fd8', '#b5dcf2', '#f7fbff'], ground: '#c9dcec', far: ['#a9c9e2', '#cfe2f0'], sun: '#fff8ec', si: 2.3, hemi: ['#e8f5ff', '#b8cde0', 1.6], snow: 1 },
  { sky: ['#0b0f36', '#3a1f6b', '#c2408a'], ground: '#4b3568', far: ['#241a52', '#35226a'], sun: '#cdbbff', si: 1.7, hemi: ['#8f86ff', '#5b2f5e', 1.5], night: 1 }
];
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, envMapIntensity: .45, ...o });
export function envMap(renderer) {
  const s = new THREE.Scene(), box = new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: tex(cv(8, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#dff3ff'); q.addColorStop(.48, '#ffffff'); q.addColorStop(.53, '#9b7a5a'); q.addColorStop(1, '#4a3526'); g.fillStyle = q; g.fillRect(0, 0, w, h); })) })); s.add(box);
  for (const [x, y, z, w, h] of [[-9, 8, 9, 5, 9], [10, 6, 6, 3, 10], [0, 14, 2, 10, 4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 4.6), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
export function fairground(world) {
  const T = THEMES[world], G = new THREE.Group(), spin = [];
  const add = (geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.s) m.scale.set(...o.s); if (o.r) m.rotation.set(...o.r); m.receiveShadow = !!o.rs; m.castShadow = !!o.cs; (o.to || G).add(m); return m; };
  const flat = (c) => new THREE.MeshLambertMaterial({ color: c, fog: true });
  add(new THREE.SphereGeometry(90, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: tex(cv(512, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * .56); q.addColorStop(0, T.sky[0]); q.addColorStop(.62, T.sky[1]); q.addColorStop(1, T.sky[2]); g.fillStyle = q; g.fillRect(0, 0, w, h); })) }));
  if (T.night) { const p = []; for (let k = 0; k < 260; k++) p.push(rnd(-60, 60), rnd(6, 62), -62); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff', size: 2.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 }))); }
  // ground
  const boards = tex(cv(256, 256, (g, w, h) => { g.fillStyle = T.ground; g.fillRect(0, 0, w, h); if (T.snow) { for (let k = 0; k < 50; k++) disc(g, Math.random() * w, Math.random() * h, 8 + Math.random() * 14, '#f4f9fd66'); } else for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#0000000f' : '#ffffff12'; g.fillRect(k * w / 8, 0, w / 8, h); g.fillStyle = '#00000030'; g.fillRect(k * w / 8, 0, 3, h); g.fillRect(k * w / 8, (k * 97) % h, w / 8, 3); } })); boards.wrapT = THREE.RepeatWrapping; boards.repeat.set(9, 9);
  add(new THREE.PlaneGeometry(60, 40), std('#fff', { map: boards }), 0, 0, 4, { r: [-Math.PI / 2, 0, 0], rs: 1 });
  add(new THREE.PlaneGeometry(220, 160), T.sea ? std(T.sea, { roughness: .35, metalness: .1 }) : flat(T.ground), 0, -.3, -60, { r: [-Math.PI / 2, 0, 0] });
  // far shapes
  for (let i = 0; i < 11; i++) { const x = (i - 5) * 12 + rnd(-3, 3), z = -48 - (i % 3) * 7; if (T.mesa) add(new THREE.CylinderGeometry(rnd(3, 5), rnd(6, 8), rnd(6, 13), 7), flat(T.far[i % 2]), x, 3, z); else if (T.snow) { for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry(3.4 - k * .8, 5, 7), flat(k === 2 ? '#fff' : '#3f7f78'), x, 1.6 + k * 2.6, z + 12); add(new THREE.SphereGeometry(9, 12, 8), flat(T.far[i % 2]), x + 6, -2, z - 6, { s: [1.3, 1, 1] }); } else add(new THREE.SphereGeometry(9, 14, 8), flat(T.far[i % 2]), x, -3.5, z, { s: [1.4, T.sea ? .7 : 1, 1] }); }
  // clouds
  if (!T.night) for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set((i - 2.5) * 15 + rnd(-4, 4), 19 + (i * 7) % 12, -55); for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: T.mesa ? '#ffb08a' : '#fff', fog: false, transparent: true, opacity: .85 }), (k - 1.5) * 2.3, k % 3 ? .9 : 0, 0, { s: [2.4, 1.5 + (k % 2) * .5, 1], to: g }); G.add(g); spin.push(t => { g.position.x += .003; if (g.position.x > 48) g.position.x = -48; }); }
  // ferris wheel
  const W = new THREE.Group(); W.position.set(-8.5, 9.5, -27); const steel = flat(T.night ? '#e6d8ff' : '#fff7ea');
  for (const r of [7, 5]) add(new THREE.TorusGeometry(r, .14, 6, 48), steel, 0, 0, 0, { to: W });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(new THREE.BoxGeometry(.12, 14, .12), steel, 0, 0, 0, { to: W, r: [0, 0, a / 2] }); const car = add(new THREE.CylinderGeometry(.62, .45, .95, 8), flat(['#e23b2e', '#ffc928', '#2a9fd8', '#f07cae'][i % 4]), Math.cos(a) * 7, Math.sin(a) * 7, .3, { to: W }); if (T.night) { const l = add(new THREE.SphereGeometry(.2, 6, 5), new THREE.MeshBasicMaterial({ color: ['#ffd76b', '#ff6bb0', '#6be3ff'][i % 3] }), Math.cos(a + .26) * 7, Math.sin(a + .26) * 7, .3, { to: W }); } spin.push(() => { car.rotation.z = -W.rotation.z; }); }
  G.add(W); spin.push(t => { W.rotation.z = t * .12; });
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(.3, 11.5, .3), steel, -8.5 + s * 2.3, 4.2, -27.4, { r: [0, 0, s * .42] });
  // tents
  [[8, -22, 3.6, '#e23b2e'], [14.5, -27, 4.4, '#2a7fc9'], [-17, -22, 3.8, '#f0a21c'], [2.5, -31, 3.4, '#1f9b84']].forEach(([x, z, r, c]) => { const st = once('tent' + c, () => tex(cv(256, 8, (g, w) => { for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#fff6e6' : c; g.fillRect(k * 16, 0, 16, 8); } }))); const m = new THREE.MeshLambertMaterial({ map: st }); add(new THREE.CylinderGeometry(r, r, 3.2, 20, 1, true), m, x, 1.6, z); add(new THREE.ConeGeometry(r * 1.22, 3.4, 20, 1, true), m, x, 4.9, z); add(new THREE.ConeGeometry(.35, 1, 4), flat('#ffc928'), x + .35, 7.1, z, { r: [0, 0, -1.57] }); });
  const sun = new THREE.DirectionalLight(T.sun, T.si * .72); sun.position.set(-6, 14, 11); sun.target.position.set(0, 2, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 2; c.far = 34; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  G.add(sun, sun.target, new THREE.HemisphereLight(T.hemi[0], T.hemi[1], T.hemi[2] * .5));
  G.userData = { spin, theme: T, fog: new THREE.Fog(T.sky[2], 34, 105) }; return G;
}
// The stall: posts, scalloped awning, low wall and bunting, sized to the level
export function stall(id, half, top, night) {
  const S = LOOKS.stall.items.find(s => s.id === id) || LOOKS.stall.items[0], G = new THREE.Group(), a = std(S.a, { side: THREE.DoubleSide }), b = std(S.b, { side: THREE.DoubleSide });
  const add = (g, m, x, y, z) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; G.add(q); return q; };
  const strip = once('st' + S.id, () => { const t = tex(cv(64, 64, g => { g.fillStyle = S.b; g.fillRect(0, 0, 64, 64); g.fillStyle = S.a; for (let k = -1; k < 2; k++) { g.beginPath(); g.moveTo(0, k * 64 + 32); g.lineTo(64, k * 64 - 32); g.lineTo(64, k * 64); g.lineTo(0, k * 64 + 64); g.fill(); } })); t.wrapT = THREE.RepeatWrapping; return t; });
  const ps = strip.clone(); ps.repeat.set(1, 6); ps.needsUpdate = true;
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.17, .17, top, 14), std('#fff', { map: ps, roughness: .5 }), s * half, top / 2, -1.2); add(new THREE.SphereGeometry(.3, 14, 10), std('#ffc928', { metalness: .6, roughness: .3 }), s * half, top + .15, -1.2); }
  const n = Math.max(6, Math.round(half * 2 / .75)) | 1, w = half * 2.12 / n, drop = new THREE.Shape(); drop.moveTo(-w / 2, 0); drop.lineTo(-w / 2, -.35); drop.absarc(0, -.35, w / 2, Math.PI, TAU, false); drop.lineTo(w / 2, 0); const dg = new THREE.ShapeGeometry(drop, 10);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, m = i % 2 ? b : a; const r = add(new THREE.PlaneGeometry(w, 2.6), m, x, top + .55, -1.75); r.rotation.x = -1.05; add(dg, m, x, top - .06, -.62); }
  const wall = strip.clone(); wall.repeat.set(1, 1); const wt = tex(cv(512, 64, (g, W, H) => { g.fillStyle = S.a; g.fillRect(0, 0, W, H); for (let k = 0; k < 16; k++) { g.fillStyle = S.b; g.beginPath(); g.moveTo(k * 32 + 16, 10); g.lineTo(k * 32 + 28, 32); g.lineTo(k * 32 + 16, 54); g.lineTo(k * 32 + 4, 32); g.fill(); } })); wt.repeat.set(1, 1);
  add(new THREE.BoxGeometry(14, 1.6, .3), std('#fff', { map: wt }), 0, .8, -4.6);
  const tri = new THREE.Shape([new THREE.Vector2(-.24, 0), new THREE.Vector2(.24, 0), new THREE.Vector2(0, -.52)]), tg = new THREE.ShapeGeometry(tri), flags = [], cs = ['#ffc928', S.a, '#2ab4c9', S.b];
  const fn = Math.round(half * 2 / .62); for (let i = 0; i < fn; i++) { const u = (i + .5) / fn * 2 - 1, f = add(tg, new THREE.MeshLambertMaterial({ color: cs[i % 4], side: THREE.DoubleSide }), u * half, top - 1.05 - (1 - u * u) * .5, -1.2); f.castShadow = false; flags.push(f); }
  if (night) { const bg = new THREE.SphereGeometry(.11, 8, 6); for (let i = 0; i < n + 1; i++) add(bg, new THREE.MeshBasicMaterial({ color: i % 2 ? '#fff0b8' : '#ffcf5a' }), (i - n / 2) * w, top - .08, -.55).castShadow = false; const l = new THREE.PointLight('#ffca7a', 60, 18); l.position.set(0, top - .4, 3); G.add(l); }
  G.userData.flags = flags; return G;
}
export function standModel(s, id) {
  const S = LOOKS.stall.items.find(q => q.id === id) || LOOKS.stall.items[0], G = new THREE.Group(), add = (g, m, y) => { const q = new THREE.Mesh(g, m); q.position.y = y; q.castShadow = q.receiveShadow = true; G.add(q); return q; };
  add(new THREE.BoxGeometry(s.w, .16, s.d), std('#fff', { map: wood('#e0b06c', '#7a4a1c') }), -.08);
  add(new THREE.BoxGeometry(s.w - .08, .22, s.d - .08), std(S.a), -.25);
  add(new THREE.CylinderGeometry(.2, .26, 9, 16), std(S.b, { roughness: .5 }), -4.8); return G;
}
export function duckModel() {
  const G = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-.55, .02); s.bezierCurveTo(-.7, .3, -.62, .34, -.5, .2); s.bezierCurveTo(-.3, .1, -.05, .1, .06, .2); s.bezierCurveTo(-.02, .62, .48, .72, .52, .36); s.lineTo(.74, .28); s.lineTo(.53, .2); s.bezierCurveTo(.5, .12, .48, .08, .5, 0); s.bezierCurveTo(.55, -.5, -.4, -.55, -.55, .02);
  const m = (g, c, x, y, z) => { const q = new THREE.Mesh(g, std(c, { roughness: .5 })); q.position.set(x, y, z); q.castShadow = true; G.add(q); };
  m(new THREE.ExtrudeGeometry(s, { depth: .12, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), '#ffc51f', 0, 0, -.06); m(new THREE.SphereGeometry(.055, 10, 8), '#221', .33, .42, .1); m(new THREE.TorusGeometry(.2, .04, 6, 16, 3.4), '#e08b00', -.08, -.1, .1); m(new THREE.CylinderGeometry(.05, .05, 8, 8), '#e9e2d2', 0, -4.4, 0);
  G.scale.setScalar(1.05); return G;
}

/* ---------- particles ---------- */
export class Particles {
  constructor(scene) {
    const N = this.N = 520, g = new THREE.BufferGeometry(); this.p = []; this.i = 0;
    this.pos = new Float32Array(N * 3); this.col = new Float32Array(N * 4); this.siz = new Float32Array(N * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('c', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('s', new THREE.BufferAttribute(this.siz, 2));
    const atlas = tex(cv(256, 64, g => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(.35, '#fffb'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; starPath(g, 96, 34, 29); g.fill(); g.beginPath(); g.moveTo(160, 56); g.bezierCurveTo(120, 30, 134, 4, 160, 20); g.bezierCurveTo(186, 4, 200, 30, 160, 56); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(224, 32, 25, 0, TAU); g.stroke(); disc(g, 215, 22, 5, '#fff'); }), false); atlas.generateMipmaps = false; atlas.minFilter = THREE.LinearFilter;
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { a: { value: atlas }, k: { value: 600 } },
      vertexShader: 'attribute vec4 c;attribute vec2 s;varying vec4 v;varying float q;uniform float k;void main(){v=c;q=s.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=s.x*k/-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform sampler2D a;varying vec4 v;varying float q;void main(){float t=texture2D(a,vec2((q+gl_PointCoord.x)*.25,1.-gl_PointCoord.y)).a;gl_FragColor=v*t;}' });
    const P = this.points = new THREE.Points(g, this.mat); P.frustumCulled = false; P.renderOrder = 5; scene.add(P);
    // solid bits: confetti, glass, tickets
    const M = this.M = 260; this.b = []; this.j = 0; this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#fff' }), M); this.mesh.frustumCulled = false; this.o = new THREE.Object3D(); this.o.scale.setScalar(0); this.o.updateMatrix(); for (let i = 0; i < M; i++) { this.mesh.setMatrixAt(i, this.o.matrix); this.mesh.setColorAt(i, C('#fff')); } scene.add(this.mesh);
  }
  // glow: 1 adds light, 0 covers. shape: 0 soft, 1 star, 2 heart, 3 bubble
  dot(x, y, z, vx, vy, vz, life, size, color, o = {}) { const c = C(color).convertLinearToSRGB(); this.p[this.i] = { x, y, z, vx, vy, vz, life, age: 0, size, r: c.r, g: c.g, b: c.b, glow: o.glow || 0, grow: o.grow || 0, grav: o.grav || 0, shape: o.shape || 0, al: o.al ?? 1 }; this.i = (this.i + 1) % this.N; }
  bit(x, y, z, vx, vy, vz, life, s, color, o = {}) { const i = this.j; this.b[i] = { x, y, z, vx, vy, vz, life, age: 0, s, rx: rnd(0, 6), ry: rnd(0, 6), w: rnd(-9, 9), drag: o.drag ?? .4, grav: o.grav ?? 16 }; this.mesh.setColorAt(i, C(color)); this.mesh.instanceColor.needsUpdate = true; this.j = (i + 1) % this.M; }
  burst(p, n, f) { for (let i = 0; i < n; i++) f(p, i / n * TAU, i); }
  update(dt) {
    for (let i = 0; i < this.N; i++) { const p = this.p[i]; if (!p) continue; p.age += dt; const k = 1 - p.age / p.life; if (k <= 0) { this.p[i] = null; this.col.fill(0, i * 4, i * 4 + 4); this.siz[i * 2] = 0; continue; }
      p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const a = Math.min(1, k * 1.6) * p.al; this.pos.set([p.x, p.y, p.z], i * 3); this.col.set([p.r * a, p.g * a, p.b * a, a * (1 - p.glow)], i * 4); this.siz[i * 2] = p.size * (1 + p.grow * (1 - k)); this.siz[i * 2 + 1] = p.shape; }
    const A = this.points.geometry.attributes; A.position.needsUpdate = A.c.needsUpdate = A.s.needsUpdate = true;
    const o = this.o; for (let i = 0; i < this.M; i++) { const p = this.b[i]; if (!p) continue; p.age += dt; const d = Math.exp(-p.drag * dt * 3); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .03) { p.y = .03; p.vy = 0; p.vx = p.vz = p.w = 0; } const k = p.life - p.age; o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx += p.w * dt, p.ry += p.w * .7 * dt, 0); const q = Math.max(0, Math.min(1, k * 3)); o.scale.set(p.s[0] * q, p.s[1] * q, p.s[2] * q); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); if (k <= 0) this.b[i] = null; }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
export function trail(P, id, p, t, scale = 1) {
  const j = () => rnd(-.08, .08) * scale;
  if (id === 'smoke') P.dot(p.x + j(), p.y + j(), p.z, 0, .4, 0, .6, .5, '#f3efe9', { grow: 1.6, al: .5 });
  if (id === 'bubbles') P.dot(p.x + j() * 3, p.y + j() * 3, p.z, rnd(-.4, .4), .9, 0, .9, rnd(.18, .42), '#dff7ff', { shape: 3 });
  if (id === 'stars') P.dot(p.x + j() * 2, p.y + j() * 2, p.z, rnd(-.6, .6), rnd(-.2, .8), 0, .7, rnd(.25, .5), Math.random() < .5 ? '#ffd52e' : '#fff3b0', { shape: 1 });
  if (id === 'hearts') P.dot(p.x + j() * 2, p.y + j() * 2, p.z, rnd(-.5, .5), .7, 0, .75, rnd(.3, .5), Math.random() < .5 ? '#ff3f7a' : '#ff9ec0', { shape: 2 });
  if (id === 'rainbow') ['#ff3b3b', '#ff9a1f', '#ffe72f', '#2fd467', '#2aa3ff', '#9b4dff'].forEach((c, i) => P.dot(p.x, p.y + (2.5 - i) * .11, p.z, 0, 0, 0, .55, .3, c));
  if (id === 'fire') for (let k = 0; k < 2; k++) P.dot(p.x + j() * 2, p.y + j() * 2, p.z, rnd(-.6, .6), rnd(.5, 2), rnd(-.4, .4), .45, rnd(.5, .95), ['#ff5a0a', '#ffb21f', '#ff2a00'][Math.random() * 3 | 0], { glow: .85, grow: -.5 });
  if (id === 'zap') P.dot(p.x + j() * 4, p.y + j() * 4, p.z, rnd(-2, 2), rnd(-2, 2), 0, .25, rnd(.3, .6), '#6ff0ff', { glow: 1 });
  if (id === 'vortex') P.dot(p.x + j() * 5, p.y + j() * 5, p.z, 0, 0, 0, .5, .6, '#8b35ff', { glow: .8, grow: -.6 });
}
