// Turkey Run v2 — particles, floating score texts, screen shake. Pure canvas.
import { clamp } from './config.js';

export function createFx() {
  const parts = [];
  const floats = [];
  let shakeT = 0;
  let shakeMag = 0;

  function add(p) { if (parts.length < 420) parts.push(p); }

  return {
    get shake() { return shakeT > 0 ? shakeMag * (shakeT / 0.25) : 0; },
    burstFeathers(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * 220;
        add({ kind: 'feather', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 9, life: 0.7 + Math.random() * 0.5, t: 0, color: color || (Math.random() < 0.5 ? '#8a5a2b' : '#d98a3d'), size: 5 + Math.random() * 6 });
      }
    },
    burstDust(x, y, n) {
      for (let i = 0; i < n; i++) {
        add({ kind: 'dust', x: x + (Math.random() - 0.5) * 22, y: y + (Math.random() - 0.5) * 6, vx: -40 - Math.random() * 70, vy: -20 - Math.random() * 40, life: 0.4 + Math.random() * 0.3, t: 0, size: 4 + Math.random() * 7 });
      }
    },
    burstSparkle(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 130;
        add({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.3, t: 0, color: color || '#ffd94d', size: 3 + Math.random() * 4 });
      }
    },
    burstFlame(x, y, n) {
      for (let i = 0; i < n; i++) {
        add({ kind: 'flame', x: x + (Math.random() - 0.5) * 26, y: y + Math.random() * 10, vx: (Math.random() - 0.5) * 50, vy: -60 - Math.random() * 110, life: 0.3 + Math.random() * 0.25, t: 0, size: 6 + Math.random() * 8 });
      }
    },
    speedLines(x, y, n) {
      for (let i = 0; i < n; i++) {
        add({ kind: 'line', x: x + Math.random() * 90, y: y + (Math.random() - 0.5) * 90, vx: -700 - Math.random() * 300, vy: 0, life: 0.22 + Math.random() * 0.12, t: 0, size: 26 + Math.random() * 40 });
      }
    },
    floatText(x, y, text, color, big) {
      floats.push({ x, y, text, color: color || '#fff', t: 0, life: big ? 1.15 : 0.85, big: !!big });
      if (floats.length > 24) floats.shift();
    },
    addShake(mag) { shakeT = 0.25; shakeMag = Math.max(shakeMag, mag); },
    update(dt) {
      if (shakeT > 0) { shakeT -= dt; if (shakeT <= 0) shakeMag = 0; }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.t += dt;
        if (p.t >= p.life) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'feather') { p.vy += 260 * dt; p.vx *= 0.985; p.rot += p.vr * dt; }
        else if (p.kind === 'dust') { p.vy -= 30 * dt; p.vx *= 0.96; }
        else if (p.kind === 'flame') { p.vy -= 60 * dt; }
        else if (p.kind === 'spark') { p.vy += 140 * dt; }
      }
      for (let i = floats.length - 1; i >= 0; i--) {
        const f = floats[i];
        f.t += dt;
        f.y -= 52 * dt;
        if (f.t >= f.life) floats.splice(i, 1);
      }
    },
    draw(ctx) {
      for (const p of parts) {
        const a = 1 - p.t / p.life;
        if (p.kind === 'feather') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'dust') {
          ctx.globalAlpha = a * 0.5;
          ctx.fillStyle = '#d9c9a8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 + p.t * 1.5), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (p.kind === 'spark') {
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.t * 6);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
          ctx.globalAlpha = 1;
        } else if (p.kind === 'flame') {
          ctx.globalAlpha = a;
          ctx.fillStyle = Math.random() < 0.5 ? '#ff7a1a' : '#ffc93d';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - p.t / p.life * 0.5), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (p.kind === 'line') {
          ctx.globalAlpha = a * 0.7;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.size, p.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      for (const f of floats) {
        const a = f.t < 0.15 ? f.t / 0.15 : 1 - Math.max(0, (f.t - f.life * 0.55) / (f.life * 0.45));
        ctx.save();
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.font = `${f.big ? 34 : 24}px "Luckiest Guy", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(60,20,0,0.85)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    },
    get count() { return parts.length; },
  };
}
