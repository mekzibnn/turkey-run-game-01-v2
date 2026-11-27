// Turkey Run v2 — tuning constants. One job: every number the game runs on.
export const CFG = {
  W: 1280,
  H: 720,
  GROUND_Y: 600,
  HIGH_Y: 512,
  PLAYER_X: 260,
  PLAYER_W: 62,
  PLAYER_H: 86,
  SLIDE_H: 46,
  GRAVITY: 2700,
  JUMP_V: -1020,
  JUMP2_V: -900,
  COYOTE: 0.09,
  BASE_SPEED: 380,
  MAX_SPEED: 590,
  SPEED_RAMP: 0.55, // px/s gained per metre
  FINAL_SPRINT_AT: 950,
  FINAL_SPRINT_MULT: 1.25,
  GOAL_M: 1000,
  PX_PER_M: 22,
  LIVES: 3,
  DASH_TIME: 0.38,
  DASH_SPEED: 980,
  DASH_COOLDOWN: 3.0,
  DASH_INVULN: 0.45,
  COMBO_WINDOW: 3.0,
  COMBO_MAX: 4,
  NEAR_MISS_PX: 30,
  NEAR_MISS_SCORE: 25,
  SMASH_SCORE: 25,
  FORKS: [350, 700],
  FORK_LEN_M: 130,
  FORK_PROMPT_S: 3.6,
  FARMER_MIN_X: 46,
  FARMER_GRAB_GAP: 34,
  FARMER_BACKOFF: 9,
  FARMER_SPRINT_T: 2.6,
  THROW_EVERY_S: 12,
  POWERUP_EVERY_M: 26,
  CHILI_T: 5,
  MAGNET_T: 8,
  MUD_SLOW: 0.6,
  SCORES: { corn: 50, pumpkin: 100, feather: 150 },
  STAGES: [
    { name: 'FARMYARD', from: 0, sky: ['#ffd98a', '#ffb36b'], ground: '#8a5a2b', grass: '#7fae4c' },
    { name: 'BARN', from: 300, sky: ['#f7b267', '#e07a4e'], ground: '#6e4423', grass: '#b98a3c' },
    { name: 'KITCHEN', from: 600, sky: ['#ffe9c4', '#ffd0a0'], ground: '#7ec8c0', grass: '#e8e0cc' },
  ],
};

// Obstacle catalogue: w/h in px, kind of dodge, base score value when smashed.
export const OBSTACLES = {
  fence: { w: 46, h: 66, kind: 'jump' },
  haybale: { w: 74, h: 72, kind: 'jump' },
  mud: { w: 130, h: 16, kind: 'jump-or-wade' },
  barrel: { w: 58, h: 58, kind: 'jump-or-smash' },
  efence: { w: 42, h: 220, kind: 'double-jump' },
  scarecrow: { w: 52, h: 96, kind: 'jump' },
  pan: { w: 96, h: 26, kind: 'slide' },
  knife: { w: 30, h: 150, kind: 'time-it' },
  oven: { w: 116, h: 96, kind: 'jump-timed' },
};

// Spawn tables per stage: [type, weight]. Higher stages lean nastier.
export const SPAWN_TABLES = [
  ['fence', 5], ['haybale', 4], ['mud', 3], ['scarecrow', 3], ['pan', 3], ['barrel', 2], ['knife', 1], ['oven', 1],
  ['fence', 4], ['haybale', 4], ['mud', 3], ['scarecrow', 3], ['pan', 4], ['barrel', 3], ['knife', 3], ['efence', 2], ['oven', 2],
  ['fence', 3], ['haybale', 3], ['mud', 2], ['scarecrow', 2], ['pan', 4], ['barrel', 4], ['knife', 4], ['efence', 3], ['oven', 4],
];

export function stageAt(distanceM) {
  let s = 0;
  for (let i = 0; i < CFG.STAGES.length; i++) if (distanceM >= CFG.STAGES[i].from) s = i;
  return s;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function pickWeighted(rng, table) {
  let total = 0;
  for (let i = 1; i < table.length; i += 2) total += table[i];
  let r = rng() * total;
  for (let i = 0; i < table.length; i += 2) {
    r -= table[i + 1];
    if (r <= 0) return table[i];
  }
  return table[0];
}
