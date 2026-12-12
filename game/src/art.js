// Procedural Canvas 2D artwork for TIDECRAFT: abyssal backdrop, navigator vessel, 10 sea creatures, card emblems, and map icons.

import { PALETTE } from './config.js';

export function drawAbyssalBackdrop(ctx, w, h, time, tideColor = PALETTE.tideEbb) {
  // Deep oceanic gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#092238');
  grad.addColorStop(0.45, '#0b2c46');
  grad.addColorStop(0.78, '#071b2d');
  grad.addColorStop(1, '#040e18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Volumetric surface light shafts colored subtly by active Tide Phase
  ctx.save();
  for (let i = 0; i < 6; i += 1) {
    const baseX = 120 + i * 215 + Math.sin(time * 0.4 + i * 1.3) * 26;
    const shaftW = 74 + (i % 3) * 34;
    const shaftGrad = ctx.createLinearGradient(baseX, 0, baseX - 90, h * 0.72);
    shaftGrad.addColorStop(0, 'rgba(130, 232, 245, 0.14)');
    shaftGrad.addColorStop(0.6, 'rgba(72, 180, 218, 0.04)');
    shaftGrad.addColorStop(1, 'rgba(7, 27, 45, 0)');
    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX + shaftW, 0);
    ctx.lineTo(baseX + shaftW - 140, h * 0.75);
    ctx.lineTo(baseX - 180, h * 0.75);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle brass nautical compass rose watermark in background
  ctx.save();
  ctx.translate(w * 0.5, h * 0.42);
  ctx.rotate(time * 0.02);
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.065)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.arc(0, 0, 172, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 8; a += 1) {
    const ang = (a * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 40, Math.sin(ang) * 40);
    ctx.lineTo(Math.cos(ang) * 228, Math.sin(ang) * 228);
    ctx.stroke();
  }
  ctx.restore();

  // Ambient Tide glow horizon band
  const horizonGlow = ctx.createRadialGradient(w * 0.5, 450, 40, w * 0.5, 450, 560);
  horizonGlow.addColorStop(0, `${tideColor}24`);
  horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 80, w, 520);

  // Far trench silhouettes
  ctx.fillStyle = '#061524';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 485);
  ctx.quadraticCurveTo(180, 420, 360, 470);
  ctx.quadraticCurveTo(590, 520, 810, 455);
  ctx.quadraticCurveTo(1040, 395, 1280, 465);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Foreground sea-floor ridge
  ctx.fillStyle = '#040e18';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 540);
  ctx.quadraticCurveTo(260, 505, 560, 535);
  ctx.quadraticCurveTo(910, 562, 1280, 515);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Bioluminescent drifting plankton motes
  for (let i = 0; i < 28; i += 1) {
    const px = ((i * 173 + time * (8 + (i % 5) * 4)) % (w + 40)) - 20;
    const py = 80 + ((i * 97 + Math.sin(time * 0.9 + i) * 24) % 460);
    const rad = 1.4 + (i % 3) * 1.1;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(243, 215, 142, 0.35)' : 'rgba(116, 226, 236, 0.35)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function computeIdleBob(time, phaseOffset = 0, ampY = 5.5) {
  const t = time + phaseOffset;
  return {
    y: Math.sin(t * 2.1) * ampY + Math.sin(t * 1.15) * (ampY * 0.35),
    x: Math.cos(t * 1.3) * (ampY * 0.42),
    tilt: Math.sin(t * 1.7 + 0.6) * 0.032,
  };
}

function drawHitFlashOverlay(ctx, intensity, radius) {
  if (intensity <= 0.08) return;
  ctx.save();
  const flashGrad = ctx.createRadialGradient(0, -4, radius * 0.12, 0, -4, radius * 1.18);
  flashGrad.addColorStop(0, `rgba(255, 250, 224, ${Math.min(0.72, intensity * 0.72)})`);
  flashGrad.addColorStop(0.58, `rgba(255, 196, 112, ${Math.min(0.45, intensity * 0.48)})`);
  flashGrad.addColorStop(1, 'rgba(255, 140, 66, 0)');
  ctx.fillStyle = flashGrad;
  ctx.beginPath();
  ctx.arc(0, -4, radius * 1.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(255, 246, 200, ${Math.min(0.9, intensity * 0.9)})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, -2, radius * 0.88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawNavigatorVessel(ctx, x, y, time, hull = 0, hitFlash = 0) {
  const bob = computeIdleBob(time, 0, 5.8);
  const recoilX = hitFlash > 0 ? -hitFlash * 8 : 0;
  ctx.save();
  ctx.translate(x + bob.x + recoilX, y + bob.y);

  // Soft seabed shadow (stays grounded while vessel gently bobs)
  ctx.fillStyle = 'rgba(2, 8, 15, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-bob.x * 0.4, 74 - bob.y, 72 - bob.y * 0.6, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(bob.tilt);

  // Rear brass thruster fin & bubble trail
  ctx.fillStyle = '#8b6229';
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-58, -12);
  ctx.lineTo(-82, -32);
  ctx.lineTo(-76, 18);
  ctx.lineTo(-56, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal periscope & brass helm mast
  ctx.fillStyle = '#a37530';
  ctx.fillRect(-10, -76, 14, 34);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.roundRect(-14, -84, 34, 14, 5);
  ctx.fill();
  // Mast glow lens
  ctx.fillStyle = '#7ef3ff';
  ctx.beginPath();
  ctx.arc(16, -77, 5, 0, Math.PI * 2);
  ctx.fill();

  // Main armored oak-and-brass bathysphere hull
  const hullGrad = ctx.createLinearGradient(0, -48, 0, 48);
  hullGrad.addColorStop(0, '#3e627e');
  hullGrad.addColorStop(0.5, '#1d3a54');
  hullGrad.addColorStop(1, '#0f2234');
  ctx.fillStyle = hitFlash > 0.2 ? '#ff8a80' : hullGrad;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 68, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brass mid-belt & rivets
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-64, 6);
  ctx.quadraticCurveTo(0, 18, 64, 6);
  ctx.stroke();

  for (let r = -44; r <= 44; r += 22) {
    ctx.fillStyle = '#f8e6b4';
    ctx.beginPath();
    ctx.arc(r, 11, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front reinforced harpoon prow
  ctx.fillStyle = '#d4a853';
  ctx.beginPath();
  ctx.moveTo(58, -10);
  ctx.lineTo(92, 0);
  ctx.lineTo(58, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff1c1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Luminous brass porthole viewport (Navigator silhouette inside)
  const portGrad = ctx.createRadialGradient(14, -10, 4, 14, -8, 26);
  portGrad.addColorStop(0, '#fff7cf');
  portGrad.addColorStop(0.55, '#5ad8f0');
  portGrad.addColorStop(1, '#104966');
  ctx.fillStyle = portGrad;
  ctx.beginPath();
  ctx.arc(14, -8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Diver helmet silhouette inside porthole
  ctx.fillStyle = 'rgba(13, 33, 52, 0.72)';
  ctx.beginPath();
  ctx.arc(14, -5, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf88';
  ctx.fillRect(10, -8, 8, 4);

  // Lower keel stabilizer
  ctx.fillStyle = '#7b5b24';
  ctx.beginPath();
  ctx.moveTo(-36, 40);
  ctx.lineTo(28, 40);
  ctx.lineTo(14, 54);
  ctx.lineTo(-24, 54);
  ctx.closePath();
  ctx.fill();

  // Shimmering Hull Shield Dome when player has Hull > 0
  if (hull > 0) {
    const shieldGrad = ctx.createRadialGradient(0, 0, 48, 0, 0, 96);
    shieldGrad.addColorStop(0, 'rgba(72, 178, 232, 0.04)');
    shieldGrad.addColorStop(0.8, 'rgba(72, 178, 232, 0.20)');
    shieldGrad.addColorStop(1, 'rgba(147, 228, 255, 0.52)');
    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = 'rgba(128, 224, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(4, -2, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (hitFlash > 0.08) {
    drawHitFlashOverlay(ctx, hitFlash, 74);
  }

  ctx.restore();
}

export function drawEnemyCreature(ctx, enemy, x, y, time) {
  if (enemy.dead) return;
  const s = enemy.scale ?? 1;
  const bob = computeIdleBob(time, x * 0.017, enemy.isBoss ? 6.5 : 5.4);
  const hitRecoil = enemy.hitFlash > 0 ? enemy.hitFlash * 9 : 0;
  ctx.save();
  ctx.translate(x + bob.x + (enemy.lungeOffset || 0) + hitRecoil, y + bob.y);
  ctx.scale(s, s);

  // Seabed shadow (stays grounded under creature's idle bob)
  ctx.fillStyle = 'rgba(2, 8, 15, 0.52)';
  ctx.beginPath();
  ctx.ellipse(-bob.x * 0.35 / s, 74 - bob.y / s, 60 - bob.y * 0.45, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(bob.tilt * 0.9);
  const flash = enemy.hitFlash > 0.18;

  switch (enemy.art) {
    case 'angler':
      drawAnglerArt(ctx, time, flash);
      break;
    case 'crab':
      drawBarnacleBruteArt(ctx, time, flash);
      break;
    case 'jelly':
      drawDriftJellyArt(ctx, time, flash);
      break;
    case 'kelp':
      drawKelpLasherArt(ctx, time, flash);
      break;
    case 'siren':
      drawSirenArt(ctx, time, flash);
      break;
    case 'golem':
      drawCoralGolemArt(ctx, time, flash);
      break;
    case 'moray':
      drawMorayArt(ctx, time, flash);
      break;
    case 'nautilus':
      drawNautilusArt(ctx, time, flash);
      break;
    case 'hydra':
      drawHydraArt(ctx, time, flash);
      break;
    case 'leviathan':
      drawLeviathanBossArt(ctx, time, flash);
      break;
    default:
      drawAnglerArt(ctx, time, flash);
      break;
  }

  // Enemy hull shield halo
  if (enemy.hull > 0) {
    ctx.strokeStyle = 'rgba(92, 200, 245, 0.78)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Crisp luminous hit-flash impact sheen
  if (enemy.hitFlash > 0.08) {
    drawHitFlashOverlay(ctx, enemy.hitFlash, 62);
  }

  ctx.restore();
}

function drawAnglerArt(ctx, time, flash) {
  // Tail fin
  ctx.fillStyle = flash ? '#fff' : '#4a1b34';
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.lineTo(78, -28);
  ctx.lineTo(70, 0);
  ctx.lineTo(78, 28);
  ctx.closePath();
  ctx.fill();

  // Body
  const bodyGrad = ctx.createRadialGradient(-10, -10, 8, 0, 0, 56);
  bodyGrad.addColorStop(0, '#a33555');
  bodyGrad.addColorStop(0.65, '#591b36');
  bodyGrad.addColorStop(1, '#260b1b');
  ctx.fillStyle = flash ? '#ff9e9e' : bodyGrad;
  ctx.strokeStyle = '#e06c88';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(2, 4, 54, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing lure stalk
  const lureY = -44 + Math.sin(time * 4) * 4;
  ctx.strokeStyle = '#f3d78e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -32);
  ctx.quadraticCurveTo(-52, -74, -64, lureY);
  ctx.stroke();
  const glow = ctx.createRadialGradient(-64, lureY, 2, -64, lureY, 22);
  glow.addColorStop(0, '#fffce0');
  glow.addColorStop(0.45, '#ffd452');
  glow.addColorStop(1, 'rgba(255, 212, 82, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-64, lureY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Fierce jaw & fangs
  ctx.fillStyle = '#180510';
  ctx.beginPath();
  ctx.ellipse(-28, 16, 26, 15, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5dc';
  for (let i = 0; i < 5; i += 1) {
    const fx = -46 + i * 9;
    ctx.beginPath();
    ctx.moveTo(fx, 4);
    ctx.lineTo(fx + 4, 16);
    ctx.lineTo(fx + 7, 5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 2, 28);
    ctx.lineTo(fx + 5, 18);
    ctx.lineTo(fx + 8, 27);
    ctx.fill();
  }

  // Eye
  ctx.fillStyle = '#ffe566';
  ctx.beginPath();
  ctx.arc(-22, -12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#190612';
  ctx.beginPath();
  ctx.arc(-25, -12, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarnacleBruteArt(ctx, time, flash) {
  // Legs
  ctx.strokeStyle = '#7a3d28';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 22 - 18, 22);
    ctx.lineTo(i * 26 - 34, 48);
    ctx.moveTo(i * 22 + 18, 22);
    ctx.lineTo(i * 26 + 34, 48);
    ctx.stroke();
  }

  // Heavy coral-encrusted shell
  const grad = ctx.createLinearGradient(0, -45, 0, 35);
  grad.addColorStop(0, '#c25b3d');
  grad.addColorStop(0.55, '#7c3022');
  grad.addColorStop(1, '#3d1512');
  ctx.fillStyle = flash ? '#ffb2a8' : grad;
  ctx.strokeStyle = '#f29f74';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Barnacle turrets on back
  ctx.fillStyle = '#52d6a0';
  for (const [bx, by, br] of [[-18, -32, 11], [6, -38, 13], [26, -26, 10]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d2ffe9';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Giant left pincer claw
  const pinch = Math.sin(time * 3.2) * 0.12;
  ctx.save();
  ctx.translate(-52, 8);
  ctx.rotate(pinch);
  ctx.fillStyle = '#d96643';
  ctx.strokeStyle = '#ffd0b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0.35, Math.PI * 1.65);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Glowing eyes
  ctx.fillStyle = '#7bf5ff';
  ctx.beginPath();
  ctx.arc(-20, -4, 6, 0, Math.PI * 2);
  ctx.arc(4, -4, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawDriftJellyArt(ctx, time, flash) {
  // Undulating tentacles
  ctx.strokeStyle = flash ? '#fff' : '#b784f5';
  ctx.lineWidth = 3.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 13, 6);
    ctx.bezierCurveTo(
      i * 15 + Math.sin(time * 4 + i) * 10,
      28,
      i * 11 - Math.cos(time * 4 + i) * 10,
      44,
      i * 14,
      62,
    );
    ctx.stroke();
  }
  // Translucent dome
  const grad = ctx.createRadialGradient(0, -18, 6, 0, -10, 48);
  grad.addColorStop(0, '#f3d1ff');
  grad.addColorStop(0.5, '#8c4de3');
  grad.addColorStop(1, 'rgba(56, 22, 118, 0.85)');
  ctx.fillStyle = flash ? '#ffffff' : grad;
  ctx.strokeStyle = '#e5beff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 4, 44, Math.PI, 0);
  ctx.quadraticCurveTo(22, 14, 0, 8);
  ctx.quadraticCurveTo(-22, 14, -44, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner bioluminescent core
  ctx.fillStyle = '#67f2ff';
  ctx.beginPath();
  ctx.arc(-8, -16, 7, 0, Math.PI * 2);
  ctx.arc(10, -14, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawKelpLasherArt(ctx, time, flash) {
  // Coiled kelp fronds
  ctx.strokeStyle = flash ? '#d9ffe6' : '#2d9e6b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 10, 48);
    ctx.quadraticCurveTo(i * 22 + Math.sin(time * 3 + i) * 12, 4, i * 24, -42 + Math.abs(i) * 10);
    ctx.stroke();
  }
  // Central amber spore pod
  ctx.fillStyle = flash ? '#fff' : '#1b5e43';
  ctx.strokeStyle = '#6ef2b4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 6, 30, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffcf54';
  ctx.beginPath();
  ctx.arc(-8, -2, 8, 0, Math.PI * 2);
  ctx.arc(10, -2, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawSirenArt(ctx, time, flash) {
  // Harmonic rings
  ctx.strokeStyle = 'rgba(116, 226, 236, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -10, 48 + Math.sin(time * 4) * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Sweeping caudal tail
  const grad = ctx.createLinearGradient(0, -48, 0, 56);
  grad.addColorStop(0, '#5ad8f0');
  grad.addColorStop(0.55, '#256fa8');
  grad.addColorStop(1, '#1d2d6b');
  ctx.fillStyle = flash ? '#fff' : grad;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.bezierCurveTo(38, -24, 34, 30, 0, 58);
  ctx.bezierCurveTo(-34, 30, -38, -24, 0, -46);
  ctx.fill();
  ctx.strokeStyle = '#aef4ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crest crown & glowing eyes
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.moveTo(-18, -32);
  ctx.lineTo(0, -58);
  ctx.lineTo(18, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-9, -18, 4.5, 0, Math.PI * 2);
  ctx.arc(9, -18, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoralGolemArt(ctx, _time, flash) {
  ctx.fillStyle = flash ? '#ffd9cc' : '#586c7d';
  ctx.strokeStyle = '#9ac6d6';
  ctx.lineWidth = 2.5;
  // Torso monolith
  ctx.beginPath();
  ctx.roundRect(-42, -40, 84, 76, 14);
  ctx.fill();
  ctx.stroke();
  // Massive stone fists
  ctx.fillStyle = '#3f5161';
  ctx.beginPath();
  ctx.roundRect(-66, -12, 26, 46, 8);
  ctx.roundRect(40, -12, 26, 46, 8);
  ctx.fill();
  ctx.stroke();
  // Glowing reef coral antlers
  ctx.fillStyle = '#f2726f';
  ctx.beginPath();
  ctx.moveTo(-26, -40);
  ctx.lineTo(-38, -64);
  ctx.lineTo(-14, -44);
  ctx.moveTo(26, -40);
  ctx.lineTo(38, -64);
  ctx.lineTo(14, -44);
  ctx.fill();
  // Rune visor
  ctx.fillStyle = '#5ff5ff';
  ctx.fillRect(-20, -20, 40, 9);
}

function drawMorayArt(ctx, time, flash) {
  ctx.strokeStyle = flash ? '#fff' : '#334e8c';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(52, 34);
  ctx.bezierCurveTo(20, 46, 36, -24, -18, -14 + Math.sin(time * 4) * 5);
  ctx.stroke();
  ctx.strokeStyle = '#73b3ff';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Head & fangs
  ctx.fillStyle = flash ? '#ffaaaa' : '#22386b';
  ctx.beginPath();
  ctx.ellipse(-28, -12, 26, 18, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf5e';
  ctx.beginPath();
  ctx.arc(-34, -18, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-48, -6);
  ctx.lineTo(-44, 4);
  ctx.lineTo(-40, -6);
  ctx.fill();
}

function drawNautilusArt(ctx, time, flash) {
  // Golden spiral armored shell
  const grad = ctx.createRadialGradient(8, -10, 6, 6, -4, 52);
  grad.addColorStop(0, '#ffe394');
  grad.addColorStop(0.55, '#b8742a');
  grad.addColorStop(1, '#542d12');
  ctx.fillStyle = flash ? '#fff' : grad;
  ctx.strokeStyle = '#ffdf88';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(8, -4, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spiral chamber arcs
  ctx.strokeStyle = '#40200b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(8, -4, 30, 0, Math.PI * 1.5);
  ctx.arc(8, -4, 15, 0, Math.PI * 1.5);
  ctx.stroke();

  // Tentacles reaching left
  ctx.strokeStyle = '#e8685c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-34, i * 10);
    ctx.quadraticCurveTo(-56, i * 14 + Math.sin(time * 5 + i) * 6, -70, i * 11);
    ctx.stroke();
  }
  ctx.fillStyle = '#67f2ff';
  ctx.beginPath();
  ctx.arc(-26, -6, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawHydraArt(ctx, time, flash) {
  const heads = [
    { x: -34, y: -38 },
    { x: 2, y: -52 },
    { x: 36, y: -32 },
  ];
  // Swirling vortex base
  ctx.fillStyle = 'rgba(42, 168, 198, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 44, 58, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < heads.length; i += 1) {
    const h = heads[i];
    const sway = Math.sin(time * 3.5 + i * 1.4) * 6;
    ctx.strokeStyle = flash ? '#fff' : '#1b7a78';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.quadraticCurveTo(h.x * 0.6 + sway, 0, h.x + sway, h.y);
    ctx.stroke();

    ctx.fillStyle = flash ? '#ffaaaa' : '#26a69a';
    ctx.strokeStyle = '#9ef7eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(h.x + sway, h.y, 18, 13, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe55c';
    ctx.beginPath();
    ctx.arc(h.x + sway - 5, h.y - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLeviathanBossArt(ctx, time, flash) {
  // Radiant abyssal crown aura
  const aura = ctx.createRadialGradient(0, -6, 18, 0, -6, 86);
  aura.addColorStop(0, 'rgba(244, 63, 94, 0.36)');
  aura.addColorStop(0.6, 'rgba(139, 92, 246, 0.16)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -6, 86, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping abyssal tentacles
  ctx.strokeStyle = flash ? '#fff' : '#581c4f';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    const w = Math.sin(time * 3.2 + i) * 10;
    ctx.beginPath();
    ctx.moveTo(i * 18, 22);
    ctx.bezierCurveTo(i * 34 + w, 52, i * 44 - w, 16, i * 48, 56);
    ctx.stroke();
  }

  // Armored sovereign carapace
  const grad = ctx.createLinearGradient(0, -62, 0, 44);
  grad.addColorStop(0, '#9d174d');
  grad.addColorStop(0.5, '#4c1d4f');
  grad.addColorStop(1, '#1a0b24');
  ctx.fillStyle = flash ? '#ff9ea8' : grad;
  ctx.strokeStyle = '#f5c542';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(54, -20);
  ctx.lineTo(44, 34);
  ctx.lineTo(0, 48);
  ctx.lineTo(-44, 34);
  ctx.lineTo(-54, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Trench Horns
  ctx.fillStyle = '#f5c542';
  ctx.beginPath();
  ctx.moveTo(-30, -40);
  ctx.lineTo(-60, -76);
  ctx.lineTo(-14, -52);
  ctx.moveTo(30, -40);
  ctx.lineTo(60, -76);
  ctx.lineTo(14, -52);
  ctx.fill();

  // Three blazing sovereign eyes
  ctx.fillStyle = '#fff08a';
  for (const [ex, ey, er] of [[-18, -14, 7], [18, -14, 7], [0, -30, 8.5]]) {
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b071e';
    ctx.beginPath();
    ctx.arc(ex, ey, er * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff08a';
  }
}

export function drawCardEmblem(ctx, artKey, cx, cy, r, accent = '#f3d78e') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (artKey) {
    case 'harpoon':
    case 'spear':
    case 'lance': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.68);
      ctx.lineTo(r * 0.62, -r * 0.62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.75, -r * 0.75);
      ctx.lineTo(r * 0.12, -r * 0.56);
      ctx.lineTo(r * 0.36, -r * 0.36);
      ctx.lineTo(r * 0.56, -r * 0.12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'shield':
    case 'fortress': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.78);
      ctx.lineTo(r * 0.68, -r * 0.42);
      ctx.lineTo(r * 0.54, r * 0.34);
      ctx.lineTo(0, r * 0.8);
      ctx.lineTo(-r * 0.54, r * 0.34);
      ctx.lineTo(-r * 0.68, -r * 0.42);
      ctx.closePath();
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.52);
      ctx.lineTo(0, r * 0.52);
      ctx.moveTo(-r * 0.36, -r * 0.06);
      ctx.lineTo(r * 0.36, -r * 0.06);
      ctx.stroke();
      break;
    }
    case 'wave':
    case 'tide':
    case 'surge':
    case 'spray': {
      for (let i = -1; i <= 1; i += 1) {
        const yOff = i * r * 0.36;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, yOff);
        ctx.bezierCurveTo(-r * 0.25, yOff - r * 0.42, r * 0.25, yOff + r * 0.42, r * 0.72, yOff - r * 0.08);
        ctx.stroke();
      }
      break;
    }
    case 'anchor': {
      ctx.beginPath();
      ctx.arc(0, -r * 0.56, r * 0.18, 0, Math.PI * 2);
      ctx.moveTo(0, -r * 0.38);
      ctx.lineTo(0, r * 0.68);
      ctx.moveTo(-r * 0.42, -r * 0.15);
      ctx.lineTo(r * 0.42, -r * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, r * 0.14, r * 0.56, 0.22, Math.PI - 0.22);
      ctx.stroke();
      break;
    }
    case 'compass':
    case 'sextant':
    case 'helm': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(r * 0.18, 0);
      ctx.lineTo(0, r * 0.62);
      ctx.lineTo(-r * 0.18, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'vortex':
    case 'maelstrom': {
      for (let a = 0; a < 3; a += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.25 + a * 0.24), a * 1.1, a * 1.1 + Math.PI * 1.35);
        ctx.stroke();
      }
      break;
    }
    case 'bomb':
    case 'crush':
    case 'gauge': {
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.52, 0, Math.PI * 2);
      ctx.globalAlpha = 0.3;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      for (let a = 0; a < 6; a += 1) {
        const ang = (a * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r * 0.52, r * 0.08 + Math.sin(ang) * r * 0.52);
        ctx.lineTo(Math.cos(ang) * r * 0.78, r * 0.08 + Math.sin(ang) * r * 0.78);
        ctx.stroke();
      }
      break;
    }
    case 'coral':
    case 'thorns':
    case 'reef': {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.7);
      ctx.lineTo(0, -r * 0.66);
      ctx.moveTo(0, r * 0.22);
      ctx.lineTo(-r * 0.56, -r * 0.28);
      ctx.moveTo(0, r * 0.1);
      ctx.lineTo(r * 0.56, -r * 0.36);
      ctx.moveTo(-r * 0.3, -r * 0.04);
      ctx.lineTo(-r * 0.36, -r * 0.55);
      ctx.stroke();
      break;
    }
    case 'trident':
    case 'hook':
    case 'dart':
    case 'keel': {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.72);
      ctx.lineTo(0, -r * 0.7);
      ctx.moveTo(-r * 0.48, -r * 0.52);
      ctx.lineTo(-r * 0.48, 0);
      ctx.lineTo(r * 0.48, 0);
      ctx.lineTo(r * 0.48, -r * 0.52);
      ctx.stroke();
      break;
    }
    case 'lantern': {
      ctx.beginPath();
      ctx.roundRect(-r * 0.34, -r * 0.44, r * 0.68, r * 0.88, 6);
      ctx.globalAlpha = 0.32;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'tentacle':
    case 'leviathan':
    case 'siren': {
      // Dramatic breaching sea-serpent crest & twin tidal arcs
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.56);
      ctx.bezierCurveTo(-r * 0.52, -r * 0.68, r * 0.36, -r * 0.82, r * 0.64, -r * 0.14);
      ctx.lineTo(r * 0.32, -r * 0.04);
      ctx.lineTo(r * 0.54, r * 0.28);
      ctx.quadraticCurveTo(r * 0.05, r * 0.12, -r * 0.24, r * 0.56);
      ctx.closePath();
      ctx.globalAlpha = 0.34;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();

      // Crashing wave arcs beneath
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, r * 0.62);
      ctx.quadraticCurveTo(-r * 0.22, r * 0.28, r * 0.28, r * 0.62);
      ctx.quadraticCurveTo(r * 0.55, r * 0.42, r * 0.78, r * 0.62);
      ctx.stroke();

      // Glowing sovereign eye
      ctx.beginPath();
      ctx.arc(r * 0.18, -r * 0.32, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default: {
      // Bilge / generic droplet
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.7);
      ctx.bezierCurveTo(r * 0.62, 0, r * 0.52, r * 0.68, 0, r * 0.68);
      ctx.bezierCurveTo(-r * 0.52, r * 0.68, -r * 0.62, 0, 0, -r * 0.7);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

export function drawRoomNodeIcon(ctx, roomType, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#fff7e0';
  ctx.fillStyle = '#fff7e0';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';

  if (roomType === 'combat') {
    // Crossed harpoons
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, r * 0.52);
    ctx.lineTo(r * 0.52, -r * 0.52);
    ctx.moveTo(r * 0.52, r * 0.52);
    ctx.lineTo(-r * 0.52, -r * 0.52);
    ctx.stroke();
  } else if (roomType === 'elite') {
    // Crowned diamond
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.62);
    ctx.lineTo(r * 0.54, 0);
    ctx.lineTo(0, r * 0.62);
    ctx.lineTo(-r * 0.54, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (roomType === 'harbor') {
    drawCardEmblem(ctx, 'anchor', 0, 0, r * 0.72, '#fff7e0');
  } else if (roomType === 'shop') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `900 ${Math.round(r * 0.85)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 1);
  } else if (roomType === 'event') {
    ctx.font = `900 ${Math.round(r * 0.95)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 1);
  } else if (roomType === 'boss') {
    // Sovereign Boss Crest
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, r * 0.35);
    ctx.lineTo(-r * 0.55, -r * 0.25);
    ctx.lineTo(-r * 0.2, 0);
    ctx.lineTo(0, -r * 0.6);
    ctx.lineTo(r * 0.2, 0);
    ctx.lineTo(r * 0.55, -r * 0.25);
    ctx.lineTo(r * 0.55, r * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
