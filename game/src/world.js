// Turkey Run v2 — game state, physics, spawning, farmer AI, collisions, scoring.
// The world is one plain object; updateWorld advances it one frame.
import { CFG, OBSTACLES, SPAWN_TABLES, stageAt, clamp, pickWeighted, mulberry32 } from './config.js';

export function createWorld(seed) {
  const w = {
    seed: seed || 1,
    rng: mulberry32(seed || 1),
    mode: 'title', // title | countdown | play | pause | caught | escaped
    time: 0,
    distance: 0,
    speed: 0,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    lastPickupT: -99,
    lives: CFG.LIVES,
    dashCd: 0,
    dashT: 0,
    power: { chili: 0, shield: false, magnet: 0 },
    powerCycle: 0,
    player: { x: CFG.PLAYER_X, y: CFG.GROUND_Y, vy: 0, jumps: 0, sliding: false, coyote: 0, onGround: true, squash: 0, invuln: 0, mud: false },
    farmer: { x: 70, state: 'stalk', stateT: 0, throwT: 9, mood: 'calm' },
    obstacles: [],
    pickups: [],
    powerups: [],
    throws: [],
    road: 'low',
    roadUntilM: -1,
    fork: { at: -1, active: false, t: 0, idx: 0 },
    nextSpawnM: 14,
    lastPowerupM: 0,
    stage: 0,
    banner: { text: '', sub: '', t: 0 },
    countdownT: 0,
    countTick: 4,
    finalSprint: false,
    stats: { pickups: 0, nearMiss: 0, dashes: 0, smashes: 0, hits: 0 },
    grade: '',
    shake: 0,
  };
  return w;
}

export function roadY(w) { return w.road === 'high' ? CFG.HIGH_Y : CFG.GROUND_Y; }

export function startRun(w, seed) {
  const fresh = createWorld(seed || w.seed || 1);
  Object.keys(fresh).forEach((k) => { w[k] = fresh[k]; });
  w.mode = 'countdown';
  w.countdownT = 2.4;
  w.countTick = 4;
  w.banner = { text: '', sub: '', t: 0 };
}

function showBanner(w, text, sub, t) {
  w.banner = { text, sub: sub || '', t: t || 1.6 };
}

function playerBox(w) {
  const p = w.player;
  const h = p.sliding ? CFG.SLIDE_H : CFG.PLAYER_H;
  return { x: p.x - CFG.PLAYER_W / 2, y: p.y - h, w: CFG.PLAYER_W, h };
}

function obBox(w, ob) {
  const gy = roadY(w);
  const def = OBSTACLES[ob.type];
  if (ob.type === 'pan') return { x: ob.x, y: gy - 152, w: def.w, h: def.h };
  if (ob.type === 'knife') {
    const a = ob.angle;
    const tipX = ob.x + Math.sin(a) * 200;
    const tipY = 340 + Math.cos(a) * 200;
    return { x: tipX - 26, y: tipY - 30, w: 52, h: 60, tip: true };
  }
  if (ob.type === 'mud') return { x: ob.x, y: gy - def.h, w: def.w, h: def.h };
  return { x: ob.x, y: gy - def.h, w: def.w, h: def.h };
}

function flameHigh(ob, time) { return (time + ob.phase) % 2.4 < 0.9; }

export function addObstacle(w, type, x) {
  const def = OBSTACLES[type];
  const ob = { type, x, w: def.w, h: def.h, passed: false, phase: w.rng() * 6.28, angle: 0, vx: 0, minGap: 999 };
  if (type === 'barrel') ob.vx = -110;
  w.obstacles.push(ob);
  return ob;
}

export function addPickup(w, kind, x, y) {
  w.pickups.push({ kind, x, y, bob: w.rng() * 6.28, taken: false });
}

function spawnPickupArc(w, x) {
  const kinds = ['corn', 'corn', 'pumpkin', 'corn', 'feather'];
  const n = 3 + Math.floor(w.rng() * 3);
  const gy = roadY(w);
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const px = x + i * 52;
    const py = gy - 86 - Math.sin(t * Math.PI) * 84;
    addPickup(w, kinds[Math.floor(w.rng() * kinds.length)], px, py);
  }
}

function spawnPowerup(w) {
  const kinds = ['chili', 'shield', 'magnet'];
  const kind = kinds[w.powerCycle % kinds.length];
  w.powerCycle++;
  w.powerups.push({ kind, x: CFG.W + 140, y: roadY(w) - 150, bob: 0 });
  w.lastPowerupM = w.distance;
}

