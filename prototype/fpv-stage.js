// Cinematic V2 Volumetric First-Person Surveillance Engine for USA (1080x1920, 30fps)
// Matches Sudan V2 Film-Grade Craft: 40-layer volumetric clouds, 80-row perspective water,
// dynamic rim lighting, volumetric god-rays, specular glass reflections & multi-gauge cabins.
(function () {
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInOut = (x) => { const u = clamp01(x); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const mixc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };

  function poly(ctx, pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill();
  }

  function blob(ctx, x, y, rx, ry, col, a) {
    if (a <= 0.003 || rx <= 0.5) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / Math.max(1, rx));
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rgb(col, a)); g.addColorStop(0.55, rgb(col, a * 0.55)); g.addColorStop(1, rgb(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function glow(ctx, x, y, r, col, a) {
    if (a <= 0.003 || r <= 0.5) return;
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgb(col, a)); g.addColorStop(0.44, rgb(col, a * 0.44)); g.addColorStop(1, rgb(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function skyGrad(ctx, w, h, stops) {
    const g = ctx.createLinearGradient(0, -140, 0, h + 20);
    stops.forEach(([pos, col]) => g.addColorStop(pos, col));
    ctx.fillStyle = g; ctx.fillRect(-240, -240, w + 480, h + 280);
  }

  function litAt(x, y, lx, ly, power, radius = 980) {
    const d = Math.hypot(x - lx, (y - ly) * 1.2);
    return clamp01(power * Math.max(0, 1 - d / radius));
  }

  function drawVolumetricClouds(ctx, w, hy, t, cfg) {
    const { count = 42, topC = [34, 42, 68], botC = [156, 94, 72], rimC = [255, 212, 134],
      lx = 540, ly = hy - 140, lk = 0.65, speed = 14, dir = 1, alpha = 0.50, hazeC = [248, 196, 132], hazeA = 0.34 } = cfg || {};
    for (let i = 0; i < count; i++) {
      const s = i * 7.83 + 1.3, row = hash(s);
      const y = 185 + row * (hy - 235);
      const rx = lerp(310, 112, row) * (0.72 + 0.54 * hash(s + 3));
      const ry = lerp(58, 14, row) * (0.68 + 0.54 * hash(s + 4));
      const span = w + 700;
      const x = (((hash(s + 2) * span + dir * t * lerp(speed, speed * 0.25, row)) % span) + span) % span - 350;
      const lit = litAt(x, y, lx, ly, lk, 860);
      const base = mixc(topC, botC, Math.pow(row, 1.38));
      blob(ctx, x, y, rx, ry, mixc(base, rimC, lit * 0.78), alpha * lerp(0.75, 1.05, row));
      blob(ctx, x, y + ry * 0.42, rx * 0.82, ry * 0.38, rimC, 0.12 + 0.42 * lit);
    }
    const hz = ctx.createLinearGradient(0, hy - 160, 0, hy + 10);
    hz.addColorStop(0, rgb(hazeC, 0)); hz.addColorStop(1, rgb(hazeC, hazeA));
    ctx.fillStyle = hz; ctx.fillRect(-260, hy - 160, w + 520, 175);
  }

  function drawCinematicWater(ctx, w, hy, botY, t, cfg) {
    const { topC = [180, 148, 128], midC = [28, 92, 114], botC = [10, 36, 52],
      sunX = 540, sunCol = [255, 238, 168], sunK = 0.72, rippleC = [92, 168, 186], rows = 76 } = cfg || {};
    const wg = ctx.createLinearGradient(0, hy, 0, botY);
    wg.addColorStop(0.0, rgb(topC)); wg.addColorStop(0.22, rgb(mixc(topC, midC, 0.55)));
    wg.addColorStop(0.55, rgb(midC)); wg.addColorStop(1.0, rgb(botC));
    ctx.fillStyle = wg; ctx.fillRect(-260, hy, w + 520, botY - hy + 160);
    if (sunK > 0.02) {
      ctx.save(); ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(sunX, hy + 14, 12, sunX, hy + 120, 440);
      sg.addColorStop(0, rgb(sunCol, 0.55 * sunK)); sg.addColorStop(0.5, rgb(sunCol, 0.24 * sunK)); sg.addColorStop(1, rgb(sunCol, 0));
      ctx.fillStyle = sg; ctx.fillRect(-160, hy, w + 320, 520); ctx.restore();
    }
    const spanY = botY - hy;
    for (let j = 0; j < rows; j++) {
      const d = j / rows, y = hy + 6 + d * d * spanY;
      const n = Math.floor(10 + d * 12);
      for (let i = 0; i < n; i++) {
        const s = j * 31 + i * 7.3;
        const len = 14 + d * 115 * (0.4 + hash(s));
        const x = ((hash(s + 1) * (w + 480) + Math.sin(t * 1.25 + s) * 16 * d + t * 9) % (w + 480)) - 240;
        const hit = Math.exp(-Math.pow((x + len * 0.5 - sunX) / (56 + d * 210), 2)) * sunK;
        const col = mixc(rippleC, sunCol, clamp01(hit * 1.2 + (1 - d) * 0.25));
        const a = (0.14 + 0.22 * (1 - d) + 0.62 * hit) * (0.58 + 0.42 * Math.sin(t * 2.8 + s));
        ctx.fillStyle = rgb(col, a); ctx.fillRect(x, y, len, 1.3 + d * 2.8);
      }
    }
  }

  function drawGodRays(ctx, ox, oy, count, len, col, alpha, t) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < count; i++) {
      const ang = -0.35 + (i / Math.max(1, count - 1)) * 2.15 + Math.sin(t * 0.6 + i) * 0.03;
      const w0 = 18 + hash(i * 5.3) * 28, w1 = 95 + hash(i * 9.1) * 130;
      const ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const g = ctx.createLinearGradient(ox, oy, ex, ey);
      g.addColorStop(0, rgb(col, alpha * (0.55 + 0.45 * hash(i * 3.1))));
      g.addColorStop(0.65, rgb(col, alpha * 0.22)); g.addColorStop(1, rgb(col, 0));
      ctx.fillStyle = g;
      poly(ctx, [[ox - nx * w0, oy - ny * w0], [ox + nx * w0, oy + ny * w0], [ex + nx * w1, ey + ny * w1], [ex - nx * w1, ey - ny * w1]]);
    }
    ctx.restore();
  }

  function drawMountainRange(ctx, w, hy, cfg) {
    const { amp = 140, freq = 0.0045, phase = 0.8, baseC = [48, 42, 62], rimC = [255, 206, 134], rimA = 0.35, snow = false } = cfg || {};
    ctx.fillStyle = rgb(baseC, 0.96);
    ctx.beginPath(); ctx.moveTo(-260, hy + 18);
    const pts = [];
    for (let x = -260; x <= w + 260; x += 20) {
      const m = Math.abs(Math.sin(x * freq + phase) * 0.62 + Math.cos(x * freq * 2.4 + phase * 1.7) * 0.28 + Math.sin(x * freq * 5.1) * 0.12);
      const y = hy - 14 - m * amp;
      pts.push([x, y]); ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 260, hy + 18); ctx.closePath(); ctx.fill();
    if (snow) {
      ctx.fillStyle = rgb(mixc([215, 232, 246], rimC, rimA * 0.7), 0.86);
      for (let i = 2; i < pts.length - 2; i += 4) {
        const [px, py] = pts[i];
        if (hy - py > amp * 0.56) {
          poly(ctx, [[px, py], [px - 34, py + 42], [px - 6, py + 32], [px + 28, py + 46]]);
        }
      }
    }
    ctx.strokeStyle = rgb(rimC, rimA); ctx.lineWidth = 2.6;
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  }

  function drawDetailedSkyline(ctx, hy, bldgs, lx, ly, rimCol, rimK, winWarm = true) {
    bldgs.forEach(([bx, bw, bh, spire], idx) => {
      const top = hy - bh;
      const lit = litAt(bx + bw * 0.5, top + bh * 0.4, lx, ly, rimK, 920);
      const wall = mixc([18, 24, 38], rimCol, 0.08 + lit * 0.38);
      ctx.fillStyle = rgb(wall, 0.98);
      ctx.fillRect(bx, top, bw, bh + 6);
      // Lit edge rim facing light source
      ctx.fillStyle = rgb(rimCol, 0.22 + 0.68 * lit);
      ctx.fillRect(bx + bw * 0.5 < lx ? bx + bw - 3.5 : bx, top, 3.5, bh);
      ctx.fillRect(bx, top, bw, 2.5);
      if (spire) {
        ctx.fillStyle = rgb(mixc([34, 42, 60], rimCol, 0.4 + lit * 0.5));
        ctx.fillRect(bx + bw * 0.5 - 2, top - spire, 4, spire);
        glow(ctx, bx + bw * 0.5, top - spire, 18, [255, 70, 60], 0.72);
      }
      for (let wy = top + 14; wy < hy - 14; wy += 16) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
          const h = hash(bx * 2.7 + wx * 4.1 + wy * 1.9 + idx);
          if (h < 0.42) continue;
          ctx.fillStyle = h > 0.84 ? "rgba(148,218,255,0.78)" : (winWarm ? "rgba(255,222,146,0.82)" : "rgba(218,236,252,0.72)");
          ctx.fillRect(wx, wy, 7, 9);
        }
      }
    });
  }

  function drawPerspectiveHighway(ctx, w, hy, botY, t, cfg) {
    const { speed = 0.78, roadTopW = 130, roadBotW = 860, groundC = [28, 22, 20], asphaltC = [24, 26, 32],
      wet = false, neonA = [255, 196, 86], neonB = [56, 189, 248], lanes = 3, traffic = false } = cfg || {};
    const gg = ctx.createLinearGradient(0, hy, 0, botY);
    gg.addColorStop(0, rgb(mixc(groundC, [90, 62, 46], 0.25))); gg.addColorStop(1, rgb(groundC.map((v) => v * 0.45)));
    ctx.fillStyle = gg; ctx.fillRect(-200, hy, w + 400, botY - hy + 80);
    const rx0 = w * 0.5 - roadTopW * 0.5, rx1 = w * 0.5 + roadTopW * 0.5;
    const bx0 = w * 0.5 - roadBotW * 0.5, bx1 = w * 0.5 + roadBotW * 0.5;
    const ag = ctx.createLinearGradient(0, hy, 0, botY);
    ag.addColorStop(0, rgb(asphaltC.map((v) => v * 1.25))); ag.addColorStop(1, rgb(asphaltC.map((v) => v * 0.55)));
    ctx.fillStyle = ag; poly(ctx, [[rx0, hy], [rx1, hy], [bx1, botY], [bx0, botY]]);
    if (wet) {
      for (let i = 0; i < 16; i++) {
        const u = (i + 0.5) / 16, y = hy + (botY - hy) * (0.18 + 0.72 * hash(i * 4.7));
        const x = lerp(bx0 + 60, bx1 - 60, u);
        blob(ctx, x, y, 22, 108, i % 2 ? neonA : neonB, 0.20);
      }
    }
    ctx.strokeStyle = "rgba(247,243,232,0.78)"; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(rx0 + 6, hy); ctx.lineTo(bx0 + 18, botY); ctx.moveTo(rx1 - 6, hy); ctx.lineTo(bx1 - 18, botY); ctx.stroke();
    for (let l = 1; l < lanes; l++) {
      const f = l / lanes;
      for (let i = 0; i < 7; i++) {
        const p = ((i / 7) + t * speed) % 1;
        const p2 = Math.min(1, p + 0.065);
        const y1 = hy + p * p * (botY - hy), y2 = hy + p2 * p2 * (botY - hy);
        const x1 = lerp(lerp(rx0, rx1, f), lerp(bx0, bx1, f), p * p);
        const x2 = lerp(lerp(rx0, rx1, f), lerp(bx0, bx1, f), p2 * p2);
        ctx.strokeStyle = l === 1 && lanes === 2 ? "#facc15" : "rgba(255,244,205,0.88)";
        ctx.lineWidth = 2.5 + p * 8;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }
    if (traffic) {
      for (let i = 0; i < 18; i++) {
        const lane = i % 4, depth = 0.08 + ((hash(i * 9.3) + (lane < 2 ? t * 0.08 : -t * 0.06)) % 0.85 + 0.85) % 0.85;
        const d2 = depth * depth, y = hy + d2 * (botY - hy - 60);
        const f = 0.14 + lane * 0.24;
        const x = lerp(lerp(rx0, rx1, f), lerp(bx0, bx1, f), d2);
        const cw = 18 + d2 * 96, ch = 10 + d2 * 44;
        ctx.fillStyle = "#0e131e"; ctx.fillRect(x - cw * 0.5, y - ch, cw, ch);
        const isTail = lane < 2;
        const c = isTail ? [255, 58, 48] : [255, 242, 198];
        glow(ctx, x - cw * 0.32, y - ch * 0.35, 16 + d2 * 42, c, 0.78);
        glow(ctx, x + cw * 0.32, y - ch * 0.35, 16 + d2 * 42, c, 0.78);
      }
    }
  }

  function drawRain(ctx, w, h, t, count = 150, slant = -18, col = "rgba(195,224,252,0.44)") {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 0; i < count; i++) {
      const rx = (((hash(i * 13.7) * (w + 260) + t * slant * 24) % (w + 260)) + w + 260) % (w + 260) - 130;
      const ry = ((hash(i * 29.3) * h + t * (980 + hash(i) * 460)) % (h + 80)) - 40;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + slant, ry + 26 + hash(i * 7.1) * 32); ctx.stroke();
    }
    ctx.restore();
  }

  function drawLightning(ctx, x0, y0, x1, y1, seed, alpha = 0.92, col = [165, 215, 255]) {
    if (alpha <= 0.02) return;
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const pts = [[x0, y0]];
    for (let i = 1; i < 9; i++) {
      const k = i / 9;
      pts.push([lerp(x0, x1, k) + (hash(seed + i * 17.3) - 0.5) * 96, lerp(y0, y1, k)]);
    }
    pts.push([x1, y1]);
    [[18, rgb(col, alpha * 0.34)], [6, rgb(mixc(col, [255, 255, 255], 0.5), alpha)], [2.2, "#ffffff"]].forEach(([lw, st]) => {
      ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawSmokeColumn(ctx, cx, cy, t, scale = 1.0, dark = true, lit = 0) {
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const age = ((t * 0.38 + i * 0.058) % 1.0);
      const sx = cx + Math.sin(i * 2.1 + t * 1.4) * 30 * scale + age * 72 * scale;
      const sy = cy - age * 390 * scale;
      const sr = (30 + age * 105) * scale;
      const a = Math.sin(age * Math.PI) * (dark ? 0.68 : 0.42);
      const c = dark ? mixc([24, 22, 28], [248, 114, 42], lit * (1 - age) * 0.88) : [218, 228, 240];
      blob(ctx, sx, sy, sr, sr * 0.86, c, a);
    }
    ctx.restore();
  }

  function drawFireball(ctx, cx, cy, r, intensity = 1.0) {
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r);
    g.addColorStop(0.0, `rgba(255,253,238,${(0.99 * intensity).toFixed(2)})`);
    g.addColorStop(0.24, `rgba(255,178,56,${(0.92 * intensity).toFixed(2)})`);
    g.addColorStop(0.56, `rgba(232,68,22,${(0.58 * intensity).toFixed(2)})`);
    g.addColorStop(1.0, "rgba(150,15,8,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPineTree(ctx, x, y, s, col = "#142c22", rimCol = null) {
    ctx.save(); ctx.fillStyle = col;
    for (let i = 0; i < 4; i++) {
      const tw = (54 - i * 10) * s, ty = y - (24 + i * 32) * s, th = 46 * s;
      poly(ctx, [[x, ty - th], [x - tw, ty], [x + tw, ty]]);
      if (rimCol) {
        ctx.fillStyle = rimCol;
        poly(ctx, [[x, ty - th], [x + tw * 0.25, ty], [x + tw, ty]]);
        ctx.fillStyle = col;
      }
    }
    ctx.fillStyle = "#2b1c12"; ctx.fillRect(x - 5 * s, y - 24 * s, 10 * s, 26 * s);
    ctx.restore();
  }

  function drawPalmTree(ctx, x, y, s, sway = 0, col = "#14201e", rimCol = null) {
    ctx.save();
    const tx = x + sway * 26 * s, ty = y - 210 * s;
    ctx.strokeStyle = col; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 11 * s, y - 105 * s, tx, ty); ctx.stroke();
    if (rimCol) {
      ctx.strokeStyle = rimCol; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(x + 4 * s, y); ctx.quadraticCurveTo(x + sway * 11 * s + 4 * s, y - 105 * s, tx + 3 * s, ty); ctx.stroke();
    }
    for (let i = -4; i <= 4; i++) {
      const ang = -Math.PI * 0.5 + i * 0.34 + sway * 0.14;
      ctx.strokeStyle = col; ctx.lineWidth = 6 * s;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(ang) * 58 * s, ty + Math.sin(ang) * 44 * s - 12 * s,
        tx + Math.cos(ang) * 108 * s, ty + Math.sin(ang) * 66 * s + 22 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCoffeeMug(ctx, x, y, t, col = "#b22234") {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(0,0,0,0.52)"; ctx.beginPath(); ctx.ellipse(0, 6, 48, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(34, -46, 22, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
    const g = ctx.createLinearGradient(-34, 0, 34, 0);
    g.addColorStop(0, col); g.addColorStop(0.45, "#fff8eb"); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.fillRect(-34, -92, 68, 92);
    ctx.fillStyle = "#3a1e10"; ctx.beginPath(); ctx.ellipse(0, -92, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const ph = t * 1.6 + i * 1.7;
      ctx.strokeStyle = `rgba(255,250,240,${(0.24 + 0.15 * Math.sin(ph)).toFixed(2)})`;
      ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(-12 + i * 12, -104);
      ctx.bezierCurveTo(-24 + i * 12 + Math.sin(ph) * 15, -150, 4 + i * 12 + Math.cos(ph) * 15, -196, -8 + i * 12, -242);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTargetBox(ctx, cx, cy, sz, label, col = "#f3cf7a", pulse = 1.0) {
    const hs = sz * 0.5, k = sz * 0.24;
    ctx.save();
    ctx.strokeStyle = col; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.72 + 0.28 * pulse;
    const corner = (x, y, dx, dy) => {
      ctx.beginPath(); ctx.moveTo(x, y + dy * k); ctx.lineTo(x, y); ctx.lineTo(x + dx * k, y); ctx.stroke();
    };
    corner(cx - hs, cy - hs, 1, 1); corner(cx + hs, cy - hs, -1, 1);
    corner(cx - hs, cy + hs, 1, -1); corner(cx + hs, cy + hs, -1, -1);
    if (label) {
      ctx.font = "bold 22px 'Microsoft YaHei', 'Noto Sans CJK SC', Consolas, monospace";
      const tw = ctx.measureText(label).width;
      const lx = Math.max(76, Math.min(1080 - tw - 84, cx - tw * 0.5));
      const ly = cy - hs - 14;
      ctx.fillStyle = "rgba(8,14,26,0.88)"; ctx.fillRect(lx - 10, ly - 25, tw + 20, 34);
      ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.strokeRect(lx - 10, ly - 25, tw + 20, 34);
      ctx.fillStyle = "#f7f3e8"; ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }

  function drawGlassEffects(ctx, w, topH, sillY, t, cfg) {
    const { sheenCol = [255, 240, 200], sheenA = 0.08, drops = 0, crack = false } = cfg || {};
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const g = ctx.createLinearGradient(80, topH, w - 80, sillY);
    g.addColorStop(0.0, rgb(sheenCol, sheenA)); g.addColorStop(0.28, rgb(sheenCol, 0));
    g.addColorStop(0.62, rgb(sheenCol, sheenA * 0.65)); g.addColorStop(1.0, rgb(sheenCol, 0));
    ctx.fillStyle = g; ctx.fillRect(64, topH, w - 128, sillY - topH);
    ctx.restore();
    if (drops > 0) {
      for (let i = 0; i < drops; i++) {
        const dx = 82 + hash(i * 19.3) * (w - 164);
        const dy = topH + ((hash(i * 37.1) * (sillY - topH) + t * (28 + hash(i) * 44)) % (sillY - topH));
        const dr = 2.2 + hash(i * 5.7) * 3.8;
        ctx.fillStyle = "rgba(210,235,255,0.34)"; ctx.beginPath(); ctx.ellipse(dx, dy, dr, dr * 1.45, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.68)"; ctx.fillRect(dx - dr * 0.4, dy - dr * 0.5, 1.8, 1.8);
      }
    }
    if (crack) {
      const cx = 865, cy = 445;
      ctx.save(); ctx.strokeStyle = "rgba(255,244,230,0.44)"; ctx.lineWidth = 1.6;
      for (let k = 0; k < 11; k++) {
        const a = (k / 11) * Math.PI * 2 + 0.25, len = 68 + hash(k * 7) * 145;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * len * 0.52, cy + Math.sin(a) * len * 0.52);
        ctx.lineTo(cx + Math.cos(a + 0.14) * len, cy + Math.sin(a + 0.14) * len); ctx.stroke();
      }
      [26, 54, 88].forEach((r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.restore();
    }
  }

  function drawCinematicGlassFrame(ctx, w, h, t, cfg) {
    const { topH = 180, sillY = 1355, frameC = "#111827", accent = "#f3cf7a", mullions = true,
      leftTitle = "", leftVal = "", rightTitle = "", rightVal = "", alert = 0, drops = 0, crack = false, sheenCol = [255, 240, 200] } = cfg || {};
    drawGlassEffects(ctx, w, topH, sillY, t, { sheenCol, sheenA: 0.085, drops, crack });
    ctx.save();
    ctx.fillStyle = frameC;
    ctx.fillRect(-60, -60, w + 120, topH + 60);
    ctx.fillRect(-60, topH, 124, sillY - topH);
    ctx.fillRect(w - 64, topH, 124, sillY - topH);
    if (mullions) {
      [348, 728].forEach((mx) => {
        const mg = ctx.createLinearGradient(mx - 14, 0, mx + 14, 0);
        mg.addColorStop(0, "#090d16"); mg.addColorStop(0.5, "#263248"); mg.addColorStop(1, "#090d16");
        ctx.fillStyle = mg; ctx.fillRect(mx - 13, topH, 26, sillY - topH);
      });
    }
    const dg = ctx.createLinearGradient(0, sillY, 0, h);
    dg.addColorStop(0, "#1e2738"); dg.addColorStop(0.12, "#111724"); dg.addColorStop(1, "#05080f");
    ctx.fillStyle = dg; ctx.fillRect(-60, sillY, w + 120, h - sillY + 80);
    ctx.fillStyle = "rgba(243,207,122,0.34)"; ctx.fillRect(64, sillY, w - 128, 3);
    if (leftTitle) {
      const box = (bx, bw, ttl, val, isRight) => {
        ctx.fillStyle = alert > 0.25 ? "rgba(56,12,18,0.92)" : "rgba(10,18,34,0.92)";
        ctx.fillRect(bx, sillY + 30, bw, 152);
        ctx.strokeStyle = alert > 0.25 ? "#ef4444" : accent; ctx.lineWidth = 2.2;
        ctx.strokeRect(bx, sillY + 30, bw, 152);
        ctx.fillStyle = alert > 0.25 ? "#ff8a80" : accent;
        ctx.font = "bold 18px Consolas, monospace"; ctx.fillText(ttl, bx + 20, sillY + 66);
        ctx.fillStyle = "#f7f3e8"; ctx.font = "bold 30px Consolas, monospace"; ctx.fillText(val, bx + 20, sillY + 114);
        if (!isRight) {
          for (let b = 0; b < 10; b++) {
            const on = b < (alert > 0.2 ? 9 : 6);
            ctx.fillStyle = on ? (alert > 0.2 ? "#ef4444" : accent) : "rgba(255,255,255,0.12)";
            ctx.fillRect(bx + 20 + b * 24, sillY + 138, 18, 22);
          }
        } else {
          const rcx = bx + bw - 68, rcy = sillY + 112;
          ctx.strokeStyle = alert > 0.25 ? "rgba(239,68,68,0.65)" : "rgba(56,189,248,0.65)"; ctx.lineWidth = 1.6;
          [20, 38].forEach((r) => { ctx.beginPath(); ctx.arc(rcx, rcy, r, 0, Math.PI * 2); ctx.stroke(); });
          const ang = t * 2.8;
          ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.lineTo(rcx + Math.cos(ang) * 38, rcy + Math.sin(ang) * 38); ctx.stroke();
        }
      };
      box(78, 430, leftTitle, leftVal, false);
      if (rightTitle) box(536, 466, rightTitle, rightVal, true);
    }
    ctx.restore();
  }

  function drawCinematicVehicleCab(ctx, w, h, t, ox, oy, cfg) {
    const { status = "USA // PATROL", speed = "65 MPH", sub = "INTERSTATE", accent = "#f3cf7a", alert = 0, hoodC = [28, 36, 52], drops = 0 } = cfg || {};
    ctx.save(); ctx.translate(ox, oy);
    drawGlassEffects(ctx, w, 200, 1320, t, { sheenCol: [255, 238, 196], sheenA: 0.075, drops });
    // Glossy car hood curving at bottom of windshield
    const hg = ctx.createLinearGradient(0, 1225, 0, 1345);
    hg.addColorStop(0, rgb(mixc(hoodC, [220, 195, 165], 0.24))); hg.addColorStop(1, rgb(hoodC));
    ctx.fillStyle = hg; poly(ctx, [[125, 1335], [210, 1240], [870, 1240], [955, 1335]]);
    ctx.strokeStyle = "rgba(255,244,220,0.28)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(210, 1240); ctx.lineTo(870, 1240); ctx.stroke();
    // Cabin A-pillars, roof liner, rearview mirror & tactile multi-screen dashboard
    ctx.fillStyle = "#0a0e18";
    poly(ctx, [[-80, -80], [w + 80, -80], [w + 80, 220], [w / 2, 196], [-80, 220]]);
    poly(ctx, [[-80, 206], [82, 206], [122, 1340], [-80, 1340]]);
    poly(ctx, [[w - 82, 206], [w + 80, 206], [w + 80, 1340], [w - 122, 1340]]);
    ctx.fillStyle = "#121724"; ctx.fillRect(462, 198, 156, 46);
    ctx.strokeStyle = "rgba(243,207,122,0.34)"; ctx.lineWidth = 2; ctx.strokeRect(466, 202, 148, 38);
    const dg = ctx.createLinearGradient(0, 1328, 0, h);
    dg.addColorStop(0, "#1f2738"); dg.addColorStop(0.14, "#101624"); dg.addColorStop(1, "#05070e");
    ctx.fillStyle = dg; ctx.fillRect(-80, 1328, w + 160, h - 1328 + 80);
    ctx.strokeStyle = "#263044"; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.arc(300, 1590, 192, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    // Center tactical GPS & radar bay
    ctx.fillStyle = alert > 0.25 ? "rgba(58,12,18,0.95)" : "rgba(10,20,38,0.95)";
    ctx.fillRect(528, 1384, 444, 178);
    ctx.strokeStyle = alert > 0.25 ? "#ef4444" : accent; ctx.lineWidth = 2.4;
    ctx.strokeRect(528, 1384, 444, 178);
    ctx.fillStyle = alert > 0.25 ? "#ff8a80" : accent;
    ctx.font = "bold 19px Consolas, monospace"; ctx.fillText(status, 550, 1424);
    ctx.fillStyle = "#f7f3e8"; ctx.font = "bold 34px Consolas, monospace"; ctx.fillText(speed, 550, 1478);
    ctx.fillStyle = "#93c5fd"; ctx.font = "bold 17px Consolas, monospace"; ctx.fillText(sub, 550, 1516);
    const rcx = 905, rcy = 1474;
    ctx.strokeStyle = alert > 0.25 ? "rgba(239,68,68,0.65)" : "rgba(56,189,248,0.65)"; ctx.lineWidth = 1.6;
    [22, 42].forEach((r) => { ctx.beginPath(); ctx.arc(rcx, rcy, r, 0, Math.PI * 2); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(rcx, rcy); ctx.lineTo(rcx + Math.cos(t * 3) * 42, rcy + Math.sin(t * 3) * 42); ctx.stroke();
    ctx.restore();
  }

  function drawMonitorGrain(ctx, w, h, t) {
    ctx.save();
    const barY = ((t * 260) % (h + 180)) - 90;
    const bg = ctx.createLinearGradient(0, barY - 50, 0, barY + 50);
    bg.addColorStop(0, "rgba(255,255,255,0)"); bg.addColorStop(0.5, "rgba(247,243,232,0.05)"); bg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = bg; ctx.fillRect(0, barY - 50, w, 100);
    ctx.restore();
  }

  window.FPV_GFX = {
    clamp01, lerp, easeOut, easeInOut, mixc, rgb, hash, poly, blob, glow, skyGrad, litAt,
    drawVolumetricClouds, drawCinematicWater, drawGodRays, drawMountainRange, drawDetailedSkyline,
    drawPerspectiveHighway, drawRain, drawLightning, drawSmokeColumn, drawFireball,
    drawPineTree, drawPalmTree, drawCoffeeMug, drawTargetBox, drawCinematicGlassFrame, drawCinematicVehicleCab,
  };
  window.FPV_SCENES = {};
  window.renderFpvFrame = function (card, fpvT) {
    const canvas = document.getElementById("fpvCanvas");
    if (!canvas || !card) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const fn = window.FPV_SCENES && window.FPV_SCENES[card.fpv_mode];
    if (fn) fn(ctx, w, h, Math.max(0, fpvT), window.FPV_GFX);
    drawMonitorGrain(ctx, w, h, Math.max(0, fpvT));
  };
})();
