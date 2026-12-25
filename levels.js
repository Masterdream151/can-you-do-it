// Level data. Each stand holds rows of text, top row first, one letter per object.
// t tin   s steel (heavy)   i iron weight (very heavy)   b milk bottle   j glass jar (breaks)
// c crate   x TNT (explodes)   g golden can (gives a gem)   . gap   =N wooden plank N slots long
export const PITCH = .84;
export const KINDS = {
  t: { name: 'tin',    r: .38, h: 1,    m: 1 },
  g: { name: 'gold',   r: .38, h: 1,    m: 1 },
  s: { name: 'steel',  r: .38, h: 1,    m: 3 },
  i: { name: 'iron',   r: .39, h: 1,    m: 7 },
  j: { name: 'jar',    r: .37, h: 1,    m: .8 },
  x: { name: 'tnt',    r: .38, h: 1,    m: 1 },
  c: { name: 'crate',  r: .39, h: 1,    m: 1.6, box: 1 },
  b: { name: 'bottle', r: .36, h: 1.45, m: 3.2 },
  '=': { name: 'plank', h: .16, m: 1.2, box: 1 }
};
export const WORLDS = [
  { name: 'Sunny pier',     note: 'Light tin cans' },
  { name: 'Harvest fair',   note: 'Steel cans and crates' },
  { name: 'Desert sunset',  note: 'Bottles, glass and wind' },
  { name: 'Winter carnival',note: 'Moving stands' },
  { name: 'Midnight midway',note: 'TNT and sliding ducks' }
];
const PER = 8;
const S = (rows, x = 0, y = 2, o = {}) => ({ rows: rows.split('|'), x, y, ...o });
const mv = (amp, spd, ph = 0, ax = 'x') => ({ amp, spd, ph, ax });
// balls = balls you get, par = balls used or fewer for three stars (both tuned by simulation)
const RAW = [
  // Sunny pier
  { s: [S('t|tt')] },
  { s: [S('t|tt|ttt')] },
  { s: [S('t|tt', -1.7), S('t|tt', 1.7)] },
  { s: [S('g|tt|tt|tt')] },
  { s: [S('t|tt|ttt|tttt')] },
  { s: [S('t|t|t', -2.2, 1.6), S('g|t|t|t', 0, 2.2), S('t|t|t', 2.2, 1.6)] },
  { s: [S('t|=3|t.t|=3|ttt')] },
  { s: [S('g|tt|ttt|tttt|ttttt')] },
  // Harvest fair
  { s: [S('t|tt|sss')] },
  { s: [S('tt|cc|tt|ss')] },
  { s: [S('t|tt|ss', -1.8, 2.3), S('g|ts|sss', 1.6, 1.7)] },
  { s: [S('t|tt|ttt', 0, 2, { deep: 2 })] },
  { s: [S('ttt|=4|s.s.s|=5|ttttt')] },
  { s: [S('g|tct|ststs|ttttt')] },
  { s: [S('t|s|s', -2.6, 1.6), S('t|tt|ttt|ssss', 0, 2), S('t|s|s', 2.6, 1.6)] },
  { s: [S('g|tt|ttt|ssss|ttttt', 0, 1.8, { deep: 1 }), S('t|t|s', -3.2, 1.8), S('t|t|s', 3.2, 1.8)] },
  // Desert sunset
  { s: [S('b|=2|bb', -1.8, 2.2), S('b|=2|bb', 1.8, 1.7)] },
  { s: [S('t|jj|ttt|jjjj')], wind: 2.5 },
  { s: [S('g|tt|ttt|tstt|sssss', 0, 1.8)], wind: -4 },
  { s: [S('t|b', -2.8, 2.6), S('b|=2|bb|=3|sss', 0, 1.7), S('t|b', 2.8, 2.6)] },
  { s: [S('j|=3|b.b|=3|s.s', -1.9, 1.7), S('t|jj|sss', 1.9, 2.2)], wind: 3 },
  { s: [S('t|jj|sss|tttt', -2.1, 1.7), S('t|jj|sss|tttt', 2.1, 1.7)], wind: -5 },
  { s: [S('g|ii|ttt|ssss|ttttt', 0, 1.7)] },
  { s: [S('t|t|s|s', -3.2, 1.6), S('g|tt|=3|b.b|=5|sjsjs|=5|ccccc', 0, 1.6), S('t|t|s|s', 3.2, 1.6)], wind: 4 },
  // Winter carnival
  { s: [S('t|tt|ttt|tttt', 0, 2, { mv: mv(1.5, .9) })] },
  { s: [S('g|tt|sss', -2, 1.7, { mv: mv(.7, 1) }), S('t|tt|sss', 2, 2.4, { mv: mv(.7, 1, 3.14) })] },
  { s: [S('t|tt|sss|ssss', 0, 2.2, { mv: mv(.8, 1, 0, 'y') })], wind: 3 },
  { s: [S('t|ii|tttt|sssss', 0, 1.8), S('t|t|t', -3.2, 2.6, { mv: mv(.6, 1.1, 0, 'y') }), S('t|t|t', 3.2, 2.6, { mv: mv(.6, 1.1, 3.1, 'y') })] },
  { s: [S('g|tt|tts|ssts', 0, 2, { deep: 2, mv: mv(1.3, .9) })], wind: -4 },
  { s: [S('t|tt|ss', -2.7, 1.7, { mv: mv(.6, 1.1, 0, 'y') }), S('b|=2|bb|=3|sss', 0, 2, { mv: mv(.3, 1) }), S('t|tt|ss', 2.7, 1.7, { mv: mv(.6, 1.1, 3.1, 'y') })] },
  { s: [S('g|=3|i.i|=4|tttt|=5|sssss', 0, 1.7), S('b', -3.2, 3, { mv: mv(.6, 1, 0, 'y') }), S('b', 3.2, 3, { mv: mv(.6, 1, 0, 'y') })], wind: 4 },
  { s: [S('g|tt|sts|tttt|sssss|tttttt', 0, 1.7, { mv: mv(1.1, .8) })] },
  // Midnight midway
  { s: [S('t|tt|txt|tttt|sssss', 0, 1.8)] },
  { s: [S('t|ii|si|ss', -2, 1.8), S('t|ii|is|sx', 2, 1.8)] },
  { s: [S('g|tt|sss|tttt|sssss', 0, 1.8)], ducks: [{ y: 2.4, amp: 2.6, spd: 1.1, ph: 0 }] },
  { s: [S('t|jj|sss|tstt', -2.2, 1.8, { mv: mv(.5, 1) }), S('t|jj|sss|ttst', 2.2, 2.2, { mv: mv(.5, 1, 3.1) })], ducks: [{ y: 2.6, amp: 3, spd: .9, ph: 1 }] },
  { s: [S('g|b.b|=4|jssj|=5|ixsxi', 0, 1.7), S('i|s|s', -3.3, 1.8), S('i|s|s', 3.3, 1.8)], wind: -5 },
  { s: [S('t|tt|ttt|tttt', 0, 1.8, { deep: 3 })], wind: 3 },
  { s: [S('s|i|i', -3, 1.6, { mv: mv(.5, 1, 0, 'y') }), S('g|tt|sss|cssc|ststs', 0, 1.8, { mv: mv(.5, .9) }), S('s|i|i', 3, 1.6, { mv: mv(.5, 1, 3.1, 'y') })], wind: 4 },
  { s: [S('t|s|i|s', -3.6, 1.5), S('g|tt|sss|=4|jxsj|=6|icsssi|=6|tttttt', 0, 1.4), S('t|s|i|s', 3.6, 1.5)], ducks: [{ y: 2.4, amp: 3, spd: 1, ph: 0 }, { y: 4.4, amp: 3, spd: 1, ph: 3.14 }] }
];
const BALLS = [4,5,6,5,7,6,5,7,6,5,8,6,8,7,10,11,5,5,8,9,8,10,8,12,6,8,7,10,8,10,10,8,7,6,9,12,10,8,11,19,12,6,8,6,7,14,11,11,6,8,9,15,6,6,9,14,11,15,12,8,16,10,14,15,12,13,8,7,10,9,14,10,8,9,13,8,9,9,10,16];
const PAR = [2,3,3,2,4,4,2,5,3,3,6,4,5,4,7,8,3,3,6,7,6,8,5,9,4,6,4,8,6,8,8,6,5,4,7,9,7,6,9,13,8,3,6,4,5,11,8,9,4,6,7,11,4,4,7,11,9,12,9,6,12,7,9,11,8,10,6,5,8,7,10,8,6,7,9,6,7,7,8,13];
export const CAMPAIGN = RAW.length;

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Past the campaign, levels are generated for ever. The level number is the seed, so each one is always the same.
function endless(n) {
  const r = rng(n * 7919), hard = Math.min(1, (n - CAMPAIGN) / 60), pick = s => s[r() * s.length | 0];
  let tnt = 0;
  const bag = () => { const q = r(); return q < .42 - hard * .2 ? 't' : q < .74 ? 's' : q < .82 ? 'c' : q < .87 ? (tnt++ ? 't' : 'x') : q < .93 ? 'j' : 'i'; };
  const pyr = b => { const rows = []; for (let k = 1; k <= b; k++) rows.push(Array.from({ length: k }, bag).join('')); return rows.join('|'); };
  const castle = (w, f) => { const rows = [pick('tbj')]; for (let k = 0; k < f; k++) { rows.push('=' + w); let s = bag(); for (let q = 1; q < w - 1; q++) s += (q % 2 || w - q === 2) ? '.' : bag(); rows.push(s + bag()); } return rows.join('|'); };
  const o = {}, move = r() < .3 + hard * .3, m = () => move ? { mv: mv(.4 + r() * .8, .7 + r() * .4, r() * 6, r() < .7 ? 'x' : 'y') } : {};
  const f = n % 8 === 0 ? 4 : r() * 4 | 0;
  if (f === 0) o.s = [S(pyr(5 + (r() < hard ? 1 : 0)), 0, 1.7, m())];
  if (f === 1) o.s = [S(pyr(4), -2.3, 1.7 + r() * .5, move ? { mv: mv(.4, .9, 0) } : {}), S(pyr(r() < hard ? 4 : 3), 2.3, 1.7 + r() * .5, move ? { mv: mv(.4, .9, 3.14) } : {})];
  if (f === 2) o.s = [S(castle(4 + (r() * 2 | 0), 3), 0, 1.6), S('t|s|s', -3.3, 1.7), S('t|s|s', 3.3, 1.7)];
  if (f === 3) o.s = [S(pyr(3), -3.1, 2.1), S(pyr(3), 0, 1.7, move ? { mv: mv(.6, 1, 0, 'y') } : {}), S(pyr(3), 3.1, 2.1)];
  if (f === 4) o.s = [S(pyr(6), 0, 1.6, m()), S('t|t|s', -3.6, 1.8), S('t|t|s', 3.6, 1.8)];
  if (r() < .5) o.wind = (r() < .5 ? -1 : 1) * (2 + r() * 4);
  if (r() < .3 + hard * .3) o.ducks = [{ y: 2.4 + r(), amp: 2.8, spd: .8 + r() * .5, ph: r() * 6 }];
  if (n % 8 === 0 || r() < .3) { const q = (o.s.find(s => s.x === 0) || o.s[0]).rows; q[0] = 'g'; }
  return o;
}

