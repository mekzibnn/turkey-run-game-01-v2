// Turkey Run v2 — every pixel the game shows. Flat cartoon, autumn palette.
// Draws the world, the turkey, the farmer, obstacles, pickups, HUD and menus.
import { CFG, stageAt } from './config.js';
import { roadY } from './world.js';

function font(px) { return `${px}px "Luckiest Guy", "Arial Black", sans-serif`; }

function titleFont(px) { return `${px}px "Bungee", "Arial Black", sans-serif`; }

function outlineText(ctx, str, x, y, size, fill, align, lineW, fontOverride) {
  ctx.font = fontOverride || font(size);
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = lineW || Math.max(4, size / 7);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(52,22,0,0.9)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- turkey ----------
function drawTurkey(ctx, x, feetY, w, opts) {
  const o = opts || {};
  const run = o.run || 0;
  const sliding = !!o.sliding;
  const chili = !!o.chili;
  const shield = !!o.shield;
  const squash = o.squash || 0;
  const legSwing = sliding ? 0 : Math.sin(run * 16) * 10;
  const body = chili ? '#c33d12' : '#7a4a22';
  const dark = chili ? '#8f2a0c' : '#5d3413';
  const tan = '#e8b06a';
  ctx.save();
  ctx.translate(x, feetY);
  const sx = 1 + squash * 0.9;
  const sy = 1 - squash;
  ctx.scale(sx, sy);
  if (sliding) ctx.scale(1.15, 0.62);
  if (o.dash) ctx.rotate(-0.1);

  // tail feathers: 7 banded, fanned behind (to the left)
  for (let i = 0; i < 7; i++) {
    const a = -0.5 - (i * 1.15) / 6; // fan from -0.5 to -1.65 rad
    const len = 46 + (i % 2) * 6;
    ctx.save();
    ctx.translate(-16, -52);
    ctx.rotate(a);
    ctx.fillStyle = i % 3 === 0 ? '#b23a1d' : i % 3 === 1 ? '#8a5a2b' : '#d9a05a';
    ctx.beginPath();
    ctx.ellipse(-len / 2, 0, len / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.55)';
    ctx.beginPath();
    ctx.ellipse(-len + 8, 0, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // legs + red sneakers
  const legY = sliding ? -8 : 0;
  ctx.strokeStyle = '#e07b1f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-10 + legSwing * 0.6, legY - 6);
  ctx.moveTo(8, -26);
  ctx.lineTo(10 - legSwing * 0.6, legY - 6);
  ctx.stroke();
  ctx.fillStyle = '#d21f2b';
  rr(ctx, -20 + legSwing * 0.6, legY - 10, 20, 10, 4);
  ctx.fill();
  rr(ctx, 2 - legSwing * 0.6, legY - 10, 20, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-19 + legSwing * 0.6, legY - 8, 18, 3);
  ctx.fillRect(3 - legSwing * 0.6, legY - 8, 18, 3);

  // body
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -52, 34, 30, -0.12, 0, Math.PI * 2);
  ctx.fill();
  // belly with scallops
  ctx.fillStyle = tan;
  ctx.beginPath();
  ctx.ellipse(8, -44, 22, 20, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(122,74,34,0.55)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0 + i * 9, -36 + i * 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // wing
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.ellipse(-6, -52, 16, 20, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(-4, -50, 11, 14, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // neck + head
  ctx.fillStyle = chili ? '#e05a1a' : '#c96a3a';
  ctx.beginPath();
  ctx.ellipse(24, -82, 11, 15, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(30, -96, 15, 0, Math.PI * 2);
  ctx.fill();
  // snood + wattle
  ctx.fillStyle = '#d21f2b';
  ctx.beginPath();
  ctx.ellipse(33, -84, 4, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(24, -82, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // beak, open, pink tongue
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(40, -100);
  ctx.lineTo(56, -94);
  ctx.lineTo(40, -90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(40, -88);
  ctx.lineTo(52, -86);
  ctx.lineTo(40, -82);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff7d9c';
  ctx.beginPath();
  ctx.ellipse(46, -86, 5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // big eye with highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30, -100, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(32, -100, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(33.5, -102, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // shield ring
  if (shield) {
    ctx.save();
    ctx.translate(x, feetY - 52);
    ctx.strokeStyle = 'rgba(255,217,77,0.9)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 62, w.time * 1.2, w.time * 1.2 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- farmer ----------
function drawFarmer(ctx, x, feetY, mood, run, sprinting) {
  const legSwing = Math.sin(run * 14) * 12;
  const armSwing = Math.sin(run * 14) * 8;
  ctx.save();
  ctx.translate(x, feetY);
  // legs: blue overalls + gray boots
  ctx.strokeStyle = '#2f5aa8';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -58);
  ctx.lineTo(-10 + legSwing * 0.7, -8);
  ctx.moveTo(6, -58);
  ctx.lineTo(10 - legSwing * 0.7, -8);
  ctx.stroke();
  ctx.fillStyle = '#5a5a5a';
  rr(ctx, -22 + legSwing * 0.7, -12, 22, 12, 5);
  ctx.fill();
  rr(ctx, 0 - legSwing * 0.7, -12, 22, 12, 5);
  ctx.fill();
  // red knee patch
  ctx.fillStyle = '#d21f2b';
  ctx.beginPath();
  ctx.arc(8 - legSwing * 0.7, -34, 7, 0, Math.PI * 2);
  ctx.fill();
  // torso: green plaid shirt
  ctx.fillStyle = '#3f7d3a';
  rr(ctx, -20, -104, 42, 50, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c5c28';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(-20 + (i + 1) * 14, -104); ctx.lineTo(-20 + (i + 1) * 14, -54); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, -92 + i * 14); ctx.lineTo(22, -92 + i * 14); ctx.stroke();
  }
  // overalls bib + pocket + buttons
  ctx.fillStyle = '#2f5aa8';
  rr(ctx, -14, -104, 30, 30, 5);
  ctx.fill();
  ctx.strokeStyle = '#1e3f7a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-8, -92, 18, 14);
  ctx.fillStyle = '#d21f2b';
  ctx.beginPath(); ctx.arc(-12, -100, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -100, 3, 0, Math.PI * 2); ctx.fill();
  // reaching arm (toward the turkey)
  ctx.strokeStyle = '#3f7d3a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(16, -92);
  ctx.lineTo(40, -86 + armSwing * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath();
  ctx.arc(44, -86 + armSwing * 0.4, 7, 0, Math.PI * 2);
  ctx.fill();
  // back arm pumping
  ctx.strokeStyle = '#3f7d3a';
  ctx.beginPath();
  ctx.moveTo(-16, -92);
  ctx.lineTo(-34, -72 - armSwing * 0.5);
  ctx.stroke();
  // head
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath();
  ctx.arc(2, -122, 17, 0, Math.PI * 2);
  ctx.fill();
  // handlebar mustache + goatee
  ctx.fillStyle = '#4a2f14';
  ctx.beginPath();
  ctx.ellipse(-4, -112, 9, 3.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -112, 9, 3.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(3, -104, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // eyes + brows (mood)
  const angry = mood !== 'calm';
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath(); ctx.arc(-4, -126, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -126, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a2f14';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-8, angry ? -134 : -131); ctx.lineTo(0, angry ? -130 : -132); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, angry ? -130 : -132); ctx.lineTo(13, angry ? -134 : -131); ctx.stroke();
  // grin (furious = gritted)
  ctx.strokeStyle = '#5d3413';
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (mood === 'furious') {
    ctx.moveTo(-6, -114); ctx.lineTo(12, -114);
  } else {
    ctx.arc(3, -116, 7, 0.15, Math.PI - 0.15);
  }
  ctx.stroke();
  if (mood === 'furious') {
    ctx.fillStyle = 'rgba(210,31,43,0.35)';
    ctx.beginPath(); ctx.arc(2, -122, 18, 0, Math.PI * 2); ctx.fill();
  }
  // frayed straw hat with red band
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.ellipse(2, -136, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -146, 17, 11, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#d21f2b';
  ctx.fillRect(-15, -142, 34, 5);
  ctx.strokeStyle = '#c9a83e';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const fx2 = -24 + i * 12;
    ctx.beginPath(); ctx.moveTo(fx2, -136); ctx.lineTo(fx2 - 4, -130); ctx.stroke();
  }
  ctx.restore();
  if (mood === 'furious') {
    outlineText(ctx, '!', x + 34, feetY - 168, 34, '#ffdd33', 'center', 6);
  }
}

// ---------- pickups & power-ups ----------
function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.rotate(-0.35);
  ctx.fillStyle = '#f2c531';
  rr(ctx, -9, -26, 18, 52, 9);
  ctx.fill();
  ctx.fillStyle = '#d9a41c';
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(-5 + c * 5, -20 + r * 8, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#5a9e3d';
  ctx.beginPath();
  ctx.moveTo(-9, 8);
  ctx.quadraticCurveTo(-26, 26, -12, 34);
  ctx.quadraticCurveTo(-4, 22, -2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, 8);
  ctx.quadraticCurveTo(26, 26, 12, 34);
  ctx.quadraticCurveTo(4, 22, 2, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2e2a0';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(4, -34, 8, -32); ctx.stroke();
  ctx.restore();
}

function drawPumpkin(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.fillStyle = '#e07b1f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85c10';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 7, 0, 5, 18, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3f7d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.quadraticCurveTo(4, -30, 12, -28);
  ctx.stroke();
  ctx.fillStyle = '#5a9e3d';
  ctx.beginPath();
  ctx.ellipse(14, -22, 8, 4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFeather(ctx, x, y, bob, golden) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.rotate(0.5 + Math.sin(bob * 0.7) * 0.15);
  ctx.fillStyle = golden ? '#ffd94d' : '#d9a05a';
  ctx.beginPath();
  ctx.ellipse(0, -8, 9, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = golden ? '#fff3b0' : '#f2d9a0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.fillStyle = golden ? '#fff3b0' : '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPowerup(ctx, x, y, kind, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 4);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = kind === 'chili' ? '#d21f2b' : kind === 'shield' ? '#d9a41c' : '#2f7fc9';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (kind === 'chili') {
    ctx.fillStyle = '#d21f2b';
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.quadraticCurveTo(0, -16, 12, -2);
    ctx.quadraticCurveTo(10, 12, -2, 14);
    ctx.quadraticCurveTo(-14, 10, -12, -4);
    ctx.fill();
    ctx.fillStyle = '#3f7d3a';
    ctx.fillRect(8, -8, 8, 4);
  } else if (kind === 'shield') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b8860b';
    ctx.font = font(20);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 0, 1);
  } else {
    ctx.strokeStyle = '#2f7fc9';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, -2, 11, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#d21f2b';
    ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-11, 8); ctx.stroke();
    ctx.strokeStyle = '#e8e0cc';
    ctx.beginPath(); ctx.moveTo(11, -2); ctx.lineTo(11, 8); ctx.stroke();
  }
  ctx.restore();
}

// ---------- obstacles ----------
function drawObstacle(ctx, ob, w, time) {
  const gy = roadY(w);
  const x = ob.x;
  ctx.save();
  if (ob.type === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    for (let i = 0; i < 3; i++) {
      const px = x + i * 16;
      ctx.beginPath();
      ctx.moveTo(px, gy - 66);
      ctx.lineTo(px + 5, gy - 74);
      ctx.lineTo(px + 10, gy - 66);
      ctx.lineTo(px + 10, gy);
      ctx.lineTo(px, gy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(x - 4, gy - 52, 54, 7);
    ctx.fillRect(x - 4, gy - 26, 54, 7);
  } else if (ob.type === 'haybale') {
    ctx.fillStyle = '#d9a41c';
    ctx.beginPath();
    ctx.arc(x + 37, gy - 36, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x + 37, gy - 36, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 37, gy - 36, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#f2d9a0';
    ctx.beginPath(); ctx.moveTo(x + 12, gy - 50); ctx.lineTo(x + 22, gy - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 62, gy - 50); ctx.lineTo(x + 52, gy - 30); ctx.stroke();
  } else if (ob.type === 'mud') {
    ctx.fillStyle = '#6e4423';
    ctx.beginPath();
    ctx.ellipse(x + 65, gy - 6, 66, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.ellipse(x + 40, gy - 8, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 90, gy - 7, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    outlineText(ctx, 'MUD', x + 65, gy - 26, 16, '#fff', 'center', 4);
  } else if (ob.type === 'barrel') {
    ctx.save();
    ctx.translate(x + 29, gy - 29);
    ctx.rotate(w.time * 3 + ob.phase);
    ctx.fillStyle = '#9c6b30';
    rr(ctx, -24, -26, 48, 52, 8);
    ctx.fill();
    ctx.strokeStyle = '#5d3413';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-24, -12); ctx.lineTo(24, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 12); ctx.lineTo(24, 12); ctx.stroke();
    ctx.restore();
  } else if (ob.type === 'efence') {
    ctx.fillStyle = '#4a2f14';
    ctx.fillRect(x, gy - 220, 8, 220);
    ctx.fillRect(x + 34, gy - 220, 8, 220);
    ctx.strokeStyle = '#7ec8ff';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const wy = gy - 200 + i * 46;
      ctx.beginPath();
      ctx.moveTo(x, wy);
      ctx.lineTo(x + 42, wy);
      ctx.stroke();
      if (Math.sin(time * 9 + i * 2) > 0.6) {
        ctx.fillStyle = '#bfe9ff';
        ctx.beginPath();
        ctx.arc(x + 21, wy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    outlineText(ctx, 'ZAP!', x + 21, gy - 238, 18, '#7ec8ff', 'center', 4);
  } else if (ob.type === 'scarecrow') {
    ctx.strokeStyle = '#6e4423';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + 26, gy - 96); ctx.lineTo(x + 26, gy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, gy - 70); ctx.lineTo(x + 50, gy - 70); ctx.stroke();
    ctx.fillStyle = '#3f7d3a';
    rr(ctx, x + 6, gy - 92, 40, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#e8b06a';
    ctx.beginPath(); ctx.arc(x + 26, gy - 102, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath(); ctx.ellipse(x + 26, gy - 110, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9a41c';
    ctx.beginPath(); ctx.moveTo(x + 8, gy - 60); ctx.lineTo(x + 16, gy - 44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 44, gy - 60); ctx.lineTo(x + 36, gy - 44); ctx.stroke();
  } else if (ob.type === 'pan') {
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 48, 0);
    ctx.lineTo(x + 48, gy - 152);
    ctx.stroke();
    ctx.fillStyle = '#b85c3a';
    ctx.beginPath();
    ctx.arc(x + 48, gy - 122, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a3a22';
    ctx.beginPath();
    ctx.arc(x + 48, gy - 122, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath();
    ctx.arc(x + 40, gy - 130, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (ob.type === 'knife') {
    const a = ob.angle;
    ctx.strokeStyle = '#6e4423';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 340); ctx.stroke();
    ctx.save();
    ctx.translate(x, 340);
    ctx.rotate(a);
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.lineTo(8, 150);
    ctx.lineTo(0, 200);
    ctx.lineTo(-8, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(6, 10);
    ctx.lineTo(3, 140);
    ctx.lineTo(-3, 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2f14';
    ctx.fillRect(-9, -26, 18, 28);
    ctx.restore();
  } else if (ob.type === 'oven') {
    const high = (time + ob.phase) % 2.4 < 0.9;
    ctx.fillStyle = '#3a3a3a';
    rr(ctx, x, gy - 96, 116, 96, 8);
    ctx.fill();
    ctx.fillStyle = '#5a5a5a';
    rr(ctx, x + 10, gy - 84, 96, 44, 5);
    ctx.fill();
    ctx.fillStyle = high ? '#ff7a1a' : '#ff9d2e';
    rr(ctx, x + 22, gy - 74, 72, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath(); ctx.arc(x + 58, gy - 62, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffdd33';
    ctx.font = font(20);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HOT!', x + 58, gy - 108);
    // flames
    const fh = high ? 66 : 16;
    for (let i = 0; i < 4; i++) {
      const fx2 = x + 20 + i * 26;
      ctx.fillStyle = i % 2 ? '#ff7a1a' : '#ffc93d';
      ctx.beginPath();
      ctx.moveTo(fx2 - 10, gy - 96);
      ctx.quadraticCurveTo(fx2, gy - 96 - fh - 14, fx2 + 10, gy - 96);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- background ----------
function drawBackground(ctx, w) {
  const stage = w.stage;
  const pal = CFG.STAGES[stage];
  const scrollPx = w.distance * CFG.PX_PER_M;
  const g = ctx.createLinearGradient(0, 0, 0, CFG.H);
  g.addColorStop(0, pal.sky[0]);
  g.addColorStop(1, pal.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // sun
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1120, 96, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath();
  ctx.arc(1120, 96, 34, 0, Math.PI * 2);
  ctx.fill();
  // clouds (far parallax)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 - scrollPx * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + (i % 3) * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // far layer
  if (stage === 0) {
    ctx.fillStyle = '#6d9e4a';
    for (let i = 0; i < 8; i++) {
      const tx = ((i * 260 - scrollPx * 0.25) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath();
      ctx.moveTo(tx, 560);
      ctx.lineTo(tx + 34, 460);
      ctx.lineTo(tx + 68, 560);
      ctx.closePath();
      ctx.fill();
    }
    // barn silhouette
    const bx = ((900 - scrollPx * 0.25) % 1600 + 1600) % 1600 - 160;
    ctx.fillStyle = '#a8442e';
    ctx.fillRect(bx, 470, 150, 110);
    ctx.beginPath();
    ctx.moveTo(bx - 12, 472);
    ctx.lineTo(bx + 75, 420);
    ctx.lineTo(bx + 162, 472);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(bx + 60, 520, 30, 60);
  } else if (stage === 1) {
    ctx.fillStyle = '#8a5a2b';
    for (let i = 0; i < 6; i++) {
      const hx = ((i * 300 - scrollPx * 0.25) % 1500 + 1500) % 1500 - 110;
      ctx.fillRect(hx, 500, 120, 70);
      ctx.beginPath();
      ctx.moveTo(hx - 10, 502);
      ctx.lineTo(hx + 60, 452);
      ctx.lineTo(hx + 130, 502);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#d9a41c';
    for (let i = 0; i < 5; i++) {
      const hx = ((i * 340 + 120 - scrollPx * 0.35) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath();
      ctx.arc(hx, 540, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // kitchen window + hanging pans
    ctx.fillStyle = '#cfe8e2';
    rr(ctx, 90, 110, 220, 190, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9c4';
    ctx.fillRect(110, 130, 180, 150);
    ctx.strokeStyle = '#7ec8c0';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(200, 130); ctx.lineTo(200, 280); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(110, 205); ctx.lineTo(290, 205); ctx.stroke();
    // hanging pans on hooks: string from the ceiling, copper ring, dark
    // belly + highlight, so they read as pans instead of floating blobs
    for (let i = 0; i < 3; i++) {
      const px = 980 + i * 80;
      const py = 170;
      ctx.strokeStyle = '#8a8a8a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, py - 26);
      ctx.stroke();
      ctx.fillStyle = '#b85c3a';
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a3a22';
      ctx.beginPath();
      ctx.arc(px, py, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c95a';
      ctx.beginPath();
      ctx.arc(px - 7, py - 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // mid fence (farmyard/barn) or shelves (kitchen)
  if (stage < 2) {
    ctx.fillStyle = '#a97a45';
    const off = (scrollPx * 0.55) % 130;
    for (let x = -off; x < CFG.W + 130; x += 130) {
      ctx.fillRect(x, 540, 8, 60);
      ctx.fillRect(x + 58, 552, 76, 7);
    }
  } else {
    ctx.fillStyle = '#8a6b45';
    ctx.fillRect(0, 520, CFG.W, 12);
    // pumpkins resting on the shelf, with ribs + stem + leaf
    for (let i = 0; i < 6; i++) {
      const px = ((i * 260 - scrollPx * 0.55) % 1500 + 1500) % 1500 - 60;
      drawPumpkin(ctx, px, 500, 0);
    }
  }
  // ground
  const gy = CFG.GROUND_Y;
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, gy, CFG.W, CFG.H - gy);
  if (stage === 0) {
    ctx.fillStyle = pal.grass;
    ctx.fillRect(0, gy, CFG.W, 14);
    ctx.strokeStyle = '#5d8a38';
    ctx.lineWidth = 2;
    const off = (scrollPx) % 46;
    for (let x = -off; x < CFG.W; x += 46) {
      ctx.beginPath(); ctx.moveTo(x, gy + 2); ctx.lineTo(x + 4, gy - 6); ctx.stroke();
    }
  } else if (stage === 1) {
    ctx.fillStyle = '#a97a45';
    for (let x = 0; x < CFG.W; x += 64) {
      ctx.fillRect(x, gy + 20, 60, 4);
      ctx.fillRect(x, gy + 70, 60, 4);
    }
  } else {
    ctx.fillStyle = '#efe8d8';
    for (let x = 0; x < CFG.W; x += 80) {
      for (let y = gy + 6; y < CFG.H; y += 56) {
        ctx.fillRect(x + 3, y, 74, 50);
      }
    }
    ctx.fillStyle = 'rgba(126,200,192,0.5)';
    for (let x = 0; x < CFG.W; x += 80) ctx.fillRect(x, gy + 6, 2, CFG.H - gy);
  }
  // high road planks
  if (w.road === 'high') {
    ctx.fillStyle = '#a97a45';
    ctx.fillRect(0, CFG.HIGH_Y, CFG.W, 12);
    ctx.fillStyle = '#8a5a2b';
    for (let x = 0; x < CFG.W; x += 90) ctx.fillRect(x, CFG.HIGH_Y + 12, 6, 18);
  }
}

// ---------- HUD ----------
function drawHUD(ctx, w) {
  const stage = CFG.STAGES[w.stage];
  // score + combo
  outlineText(ctx, `SCORE ${Math.floor(w.score)}`, 24, 34, 30, '#ffffff', 'left', 6);
  if (w.combo >= 2) {
    outlineText(ctx, `COMBO x${w.combo}`, 24, 66, 24, '#ffd94d', 'left', 5);
    // combo timer bar
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(24, 82, 120, 7);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(24, 82, 120 * (w.comboTimer / CFG.COMBO_WINDOW), 7);
  }
  // stage
  outlineText(ctx, stage.name, CFG.W / 2, 34, 26, '#ffffff', 'center', 5);
  // hearts
  for (let i = 0; i < CFG.LIVES; i++) {
    const hx = CFG.W - 44 - i * 44;
    const hy = 34;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.fillStyle = i < w.lives ? '#e02434' : 'rgba(60,20,0,0.4)';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-14, -4, -8, -14, 0, -6);
    ctx.bezierCurveTo(8, -14, 14, -4, 0, 10);
    ctx.fill();
    ctx.restore();
  }
  // distance bar with turkey + farmer icons
  const bx = CFG.W / 2 - 260;
  const by = 62;
  const bw = 520;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, bx, by, bw, 16, 8);
  ctx.fill();
  const prog = Math.min(1, w.distance / CFG.GOAL_M);
  ctx.fillStyle = '#7ec8ff';
  rr(ctx, bx, by, Math.max(16, bw * prog), 16, 8);
  ctx.fill();
  outlineText(ctx, `${Math.floor(w.distance)} / ${CFG.GOAL_M} m`, CFG.W / 2, by + 34, 18, '#ffffff', 'center', 4);
  // turkey icon
  const tx = bx + bw * prog;
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.arc(tx, by + 8, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath(); ctx.moveTo(tx + 8, by + 6); ctx.lineTo(tx + 17, by + 9); ctx.lineTo(tx + 8, by + 11); ctx.closePath(); ctx.fill();
  // farmer icon behind
  const fx2 = bx + Math.max(0, bw * prog - 60 - (w.player.x - w.farmer.x) * 0.4);
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath(); ctx.arc(fx2, by + 8, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d21f2b';
  ctx.fillRect(fx2 - 9, by + 2, 18, 3);
  // dash cooldown
  const dx = 24;
  const dy = CFG.H - 40;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, dx, dy, 170, 16, 8);
  ctx.fill();
  const dashFrac = w.dashCd <= 0 ? 1 : 1 - w.dashCd / CFG.DASH_COOLDOWN;
  ctx.fillStyle = dashFrac >= 1 ? '#7ec8ff' : '#9db8c9';
  rr(ctx, dx, dy, Math.max(8, 170 * dashFrac), 16, 8);
  ctx.fill();
  outlineText(ctx, dashFrac >= 1 ? 'DASH READY [SHIFT]' : 'DASH...', dx + 85, dy + 8, 15, '#ffffff', 'center', 3);
  // power-up chips
  let chipX = 214;
  if (w.power.chili > 0) {
    ctx.fillStyle = '#d21f2b';
    rr(ctx, chipX, dy - 2, 118, 20, 9);
    ctx.fill();
    outlineText(ctx, `CHILI ${w.power.chili.toFixed(1)}s`, chipX + 59, dy + 8, 14, '#ffffff', 'center', 3);
    chipX += 126;
  }
  if (w.power.shield) {
    ctx.fillStyle = '#d9a41c';
    rr(ctx, chipX, dy - 2, 92, 20, 9);
    ctx.fill();
    outlineText(ctx, 'SHIELD', chipX + 46, dy + 8, 14, '#ffffff', 'center', 3);
    chipX += 100;
  }
  if (w.power.magnet > 0) {
    ctx.fillStyle = '#2f7fc9';
    rr(ctx, chipX, dy - 2, 118, 20, 9);
    ctx.fill();
    outlineText(ctx, `MAGNET ${w.power.magnet.toFixed(1)}s`, chipX + 59, dy + 8, 14, '#ffffff', 'center', 3);
  }
  // farmer closeness meter (right side, vertical)
  const mx = CFG.W - 30;
  const my = 110;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, mx, my, 14, 150, 7);
  ctx.fill();
  const closeFrac = 1 - Math.min(1, Math.max(0, (w.player.x - w.farmer.x - 40) / 200));
  ctx.fillStyle = closeFrac > 0.66 ? '#e02434' : closeFrac > 0.33 ? '#f2a007' : '#7ec8ff';
  const mh = 150 * closeFrac;
  rr(ctx, mx, my + 150 - mh, 14, mh, 7);
  ctx.fill();
  outlineText(ctx, 'FARMER', CFG.W - 24, my - 14, 13, '#ffffff', 'right', 3);
  // fork prompt
  if (w.fork.active) {
    outlineText(ctx, 'UP: HIGH ROAD   •   DOWN: LOW ROAD', CFG.W / 2, 150, 26, '#7ec8ff', 'center', 6);
  }
  // banner
  if (w.banner.t > 0) {
    const a = Math.min(1, w.banner.t * 2);
    ctx.save();
    ctx.globalAlpha = a;
    outlineText(ctx, w.banner.text, CFG.W / 2, 240, 64, '#ffd94d', 'center', 10);
    if (w.banner.sub) outlineText(ctx, w.banner.sub, CFG.W / 2, 292, 26, '#ffffff', 'center', 5);
    ctx.restore();
  }
}

// ---------- screens ----------
function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(30,10,0,0.35)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  outlineText(ctx, 'TURKEY RUN', CFG.W / 2, 150, 96, '#ffd94d', 'center', 12, titleFont(96));
  outlineText(ctx, 'Escape Thanksgiving dinner!', CFG.W / 2, 218, 30, '#ffffff', 'center', 6);
  // characters stand on the grass ground line (feet at GROUND_Y), flanking
  // the instructions so nothing overlaps
  drawTurkey(ctx, CFG.W - 150, CFG.GROUND_Y, w, { run: w.time });
  drawFarmer(ctx, 150, CFG.GROUND_Y, 'angry', w.time, false);
  outlineText(ctx, 'JUMP  Space / Up  •  SLIDE  Down  •  DASH  Shift', CFG.W / 2, 480, 24, '#ffffff', 'center', 5);
  outlineText(ctx, 'Grab corn, pumpkins & feathers — chain combos!', CFG.W / 2, 514, 22, '#ffe9a8', 'center', 5);
  outlineText(ctx, 'Chili = fire speed  •  Shield blocks a hit  •  Magnet pulls food', CFG.W / 2, 544, 22, '#ffe9a8', 'center', 5);
  const blink = Math.sin(w.time * 4) > -0.2;
  if (blink) outlineText(ctx, 'PRESS ENTER OR CLICK TO START', CFG.W / 2, 610, 32, '#ffffff', 'center', 6);
}

function drawCountdown(ctx, w) {
  const n = Math.ceil(w.countdownT / 0.8);
  const label = n <= 0 ? 'GO!' : String(n);
  const frac = 1 - ((w.countdownT / 0.8) % 1);
  const size = 110 + frac * 30;
  outlineText(ctx, label, CFG.W / 2, CFG.H / 2 - 40, size, '#ffd94d', 'center', 12);
}

function drawEnd(ctx, w) {
  const escaped = w.mode === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.45)' : 'rgba(60,10,10,0.5)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  if (escaped) {
    outlineText(ctx, 'ESCAPED!', CFG.W / 2, 120, 84, '#ffd94d', 'center', 11);
    outlineText(ctx, 'The turkey lives to gobble another day.', CFG.W / 2, 176, 26, '#ffffff', 'center', 5);
    outlineText(ctx, 'GRADE ' + w.grade, CFG.W / 2, 268, 72, '#7ec8ff', 'center', 10);
    // grounded on the tile floor, clear of the shelf pumpkin behind it
    drawTurkey(ctx, CFG.W / 2 - 360, CFG.GROUND_Y, w, { run: w.time });
  } else {
    outlineText(ctx, 'CAUGHT!', CFG.W / 2, 120, 84, '#ff6b5e', 'center', 11);
    outlineText(ctx, 'The farmer grabs the turkey... dinner is served.', CFG.W / 2, 176, 26, '#ffffff', 'center', 5);
    // farmer on the right flank, reaching arm toward the turkey beside him,
    // both standing on the ground line
    drawFarmer(ctx, 1060, CFG.GROUND_Y, 'furious', w.time, false);
    drawTurkey(ctx, 1170, CFG.GROUND_Y, w, { run: 0, squash: 0.1 });
  }
  const s = w.stats;
  const rows = [
    `DISTANCE  ${Math.floor(w.distance)} m`,
    `SCORE  ${Math.floor(w.score)}`,
    `PICKUPS  ${s.pickups}    BEST COMBO  x${Math.max(1, w.bestCombo)}`,
    `NEAR MISSES  ${s.nearMiss}    DASHES  ${s.dashes}    SMASHES  ${s.smashes}`,
    `HITS TAKEN  ${s.hits}    LIVES LEFT  ${w.lives}`,
  ];
  rows.forEach((r, i) => outlineText(ctx, r, CFG.W / 2, 350 + i * 36, 24, '#ffffff', 'center', 5));
  const blink = Math.sin(w.time * 4) > -0.2;
  if (blink) outlineText(ctx, 'PRESS R OR ENTER TO RUN AGAIN', CFG.W / 2, 580, 30, '#ffffff', 'center', 6);
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,10,0,0.55)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  outlineText(ctx, 'PAUSED', CFG.W / 2, CFG.H / 2 - 20, 72, '#ffffff', 'center', 10);
  outlineText(ctx, 'P to resume  •  R to restart  •  M to mute', CFG.W / 2, CFG.H / 2 + 50, 24, '#ffe9a8', 'center', 5);
}

// ---------- main draw ----------
export function drawWorld(ctx, w, fx) {
  ctx.save();
  const sh = fx.shake;
  if (sh > 0) ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  drawBackground(ctx, w);

  const gy = roadY(w);
  const p = w.player;

  // pickups
  for (const pk of w.pickups) {
    if (pk.kind === 'corn') drawCorn(ctx, pk.x, pk.y, pk.bob);
    else if (pk.kind === 'pumpkin') drawPumpkin(ctx, pk.x, pk.y, pk.bob);
    else drawFeather(ctx, pk.x, pk.y, pk.bob, true);
  }
  // power-ups
  for (const pu of w.powerups) drawPowerup(ctx, pu.x, pu.y, pu.kind, pu.bob);

  // obstacles
  for (const ob of w.obstacles) drawObstacle(ctx, ob, w, w.time);

  // farmer throws
  for (const t of w.throws) {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.rot);
    if (t.kind === 'pumpkin') {
      ctx.fillStyle = '#e07b1f';
      ctx.beginPath(); ctx.arc(0, 0, t.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b85c10';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-t.r, 0); ctx.lineTo(t.r, 0); ctx.stroke();
    } else {
      ctx.fillStyle = '#c8c8c8';
      ctx.beginPath();
      ctx.moveTo(-12, -4); ctx.lineTo(12, -4); ctx.lineTo(0, 22); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a2f14';
      ctx.fillRect(-5, -14, 10, 12);
    }
    ctx.restore();
  }

  // farmer (behind the turkey) — menus draw their own characters
  if (w.mode !== 'title' && w.mode !== 'caught' && w.mode !== 'escaped') {
    drawFarmer(ctx, w.farmer.x, gy, w.farmer.mood, w.time, w.farmer.state === 'sprint');
  }

  // turkey
  const blink = p.invuln > 0 && Math.floor(w.time * 14) % 2 === 0;
  if (!blink && w.mode !== 'title' && w.mode !== 'caught' && w.mode !== 'escaped') {
    drawTurkey(ctx, p.x, p.y, w, {
      run: w.time,
      sliding: p.sliding,
      chili: w.power.chili > 0,
      shield: w.power.shield,
      squash: p.squash,
      dash: w.dashT > 0,
    });
  }

  fx.draw(ctx);
  ctx.restore();

  // HUD + screens (unshaken)
  if (w.mode === 'play' || w.mode === 'pause' || w.mode === 'countdown') drawHUD(ctx, w);
  if (w.mode === 'title') drawTitle(ctx, w);
  else if (w.mode === 'countdown') drawCountdown(ctx, w);
  else if (w.mode === 'pause') drawPause(ctx);
  else if (w.mode === 'caught' || w.mode === 'escaped') drawEnd(ctx, w);
}
