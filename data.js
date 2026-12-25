// Everything you can buy, and what it costs. Tickets buy looks, gems buy strength.
export const LOOKS = {
  ball: { name: 'Balls', items: [
    { id: 'baseball', name: 'Baseball', cost: 0 }, { id: 'tennis', name: 'Tennis ball', cost: 120 }, { id: 'beach', name: 'Beach ball', cost: 200 },
    { id: 'basket', name: 'Basketball', cost: 300 }, { id: 'melon', name: 'Watermelon', cost: 450 }, { id: 'eight', name: 'Eight ball', cost: 600 },
    { id: 'smile', name: 'Smiler', cost: 800 }, { id: 'eye', name: 'Eyeball', cost: 1100 }, { id: 'planet', name: 'Gas giant', cost: 1500 },
    { id: 'swirl', name: 'Neon swirl', cost: 2000 }, { id: 'disco', name: 'Disco ball', cost: 3000 }] },
  can: { name: 'Cans', items: [
    { id: 'soup', name: 'Soup cans', cost: 0 }, { id: 'stripes', name: 'Pop stripes', cost: 150 }, { id: 'dots', name: 'Polka dots', cost: 250 },
    { id: 'drip', name: 'Paint drips', cost: 400 }, { id: 'robot', name: 'Robots', cost: 700 }, { id: 'monster', name: 'Monsters', cost: 1000 },
    { id: 'galaxy', name: 'Galaxy', cost: 1600 }, { id: 'melt', name: 'Neon melt', cost: 2400 }] },
  trail: { name: 'Trails', items: [
    { id: 'none', name: 'No trail', cost: 0 }, { id: 'smoke', name: 'Smoke puffs', cost: 100 }, { id: 'bubbles', name: 'Bubbles', cost: 220 },
    { id: 'stars', name: 'Stars', cost: 400 }, { id: 'hearts', name: 'Hearts', cost: 650 }, { id: 'rainbow', name: 'Rainbow', cost: 1400 }] },
  stall: { name: 'Stalls', items: [
    { id: 'red', name: 'Classic red', cost: 0, a: '#d8322b', b: '#fff4e0' }, { id: 'blue', name: 'Seaside blue', cost: 250, a: '#1f6fc4', b: '#f3fbff' },
    { id: 'mint', name: 'Mint and pink', cost: 500, a: '#ff7fa8', b: '#b9f3dc' }, { id: 'gold', name: 'Black and gold', cost: 1200, a: '#221d1a', b: '#f2b92d' },
    { id: 'neon', name: 'Neon trip', cost: 2200, a: '#ff2fb3', b: '#2ff5c8' }] }
};
export const POW = [
  { id: 'fire', name: 'Fireball', cost: [5, 8, 14], tiers: ['Blows up on the first thing it hits', 'Bigger blast', 'Huge blast, two per level'] },
  { id: 'heavy', name: 'Cannonball', cost: [8, 12, 18], tiers: ['So heavy it plows through steel', 'Even heavier', 'Heaviest, two per level'] },
  { id: 'split', name: 'Triple shot', cost: [10, 14, 20], tiers: ['Splits into three balls in the air', 'Splits into four', 'Splits into five, two per level'] },
  { id: 'zap', name: 'Thunderball', cost: [14, 18, 26], tiers: ['Lightning jumps through 4 cans', 'Jumps through 6 cans', 'Jumps through 9, two per level'] },
  { id: 'vortex', name: 'Black hole', cost: [20, 26, 36], tiers: ['Sucks cans in, then flings them', 'Wider pull', 'Widest pull, two per level'] }
];
export const USES = [0, 1, 1, 2];
export const UPS = [
  { id: 'arm', name: 'Throwing arm', cost: [4, 8, 14, 22], text: 'Faster throws that hit harder' },
  { id: 'weight', name: 'Ball weight', cost: [4, 8, 14, 22], text: 'Every ball gets heavier' },
  { id: 'line', name: 'Aim line', cost: [3, 6, 10], text: 'See more of the path' },
  { id: 'extra', name: 'Extra ball', cost: [10, 20, 35], text: 'One more ball on every level' }
];
export const fresh = () => ({ v: 1, t: 0, tickets: 0, gems: 0, open: 1, stars: {}, gold: {}, own: { ball: ['baseball'], can: ['soup'], trail: ['none'], stall: ['red'] },
  use: { ball: 'baseball', can: 'soup', trail: 'none', stall: 'red' }, up: { arm: 0, weight: 0, line: 0, extra: 0 }, pw: { fire: 0, heavy: 0, split: 0, zap: 0, vortex: 0 },
  set: { sound: true, buzz: true, flick: false }, dev: false, inf: false });
