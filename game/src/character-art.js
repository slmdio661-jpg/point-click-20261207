/**
 * character-art.js
 * Painterly silhouette-first character art for:
 *   1. 典当人 · 沈素秋 (mysterious guest/pawnbroker behind left-center counter)
 *   2. 年轻鉴定师 · 林砚 (player appraiser in foreground)
 *   3. Dialogue box miniature portraits (shen / lin / narrator)
 */

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws 典当人 · 沈素秋 behind the left-center counter (x ~ 288, y ~ 152..348).
 * Designed for instant thumbnail silhouette readability:
 * tall sculpted updo + gleaming jade hairpin, high-collared indigo-charcoal cloak
 * with crimson-gold embroidered shawl, and warm lantern rim light.
 */
export function drawPawnbrokerSilhouette(ctx, state) {
  const s = state || {};
  const pose = s.pawnbrokerPose || 'calm';
  const t = s.time || 0;
  const dawn = Boolean(s.ending);
  const breathe = Math.sin(t * 1.5) * 1.5;

  const baseX = 286;
  const baseY = 324;
  const leanX = pose === 'leaning' ? 12 : pose === 'surprised' ? -5 : 0;
  const headTilt = pose === 'leaning' ? 0.06 : pose === 'surprised' ? -0.05 : pose === 'relieved' ? 0.02 : 0;

  ctx.save();

  // Warm atmospheric halo behind Shen Suqiu so her dark silhouette reads with crystal contrast
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const haloBoost = pose === 'leaning' ? 1.25 : 1.0;
  const backAura = ctx.createRadialGradient(baseX + 8, 224, 14, baseX + 8, 232, 128);
  backAura.addColorStop(0, dawn ? 'rgba(255, 222, 152, 0.44)' : `rgba(255, 192, 104, ${0.34 * haloBoost})`);
  backAura.addColorStop(0.55, dawn ? 'rgba(235, 168, 86, 0.16)' : `rgba(216, 122, 52, ${0.14 * haloBoost})`);
  backAura.addColorStop(1, 'rgba(216, 122, 52, 0)');
  ctx.fillStyle = backAura;
  ctx.beginPath();
  ctx.arc(baseX + 8, 232, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.translate(baseX + leanX, baseY + breathe * 0.4);

  // Flowing dark indigo-charcoal cloak & dramatic cape shoulders
  const cloakGrad = ctx.createLinearGradient(-56, -110, 62, 12);
  cloakGrad.addColorStop(0, '#101524');
  cloakGrad.addColorStop(0.58, '#1b2034');
  cloakGrad.addColorStop(0.88, '#2b283a');
  cloakGrad.addColorStop(1, '#4a3536');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-64, 18);
  ctx.quadraticCurveTo(-58, -56, -34, -92);
  ctx.quadraticCurveTo(-18, -106, 0, -108);
  ctx.quadraticCurveTo(22, -106, 38, -88);
  ctx.quadraticCurveTo(60, -52, 64, 18);
  ctx.closePath();
  ctx.fill();

  // Crimson-gold embroidered silk shawl draped across shoulders
  const shawlGrad = ctx.createLinearGradient(-44, -96, 48, -32);
  shawlGrad.addColorStop(0, '#4f161b');
  shawlGrad.addColorStop(0.55, '#7a2224');
  shawlGrad.addColorStop(1, '#3b1015');
  ctx.fillStyle = shawlGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -42);
  ctx.quadraticCurveTo(-36, -86, -12, -98);
  ctx.lineTo(14, -98);
  ctx.quadraticCurveTo(38, -86, 48, -40);
  ctx.quadraticCurveTo(22, -26, 0, -32);
  ctx.quadraticCurveTo(-24, -26, -48, -42);
  ctx.closePath();
  ctx.fill();

  // Gold filigree & embroidered cloud-scroll motif (祥云金边) along crimson shawl
  ctx.strokeStyle = '#ecc06b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-46, -44);
  ctx.quadraticCurveTo(-22, -29, 0, -35);
  ctx.quadraticCurveTo(22, -29, 46, -42);
  ctx.stroke();

  // Delicate inner embroidered gold cloud scrolls & collar frog clasp
  ctx.strokeStyle = 'rgba(246, 206, 122, 0.65)';
  ctx.lineWidth = 1.2;
  for (const cxCloud of [-26, 0, 26]) {
    const cyCloud = cxCloud === 0 ? -46 : -52;
    ctx.beginPath();
    ctx.arc(cxCloud - 4, cyCloud, 3.5, Math.PI * 0.6, Math.PI * 2.1);
    ctx.arc(cxCloud + 3, cyCloud - 1, 4, Math.PI * 1.1, Math.PI * 2.4);
    ctx.stroke();
  }
  // Ornate gold & celadon brooch clasp beneath mandarin collar
  ctx.fillStyle = '#f2ca74';
  ctx.beginPath();
  ctx.ellipse(0, -86, 5.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#92e6cb';
  ctx.beginPath();
  ctx.arc(0, -86, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted high collar framing the neck
  ctx.fillStyle = '#181928';
  ctx.beginPath();
  ctx.moveTo(-15, -94);
  ctx.lineTo(-12, -114);
  ctx.lineTo(12, -114);
  ctx.lineTo(15, -94);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#eab964';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-12, -113);
  ctx.lineTo(12, -113);
  ctx.stroke();

  // Warm lantern rim light tracing her right shoulder and cloak edge
  ctx.strokeStyle = dawn ? 'rgba(255, 224, 152, 0.85)' : 'rgba(255, 198, 108, 0.75)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(14, -106);
  ctx.quadraticCurveTo(38, -90, 56, -48);
  ctx.quadraticCurveTo(62, -20, 62, 6);
  ctx.stroke();

  // Neck & Head group (with subtle pose tilt)
  ctx.save();
  ctx.translate(0, -116);
  ctx.rotate(headTilt);

  // Graceful neck
  ctx.fillStyle = '#e6c5a3';
  ctx.fillRect(-7, -8, 14, 14);

  // Sculpted classic chignon updo (高挽发髻)
  ctx.fillStyle = '#12121a';
  ctx.beginPath();
  ctx.ellipse(-6, -44, 20, 14, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -28, 22, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gleaming celadon-jade & silver hairpin piercing the updo (signature silhouette feature!)
  ctx.strokeStyle = '#e8eef2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-34, -50);
  ctx.lineTo(30, -34);
  ctx.stroke();
  // Jade bead finial on hairpin
  ctx.fillStyle = '#92e6cb';
  ctx.beginPath();
  ctx.arc(30, -34, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f6d57f';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Delicate dangling pearl-gold tassel from hairpin
  ctx.strokeStyle = 'rgba(245, 205, 118, 0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(28, -30);
  ctx.lineTo(31, -13);
  ctx.stroke();
  ctx.fillStyle = '#f6d57f';
  ctx.beginPath();
  ctx.arc(31, -12, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Face (three-quarter view facing right toward counter & appraiser)
  const faceGrad = ctx.createLinearGradient(-14, -44, 18, -8);
  faceGrad.addColorStop(0, '#c89b79');
  faceGrad.addColorStop(0.55, '#ecccb0');
  faceGrad.addColorStop(1, '#ffe4c4');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(2, -24, 16, 20, 0.05, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping side hair locks framing cheek
  ctx.fillStyle = '#12121a';
  ctx.beginPath();
  ctx.moveTo(-16, -34);
  ctx.quadraticCurveTo(-18, -12, -8, -4);
  ctx.quadraticCurveTo(-6, -24, 14, -36);
  ctx.quadraticCurveTo(2, -48, -16, -34);
  ctx.closePath();
  ctx.fill();

  // Subtle expressive eyes, brows, and vermilion lips
  ctx.strokeStyle = '#241818';
  ctx.lineWidth = 1.5;
  // Brows
  const browLift = pose === 'surprised' ? -2.2 : pose === 'relieved' ? -0.5 : 0;
  ctx.beginPath();
  ctx.moveTo(-1, -30 + browLift);
  ctx.quadraticCurveTo(4, -32 + browLift, 8, -30 + browLift);
  ctx.moveTo(11, -30 + browLift);
  ctx.quadraticCurveTo(14, -32 + browLift, 17, -29.5 + browLift);
  ctx.stroke();
  // Eyes
  ctx.fillStyle = '#1b1418';
  const eyeH = pose === 'surprised' ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.ellipse(4, -25, 2.8, eyeH, 0, 0, Math.PI * 2);
  ctx.ellipse(13.5, -25, 2.2, eyeH, 0, 0, Math.PI * 2);
  ctx.fill();
  // Soft vermilion lips
  ctx.strokeStyle = '#a5352d';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  if (pose === 'relieved') {
    ctx.moveTo(5, -13);
    ctx.quadraticCurveTo(9, -10.5, 13, -13);
  } else {
    ctx.moveTo(6, -12.5);
    ctx.quadraticCurveTo(9.5, -13.5, 12.5, -12.5);
  }
  ctx.stroke();

  // Warm cheek rim light
  ctx.strokeStyle = 'rgba(255, 224, 165, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(2, -24, 16, -0.55, 0.85);
  ctx.stroke();
  ctx.restore();

  // Pose-specific hand & prop (ink fan / gesturing toward counter)
  ctx.save();
  if (pose === 'calm' || pose === 'surprised') {
    // Partially opened ink-wash paper fan held gracefully near sleeve
    const fanX = pose === 'surprised' ? 30 : 24;
    const fanY = pose === 'surprised' ? -22 : -30;
    ctx.fillStyle = '#e7d5b2';
    ctx.beginPath();
    ctx.moveTo(fanX, fanY);
    ctx.arc(fanX, fanY, 34, -Math.PI * 0.62, -Math.PI * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#533522';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Subtle ink bamboo stroke on fan
    ctx.strokeStyle = 'rgba(34, 34, 42, 0.55)';
    ctx.beginPath();
    ctx.moveTo(fanX + 8, fanY - 12);
    ctx.lineTo(fanX + 24, fanY - 22);
    ctx.stroke();
    // Slender hand holding fan handle
    ctx.fillStyle = '#ebd0b3';
    ctx.beginPath();
    ctx.ellipse(fanX - 2, fanY + 2, 7, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'leaning') {
    // Hand extending gracefully toward counter / pawn ticket
    ctx.fillStyle = '#1b2034';
    ctx.beginPath();
    ctx.moveTo(22, -52);
    ctx.quadraticCurveTo(46, -34, 58, -14);
    ctx.lineTo(44, -6);
    ctx.quadraticCurveTo(28, -22, 10, -34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f0d4b6';
    ctx.beginPath();
    ctx.ellipse(60, -10, 9, 4.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'relieved') {
    // Both hands resting gently at counter edge
    ctx.fillStyle = '#f0d4b6';
    ctx.beginPath();
    ctx.ellipse(26, -8, 8, 4.5, 0.1, 0, Math.PI * 2);
    ctx.ellipse(42, -8, 8, 4.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Draws 年轻鉴定师 · 林砚 in the foreground at (player.x, player.y).
 * Height ~154px, feet anchored at player.y + 18 so at y = 470 feet stand cleanly on
 * the floorboards (y = 488) right above the dialogue box (y = 515).
 */
export function drawYoungAppraiser(ctx, state) {
  const s = state || {};
  const player = s.player || { x: 525, y: 472, facing: -1, walkPhase: 0, walking: false };
  const x = player.x ?? 525;
  const y = player.y ?? 472;
  const facing = player.facing === 1 ? 1 : -1;
  const walkPhase = player.walking ? player.walkPhase || 0 : 0;
  const stride = Math.sin(walkPhase) * 9;
  const bob = player.walking ? Math.abs(Math.cos(walkPhase)) * -3.5 : Math.sin((s.time || 0) * 1.8) * 1;
  const holdingKey = s.selectedItem === 'key' || (s.shotMode === 'puzzle');

  ctx.save();
  ctx.translate(x, y + 18);

  // Soft floor contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 32, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);
  ctx.scale(facing, 1);

  // Legs & dark cloth shoes
  ctx.fillStyle = '#151922';
  // Back leg
  ctx.beginPath();
  ctx.moveTo(-8, -50);
  ctx.lineTo(-14 - stride * 0.7, -4);
  ctx.lineTo(-3 - stride * 0.7, -4);
  ctx.lineTo(2, -50);
  ctx.closePath();
  ctx.fill();
  // Front leg
  ctx.beginPath();
  ctx.moveTo(2, -50);
  ctx.lineTo(4 + stride * 0.7, -4);
  ctx.lineTo(15 + stride * 0.7, -4);
  ctx.lineTo(12, -50);
  ctx.closePath();
  ctx.fill();
  // Shoes
  ctx.fillStyle = '#0d0c10';
  ctx.beginPath();
  ctx.ellipse(-7 - stride * 0.7, -2, 10, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(12 + stride * 0.7, -2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Deep teal-slate scholar-appraiser coat (长衫/短褂) with subtle sway
  const coatSway = stride * 0.35;
  const coatGrad = ctx.createLinearGradient(-26, -112, 28, -28);
  coatGrad.addColorStop(0, '#17363c');
  coatGrad.addColorStop(0.55, '#244f56');
  coatGrad.addColorStop(1, '#12262b');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -108);
  ctx.quadraticCurveTo(0, -116, 20, -106);
  ctx.lineTo(25 + coatSway * 0.4, -34);
  ctx.quadraticCurveTo(0, -28, -28 - coatSway * 0.5, -34);
  ctx.closePath();
  ctx.fill();

  // Subtle brass frog buttons down front placket
  ctx.strokeStyle = 'rgba(232, 186, 98, 0.72)';
  ctx.lineWidth = 1.4;
  for (const by of [-98, -86, -74, -62]) {
    ctx.beginPath();
    ctx.moveTo(4, by);
    ctx.lineTo(12, by);
    ctx.stroke();
  }

  // Crossbody leather appraiser satchel & strap
  ctx.strokeStyle = '#5a321d';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(14, -108);
  ctx.lineTo(-19, -58);
  ctx.stroke();
  ctx.fillStyle = '#6c3a20';
  drawRoundedRect(ctx, -30, -64, 22, 24, 4);
  ctx.fill();
  ctx.strokeStyle = '#d6a452';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = '#e8c170';
  ctx.fillRect(-22, -54, 6, 4);

  // Warm ochre-gold scarf wrapped around collar & trailing behind (signature silhouette contrast!)
  const scarfGrad = ctx.createLinearGradient(-22, -114, 22, -92);
  scarfGrad.addColorStop(0, '#c88332');
  scarfGrad.addColorStop(0.55, '#eab152');
  scarfGrad.addColorStop(1, '#a66424');
  ctx.fillStyle = scarfGrad;
  // Trailing scarf tail
  ctx.beginPath();
  ctx.moveTo(-12, -108);
  ctx.quadraticCurveTo(-29, -98, -32 - coatSway * 0.3, -72);
  ctx.lineTo(-20 - coatSway * 0.3, -70);
  ctx.quadraticCurveTo(-18, -90, -4, -100);
  ctx.closePath();
  ctx.fill();
  // Collar wrap
  drawRoundedRect(ctx, -15, -114, 30, 12, 5);
  ctx.fill();

  // Head & cohesive dark-ink scholar hair with neat bangs & back tie (never looks bald!)
  // Back hair volume behind neck
  ctx.fillStyle = '#111219';
  ctx.beginPath();
  ctx.ellipse(-6, -132, 15, 16, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Small tied scholar knot at back of head
  ctx.beginPath();
  ctx.ellipse(-18, -131, 5.5, 4.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d4a454';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-15, -134);
  ctx.lineTo(-15, -127);
  ctx.stroke();

  // Face oval
  ctx.fillStyle = '#ebd0b3';
  ctx.beginPath();
  ctx.ellipse(3, -129, 12.5, 14.5, 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Full dark-ink hair crown, sweeping front bangs, and neat sideburn
  ctx.fillStyle = '#14151e';
  ctx.beginPath();
  ctx.moveTo(-14, -125);
  ctx.quadraticCurveTo(-16, -147, 2, -148);
  ctx.quadraticCurveTo(15, -147, 16, -135);
  // Diagonal scholar bangs across forehead
  ctx.quadraticCurveTo(9, -138, 2, -135);
  ctx.quadraticCurveTo(-3, -134, -5, -124);
  ctx.quadraticCurveTo(-9, -122, -14, -125);
  ctx.closePath();
  ctx.fill();

  // Soft warm highlight sheen on hair crown
  ctx.strokeStyle = 'rgba(130, 158, 175, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(1, -136, 11, Math.PI * 1.15, Math.PI * 1.78);
  ctx.stroke();

  // Crisp eye, brow & subtle nose/chin definition in three-quarter profile
  ctx.fillStyle = '#181416';
  ctx.beginPath();
  ctx.ellipse(9.5, -129.5, 2.1, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a18';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(6.2, -133.5);
  ctx.quadraticCurveTo(9.5, -134.8, 13, -133.2);
  ctx.stroke();
  // Subtle mouth
  ctx.strokeStyle = '#8b5744';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(8, -121.5);
  ctx.lineTo(12, -121.5);
  ctx.stroke();

  // Raised right arm holding either the gleaming brass KEY or magnifying LOUPE
  ctx.save();
  ctx.fillStyle = '#214950';
  ctx.beginPath();
  ctx.moveTo(10, -100);
  ctx.quadraticCurveTo(28, -94, 42, -98);
  ctx.lineTo(40, -86);
  ctx.quadraticCurveTo(22, -82, 6, -86);
  ctx.closePath();
  ctx.fill();
  // Hand
  ctx.fillStyle = '#f0d3b5';
  ctx.beginPath();
  ctx.arc(43, -93, 5.2, 0, Math.PI * 2);
  ctx.fill();

  if (holdingKey) {
    // Gleaming antique brass key extended forward!
    ctx.save();
    ctx.translate(46, -93);
    ctx.rotate(-0.12);
    // Warm golden radiance around key
    const kGlow = ctx.createRadialGradient(14, 0, 2, 14, 0, 24);
    kGlow.addColorStop(0, 'rgba(255, 232, 148, 0.85)');
    kGlow.addColorStop(1, 'rgba(255, 200, 92, 0)');
    ctx.fillStyle = kGlow;
    ctx.beginPath();
    ctx.arc(14, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f6d47a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.moveTo(5.5, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 5.5);
    ctx.moveTo(23, 0);
    ctx.lineTo(23, 6.5);
    ctx.stroke();
    ctx.restore();
  } else {
    // Gleaming brass magnifying loupe (鉴定放大镜)
    ctx.save();
    ctx.translate(45, -94);
    ctx.strokeStyle = '#d9ab56';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(6, -5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(182, 242, 234, 0.36)';
    ctx.beginPath();
    ctx.arc(12, -12, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f3ce78';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Specular glint on glass
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(12, -12, 5.5, Math.PI * 1.1, Math.PI * 1.55);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Warm lantern rim light along front silhouette so Lin Yan separates crisply from the dark counter
  ctx.strokeStyle = 'rgba(255, 212, 134, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(11, -142);
  ctx.quadraticCurveTo(18, -126, 16, -112);
  ctx.moveTo(20, -104);
  ctx.lineTo(24 + coatSway * 0.4, -36);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a crisp octagonal/circular miniature speaker portrait inside the dialogue panel.
 * portraitId: 'shen' | 'lin' | 'narrator'
 */
export function drawSpeakerPortrait(ctx, portraitId, x, y, size) {
  const cx = x + size * 0.5;
  const cy = y + size * 0.5;
  const r = size * 0.48;

  ctx.save();
  // Outer antique gold lacquer frame
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  const frameGrad = ctx.createLinearGradient(x, y, x + size, y + size);
  frameGrad.addColorStop(0, '#f2ca78');
  frameGrad.addColorStop(0.5, '#9d6e2d');
  frameGrad.addColorStop(1, '#e6bc68');
  ctx.fillStyle = frameGrad;
  ctx.fill();

  // Clipped inner medallion
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
  ctx.clip();

  if (portraitId === 'shen') {
    const bg = ctx.createRadialGradient(cx + 8, cy - 10, 6, cx, cy, r);
    bg.addColorStop(0, '#6a3826');
    bg.addColorStop(0.62, '#28161c');
    bg.addColorStop(1, '#110a10');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, size, size);

    // Cloak shoulders & gold-trimmed crimson shawl + high mandarin collar
    ctx.fillStyle = '#181d30';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.86, r * 0.86, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7b2225';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.64, r * 0.64, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8bd68';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.52, r * 0.52, 0.35, Math.PI - 0.35);
    ctx.stroke();

    // High collar & slender neck
    ctx.fillStyle = '#161826';
    ctx.fillRect(cx - 8, cy + r * 0.24, 16, 13);
    ctx.strokeStyle = '#ebc06b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + r * 0.25);
    ctx.lineTo(cx + 8, cy + r * 0.25);
    ctx.stroke();
    ctx.fillStyle = '#e5c1a0';
    ctx.fillRect(cx - 5.5, cy + r * 0.14, 11, 12);

    // Sculpted back hair + high chignon updo
    ctx.fillStyle = '#12121b';
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy - r * 0.48, r * 0.34, r * 0.22, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 1, cy - r * 0.12, r * 0.42, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gleaming silver & celadon-jade hairpin with gold tassel
    ctx.strokeStyle = '#eef4f8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.62, cy - r * 0.56);
    ctx.lineTo(cx + r * 0.56, cy - r * 0.34);
    ctx.stroke();
    ctx.fillStyle = '#92e6cb';
    ctx.beginPath();
    ctx.arc(cx + r * 0.56, cy - r * 0.34, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f6d57f';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.54, cy - r * 0.28);
    ctx.lineTo(cx + r * 0.58, cy - r * 0.04);
    ctx.stroke();

    // Soft shaded face oval
    const faceG = ctx.createLinearGradient(cx - 12, cy - 16, cx + 14, cy + 12);
    faceG.addColorStop(0, '#cfa282');
    faceG.addColorStop(0.55, '#f0d2b6');
    faceG.addColorStop(1, '#ffe7cb');
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.ellipse(cx + 1.5, cy - r * 0.06, r * 0.31, r * 0.37, 0.03, 0, Math.PI * 2);
    ctx.fill();

    // Graceful parted bangs & side locks framing her cheeks
    ctx.fillStyle = '#12121b';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.34, cy - r * 0.26);
    ctx.quadraticCurveTo(cx - r * 0.05, cy - r * 0.48, cx + r * 0.34, cy - r * 0.22);
    ctx.quadraticCurveTo(cx + r * 0.14, cy - r * 0.22, cx + r * 0.02, cy - r * 0.31);
    ctx.quadraticCurveTo(cx - r * 0.14, cy - r * 0.18, cx - r * 0.24, cy + r * 0.18);
    ctx.quadraticCurveTo(cx - r * 0.36, cy + r * 0.02, cx - r * 0.34, cy - r * 0.26);
    ctx.closePath();
    ctx.fill();
    // Delicate right side lock
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.28, cy - r * 0.24);
    ctx.quadraticCurveTo(cx + r * 0.36, cy - r * 0.02, cx + r * 0.28, cy + r * 0.16);
    ctx.quadraticCurveTo(cx + r * 0.25, cy, cx + r * 0.24, cy - r * 0.18);
    ctx.closePath();
    ctx.fill();

    // Delicate arched eyebrows
    ctx.strokeStyle = '#251719';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - r * 0.16);
    ctx.quadraticCurveTo(cx - 4, cy - r * 0.2, cx, cy - r * 0.16);
    ctx.moveTo(cx + 5, cy - r * 0.16);
    ctx.quadraticCurveTo(cx + 9, cy - r * 0.2, cx + 13, cy - r * 0.15);
    ctx.stroke();

    // Expressive almond eyes with subtle dark lash curve
    ctx.fillStyle = '#1c1419';
    ctx.beginPath();
    ctx.ellipse(cx - 3.5, cy - r * 0.08, 2.7, 1.7, -0.05, 0, Math.PI * 2);
    ctx.ellipse(cx + 8.5, cy - r * 0.08, 2.5, 1.7, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 245, 226, 0.78)';
    ctx.beginPath();
    ctx.arc(cx - 2.6, cy - r * 0.095, 0.7, 0, Math.PI * 2);
    ctx.arc(cx + 9.2, cy - r * 0.095, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Soft vermilion lips
    ctx.strokeStyle = '#ad342d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 1.5, cy + r * 0.12);
    ctx.quadraticCurveTo(cx + 2.5, cy + r * 0.15, cx + 6.5, cy + r * 0.12);
    ctx.stroke();

    // Subtle warm lantern rim light along right cheek
    ctx.strokeStyle = 'rgba(255, 224, 165, 0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx + 1.5, cy - r * 0.06, r * 0.3, -0.45, 0.78);
    ctx.stroke();
  } else if (portraitId === 'lin') {
    const bg = ctx.createRadialGradient(cx - 6, cy - 8, 6, cx, cy, r);
    bg.addColorStop(0, '#2e5558');
    bg.addColorStop(0.68, '#172930');
    bg.addColorStop(1, '#0c141a');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, size, size);

    // Mini bust of Lin Yan
    ctx.fillStyle = '#1f4952';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.84, r * 0.82, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ochre scarf
    ctx.fillStyle = '#e8b050';
    drawRoundedRect(ctx, cx - r * 0.42, cy + r * 0.24, r * 0.84, r * 0.25, 6);
    ctx.fill();
    ctx.fillStyle = '#c4812f';
    ctx.fillRect(cx - r * 0.36, cy + r * 0.44, r * 0.22, r * 0.4);

    // Neck & face
    ctx.fillStyle = '#e5c4a4';
    ctx.fillRect(cx - 5.5, cy + r * 0.14, 11, 12);
    const faceL = ctx.createLinearGradient(cx - 12, cy - 14, cx + 14, cy + 12);
    faceL.addColorStop(0, '#d2a988');
    faceL.addColorStop(0.6, '#f0d3b6');
    faceL.addColorStop(1, '#ffe8cd');
    ctx.fillStyle = faceL;
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.08, r * 0.3, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    // Full cohesive scholar hair + sweeping bangs
    ctx.fillStyle = '#14151e';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.34, cy - r * 0.04);
    ctx.quadraticCurveTo(cx - r * 0.36, cy - r * 0.48, cx, cy - r * 0.5);
    ctx.quadraticCurveTo(cx + r * 0.36, cy - r * 0.48, cx + r * 0.34, cy - r * 0.04);
    ctx.quadraticCurveTo(cx + r * 0.24, cy - r * 0.22, cx + r * 0.14, cy - r * 0.28);
    ctx.quadraticCurveTo(cx, cy - r * 0.18, cx - r * 0.18, cy - r * 0.28);
    ctx.quadraticCurveTo(cx - r * 0.28, cy - r * 0.18, cx - r * 0.34, cy - r * 0.04);
    ctx.closePath();
    ctx.fill();

    // Crisp brows & earnest eyes
    ctx.strokeStyle = '#241918';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - r * 0.16);
    ctx.lineTo(cx - 3, cy - r * 0.17);
    ctx.moveTo(cx + 3, cy - r * 0.17);
    ctx.lineTo(cx + 10, cy - r * 0.16);
    ctx.stroke();
    ctx.fillStyle = '#181418';
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - r * 0.08, 2.3, 1.7, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, cy - r * 0.08, 2.3, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#995f4a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 3.5, cy + r * 0.11);
    ctx.lineTo(cx + 3.5, cy + r * 0.11);
    ctx.stroke();

    // Brass loupe glint in lower-right corner
    ctx.fillStyle = 'rgba(182, 242, 234, 0.25)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.44, cy + r * 0.28, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f3ce78';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    // Narrator / Pawnshop Lantern Seal
    const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    bg.addColorStop(0, '#5d2b1b');
    bg.addColorStop(1, '#1a0c0b');
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, size, size);

    const lanGrad = ctx.createRadialGradient(cx, cy - 2, 2, cx, cy, 18);
    lanGrad.addColorStop(0, '#fff2c2');
    lanGrad.addColorStop(0.55, '#f2a142');
    lanGrad.addColorStop(1, '#b83820');
    ctx.fillStyle = lanGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e7bd66';
    ctx.fillRect(cx - 8, cy - 21, 16, 4);
    ctx.fillRect(cx - 7, cy + 14, 14, 4);
  }

  ctx.restore();
}
