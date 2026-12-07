// Hand-painted Canvas 2D character sprites & dialogue portraits for
// Shen Suqiu (沈素秋) and Lin Yan (林砚). Pure Canvas 2D, deterministic.

function normalizePose(pose) {
  if (pose === 'alert') return 'leaning';
  if (pose === 'moved') return 'relieved';
  if (pose === 'revealing') return 'surprised';
  return pose || 'calm';
}

function drawOiledPaperUmbrella(ctx, x, y, angle, scale = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Dark lacquered bamboo shaft & curved crook handle
  ctx.strokeStyle = '#5a361a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(0, 62);
  ctx.stroke();
  ctx.strokeStyle = '#b98245';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-1, -56);
  ctx.lineTo(-1, 56);
  ctx.stroke();

  // Rich folded oiled-paper canopy silhouette with pleated amber-ochre translucent depth
  const coneGrad = ctx.createLinearGradient(-16, -60, 18, 28);
  coneGrad.addColorStop(0, '#fae09e');
  coneGrad.addColorStop(0.35, '#da9a44');
  coneGrad.addColorStop(0.75, '#9d5922');
  coneGrad.addColorStop(1, '#582c10');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(15, 22);
  ctx.quadraticCurveTo(8, 28, 0, 26);
  ctx.quadraticCurveTo(-8, 29, -14, 22);
  ctx.closePath();
  ctx.fill();

  // Subtle hand-painted plum blossom accent on oiled paper
  ctx.fillStyle = 'rgba(168, 42, 32, 0.55)';
  ctx.beginPath();
  ctx.arc(-4, -14, 2.3, 0, Math.PI * 2);
  ctx.arc(3, -24, 1.9, 0, Math.PI * 2);
  ctx.arc(5, -6, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Crisp pleated bamboo ribs radiating from finial
  ctx.strokeStyle = 'rgba(62, 28, 12, 0.72)';
  ctx.lineWidth = 1.15;
  for (const dx of [-10, -5, 0, 5, 10]) {
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(dx, 24);
    ctx.stroke();
  }

  // Wet rainwater specular sheen along left pleated rib
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.62)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-2, -52);
  ctx.lineTo(-9, 14);
  ctx.stroke();

  // Glistening tiny silver raindrop beads clinging to canopy ribs
  const glints = [
    [-8, -12],
    [-11, 8],
    [6, -18],
    [10, 4],
    [2, 18],
  ];
  const shimmer = 0.7 + 0.3 * Math.sin(t * 2.6);
  ctx.fillStyle = `rgba(220, 244, 255, ${(0.78 * shimmer).toFixed(3)})`;
  for (const [rx, ry] of glints) {
    ctx.beginPath();
    ctx.ellipse(rx, ry, 1.3, 2.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crimson binding ribbon & brass finial ferrule
  ctx.fillStyle = '#c43125';
  ctx.fillRect(-8, -4, 16, 4.5);
  ctx.fillStyle = '#f0c46c';
  ctx.fillRect(-3, -68, 6, 6);
  ctx.fillStyle = '#2d150b';
  ctx.beginPath();
  ctx.arc(0, -69, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShenFaceAndHair(ctx, hx, hy, pose, rimColor, facingRight = true) {
  const dir = facingRight ? 1 : -1;
  ctx.save();
  ctx.translate(hx, hy);

  // Sculpted dark chignon bun behind head
  const bunGrad = ctx.createRadialGradient(-13 * dir, 2, 2, -11 * dir, 4, 15);
  bunGrad.addColorStop(0, '#2c2234');
  bunGrad.addColorStop(1, '#0e0b14');
  ctx.fillStyle = bunGrad;
  ctx.beginPath();
  ctx.ellipse(-11.5 * dir, 4, 12.5, 14.5, -0.25 * dir, 0, Math.PI * 2);
  ctx.fill();

  // Silver-and-celadon jade hairpin piercing chignon
  ctx.strokeStyle = '#e2ecf0';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-25 * dir, -7);
  ctx.lineTo(9 * dir, 9);
  ctx.stroke();
  // Translucent celadon jade bead & gold cap on hairpin
  ctx.fillStyle = '#d9a852';
  ctx.beginPath();
  ctx.arc(-18 * dir, -3.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  const jadeBead = ctx.createRadialGradient(-23.5 * dir, -6.5, 1, -22 * dir, -5.5, 5);
  jadeBead.addColorStop(0, '#f4fff9');
  jadeBead.addColorStop(0.55, '#9be0c8');
  jadeBead.addColorStop(1, '#468a76');
  ctx.fillStyle = jadeBead;
  ctx.beginPath();
  ctx.arc(-22.5 * dir, -5.5, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Slender neck with subtle chin shadow
  ctx.fillStyle = '#d9ba9c';
  ctx.fillRect(-5, 14, 10, 15);
  ctx.fillStyle = 'rgba(72, 42, 34, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 6.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Painterly porcelain face with soft chiaroscuro brushwork shading
  const faceGrad = ctx.createLinearGradient(-13, -14, 15, 18);
  faceGrad.addColorStop(0, '#f5e2cb');
  faceGrad.addColorStop(0.55, '#e2c5a6');
  faceGrad.addColorStop(0.88, '#c59e7d');
  faceGrad.addColorStop(1, '#a67f62');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.bezierCurveTo(-14, -16, 13, -17, 14, -3);
  ctx.bezierCurveTo(14.5, 8, 8, 19, 1.5, 20.5);
  ctx.bezierCurveTo(-6, 19.5, -13, 10, -13, -4);
  ctx.closePath();
  ctx.fill();

  // Soft warm cheekbone blush & delicate jawline rim light
  ctx.fillStyle = 'rgba(218, 118, 92, 0.16)';
  ctx.beginPath();
  ctx.ellipse(6 * dir, 6, 5.2, 3.4, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 232, 188, 0.48)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(13 * dir, -2);
  ctx.quadraticCurveTo(12.5 * dir, 10, 3 * dir, 19);
  ctx.stroke();

  // Subtle nose bridge brushwork highlight & shadow
  ctx.strokeStyle = 'rgba(136, 94, 72, 0.38)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(2.4 * dir, -0.5);
  ctx.lineTo(3.4 * dir, 6.2);
  ctx.lineTo(1.2 * dir, 7.2);
  ctx.stroke();

  // Sweeping ink-black hair parting & temple locks
  ctx.fillStyle = '#130f18';
  ctx.beginPath();
  ctx.arc(0, -3.5, 16, Math.PI * 0.9, Math.PI * 2.1);
  ctx.quadraticCurveTo(14.5 * dir, 4, 10.5 * dir, 10);
  ctx.quadraticCurveTo(10.5 * dir, -6.5, -3.5 * dir, -8.5);
  ctx.quadraticCurveTo(-15 * dir, -5, -14 * dir, 11);
  ctx.closePath();
  ctx.fill();

  // Silk-ink hair rim sheen
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -3.5, 15, Math.PI * 1.15, Math.PI * 1.76);
  ctx.stroke();

  // Delicate celadon jade ear drop catching warm light
  ctx.fillStyle = '#9ce2cb';
  ctx.beginPath();
  ctx.ellipse(-12.2 * dir, 11.5, 2.3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2fff9';
  ctx.beginPath();
  ctx.arc(-12.6 * dir, 10, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Expressive willow-leaf brows & almond eyes
  const eyeY = pose === 'sorrowful' ? 3 : 1.5;
  const browTilt = pose === 'leaning' ? 1.8 : pose === 'sorrowful' ? -2.2 : pose === 'surprised' ? -2.6 : 0;

  ctx.strokeStyle = '#241922';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.moveTo(-7.5, eyeY - 5 + browTilt * 0.4);
  ctx.quadraticCurveTo(-3.2, eyeY - 7.4, 0.5, eyeY - 5 - browTilt * 0.3);
  ctx.moveTo(4, eyeY - 5 - browTilt * 0.3);
  ctx.quadraticCurveTo(8, eyeY - 7.3, 11.5, eyeY - 5 + browTilt * 0.4);
  ctx.stroke();

  // Upper lash sweep + almond iris
  const eyeH = pose === 'surprised' ? 2.5 : pose === 'sorrowful' ? 1.35 : 1.85;
  ctx.fillStyle = '#181118';
  ctx.beginPath();
  ctx.ellipse(-3.6, eyeY, 2.9, eyeH, -0.08, 0, Math.PI * 2);
  ctx.ellipse(7.2, eyeY, 2.7, eyeH, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#140d14';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-7, eyeY - 0.6);
  ctx.quadraticCurveTo(-3.5, eyeY - 2.6, -0.5, eyeY - 0.4);
  ctx.moveTo(4.4, eyeY - 0.5);
  ctx.quadraticCurveTo(7.4, eyeY - 2.5, 10.4, eyeY - 0.5);
  ctx.stroke();
  // Warm lantern catchlights
  ctx.fillStyle = '#fff5d8';
  ctx.beginPath();
  ctx.arc(-2.8, eyeY - 0.6, 0.75, 0, Math.PI * 2);
  ctx.arc(7.8, eyeY - 0.6, 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Delicate crimson brushwork lips
  ctx.strokeStyle = '#ad3a34';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (pose === 'relieved') {
    ctx.moveTo(-1, 11.8);
    ctx.quadraticCurveTo(2.5, 14.2, 6.2, 11.4);
  } else if (pose === 'sorrowful') {
    ctx.moveTo(-1, 13);
    ctx.quadraticCurveTo(2.5, 11.1, 5.6, 13);
  } else if (pose === 'surprised') {
    ctx.arc(2.2, 12.2, 1.8, 0, Math.PI * 2);
  } else {
    ctx.moveTo(-1.2, 12.2);
    ctx.quadraticCurveTo(2.4, 13, 6, 12);
  }
  ctx.stroke();

  ctx.restore();
}

export function paintShenSuqiu(ctx, state = {}) {
  const room = state.room || 'front_hall';
  const rawPose = state.pawnbrokerPose || (state.dialogue && (state.dialogue.pose || state.dialogue.portraitMood)) || 'calm';
  const pose = normalizePose(rawPose);
  const t = typeof state.time === 'number' ? state.time : 0;
  const breath = Math.sin(t * 1.45) * 1.6;
  const leanX = pose === 'leaning' ? 11 : pose === 'surprised' ? -5 : 0;
  const headTilt = pose === 'sorrowful' ? 0.1 : pose === 'leaning' ? 0.06 : pose === 'surprised' ? -0.05 : 0;

  ctx.save();
  if (room === 'front_hall') {
    // Behind left mahogany counter (x: 286, clipped cleanly at counter top edge y: 312)
    ctx.beginPath();
    ctx.rect(170, 84, 255, 230);
    ctx.clip();

    const cx = 286 + leanX;
    const baseY = 314;
    const headY = 184 + breath;

    // Soft warm lantern aura behind her shoulders so silhouette separates cleanly from dark cedar wall
    const aura = ctx.createRadialGradient(cx, headY + 30, 14, cx, headY + 30, 92);
    aura.addColorStop(0, 'rgba(255, 202, 114, 0.28)');
    aura.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, headY + 30, 92, 0, Math.PI * 2);
    ctx.fill();

    // Rich oiled-paper umbrella tucked gracefully beside her left shoulder
    drawOiledPaperUmbrella(ctx, cx - 36, baseY - 48 + breath * 0.5, -0.24, 1.0, t);

    // Layered indigo-plum silk cloak body
    const cloakGrad = ctx.createLinearGradient(cx - 50, headY + 24, cx + 52, baseY);
    cloakGrad.addColorStop(0, '#493468');
    cloakGrad.addColorStop(0.45, '#2b1e44');
    cloakGrad.addColorStop(0.82, '#1a122e');
    cloakGrad.addColorStop(1, '#110b1f');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 48, baseY + 8);
    ctx.quadraticCurveTo(cx - 44, headY + 38, cx - 20, headY + 24);
    ctx.lineTo(cx + 22, headY + 24);
    ctx.quadraticCurveTo(cx + 48, headY + 38, cx + 50, baseY + 8);
    ctx.closePath();
    ctx.fill();

    // Painterly draped silk fold highlights & deep shadow troughs on cloak
    ctx.strokeStyle = 'rgba(136, 102, 178, 0.36)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 24, headY + 32);
    ctx.quadraticCurveTo(cx - 32, headY + 72, cx - 34, baseY);
    ctx.moveTo(cx + 22, headY + 32);
    ctx.quadraticCurveTo(cx + 30, headY + 74, cx + 32, baseY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(12, 7, 22, 0.62)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 14, headY + 42);
    ctx.quadraticCurveTo(cx - 20, headY + 78, cx - 22, baseY);
    ctx.moveTo(cx + 12, headY + 44);
    ctx.quadraticCurveTo(cx + 18, headY + 80, cx + 20, baseY);
    ctx.stroke();

    // Upturned gilded silk stand-collar with poised lantern rim glow
    ctx.fillStyle = '#533974';
    ctx.beginPath();
    ctx.moveTo(cx - 20, headY + 26);
    ctx.lineTo(cx - 13, headY + 11);
    ctx.lineTo(cx + 15, headY + 11);
    ctx.lineTo(cx + 21, headY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2c56e';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Soft ivory inner silk placket & delicate gold frog buttons
    ctx.fillStyle = '#ede0c8';
    ctx.beginPath();
    ctx.moveTo(cx - 8, headY + 26);
    ctx.lineTo(cx + 11, headY + 26);
    ctx.lineTo(cx + 4, headY + 70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9a44e';
    ctx.beginPath();
    ctx.arc(cx + 4, headY + 34, 1.8, 0, Math.PI * 2);
    ctx.arc(cx + 3, headY + 44, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Radiant warm amber rim-light sweeping along her lantern-facing shoulder & cloak edge
    ctx.strokeStyle = 'rgba(255, 220, 146, 0.66)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + 19, headY + 24);
    ctx.quadraticCurveTo(cx + 46, headY + 42, cx + 47, baseY);
    ctx.stroke();

    // Graceful sleeve & poised hand near counter edge
    const handX = pose === 'leaning' ? cx + 38 : cx + 24;
    const handY = pose === 'surprised' ? headY + 54 : baseY - 12;
    ctx.fillStyle = '#32224e';
    ctx.beginPath();
    ctx.ellipse(handX - 10, handY + 4, 17, 10.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 184, 98, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#ebd2b6';
    ctx.beginPath();
    ctx.ellipse(handX + 3, handY + 2, 8, 4.6, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Head & expressive face
    ctx.save();
    ctx.translate(cx, headY);
    ctx.rotate(headTilt);
    drawShenFaceAndHair(ctx, 0, 0, pose, 'rgba(255, 222, 148, 0.62)', true);
    ctx.restore();
  } else {
    // Room 2 (vault_room): Full-length poised silhouette near the warm arched doorway (x: 286)
    const cx = 286 + leanX * 0.6;
    const footY = 492;
    const headY = 262 + breath;

    // Grounded contact shadow on vault flagstones
    ctx.fillStyle = 'rgba(2, 6, 9, 0.52)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 3, 48, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(1, 4, 6, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, footY + 2, 32, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich oiled-paper umbrella held beside her cloak
    drawOiledPaperUmbrella(ctx, cx - 34, footY - 86 + breath * 0.5, -0.14, 1.12, t);

    // Full-length flowing deep indigo-plum silk cloak
    const cloakGrad = ctx.createLinearGradient(cx - 46, headY + 20, cx + 50, footY);
    cloakGrad.addColorStop(0, '#4d366d');
    cloakGrad.addColorStop(0.42, '#2a1d42');
    cloakGrad.addColorStop(0.82, '#17102a');
    cloakGrad.addColorStop(1, '#0e091b');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 46, footY);
    ctx.bezierCurveTo(cx - 40, footY - 80, cx - 38, headY + 46, cx - 19, headY + 24);
    ctx.lineTo(cx + 19, headY + 24);
    ctx.bezierCurveTo(cx + 40, headY + 46, cx + 46, footY - 76, cx + 50, footY);
    ctx.quadraticCurveTo(cx, footY + 8, cx - 46, footY);
    ctx.closePath();
    ctx.fill();

    // Vertical silk drape folds down full cloak
    ctx.strokeStyle = 'rgba(146, 110, 190, 0.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 18, headY + 42);
    ctx.quadraticCurveTo(cx - 26, footY - 90, cx - 30, footY - 6);
    ctx.moveTo(cx + 16, headY + 44);
    ctx.quadraticCurveTo(cx + 24, footY - 88, cx + 28, footY - 6);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(10, 6, 18, 0.58)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 5, headY + 56);
    ctx.quadraticCurveTo(cx - 10, footY - 78, cx - 12, footY - 3);
    ctx.moveTo(cx + 6, headY + 58);
    ctx.quadraticCurveTo(cx + 11, footY - 76, cx + 14, footY - 3);
    ctx.stroke();

    // Gilded hem embroidery
    ctx.strokeStyle = 'rgba(232, 184, 102, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 42, footY - 5);
    ctx.quadraticCurveTo(cx, footY + 3, cx + 46, footY - 5);
    ctx.stroke();

    // Warm amber doorway rim-light on her left edge
    ctx.strokeStyle = 'rgba(255, 204, 108, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 19, headY + 24);
    ctx.bezierCurveTo(cx - 38, headY + 48, cx - 40, footY - 78, cx - 45, footY - 4);
    ctx.stroke();

    // Cool jade-teal (or dawn gold) vault rim-light on her right edge
    ctx.strokeStyle = state.ending
      ? 'rgba(255, 224, 148, 0.68)'
      : 'rgba(136, 232, 224, 0.56)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 19, headY + 24);
    ctx.bezierCurveTo(cx + 40, headY + 48, cx + 44, footY - 74, cx + 48, footY - 4);
    ctx.stroke();

    // Upturned gilded collar & ivory silk inner lapel
    ctx.fillStyle = '#533974';
    ctx.beginPath();
    ctx.moveTo(cx - 18, headY + 25);
    ctx.lineTo(cx - 12, headY + 11);
    ctx.lineTo(cx + 14, headY + 11);
    ctx.lineTo(cx + 19, headY + 25);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f0c46c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#ede0c8';
    ctx.beginPath();
    ctx.moveTo(cx - 7, headY + 26);
    ctx.lineTo(cx + 10, headY + 26);
    ctx.lineTo(cx + 2, headY + 64);
    ctx.closePath();
    ctx.fill();

    // Clasped hands gracefully resting in front of cloak
    ctx.fillStyle = '#e8ceb2';
    ctx.beginPath();
    ctx.ellipse(cx + 8, headY + 94, 8.5, 5.2, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Head & expressive face
    ctx.save();
    ctx.translate(cx, headY);
    ctx.rotate(headTilt);
    drawShenFaceAndHair(ctx, 0, 0, pose, 'rgba(255, 212, 128, 0.68)', true);
    ctx.restore();
  }
  ctx.restore();
}

export function paintLinYan(ctx, state = {}) {
  const player = state.player || { x: 590, y: 472, facing: -1, walkCycle: 0 };
  const room = state.room || 'front_hall';
  const facingRight = player.facing === 'right' || player.facing === 1 || player.facing > 0;
  const dir = facingRight ? 1 : -1;
  const walk = player.walkCycle || 0;
  const bob = Math.abs(Math.sin(walk * 2)) * 3.5;
  const sway = Math.sin(walk * 2) * 3.2;

  // ~15% taller, heroic foreground scholar silhouette (~136px tall) grounded on foreground floor strip;
  // head (~y: 382..412) stays cleanly below counter props (y: 316..388) and vault optical beam!
  const cx = player.x;
  const footY = Math.min(532, (player.y || 472) + 46);
  const headY = footY - 134 - bob;

  ctx.save();

  // Soft two-tier grounded contact shadow on floorboards/flagstones
  const shadowGrad = ctx.createRadialGradient(cx, footY + 2, 4, cx, footY + 2, 46);
  shadowGrad.addColorStop(0, 'rgba(2, 4, 6, 0.76)');
  shadowGrad.addColorStop(0.6, 'rgba(2, 4, 6, 0.36)');
  shadowGrad.addColorStop(1, 'rgba(2, 4, 6, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(cx, footY + 3, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Traditional cloth boots stepping gently with walk cycle
  ctx.fillStyle = '#121519';
  ctx.beginPath();
  ctx.ellipse(cx - 11 + sway, footY - 1, 10.5, 4.8, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 11 - sway, footY - 1, 10.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 210, 190, 0.35)';
  ctx.fillRect(cx - 19 + sway, footY + 1, 16, 1.5);
  ctx.fillRect(cx + 3 - sway, footY + 1, 16, 1.5);

  // Back trailing sleeve (opposite facing direction)
  ctx.fillStyle = '#11262c';
  ctx.beginPath();
  ctx.ellipse(cx - 21 * dir, headY + 56, 9, 22, 0.16 * dir, 0, Math.PI * 2);
  ctx.fill();

  // Layered ink-teal scholar's changshan robe body (broader shoulders, graceful flared hem)
  const robeGrad = ctx.createLinearGradient(cx - 32 * dir, headY + 22, cx + 32 * dir, footY);
  robeGrad.addColorStop(0, '#32666f');
  robeGrad.addColorStop(0.42, '#1e424b');
  robeGrad.addColorStop(0.82, '#122930');
  robeGrad.addColorStop(1, '#0b191e');
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 30 - sway * 0.45, footY - 4);
  ctx.bezierCurveTo(cx - 28, footY - 46, cx - 27, headY + 48, cx - 22, headY + 24);
  ctx.lineTo(cx + 22, headY + 24);
  ctx.bezierCurveTo(cx + 28, headY + 48, cx + 30, footY - 46, cx + 32 + sway * 0.45, footY - 4);
  ctx.quadraticCurveTo(cx, footY + 4, cx - 30 - sway * 0.45, footY - 4);
  ctx.closePath();
  ctx.fill();

  // Layered cloth drape folds & inner shadow pleats on scholar's robe
  ctx.strokeStyle = 'rgba(84, 152, 162, 0.34)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 * dir, headY + 34);
  ctx.quadraticCurveTo(cx - 18 * dir, headY + 80, cx - 20 * dir, footY - 8);
  ctx.moveTo(cx + 8 * dir, headY + 78);
  ctx.quadraticCurveTo(cx + 14 * dir, footY - 30, cx + 16 * dir, footY - 6);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(6, 14, 18, 0.56)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 2 * dir, headY + 76);
  ctx.quadraticCurveTo(cx - 6 * dir, footY - 32, cx - 8 * dir, footY - 4);
  ctx.moveTo(cx + 16 * dir, headY + 42);
  ctx.quadraticCurveTo(cx + 22 * dir, footY - 42, cx + 24 * dir, footY - 6);
  ctx.stroke();

  // Overlapping traditional oblique right-lapel (大襟) with antique-gold edge piping
  ctx.strokeStyle = 'rgba(222, 174, 96, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 7 * dir, headY + 24);
  ctx.quadraticCurveTo(cx + 11 * dir, headY + 34, cx + 18 * dir, headY + 62);
  ctx.lineTo(cx + 20 * dir, footY - 8);
  ctx.stroke();

  // Pleated warm ochre silk waist sash with subtle highlights
  const sashY = headY + 70;
  const sashGrad = ctx.createLinearGradient(cx - 24, sashY, cx + 24, sashY + 12);
  sashGrad.addColorStop(0, '#f0ba62');
  sashGrad.addColorStop(0.5, '#c98532');
  sashGrad.addColorStop(1, '#7a4916');
  ctx.fillStyle = sashGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 23, sashY);
  ctx.quadraticCurveTo(cx, sashY + 3, cx + 23, sashY);
  ctx.lineTo(cx + 24, sashY + 11);
  ctx.quadraticCurveTo(cx, sashY + 14, cx - 24, sashY + 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 232, 168, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 22, sashY + 2);
  ctx.quadraticCurveTo(cx, sashY + 5, cx + 22, sashY + 2);
  ctx.stroke();

  // Draped sash tail
  ctx.fillStyle = '#b9782a';
  ctx.beginPath();
  ctx.moveTo(cx + 8 * dir, sashY + 9);
  ctx.lineTo(cx + 16 * dir, sashY + 38);
  ctx.lineTo(cx + 6 * dir, sashY + 35);
  ctx.lineTo(cx + 2 * dir, sashY + 9);
  ctx.closePath();
  ctx.fill();

  // Gleaming brass appraiser's loupe hanging at sash with specular lens glint!
  const loupeX = cx - 13 * dir;
  const loupeY = sashY + 22;
  ctx.strokeStyle = '#c89748';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(loupeX, sashY + 8);
  ctx.lineTo(loupeX, loupeY - 7);
  ctx.stroke();
  // Soft golden aura around brass loupe
  const lGlow = ctx.createRadialGradient(loupeX, loupeY, 2, loupeX, loupeY, 13);
  lGlow.addColorStop(0, 'rgba(255, 234, 156, 0.45)');
  lGlow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = lGlow;
  ctx.beginPath();
  ctx.arc(loupeX, loupeY, 13, 0, Math.PI * 2);
  ctx.fill();
  // Brass rim + translucent glass + glint
  ctx.strokeStyle = '#f8d37a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(loupeX, loupeY, 6.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(208, 248, 252, 0.52)';
  ctx.beginPath();
  ctx.arc(loupeX, loupeY, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(loupeX - 2, loupeY - 2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Forward sleeve with wide scholar's cuff & attentive hand gesture
  const sleeveGrad = ctx.createLinearGradient(cx + 10 * dir, headY + 32, cx + 28 * dir, headY + 76);
  sleeveGrad.addColorStop(0, '#2a5862');
  sleeveGrad.addColorStop(1, '#142e36');
  ctx.fillStyle = sleeveGrad;
  ctx.beginPath();
  ctx.ellipse(cx + 20 * dir, headY + 56, 9.5, 21, -0.22 * dir, 0, Math.PI * 2);
  ctx.fill();
  // Dark gold cuff trim
  ctx.strokeStyle = 'rgba(232, 184, 98, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx + 16 * dir, headY + 71);
  ctx.lineTo(cx + 28 * dir, headY + 67);
  ctx.stroke();
  // Hand
  ctx.fillStyle = '#e6c6a6';
  ctx.beginPath();
  ctx.ellipse(cx + 24 * dir, headY + 74, 5.5, 4.2, -0.15 * dir, 0, Math.PI * 2);
  ctx.fill();

  // Crisp lantern (Room 1) / teal-gold vault (Room 2) rim lighting along shoulders, sleeve & robe edge!
  const rimStroke = room === 'front_hall'
    ? 'rgba(255, 220, 144, 0.72)'
    : state.ending
      ? 'rgba(255, 226, 152, 0.74)'
      : 'rgba(148, 242, 232, 0.72)';
  ctx.strokeStyle = rimStroke;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 21, headY + 25);
  ctx.bezierCurveTo(cx - 27, headY + 50, cx - 28, footY - 46, cx - 29, footY - 8);
  ctx.stroke();
  // Secondary rim highlight on forward shoulder & sleeve
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx + 18 * dir, headY + 24);
  ctx.quadraticCurveTo(cx + 28 * dir, headY + 42, cx + 28 * dir, headY + 66);
  ctx.stroke();

  // Tailored stand-up scholar collar
  ctx.fillStyle = '#142c33';
  ctx.fillRect(cx - 10, headY + 14, 20, 11);
  ctx.strokeStyle = '#e5b864';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cx - 9, headY + 15, 18, 9);

  // Refined 3/4 side-profile head & scholar's hair silhouette turning toward facing direction!
  ctx.save();
  ctx.translate(cx, headY - 1);

  // Neck
  ctx.fillStyle = '#d3b292';
  ctx.fillRect(-5, 11, 10, 9);

  // Sculpted 3/4 side-profile face contour with distinct brow, nose bridge & chin!
  const fGrad = ctx.createLinearGradient(-12 * dir, -14, 15 * dir, 16);
  fGrad.addColorStop(0, '#b99676');
  fGrad.addColorStop(0.45, '#e3c4a4');
  fGrad.addColorStop(1, '#f4ddc4');
  ctx.fillStyle = fGrad;
  ctx.beginPath();
  ctx.moveTo(-11 * dir, -12);
  ctx.bezierCurveTo(-15 * dir, 0, -10 * dir, 14, 2 * dir, 16.5);
  // Crisp chin & jawline turning forward
  ctx.quadraticCurveTo(10 * dir, 16, 12.5 * dir, 9.5);
  // Lips & nose tip profile
  ctx.lineTo(14.5 * dir, 5.2);
  ctx.lineTo(12.2 * dir, 1.5);
  ctx.lineTo(13.2 * dir, -5.5);
  ctx.quadraticCurveTo(11 * dir, -15, -11 * dir, -12);
  ctx.closePath();
  ctx.fill();

  // Soft cheekbone shadow & warm rim highlight along nose/brow edge
  ctx.fillStyle = 'rgba(116, 78, 58, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-2 * dir, 6, 6, 4, 0.2 * dir, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 236, 198, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(12.8 * dir, -5);
  ctx.lineTo(14.4 * dir, 5);
  ctx.lineTo(12.2 * dir, 10);
  ctx.stroke();

  // Flowing dark scholar hair with neat low back-tie & sculpted temple sweep
  ctx.fillStyle = '#11151b';
  ctx.beginPath();
  ctx.moveTo(12 * dir, -8);
  ctx.bezierCurveTo(9 * dir, -19, -14 * dir, -19, -15.5 * dir, -4);
  ctx.bezierCurveTo(-16.5 * dir, 5, -12 * dir, 12, -7 * dir, 13);
  // Ear recess & sharp temple sideburn
  ctx.lineTo(-4 * dir, 4);
  ctx.quadraticCurveTo(-2 * dir, -5, 6 * dir, -6.5);
  ctx.quadraticCurveTo(11 * dir, -6.5, 12 * dir, -8);
  ctx.closePath();
  ctx.fill();

  // Low scholar's hair ribbon tie at nape
  ctx.fillStyle = '#18242b';
  ctx.beginPath();
  ctx.ellipse(-14 * dir, 6, 4.5, 6.5, 0.3 * dir, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c88c38';
  ctx.fillRect(-15 * dir - 1.5, 2, 3, 2.5);

  // Hair rim sheen matching room light
  ctx.strokeStyle = rimStroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -4, 14.8, dir > 0 ? Math.PI * 1.08 : Math.PI * 1.22, dir > 0 ? Math.PI * 1.78 : Math.PI * 1.92);
  ctx.stroke();

  // Refined 3/4 side-profile brow & focused narrow almond eye (no flat front dot-eyes!)
  ctx.strokeStyle = '#1a1518';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(2.5 * dir, -3.2);
  ctx.quadraticCurveTo(7 * dir, -4.4, 11.2 * dir, -2.6);
  ctx.stroke();

  ctx.fillStyle = '#151216';
  ctx.beginPath();
  ctx.ellipse(7.2 * dir, 0.8, 2.8, 1.5, -0.1 * dir, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d4';
  ctx.beginPath();
  ctx.arc(8.1 * dir, 0.4, 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Composed side-profile mouth
  ctx.strokeStyle = '#8b5748';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(7.5 * dir, 10);
  ctx.quadraticCurveTo(10.5 * dir, 10.3, 12.2 * dir, 9.6);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function paintCharacterPortrait(ctx, portraitId, x, y, w, h, rawPose = 'calm', time = 0) {
  const pose = normalizePose(rawPose);
  ctx.save();
  // Clip cleanly inside portrait frame
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const isShen = portraitId === 'shen';
  const isLin = portraitId === 'lin';

  // Atmospheric nocturnal lantern bokeh backdrop
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (isShen) {
    bg.addColorStop(0, '#1e1629');
    bg.addColorStop(0.55, '#2b1b2b');
    bg.addColorStop(1, '#120b14');
  } else if (isLin) {
    bg.addColorStop(0, '#10242b');
    bg.addColorStop(0.55, '#19353c');
    bg.addColorStop(1, '#0b161b');
  } else {
    bg.addColorStop(0, '#24170f');
    bg.addColorStop(1, '#100906');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Soft warm lantern bokeh glow behind portrait head
  const pulse = 0.92 + 0.08 * Math.sin((time || 0) * 2.2);
  const bokeh = ctx.createRadialGradient(x + w * 0.72, y + h * 0.3, 4, x + w * 0.72, y + h * 0.3, w * 0.75);
  bokeh.addColorStop(0, `rgba(255, 212, 130, ${0.42 * pulse})`);
  bokeh.addColorStop(1, 'rgba(255, 165, 65, 0)');
  ctx.fillStyle = bokeh;
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * 0.44;

  if (isShen) {
    // Bust shoulders in layered indigo-plum cloak with gilded collar
    const cloak = ctx.createLinearGradient(x, cy + 20, x + w, y + h);
    cloak.addColorStop(0, '#4d366d');
    cloak.addColorStop(1, '#1c132c');
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h + 6);
    ctx.quadraticCurveTo(x + 6, cy + 28, cx - 18, cy + 22);
    ctx.lineTo(cx + 18, cy + 22);
    ctx.quadraticCurveTo(x + w - 4, cy + 28, x + w + 6, y + h + 6);
    ctx.closePath();
    ctx.fill();

    // Embroidered stand collar + ivory lapel
    ctx.fillStyle = '#563c78';
    ctx.fillRect(cx - 18, cy + 16, 36, 16);
    ctx.strokeStyle = '#f0c46c';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx - 18, cy + 16, 36, 16);
    ctx.fillStyle = '#ede0c8';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 32);
    ctx.lineTo(cx + 8, cy + 32);
    ctx.lineTo(cx, cy + 56);
    ctx.closePath();
    ctx.fill();

    // Scaled close-up expressive Shen Suqiu face
    ctx.save();
    ctx.translate(cx, cy - 2);
    ctx.scale(1.48, 1.48);
    drawShenFaceAndHair(ctx, 0, 0, pose, 'rgba(255, 222, 148, 0.75)', true);
    ctx.restore();
  } else if (isLin) {
    // Lin Yan bust in ink-teal scholar's robe & ochre inner collar trim
    const robe = ctx.createLinearGradient(x, cy + 20, x + w, y + h);
    robe.addColorStop(0, '#31646d');
    robe.addColorStop(1, '#12262c');
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h + 6);
    ctx.quadraticCurveTo(x + 8, cy + 28, cx - 18, cy + 24);
    ctx.lineTo(cx + 18, cy + 24);
    ctx.quadraticCurveTo(x + w - 8, cy + 28, x + w + 6, y + h + 6);
    ctx.closePath();
    ctx.fill();

    // Ochre inner trim & dark collar
    ctx.fillStyle = '#cf8d3b';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 24);
    ctx.lineTo(cx + 14, cy + 24);
    ctx.lineTo(cx + 6, cy + 54);
    ctx.lineTo(cx - 6, cy + 54);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#142c33';
    ctx.fillRect(cx - 15, cy + 18, 30, 14);
    ctx.strokeStyle = '#e5b864';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cx - 15, cy + 18, 30, 14);

    // Expressive close-up Lin Yan face
    ctx.save();
    ctx.translate(cx, cy - 3);
    ctx.scale(1.46, 1.46);
    ctx.fillStyle = '#dab99a';
    ctx.fillRect(-5, 13, 10, 11);

    const fg = ctx.createLinearGradient(-13, -15, 13, 16);
    fg.addColorStop(0, '#f3dbc0');
    fg.addColorStop(1, '#c3a07e');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(0, 1, 13.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Scholar hair
    ctx.fillStyle = '#12151a';
    ctx.beginPath();
    ctx.arc(0, -3.5, 15, Math.PI * 0.9, Math.PI * 2.1);
    ctx.lineTo(14, 5);
    ctx.quadraticCurveTo(8, -6, -4, -6);
    ctx.quadraticCurveTo(-14, -4, -14, 7);
    ctx.closePath();
    ctx.fill();

    // Rim highlight on hair
    ctx.strokeStyle = 'rgba(255, 224, 154, 0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -3.5, 14.2, Math.PI * 1.2, Math.PI * 1.82);
    ctx.stroke();

    // Sharp focused brows & eyes
    ctx.strokeStyle = '#1c1618';
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.lineTo(-2, -3.5);
    ctx.moveTo(2, -3.5);
    ctx.lineTo(8, -3);
    ctx.stroke();

    ctx.fillStyle = '#161215';
    ctx.beginPath();
    ctx.ellipse(-5, 1.2, 2.3, 1.6, 0, 0, Math.PI * 2);
    ctx.ellipse(5, 1.2, 2.3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(-4.4, 0.7, 0.65, 0, Math.PI * 2);
    ctx.arc(5.6, 0.7, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Composed lips
    ctx.strokeStyle = '#8b5748';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-3, 10.5);
    ctx.quadraticCurveTo(0, 11.4, 3.5, 10.2);
    ctx.stroke();
    ctx.restore();
  } else {
    // Narrator / Pawnshop golden lantern emblem
    const glow = ctx.createRadialGradient(cx, cy + 6, 4, cx, cy + 6, 38);
    glow.addColorStop(0, '#fff5cc');
    glow.addColorStop(0.5, '#f2ad48');
    glow.addColorStop(1, 'rgba(180, 82, 24, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 38, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2be62';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 18, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2410';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#33170b';
    ctx.fillRect(cx - 12, cy - 20, 24, 5);
    ctx.fillRect(cx - 10, cy + 28, 20, 5);
  }

  ctx.restore();

  // Ornate double-gold lacquer border around portrait frame
  ctx.save();
  ctx.strokeStyle = '#cfa052';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255, 224, 152, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.restore();
}
