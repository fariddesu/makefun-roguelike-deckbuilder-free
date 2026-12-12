// Combat VFX engine: floating damage/block numbers, slash arcs, water splash/bubbles, impact screen shake.

export function createVfxSystem() {
  const popups = [];
  const particles = [];
  const arcs = [];
  const rings = [];
  let shakeMag = 0;

  function addPopup({ x, y, text, color = '#ffffff', size = 26, life = 1.05 }) {
    popups.push({
      x,
      y,
      vy: -52,
      text,
      color,
      size,
      life,
      maxLife: life,
    });
  }

  function addBurst({ x, y, color = '#74e2ec', count = 14, speed = 170 }) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.17;
      const spd = speed * (0.45 + ((i * 37) % 10) / 14);
      particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 24,
        radius: 2.5 + (i % 4) * 1.3,
        color,
        life: 0.45 + (i % 5) * 0.08,
        maxLife: 0.85,
      });
    }
  }

  function addWaterSplash({ x, y, count = 14, color = '#7de9ff', speed = 185 }) {
    for (let i = 0; i < count; i += 1) {
      const spread = -Math.PI * 0.88 + (Math.PI * 0.76 * i) / Math.max(1, count - 1) + ((i % 3) - 1) * 0.12;
      const spd = speed * (0.52 + ((i * 29) % 11) / 14);
      particles.push({
        kind: 'splash',
        x: x + ((i % 5) - 2) * 5,
        y: y + ((i % 3) - 1) * 4,
        vx: Math.cos(spread) * spd,
        vy: Math.sin(spread) * spd - 36,
        radius: 2.8 + (i % 4) * 1.25,
        color: i % 3 === 0 ? '#e6fbff' : color,
        life: 0.48 + (i % 4) * 0.1,
        maxLife: 0.88,
      });
    }
  }

  function addBubbleRise({ x, y, count = 10, spread = 46 }) {
    for (let i = 0; i < count; i += 1) {
      const offsetFrac = count <= 1 ? 0 : (i / (count - 1)) * 2 - 1;
      particles.push({
        kind: 'bubble',
        x: x + offsetFrac * spread + ((i % 3) - 1) * 8,
        y: y + ((i * 19) % 30) - 10,
        vx: ((i % 5) - 2) * 8,
        vy: -(48 + (i % 4) * 20),
        wobblePhase: i * 1.15,
        radius: 3.4 + (i % 4) * 1.9,
        color: i % 2 === 0 ? '#a8f4ff' : '#d8fcff',
        life: 0.78 + (i % 4) * 0.16,
        maxLife: 1.25,
      });
    }
  }

  function addSlashArc({ x, y, color = '#f48c42', radius = 64, angle = -0.55 }) {
    arcs.push({
      x,
      y,
      color,
      radius,
      angle,
      life: 0.34,
      maxLife: 0.34,
    });
  }

  function addRing({ x, y, color = '#48b2e8', maxRadius = 78 }) {
    rings.push({
      x,
      y,
      color,
      maxRadius,
      life: 0.48,
      maxLife: 0.48,
    });
  }

  function addShake(amount) {
    shakeMag = Math.max(shakeMag, amount);
  }

  function addImpactShake(damage, isSurge = false) {
    if (damage <= 0) return;
    const base = Math.min(6.5, 3.2 + damage * 0.2);
    const surgeBoost = isSurge ? Math.min(6.0, 3.6 + damage * 0.14) : 0;
    addShake(base + surgeBoost);
  }

  function clear() {
    popups.length = 0;
    particles.length = 0;
    arcs.length = 0;
    rings.length = 0;
    shakeMag = 0;
  }

  function update(dt) {
    shakeMag = Math.max(0, shakeMag - dt * 28);

    for (let i = popups.length - 1; i >= 0; i -= 1) {
      const p = popups[i];
      p.life -= dt;
      p.y += p.vy * dt;
      p.vy *= 0.94;
      if (p.life <= 0) popups.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const pt = particles[i];
      pt.life -= dt;
      if (pt.kind === 'bubble') {
        pt.wobblePhase += dt * 6.2;
        pt.x += (pt.vx + Math.sin(pt.wobblePhase) * 26) * dt;
        pt.y += pt.vy * dt;
        pt.vy *= 0.99;
      } else if (pt.kind === 'splash') {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 280 * dt;
        pt.vx *= 0.95;
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 180 * dt;
        pt.vx *= 0.96;
      }
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = arcs.length - 1; i >= 0; i -= 1) {
      arcs[i].life -= dt;
      if (arcs[i].life <= 0) arcs.splice(i, 1);
    }

    for (let i = rings.length - 1; i >= 0; i -= 1) {
      rings[i].life -= dt;
      if (rings[i].life <= 0) rings.splice(i, 1);
    }
  }

  function getShakeOffset(time) {
    if (shakeMag <= 0.1) return { x: 0, y: 0 };
    return {
      x: Math.sin(time * 58) * shakeMag,
      y: Math.cos(time * 71) * shakeMag * 0.7,
    };
  }

  function render(ctx) {
    ctx.save();

    // Expanding rings
    for (const r of rings) {
      const t = 1 - r.life / r.maxLife;
      const rad = 18 + t * r.maxRadius;
      ctx.globalAlpha = Math.max(0, (1 - t) * 0.85);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4 * (1 - t) + 1.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Slash / harpoon strike arcs
    for (const a of arcs) {
      const progress = 1 - a.life / a.maxLife;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.angle);
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.85);
      ctx.strokeStyle = a.color;
      ctx.lineWidth = 10 * (1 - progress * 0.6);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, a.radius, -1.15, -1.15 + 2.3 * Math.min(1, progress * 1.8 + 0.35));
      ctx.stroke();

      ctx.strokeStyle = '#fff9e6';
      ctx.lineWidth = 3.5 * (1 - progress * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, a.radius - 3, -1.05, -1.05 + 2.1 * Math.min(1, progress * 1.8 + 0.35));
      ctx.stroke();
      ctx.restore();
    }

    // Particles (sparks, water splashes, and rising ocean bubbles)
    for (const pt of particles) {
      const fade = Math.max(0, Math.min(1, pt.life / 0.45));
      if (pt.kind === 'bubble') {
        ctx.save();
        ctx.globalAlpha = fade * 0.85;
        ctx.fillStyle = 'rgba(128, 234, 255, 0.22)';
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Specular glint on upper-left of bubble
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pt.x - pt.radius * 0.34, pt.y - pt.radius * 0.34, Math.max(1, pt.radius * 0.28), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === 'splash') {
        const ang = Math.atan2(pt.vy, pt.vx);
        ctx.save();
        ctx.globalAlpha = fade * 0.92;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(ang);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.radius * 1.65, pt.radius * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.globalAlpha = fade;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating combat numbers & status popups
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of popups) {
      const alpha = Math.min(1, p.life / 0.35);
      const scale = p.life > p.maxLife - 0.14 ? 1.18 : 1.0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.scale(scale, scale);
      ctx.font = `900 ${p.size}px "Segoe UI", system-ui, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(5, 14, 24, 0.92)';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  return {
    addPopup,
    addBurst,
    addWaterSplash,
    addBubbleRise,
    addSlashArc,
    addRing,
    addShake,
    addImpactShake,
    clear,
    update,
    getShakeOffset,
    render,
  };
}
