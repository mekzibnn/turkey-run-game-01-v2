// Turkey Run v2 — deterministic screenshot staging for ?shot=start|play|end&seed=1.
// Each shot builds a frozen, readable moment of the game. No randomness leaks in:
// positions, timers and the world clock are set explicitly here.
import { CFG } from './config.js';
import { addObstacle, addPickup } from './world.js';

function basePlay(w) {
  w.mode = 'play';
  w.time = 0.6;
  w.distance = 640;
  w.stage = 2;
  w.score = 4820;
  w.lives = 3;
  w.combo = 3;
  w.comboTimer = 2.1;
  w.bestCombo = 3;
  w.lastPickupT = 0.2;
  w.speed = 520;
  w.banner = { text: '', sub: '', t: 0 };
  w.road = 'low';
}

export function applyShot(w, name, seed, fx) {
  if (name === 'start') {
    w.mode = 'title';
    w.time = 0.6;
    return;
  }
  if (name === 'end') {
    w.mode = 'escaped';
    w.time = 0.6;
    w.distance = 1000;
    w.stage = 2;
    w.score = 7230;
    w.lives = 2;
    w.grade = 'S';
    w.stats = { pickups: 46, nearMiss: 9, dashes: 12, smashes: 5, hits: 1 };
    w.bestCombo = 4;
    w.combo = 4;
    return;
  }
  // play: the richest moment — dash + chili active, farmer right behind,
  // an oven with flames high, a swinging knife, a fence, a pickup arc,
  // a shield power-up floating, combo x3 on the HUD.
  basePlay(w);
  const p = w.player;
  p.y = CFG.GROUND_Y - 92;
  p.vy = 0;
  p.onGround = false;
  p.jumps = 1;
  p.squash = -0.1;
  w.dashT = 0.22;
  w.dashCd = 0.9;
  p.invuln = 0;
  w.power.chili = 3.2;
  w.power.shield = false;
  w.power.magnet = 0;
  w.farmer.x = p.x - 112;
  w.farmer.mood = 'furious';
  w.farmer.state = 'sprint';
  w.farmer.stateT = 1.4;
  w.farmer.throwT = 6;

  const oven = addObstacle(w, 'oven', 520);
  oven.phase = 0;
  const knife = addObstacle(w, 'knife', 830);
  knife.phase = 0.4;
  knife.angle = 0.55;
  addObstacle(w, 'fence', 1010);
  addObstacle(w, 'haybale', 1180);
  addPickup(w, 'corn', 660, CFG.GROUND_Y - 120);
  addPickup(w, 'corn', 712, CFG.GROUND_Y - 170);
  addPickup(w, 'pumpkin', 764, CFG.GROUND_Y - 120);
  addPickup(w, 'feather', 700, CFG.GROUND_Y - 230);
  w.powerups.push({ kind: 'shield', x: 920, y: CFG.GROUND_Y - 190, bob: 0.5 });
  fx.burstSparkle(660, CFG.GROUND_Y - 140, 6, '#ffd94d');
  fx.burstFlame(p.x - 30, p.y - 30, 4);
  fx.speedLines(p.x + 40, p.y - 50, 5);
}
