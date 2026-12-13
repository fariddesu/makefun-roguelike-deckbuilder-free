// Procedural Canvas 2D artwork for TIDECRAFT: abyssal backdrop, navigator vessel, 10 sea creatures, card emblems, and map icons.

import { PALETTE } from './config.js';

export function drawAbyssalBackdrop(ctx, w, h, time, tideColor = PALETTE.tideEbb) {
  // Rich pelagic ocean gradient (distinct sunlit turquoise surface fading into deep indigo trench)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0d3b5c');
  grad.addColorStop(0.28, '#0b3252');
  grad.addColorStop(0.62, '#072038');
  grad.addColorStop(1, '#040e19');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();

  // Shimmering ocean surface caustic ripples near top HUD
  for (let c = 0; c < 3; c += 1) {
    ctx.strokeStyle = c === 0 ? 'rgba(130, 240, 255, 0.22)' : 'rgba(92, 214, 242, 0.12)';
    ctx.lineWidth = 3 - c * 0.7;
    ctx.beginPath();
    const baseY = 66 + c * 16;
    for (let x = 0; x <= w; x += 32) {
      const wy = baseY + Math.sin(x * 0.014 + time * (1.2 + c * 0.35) + c) * (5 + c * 2);
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  // Volumetric surface light shafts piercing down into the reef
  for (let i = 0; i < 7; i += 1) {
    const baseX = 70 + i * 195 + Math.sin(time * 0.35 + i * 1.2) * 24;
    const shaftW = 68 + (i % 3) * 38;
    const shaftGrad = ctx.createLinearGradient(baseX, 0, baseX - 110, h * 0.76);
    shaftGrad.addColorStop(0, 'rgba(138, 242, 255, 0.20)');
    shaftGrad.addColorStop(0.45, 'rgba(72, 198, 232, 0.075)');
    shaftGrad.addColorStop(1, 'rgba(7, 27, 45, 0)');
    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX + shaftW, 0);
    ctx.lineTo(baseX + shaftW - 155, h * 0.78);
    ctx.lineTo(baseX - 195, h * 0.78);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle brass nautical compass rose watermark in midwater
  ctx.save();
  ctx.translate(w * 0.5, h * 0.42);
  ctx.rotate(time * 0.02);
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 212, 0, Math.PI * 2);
  ctx.arc(0, 0, 174, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 8; a += 1) {
    const ang = (a * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 44, Math.sin(ang) * 44);
    ctx.lineTo(Math.cos(ang) * 232, Math.sin(ang) * 232);
    ctx.stroke();
  }
  ctx.restore();

  // Flowing underwater Tide Current ribbons tinted by active Tide Phase
  const horizonGlow = ctx.createRadialGradient(w * 0.5, 420, 40, w * 0.5, 420, 580);
  horizonGlow.addColorStop(0, `${tideColor}32`);
  horizonGlow.addColorStop(0.65, `${tideColor}10`);
  horizonGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 70, w, 530);

  for (let r = 0; r < 3; r += 1) {
    ctx.strokeStyle = r === 1 ? `${tideColor}48` : `${tideColor}26`;
    ctx.lineWidth = r === 1 ? 3.5 : 2;
    ctx.beginPath();
    const ry = 250 + r * 88;
    for (let x = 0; x <= w; x += 36) {
      const yOff = Math.sin(x * 0.0085 - time * (1.4 + r * 0.25) + r * 1.6) * 22;
      if (x === 0) ctx.moveTo(x, ry + yOff);
      else ctx.lineTo(x, ry + yOff);
    }
    ctx.stroke();
  }

  // Far trench crags silhouette
  ctx.fillStyle = '#061a2d';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 468);
  ctx.quadraticCurveTo(140, 395, 290, 452);
  ctx.quadraticCurveTo(470, 505, 650, 462);
  ctx.quadraticCurveTo(860, 412, 1050, 456);
  ctx.quadraticCurveTo(1180, 402, 1280, 446);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Swaying deep-sea kelp silhouettes framing left & right edges
  const kelpClusters = [
    { x: 46, h: 165, phase: 0.4 },
    { x: 86, h: 125, phase: 1.3 },
    { x: 1188, h: 175, phase: 2.1 },
    { x: 1236, h: 138, phase: 0.9 },
  ];
  for (const k of kelpClusters) {
    const sway = Math.sin(time * 1.4 + k.phase) * 14;
    ctx.strokeStyle = 'rgba(18, 74, 86, 0.55)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(k.x, 548);
    ctx.quadraticCurveTo(k.x + sway * 0.6, 548 - k.h * 0.5, k.x + sway, 548 - k.h);
    ctx.stroke();
    ctx.fillStyle = 'rgba(73, 214, 179, 0.35)';
    ctx.beginPath();
    ctx.arc(k.x + sway * 0.7, 548 - k.h * 0.72, 3.2, 0, Math.PI * 2);
    ctx.arc(k.x + sway, 548 - k.h, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Foreground sea-floor coral ridge
  ctx.fillStyle = '#04101c';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 534);
  ctx.quadraticCurveTo(260, 496, 560, 530);
  ctx.quadraticCurveTo(910, 558, 1280, 510);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Bioluminescent drifting plankton motes & translucent rising ocean bubbles
  for (let i = 0; i < 30; i += 1) {
    const px = ((i * 173 + time * (8 + (i % 5) * 4)) % (w + 40)) - 20;
    const py = 74 + ((i * 97 + Math.sin(time * 0.9 + i) * 24) % 456);
    if (i % 4 === 0) {
      const br = 3.2 + (i % 3) * 1.6;
      ctx.strokeStyle = 'rgba(154, 240, 255, 0.42)';
      ctx.fillStyle = 'rgba(116, 226, 236, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(px - br * 0.32, py - br * 0.32, Math.max(1, br * 0.24), 0, Math.PI * 2);
      ctx.fill();
    } else {
      const rad = 1.4 + (i % 3) * 1.1;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(243, 215, 142, 0.42)' : 'rgba(116, 226, 236, 0.40)';
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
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
  ctx.fillStyle = 'rgba(2, 8, 15, 0.58)';
  ctx.beginPath();
  ctx.ellipse(-bob.x * 0.4, 76 - bob.y, 76 - bob.y * 0.6, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(bob.tilt);

  // Forward volumetric searchlight cone cutting through the deep water
  const beamGrad = ctx.createLinearGradient(72, -10, 245, 12);
  beamGrad.addColorStop(0, 'rgba(182, 248, 255, 0.34)');
  beamGrad.addColorStop(0.55, 'rgba(98, 218, 245, 0.11)');
  beamGrad.addColorStop(1, 'rgba(98, 218, 245, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(74, -14);
  ctx.lineTo(245, -54);
  ctx.lineTo(245, 42);
  ctx.lineTo(74, 4);
  ctx.closePath();
  ctx.fill();

  // Rear hydro-thruster glow & trailing propeller bubbles
  const thrustGlow = ctx.createRadialGradient(-78, 2, 2, -78, 2, 26);
  thrustGlow.addColorStop(0, 'rgba(126, 243, 255, 0.72)');
  thrustGlow.addColorStop(0.55, 'rgba(56, 189, 248, 0.24)');
  thrustGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = thrustGlow;
  ctx.beginPath();
  ctx.arc(-78, 2, 26, 0, Math.PI * 2);
  ctx.fill();

  for (let b = 0; b < 4; b += 1) {
    const bx = -88 - b * 14 - ((time * 28 + b * 9) % 18);
    const by = Math.sin(time * 5 + b * 1.4) * 8 - b * 2;
    const br = 4.6 - b * 0.7;
    ctx.strokeStyle = 'rgba(164, 244, 255, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rear brass thruster shroud & spinning propeller blades
  ctx.fillStyle = '#734f1e';
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-58, -16);
  ctx.lineTo(-86, -34);
  ctx.lineTo(-80, 24);
  ctx.lineTo(-56, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const bladeSpan = 16 + Math.sin(time * 16) * 6;
  ctx.fillStyle = '#f3d78e';
  ctx.beginPath();
  ctx.ellipse(-84, 0, 5, bladeSpan, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dorsal conning tower, brass periscope & deck harpoon launcher
  ctx.fillStyle = '#21415c';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-24, -66, 44, 28, [12, 12, 4, 4]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a37530';
  ctx.fillRect(-10, -90, 11, 28);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.roundRect(-13, -96, 30, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#8ef6ff';
  ctx.beginPath();
  ctx.arc(14, -90, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Mounted dorsal brass harpoon gun & loaded steel spear
  ctx.strokeStyle = '#d4a853';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -48);
  ctx.lineTo(60, -54);
  ctx.stroke();
  ctx.fillStyle = '#e6f7ff';
  ctx.beginPath();
  ctx.moveTo(74, -56);
  ctx.lineTo(54, -62);
  ctx.lineTo(58, -54);
  ctx.lineTo(54, -46);
  ctx.closePath();
  ctx.fill();

  // Main armored oak-and-brass bathysphere hull (layered plating + specular top rim)
  const hullGrad = ctx.createLinearGradient(0, -50, 0, 50);
  hullGrad.addColorStop(0, '#4f7c9e');
  hullGrad.addColorStop(0.32, '#2a5374');
  hullGrad.addColorStop(0.72, '#16314a');
  hullGrad.addColorStop(1, '#0b1b2b');
  ctx.fillStyle = hitFlash > 0.2 ? '#ff8a80' : hullGrad;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 70, 47, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Specular top highlight & vertical armor panel seams
  ctx.strokeStyle = 'rgba(182, 236, 255, 0.34)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, -14, 52, 24, 0, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(8, 22, 36, 0.55)';
  ctx.lineWidth = 2;
  for (const sx of [-32, -6, 36]) {
    ctx.beginPath();
    ctx.moveTo(sx, -42);
    ctx.quadraticCurveTo(sx - 6, 0, sx, 42);
    ctx.stroke();
  }

  // Brass mid-belt & glowing warm rivets
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-66, 7);
  ctx.quadraticCurveTo(0, 20, 66, 7);
  ctx.stroke();

  for (let r = -48; r <= 48; r += 16) {
    ctx.fillStyle = '#fff0bf';
    ctx.beginPath();
    ctx.arc(r, 12.5 - Math.abs(r) * 0.06, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Secondary aft cabin porthole (warm amber glow)
  ctx.fillStyle = '#f5b841';
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-28, -10, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(-30, -13, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Front reinforced brass ram prow
  const prowGrad = ctx.createLinearGradient(56, -16, 98, 12);
  prowGrad.addColorStop(0, '#b3802f');
  prowGrad.addColorStop(0.6, '#f3d78e');
  prowGrad.addColorStop(1, '#fff6d1');
  ctx.fillStyle = prowGrad;
  ctx.beginPath();
  ctx.moveTo(58, -13);
  ctx.lineTo(98, 0);
  ctx.lineTo(58, 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff4c8';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Side hydrofoil diving fin
  ctx.fillStyle = '#8b6229';
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, 18);
  ctx.lineTo(-34, 34);
  ctx.lineTo(10, 32);
  ctx.lineTo(18, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Luminous primary brass porthole viewport (Navigator silhouette inside)
  const portGrad = ctx.createRadialGradient(14, -12, 4, 16, -8, 26);
  portGrad.addColorStop(0, '#fffce0');
  portGrad.addColorStop(0.5, '#6ce6ff');
  portGrad.addColorStop(1, '#104966');
  ctx.fillStyle = portGrad;
  ctx.beginPath();
  ctx.arc(16, -8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Diver helmet silhouette & visor glint inside porthole
  ctx.fillStyle = 'rgba(13, 33, 52, 0.78)';
  ctx.beginPath();
  ctx.arc(16, -4, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe58f';
  ctx.fillRect(12, -7.5, 8.5, 4);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(16, -8, 16, Math.PI * 1.15, Math.PI * 1.55);
  ctx.stroke();

  // Lower brass keel stabilizer & depth rudder
  ctx.fillStyle = '#7b5b24';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-38, 41);
  ctx.lineTo(30, 41);
  ctx.lineTo(16, 56);
  ctx.lineTo(-26, 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shimmering Hull Shield Dome when player has Hull > 0
  if (hull > 0) {
    const shieldGrad = ctx.createRadialGradient(0, 0, 50, 0, 0, 98);
    shieldGrad.addColorStop(0, 'rgba(72, 178, 232, 0.03)');
    shieldGrad.addColorStop(0.76, 'rgba(72, 178, 232, 0.19)');
    shieldGrad.addColorStop(1, 'rgba(160, 236, 255, 0.58)');
    ctx.fillStyle = shieldGrad;
    ctx.strokeStyle = 'rgba(148, 234, 255, 0.90)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(4, -2, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(198, 248, 255, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(4, -2, 82, -time * 0.6, Math.PI * 1.6 - time * 0.6);
    ctx.stroke();
    ctx.setLineDash([]);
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
  // Bioluminescent abyssal violet-crimson aura behind predator
  const aura = ctx.createRadialGradient(-8, -4, 14, -4, 0, 74);
  aura.addColorStop(0, 'rgba(232, 68, 126, 0.28)');
  aura.addColorStop(0.6, 'rgba(130, 32, 92, 0.12)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(-4, 0, 74, 0, Math.PI * 2);
  ctx.fill();

  // Spiny translucent caudal tail fin
  const tailSway = Math.sin(time * 4.2) * 5;
  ctx.fillStyle = flash ? '#fff' : 'rgba(118, 32, 74, 0.88)';
  ctx.strokeStyle = '#ff8cb0';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(42, -6);
  ctx.quadraticCurveTo(68, -32 + tailSway, 84, -34 + tailSway);
  ctx.lineTo(72, -2 + tailSway * 0.5);
  ctx.lineTo(86, 30 + tailSway);
  ctx.quadraticCurveTo(66, 26 + tailSway, 42, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal fin spines with glowing magenta tips
  ctx.beginPath();
  ctx.moveTo(-8, -38);
  ctx.lineTo(8, -60);
  ctx.lineTo(18, -40);
  ctx.lineTo(30, -56);
  ctx.lineTo(38, -32);
  ctx.lineTo(50, -44);
  ctx.lineTo(46, -14);
  ctx.closePath();
  ctx.fillStyle = flash ? '#ffd1e0' : 'rgba(168, 42, 94, 0.78)';
  ctx.fill();
  ctx.stroke();

  // Articulated hunched abyssal angler body
  const bodyGrad = ctx.createRadialGradient(-12, -14, 10, 4, 4, 62);
  bodyGrad.addColorStop(0, '#c83e6c');
  bodyGrad.addColorStop(0.55, '#6b1c40');
  bodyGrad.addColorStop(1, '#240818');
  ctx.fillStyle = flash ? '#ffb5c4' : bodyGrad;
  ctx.strokeStyle = '#f284a8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-54, 4);
  ctx.bezierCurveTo(-50, -34, -14, -46, 22, -34);
  ctx.bezierCurveTo(46, -26, 56, -8, 52, 10);
  ctx.bezierCurveTo(44, 34, 14, 46, -18, 42);
  ctx.bezierCurveTo(-44, 38, -56, 22, -54, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored gill slits & bioluminescent cyan flank spots
  ctx.strokeStyle = '#ff6b98';
  ctx.lineWidth = 2.2;
  for (let g = 0; g < 3; g += 1) {
    ctx.beginPath();
    ctx.arc(10 + g * 8, 2, 16, -0.5, 0.55);
    ctx.stroke();
  }
  ctx.fillStyle = '#7bf5ff';
  for (const [sx, sy, sr] of [[6, -18, 2.8], [18, -14, 2.5], [28, -8, 2.2], [14, 20, 2.4]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping pectoral fin
  ctx.fillStyle = 'rgba(168, 46, 98, 0.78)';
  ctx.strokeStyle = '#f29cb8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, 14);
  ctx.quadraticCurveTo(22, 34, 32, 26);
  ctx.quadraticCurveTo(20, 14, 12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bony arched lure stalk + radiant bioluminescent lantern bulb
  const lureY = -44 + Math.sin(time * 4) * 4;
  ctx.strokeStyle = '#ffdf8c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-16, -34);
  ctx.bezierCurveTo(-36, -78, -68, -74, -66, lureY);
  ctx.stroke();

  const glow = ctx.createRadialGradient(-66, lureY, 2, -66, lureY, 28);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.32, '#ffe066');
  glow.addColorStop(0.68, 'rgba(255, 178, 66, 0.45)');
  glow.addColorStop(1, 'rgba(255, 178, 66, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-66, lureY, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffce6';
  ctx.beginPath();
  ctx.arc(-66, lureY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Deep cavernous jaw & curved translucent needle fangs
  ctx.fillStyle = '#14030c';
  ctx.strokeStyle = '#b8426a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-54, 6);
  ctx.quadraticCurveTo(-28, -2, -2, 10);
  ctx.quadraticCurveTo(-18, 36, -50, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff6e0';
  for (let i = 0; i < 5; i += 1) {
    const fx = -48 + i * 9;
    ctx.beginPath();
    ctx.moveTo(fx, 4 + i * 0.8);
    ctx.lineTo(fx + 3, 18);
    ctx.lineTo(fx + 6.5, 5 + i * 0.8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 2, 27 + i * 0.4);
    ctx.lineTo(fx + 5, 16);
    ctx.lineTo(fx + 8, 26 + i * 0.4);
    ctx.fill();
  }

  // Fierce predatory slit-pupil eye + highlight
  ctx.fillStyle = '#ffea66';
  ctx.strokeStyle = '#ff9852';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-22, -13, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c0512';
  ctx.beginPath();
  ctx.ellipse(-24, -13, 3.2, 7.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-19, -16, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarnacleBruteArt(ctx, time, flash) {
  // Bioluminescent emerald-coral aura beneath armored crab
  const aura = ctx.createRadialGradient(0, -4, 14, 0, 0, 74);
  aura.addColorStop(0, 'rgba(66, 224, 168, 0.24)');
  aura.addColorStop(0.65, 'rgba(208, 92, 54, 0.10)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();

  // Articulated two-segment crustacean legs
  ctx.strokeStyle = '#8a3e28';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = -1; i <= 1; i += 1) {
    const legLift = Math.sin(time * 3 + i) * 2.5;
    ctx.beginPath();
    ctx.moveTo(i * 20 - 16, 20);
    ctx.lineTo(i * 24 - 30, 34 + legLift);
    ctx.lineTo(i * 28 - 40, 52);
    ctx.moveTo(i * 20 + 16, 20);
    ctx.lineTo(i * 24 + 30, 34 - legLift);
    ctx.lineTo(i * 28 + 40, 52);
    ctx.stroke();
  }

  // Right spiked shield-claw (background)
  ctx.fillStyle = '#9e412a';
  ctx.strokeStyle = '#f5a984';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(54, 10, 18, 13, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Angular armored crustacean carapace
  const grad = ctx.createLinearGradient(0, -46, 0, 38);
  grad.addColorStop(0, '#d96943');
  grad.addColorStop(0.45, '#8c3423');
  grad.addColorStop(1, '#3b1310');
  ctx.fillStyle = flash ? '#ffc2b5' : grad;
  ctx.strokeStyle = '#f5a87e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-56, 4);
  ctx.lineTo(-42, -26);
  ctx.lineTo(-14, -38);
  ctx.lineTo(18, -38);
  ctx.lineTo(48, -24);
  ctx.lineTo(58, 6);
  ctx.lineTo(38, 30);
  ctx.lineTo(-34, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing aquamarine shell fissures
  ctx.strokeStyle = 'rgba(104, 245, 224, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -14);
  ctx.lineTo(-6, -6);
  ctx.lineTo(26, -14);
  ctx.moveTo(-6, -6);
  ctx.lineTo(2, 16);
  ctx.stroke();

  // Multi-tiered glowing emerald barnacle fortress turrets on carapace
  for (const [bx, by, br] of [[-20, -34, 12], [6, -40, 15], [30, -28, 11]]) {
    const bGrad = ctx.createLinearGradient(bx, by - br, bx, by + 4);
    bGrad.addColorStop(0, '#8bffd4');
    bGrad.addColorStop(0.6, '#2bb88a');
    bGrad.addColorStop(1, '#125444');
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#d4fff0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - br, by + 4);
    ctx.lineTo(bx - br * 0.58, by - br);
    ctx.lineTo(bx + br * 0.58, by - br);
    ctx.lineTo(bx + br, by + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c2fff8';
    ctx.beginPath();
    ctx.ellipse(bx, by - br, br * 0.45, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Colossal serrated crushing left pincer claw
  const pinch = Math.sin(time * 3.2) * 0.12;
  ctx.save();
  ctx.translate(-54, 10);
  ctx.rotate(pinch);
  const clawGrad = ctx.createRadialGradient(-4, -4, 4, 0, 0, 26);
  clawGrad.addColorStop(0, '#f28255');
  clawGrad.addColorStop(0.7, '#b04026');
  clawGrad.addColorStop(1, '#541b12');
  ctx.fillStyle = clawGrad;
  ctx.strokeStyle = '#ffd5b8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0.32, Math.PI * 1.68);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff2d8';
  ctx.beginPath();
  ctx.moveTo(12, -10);
  ctx.lineTo(18, -5);
  ctx.lineTo(10, -3);
  ctx.moveTo(12, 10);
  ctx.lineTo(18, 5);
  ctx.lineTo(10, 3);
  ctx.fill();
  ctx.restore();

  // Glowing cyan stalk-eyes beneath armored visor brow
  ctx.strokeStyle = '#f5a87e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, -14);
  ctx.lineTo(14, -14);
  ctx.stroke();

  for (const ex of [-20, 4]) {
    const eyeGlow = ctx.createRadialGradient(ex, -4, 1, ex, -4, 11);
    eyeGlow.addColorStop(0, '#ffffff');
    eyeGlow.addColorStop(0.45, '#6ff7ff');
    eyeGlow.addColorStop(1, 'rgba(111, 247, 255, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(ex, -4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8ffff';
    ctx.beginPath();
    ctx.arc(ex, -4, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDriftJellyArt(ctx, time, flash) {
  // Electric violet bioluminescent halo
  const aura = ctx.createRadialGradient(0, -10, 8, 0, -4, 68);
  aura.addColorStop(0, 'rgba(183, 132, 245, 0.34)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -4, 68, 0, Math.PI * 2);
  ctx.fill();

  // Undulating electric tentacles with glowing nematocyst nodes
  for (let i = -2; i <= 2; i += 1) {
    const sway = Math.sin(time * 4 + i) * 10;
    ctx.strokeStyle = flash ? '#fff' : i % 2 === 0 ? '#c084fc' : '#67f2ff';
    ctx.lineWidth = i === 0 ? 4.2 : 3.2;
    ctx.beginPath();
    ctx.moveTo(i * 13, 6);
    ctx.bezierCurveTo(i * 15 + sway, 28, i * 11 - sway, 46, i * 14, 66);
    ctx.stroke();
  }
  // Translucent scalloped bell dome with inner radial ribs
  const grad = ctx.createRadialGradient(0, -22, 6, 0, -10, 48);
  grad.addColorStop(0, '#fae0ff');
  grad.addColorStop(0.45, '#9d5cf0');
  grad.addColorStop(1, 'rgba(48, 18, 108, 0.88)');
  ctx.fillStyle = flash ? '#ffffff' : grad;
  ctx.strokeStyle = '#ecc8ff';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 4, 46, Math.PI, 0);
  ctx.quadraticCurveTo(22, 16, 0, 8);
  ctx.quadraticCurveTo(-22, 16, -46, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bioluminescent bell ribs & dual cyan cores
  ctx.strokeStyle = 'rgba(164, 244, 255, 0.48)';
  ctx.lineWidth = 1.6;
  for (const rx of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.moveTo(rx * 0.4, -36);
    ctx.quadraticCurveTo(rx, -14, rx * 1.15, 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#7bf5ff';
  ctx.beginPath();
  ctx.arc(-9, -16, 7.5, 0, Math.PI * 2);
  ctx.arc(10, -14, 5.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawKelpLasherArt(ctx, time, flash) {
  // Emerald spore glow
  const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 68);
  aura.addColorStop(0, 'rgba(82, 214, 160, 0.28)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();

  // Barbed kelp whip fronds with glowing amber spore tips
  for (let i = -2; i <= 2; i += 1) {
    const tipX = i * 24;
    const tipY = -44 + Math.abs(i) * 10;
    const ctrlX = i * 22 + Math.sin(time * 3 + i) * 12;
    ctx.strokeStyle = flash ? '#d9ffe6' : '#248c5e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(i * 10, 48);
    ctx.quadraticCurveTo(ctrlX, 4, tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#ffcf54';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Armored amber-core spore pod
  const podGrad = ctx.createRadialGradient(-4, -4, 6, 0, 6, 40);
  podGrad.addColorStop(0, '#329e70');
  podGrad.addColorStop(1, '#103b2a');
  ctx.fillStyle = flash ? '#fff' : podGrad;
  ctx.strokeStyle = '#76f7be';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 6, 32, 39, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(-9, -2, 8.5, 0, Math.PI * 2);
  ctx.arc(10, -2, 6.5, 0, Math.PI * 2);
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
  const aura = ctx.createRadialGradient(0, -6, 18, 0, -6, 92);
  aura.addColorStop(0, 'rgba(244, 63, 94, 0.42)');
  aura.addColorStop(0.55, 'rgba(139, 92, 246, 0.22)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -6, 92, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping abyssal tentacles with glowing sucker nodes
  for (let i = -2; i <= 2; i += 1) {
    const w = Math.sin(time * 3.2 + i) * 10;
    ctx.strokeStyle = flash ? '#fff' : '#631d59';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(i * 18, 22);
    ctx.bezierCurveTo(i * 34 + w, 52, i * 44 - w, 16, i * 50, 58);
    ctx.stroke();

    ctx.fillStyle = '#ff9cb8';
    ctx.beginPath();
    ctx.arc(i * 30 + w * 0.6, 38, 2.4, 0, Math.PI * 2);
    ctx.arc(i * 44, 48, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Armored sovereign carapace with segmented golden trench ribs
  const grad = ctx.createLinearGradient(0, -64, 0, 48);
  grad.addColorStop(0, '#b81d5c');
  grad.addColorStop(0.48, '#541e59');
  grad.addColorStop(1, '#1a0b24');
  ctx.fillStyle = flash ? '#ff9ea8' : grad;
  ctx.strokeStyle = '#f5c542';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -66);
  ctx.lineTo(56, -20);
  ctx.lineTo(44, 34);
  ctx.lineTo(0, 50);
  ctx.lineTo(-44, 34);
  ctx.lineTo(-56, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bioluminescent trench rib plates
  ctx.strokeStyle = 'rgba(255, 214, 102, 0.45)';
  ctx.lineWidth = 2;
  for (const ry of [-4, 14, 30]) {
    ctx.beginPath();
    ctx.moveTo(-32, ry);
    ctx.quadraticCurveTo(0, ry + 10, 32, ry);
    ctx.stroke();
  }

  // Golden Trench Horns
  const hornGrad = ctx.createLinearGradient(0, -78, 0, -36);
  hornGrad.addColorStop(0, '#fff4b8');
  hornGrad.addColorStop(1, '#c98b24');
  ctx.fillStyle = hornGrad;
  ctx.beginPath();
  ctx.moveTo(-30, -40);
  ctx.lineTo(-64, -78);
  ctx.lineTo(-14, -52);
  ctx.moveTo(30, -40);
  ctx.lineTo(64, -78);
  ctx.lineTo(14, -52);
  ctx.fill();

  // Three blazing sovereign eyes with radiant halos
  for (const [ex, ey, er] of [[-19, -14, 7.5], [19, -14, 7.5], [0, -32, 9]]) {
    const eGlow = ctx.createRadialGradient(ex, ey, 2, ex, ey, er * 2.1);
    eGlow.addColorStop(0, '#fff7b0');
    eGlow.addColorStop(0.5, 'rgba(255, 196, 66, 0.45)');
    eGlow.addColorStop(1, 'rgba(255, 196, 66, 0)');
    ctx.fillStyle = eGlow;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff08a';
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b071e';
    ctx.beginPath();
    ctx.ellipse(ex, ey, er * 0.32, er * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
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