export function getLevel(n) {
  const raw = n <= CAMPAIGN ? RAW[n - 1] : endless(n);
  const world = n <= CAMPAIGN ? (n - 1) / PER | 0 : ((n - 1) / PER | 0) % WORLDS.length;
  const items = [], stands = [];
  raw.s.forEach((s, si) => {
    const deep = s.deep || 1;
    let slots = 1;
    for (const row of s.rows) slots = Math.max(slots, row[0] === '=' ? +row.slice(1) : row.length);
    stands.push({ x: s.x, y: s.y, z: 0, w: slots * PITCH + .16, d: deep * PITCH + .16, mv: s.mv });
    for (let l = 0; l < deep; l++) {
      const z = (l - (deep - 1) / 2) * PITCH;
      let y = s.y;
      for (let k = s.rows.length - 1; k >= 0; k--) {
        const row = s.rows[k];
        if (row[0] === '=') { const w = +row.slice(1) * PITCH; items.push({ k: '=', x: s.x, y: y + .08, z, w, s: si }); y += .16; continue; }
        let h = 0;
        [...row].forEach((c, i) => {
          if (c === '.') return;
          const K = KINDS[c]; h = Math.max(h, K.h);
          items.push({ k: c, x: s.x + (i - (row.length - 1) / 2) * PITCH, y: y + K.h / 2, z, s: si });
        });
        y += h;
      }
    }
  });
  const targets = items.filter(i => i.k !== '=');
  const load = targets.reduce((a, i) => a + .16 + KINDS[i.k].m * .13 - (i.k === 'x' ? .5 : 0) - (i.k === 'j' ? .15 : 0), 0);
  const par = PAR[n - 1] ?? Math.max(3, Math.round(1.2 + load * .55 + raw.s.length * .5));
  return { n, world, boss: n % PER === 0, items, stands, ducks: raw.ducks || [], wind: raw.wind || 0, targets: targets.length, load,
    par, balls: BALLS[n - 1] ?? par + 5 };
}