function spawnGroup(w) {
  const stage = stageAt(w.distance);
  const table = SPAWN_TABLES[stage];
  const x = CFG.W + 120;
  if (w.road === 'high') {
    // Hayloft road: pickup arcs and light fences only.
    if (w.rng() < 0.62) spawnPickupArc(w, x);
    else addObstacle(w, w.rng() < 0.6 ? 'fence' : 'haybale', x);
    return;
  }
  const type = pickWeighted(w.rng, table);
  addObstacle(w, type, x);
  if (w.rng() < 0.3 && type !== 'oven' && type !== 'efence') {
    addObstacle(w, w.rng() < 0.5 ? 'fence' : 'haybale', x + 150 + w.rng() * 90);
  }
  if (w.rng() < 0.42) spawnPickupArc(w, x + 190 + w.rng() * 120);
  if (w.distance - w.lastPowerupM >= CFG.POWERUP_EVERY_M) spawnPowerup(w);
}

function takeHit(w, audio, fx) {
  const p = w.player;
  if (p.invuln > 0 || w.dashT > 0 || w.power.chili > 0) return;
  if (w.power.shield) {
    w.power.shield = false;
    p.invuln = 1.1;
    fx.burstSparkle(p.x, p.y - 50, 18, '#ffd94d');
    fx.floatText(p.x, p.y - 120, 'SHIELD!', '#ffd94d', true);
    audio.smash();
    return;
  }
  w.lives--;
  w.stats.hits++;
  w.combo = 0;
  w.comboTimer = 0;
  p.invuln = 1.3;
  w.farmer.x = Math.min(w.farmer.x + 78, p.x - 60);
  w.farmer.state = 'sprint';
  w.farmer.stateT = CFG.FARMER_SPRINT_T;
  fx.burstFeathers(p.x, p.y - 46, 16);
  fx.addShake(11);
  audio.hit();
  if (w.lives <= 0) {
    w.mode = 'caught';
    w.farmer.x = p.x - 52;
    audio.lose();
  }
}

function smashObstacle(w, ob, audio, fx) {
  ob.smashed = true;
  w.score += CFG.SMASH_SCORE * Math.max(1, w.combo);
  w.stats.smashes++;
  fx.burstFeathers(ob.x + ob.w / 2, roadY(w) - ob.h / 2, 10, '#c98a2b');
  fx.floatText(ob.x + ob.w / 2, roadY(w) - ob.h - 24, 'SMASH! +' + CFG.SMASH_SCORE, '#ffd94d', true);
  audio.smash();
}

function collectPickup(w, pk, audio, fx) {
  pk.taken = true;
  const now = w.time;
  if (now - w.lastPickupT < CFG.COMBO_WINDOW) w.combo = Math.min(w.combo + 1, CFG.COMBO_MAX);
  else w.combo = 1;
  w.lastPickupT = now;
  w.comboTimer = CFG.COMBO_WINDOW;
  if (w.combo > w.bestCombo) w.bestCombo = w.combo;
  const base = CFG.SCORES[pk.kind];
  const gained = base * w.combo;
  w.score += gained;
  w.stats.pickups++;
  w.farmer.x = Math.max(CFG.FARMER_MIN_X, w.farmer.x - 4);
  fx.burstSparkle(pk.x, pk.y, pk.kind === 'feather' ? 16 : 9, pk.kind === 'feather' ? '#ffe98a' : '#ffd94d');
  fx.floatText(pk.x, pk.y - 26, '+' + gained, '#ffffff', w.combo >= 3);
  audio.pickup(w.combo);
}

function collectPowerup(w, pu, audio, fx) {
  pu.taken = true;
  if (pu.kind === 'chili') { w.power.chili = CFG.CHILI_T; audio.chili(); }
  else if (pu.kind === 'shield') { w.power.shield = true; }
  else { w.power.magnet = CFG.MAGNET_T; }
  fx.burstSparkle(pu.x, pu.y, 20, '#ff9d2e');
  fx.floatText(pu.x, pu.y - 30, pu.kind.toUpperCase() + '!', '#ff9d2e', true);
  audio.power();
}

function updateFarmer(w, dt, audio, fx) {
  const f = w.farmer;
  const p = w.player;
  if (f.stateT > 0) f.stateT -= dt;
  if (f.state === 'sprint' && f.stateT <= 0) f.state = 'stalk';
  // Farmer drifts toward a stalking gap behind the player.
  const targetGap = 190;
  const gap = p.x - f.x;
  let approach = 26;
  if (f.state === 'sprint') approach = 190;
  if (w.finalSprint) approach = 120;
  if (gap > targetGap) f.x += approach * dt;
  else if (gap < targetGap - 40) f.x -= 30 * dt;
  f.x = Math.max(CFG.FARMER_MIN_X, f.x);
  // Mood from closeness.
  const g2 = p.x - f.x;
  f.mood = g2 < 95 ? 'furious' : g2 < 165 ? 'angry' : 'calm';
  // Grab: farmer reaches the turkey.
  if (g2 < CFG.FARMER_GRAB_GAP) {
    takeHit(w, audio, fx);
    if (w.mode === 'play') f.x = 70;
  }
  // Throw timer.
  f.throwT -= dt;
  if (f.throwT <= 0 && w.mode === 'play') {
    f.throwT = CFG.THROW_EVERY_S * (0.9 + w.rng() * 0.3);
    const kind = w.rng() < 0.5 ? 'pumpkin' : 'knife';
    if (kind === 'pumpkin') w.throws.push({ kind, x: f.x + 46, y: roadY(w) - 26, vx: 430, vy: 0, rot: 0, r: 26 });
    else w.throws.push({ kind, x: f.x + 46, y: roadY(w) - 130, vx: 360, vy: -560, rot: 0, r: 16 });
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function gradeFor(w) {
  if (w.stats.hits === 0 && w.score >= 6000) return 'S';
  if (w.stats.hits <= 1 && w.score >= 4000) return 'A';
  if (w.stats.hits <= 2) return 'B';
  return 'C';
}

export function updateWorld(w, input, dt, audio, fx) {
  w.time += dt;
  if (w.banner.t > 0) w.banner.t -= dt;

  if (w.mode === 'title') {
    if (input.startPressed || input.consumePointer()) {
      audio.unlock();
      audio.click();
      startRun(w, w.seed);
    }
    return;
  }

  if (w.mode === 'countdown') {
    w.countdownT -= dt;
    const tick = Math.ceil(w.countdownT / 0.8);
    if (tick < w.countTick && tick >= 0) { w.countTick = tick; audio.count(tick === 0); }
    if (w.countdownT <= 0) {
      w.mode = 'play';
      showBanner(w, 'GO!', '', 0.9);
      audio.count(true);
    }
    return;
  }

  if (w.mode === 'pause') {
    if (input.pausePressed || input.startPressed) { w.mode = 'play'; audio.click(); }
    if (input.restartPressed) { audio.click(); startRun(w, w.seed); }
    return;
  }

  if (w.mode === 'caught' || w.mode === 'escaped') {
    if (input.restartPressed || input.startPressed || input.consumePointer()) {
      audio.click();
      startRun(w, w.seed);
    }
    return;
  }

  // ---- play ----
  if (input.pausePressed) { w.mode = 'pause'; audio.click(); return; }
  if (input.mutePressed) audio.toggleMute();

  const p = w.player;
  const gy = roadY(w);

  // Timers.
  if (p.invuln > 0) p.invuln -= dt;
  if (w.dashCd > 0) w.dashCd -= dt;
  if (w.dashT > 0) w.dashT -= dt;
  if (w.power.chili > 0) w.power.chili -= dt;
  if (w.power.magnet > 0) w.power.magnet -= dt;
  if (w.comboTimer > 0) { w.comboTimer -= dt; if (w.comboTimer <= 0) w.combo = 0; }
  if (p.squash > 0) p.squash -= dt;

  // Fork prompt.
  if (w.fork.active) {
    w.fork.t -= dt;
    if (input.upPressed) {
      w.road = 'high';
      w.roadUntilM = w.distance + CFG.FORK_LEN_M;
      w.fork.active = false;
      fx.floatText(p.x + 60, p.y - 130, 'HIGH ROAD!', '#7ec8ff', true);
      audio.fork();
    } else if (input.downPressed) {
      w.road = 'low';
      w.fork.active = false;
      audio.fork();
    } else if (w.fork.t <= 0) {
      w.road = 'low';
      w.fork.active = false;
    }
  }
  if (w.road === 'high' && w.distance >= w.roadUntilM) {
    w.road = 'low';
    fx.floatText(p.x + 60, p.y - 130, 'BACK DOWN!', '#ffffff', true);
  }

  // Speed.
  let speed = Math.min(CFG.BASE_SPEED + w.distance * CFG.SPEED_RAMP, CFG.MAX_SPEED);
  if (w.power.chili > 0) speed += 170;
  if (w.finalSprint) speed *= CFG.FINAL_SPRINT_MULT;
  if (p.mud) speed *= CFG.MUD_SLOW;
  if (w.dashT > 0) speed = CFG.DASH_SPEED;
  w.speed = speed;

  // Distance + score.
  const movedM = (speed * dt) / CFG.PX_PER_M;
  w.distance += movedM;
  w.score += movedM;

  // Stage changes.
  const stage = stageAt(w.distance);
  if (stage !== w.stage) {
    w.stage = stage;
    showBanner(w, CFG.STAGES[stage].name + '!', stage === 2 ? 'The kitchen — almost free!' : '', 1.8);
    audio.fork();
  }
  // Forks.
  if (w.fork.idx < CFG.FORKS.length && w.distance >= CFG.FORKS[w.fork.idx] && !w.fork.active) {
    w.fork.active = true;
    w.fork.t = CFG.FORK_PROMPT_S;
    w.fork.at = CFG.FORKS[w.fork.idx];
    w.fork.idx++;
    showBanner(w, 'FORK AHEAD!', 'UP: HIGH ROAD  —  DOWN: LOW ROAD', 2.2);
    audio.fork();
  }
  // Final sprint.
  if (!w.finalSprint && w.distance >= CFG.FINAL_SPRINT_AT) {
    w.finalSprint = true;
    showBanner(w, 'FINAL SPRINT!', 'The farmer is going all out!', 2.0);
    audio.fork();
  }
  // Goal.
  if (w.distance >= CFG.GOAL_M) {
    w.mode = 'escaped';
    w.grade = gradeFor(w);
    audio.win();
    fx.burstSparkle(p.x, p.y - 60, 30, '#ffd94d');
    return;
  }

  // Spawning.
  if (w.distance >= w.nextSpawnM) {
    spawnGroup(w);
    const gapM = Math.max(9, 15 + w.rng() * 9 - stage * 1.6);
    w.nextSpawnM = w.distance + gapM;
  }

  // ---- player physics ----
  const wasAir = !p.onGround;
  if (input.jumpPressed) {
    if (p.onGround || p.coyote > 0) {
      p.vy = CFG.JUMP_V;
      p.jumps = 1;
      p.onGround = false;
      p.coyote = 0;
      p.squash = -0.12;
      audio.jump();
      fx.burstDust(p.x, p.y, 5);
    } else if (p.jumps < 2) {
      p.vy = CFG.JUMP2_V;
      p.jumps = 2;
      p.squash = -0.12;
      audio.jump2();
      fx.burstFeathers(p.x, p.y - 10, 5, '#e8e0cc');
    }
  }
  if (input.dashPressed && w.dashCd <= 0 && w.dashT <= 0) {
    w.dashT = CFG.DASH_TIME;
    w.dashCd = CFG.DASH_COOLDOWN;
    p.invuln = Math.max(p.invuln, CFG.DASH_INVULN);
    w.stats.dashes++;
    audio.dash();
    fx.speedLines(p.x + 40, p.y - 50, 7);
  }
  p.sliding = input.slideHeld && p.onGround;
  if (p.sliding && !p.onGround) p.vy += 900 * dt;

  p.vy += CFG.GRAVITY * dt;
  p.y += p.vy * dt;
  if (p.y >= gy) {
    if (wasAir && p.vy > 500) { p.squash = 0.14; fx.burstDust(p.x, gy, 4); }
    p.y = gy;
    p.vy = 0;
    p.onGround = true;
    p.jumps = 0;
  } else {
    p.onGround = false;
    if (p.coyote > 0) p.coyote -= dt;
  }
  if (p.onGround) p.coyote = CFG.COYOTE;

  // Running dust.
  if (p.onGround && w.rng() < dt * 14) fx.burstDust(p.x - 20, gy, 1);
  // Chili flame trail.
  if (w.power.chili > 0 && w.rng() < dt * 30) fx.burstFlame(p.x - 26, p.y - 30, 1);
  // Dash lines.
  if (w.dashT > 0 && w.rng() < dt * 40) fx.speedLines(p.x + 30, p.y - 46, 2);

  const scroll = speed * dt;
  const pb = playerBox(w);
  p.mud = false;

  // ---- obstacles ----
  for (let i = w.obstacles.length - 1; i >= 0; i--) {
    const ob = w.obstacles[i];
    ob.x -= scroll;
    if (ob.type === 'barrel') ob.x += ob.vx * dt;
    if (ob.type === 'knife') ob.angle = Math.sin(w.time * 2.1 + ob.phase) * 0.85;
    if (ob.x + ob.w < -160) { w.obstacles.splice(i, 1); continue; }
    if (ob.smashed) { w.obstacles.splice(i, 1); continue; }
    const bb = obBox(w, ob);
    // Track closest vertical clearance for near-miss.
    if (!ob.passed) {
      const vGap = Math.min(Math.abs(pb.y + pb.h - bb.y), Math.abs(bb.y + bb.h - pb.y));
      if (ob.x + ob.w < pb.x + pb.w && ob.x > pb.x - 80) ob.minGap = Math.min(ob.minGap, vGap);
    }
    if (ob.type === 'mud') {
      if (p.onGround && pb.x + pb.w > ob.x + 8 && pb.x < ob.x + ob.w - 8) p.mud = true;
      continue;
    }
    if (ob.type === 'oven' && flameHigh(ob, w.time)) {
      const flameBox = { x: ob.x + 14, y: bb.y - 74, w: ob.w - 28, h: 74 };
      if (overlaps(pb, flameBox)) {
        if (w.dashT > 0 || w.power.chili > 0) smashObstacle(w, ob, audio, fx);
        else takeHit(w, audio, fx);
        continue;
      }
    }
    if (overlaps(pb, bb)) {
      if (w.dashT > 0 || w.power.chili > 0) { smashObstacle(w, ob, audio, fx); continue; }
      takeHit(w, audio, fx);
      if (w.mode !== 'play') return;
      // A survived hit knocks the obstacle away so it cannot hit twice.
      ob.x -= 60;
      ob.passed = true;
      continue;
    }
    // Passed cleanly: near-miss?
    if (!ob.passed && ob.x + ob.w < pb.x) {
      ob.passed = true;
      if (ob.minGap < CFG.NEAR_MISS_PX && ob.type !== 'mud') {
        w.score += CFG.NEAR_MISS_SCORE;
        w.stats.nearMiss++;
        fx.floatText(p.x + 40, p.y - 120, 'CLOSE! +' + CFG.NEAR_MISS_SCORE, '#7ec8ff');
        audio.nearMiss();
      }
    }
  }

  // ---- pickups ----
  for (let i = w.pickups.length - 1; i >= 0; i--) {
    const pk = w.pickups[i];
    pk.x -= scroll;
    pk.bob += dt * 4;
    if (w.power.magnet > 0) {
      const dx = p.x - pk.x;
      const dy = (p.y - 55) - pk.y;
      const d = Math.hypot(dx, dy);
      if (d < 280 && d > 4) { pk.x += (dx / d) * 520 * dt; pk.y += (dy / d) * 520 * dt; }
    }
    if (pk.x < -60) { w.pickups.splice(i, 1); continue; }
    const dy = pk.y - (p.y - 55);
    const dx = pk.x - p.x;
    if (Math.abs(dx) < 48 && Math.abs(dy) < 72) collectPickup(w, pk, audio, fx);
    if (pk.taken) w.pickups.splice(i, 1);
  }

  // ---- power-ups ----
  for (let i = w.powerups.length - 1; i >= 0; i--) {
    const pu = w.powerups[i];
    pu.x -= scroll;
    pu.bob += dt * 4;
    if (pu.x < -60) { w.powerups.splice(i, 1); continue; }
    if (Math.abs(pu.x - p.x) < 52 && Math.abs(pu.y - (p.y - 55)) < 78) {
      collectPowerup(w, pu, audio, fx);
      w.powerups.splice(i, 1);
    }
  }

  // ---- farmer throws ----
  for (let i = w.throws.length - 1; i >= 0; i--) {
    const t = w.throws[i];
    t.x += t.vx * dt - scroll * 0.4;
    if (t.kind === 'knife') { t.vy += 1500 * dt; t.y += t.vy * dt; t.rot += dt * 11; if (t.y > roadY(w) - 10) { t.y = roadY(w) - 10; t.vy = 0; t.vx = 0; } }
    else { t.rot += dt * 9; t.y = roadY(w) - t.r; }
    if (t.x < -80 || t.x > CFG.W + 220) { w.throws.splice(i, 1); continue; }
    const tb = { x: t.x - t.r, y: t.y - t.r, w: t.r * 2, h: t.r * 2 };
    if (overlaps(pb, tb)) {
      if (w.dashT > 0 || w.power.chili > 0) {
        w.score += CFG.SMASH_SCORE;
        w.stats.smashes++;
        fx.burstSparkle(t.x, t.y, 12, '#ffd94d');
        fx.floatText(t.x, t.y - 30, 'SMASH! +' + CFG.SMASH_SCORE, '#ffd94d', true);
        audio.smash();
        w.throws.splice(i, 1);
        continue;
      }
      takeHit(w, audio, fx);
      if (w.mode !== 'play') return;
      w.throws.splice(i, 1);
    }
  }

  updateFarmer(w, dt, audio, fx);
}
