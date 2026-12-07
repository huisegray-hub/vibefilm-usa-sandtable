// FPV V2 02: California — LA Highway 101 Wildfire Ridge, Chopper & Palm Silhouettes (Tier T3)
(function () {
  window.FPV_SCENES["california_wildfire"] = function (ctx, w, h, t, G) {
    const HY = 945;
    const ox = Math.sin(t * 2.8) * 3.2, oy = Math.cos(t * 3.8) * 2.4;
    const flare = 0.72 + 0.28 * Math.sin(t * 6.5);
    G.skyGrad(ctx, w, HY, [[0, "#14080c"], [0.30, "#4a1714"], [0.62, "#a83818"], [0.86, "#e56d24"], [1, "#fcb152"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 46, topC: [48, 18, 20], botC: [176, 62, 26], rimC: [255, 168, 72],
      lx: 650, ly: 660, lk: 0.92 * flare, speed: 28, dir: -1, alpha: 0.56, hazeC: [255, 128, 48], hazeA: 0.42,
    });
    // Smoke-choked molten crimson California sun
    G.glow(ctx, 640, 520, 480, [255, 118, 38], 0.64);
    ctx.fillStyle = "#ffe09c"; ctx.beginPath(); ctx.arc(640, 520, 58, 0, Math.PI * 2); ctx.fill();

    // Twin layered Santa Monica / Hollywood Hills ridges with blazing fireline
    G.drawMountainRange(ctx, w, HY, { amp: 230, freq: 0.0042, phase: 1.4, baseC: [44, 18, 16], rimC: [255, 138, 52], rimA: 0.72 });
    G.drawMountainRange(ctx, w, HY + 12, { amp: 145, freq: 0.0068, phase: 2.9, baseC: [28, 12, 12], rimC: [255, 98, 34], rimA: 0.85 });
    for (let i = 0; i < 12; i++) {
      const fx = 420 + i * 56, fy = HY - 148 - Math.sin(i * 0.85) * 44;
      G.glow(ctx, fx, fy, 95 + Math.sin(t * 9 + i) * 24, [255, 96, 26], 0.78);
      if (i % 3 === 0) G.drawFireball(ctx, fx, fy + 10, 44 + Math.sin(t * 11 + i) * 12, 0.78);
    }
    G.drawSmokeColumn(ctx, 610, HY - 120, t, 1.55, true, 0.92);
    G.drawSmokeColumn(ctx, 825, HY - 105, t + 1.1, 1.35, true, 0.84);

    // LAFD Firefighting Helicopter sweeping across smoke canyon with retardant spray
    const hx = 920 - ((t * 165) % 860), hy = 450 + Math.sin(t * 3.1) * 14;
    for (let k = 0; k < 14; k++) {
      const rx = hx + 20 + k * 14, ry = hy + 26 + k * 15;
      G.blob(ctx, rx, ry, 20 + k * 4.5, 12 + k * 2, [235, 92, 68], 0.34 * (1 - k / 15));
    }
    ctx.fillStyle = "#180c0b"; ctx.fillRect(hx - 36, hy - 11, 72, 22); ctx.fillRect(hx + 36, hy - 4, 46, 7);
    const rot = Math.abs(Math.sin(t * 48)) * 84;
    ctx.strokeStyle = "rgba(255,226,180,0.88)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx - rot, hy - 19); ctx.lineTo(hx + rot, hy - 19); ctx.stroke();
    G.glow(ctx, hx - 28, hy, 48, [255, 86, 52], 0.88);

    // Backlit California Palm Trees swaying in Santa Ana winds
    const sway = 0.45 + Math.sin(t * 3.8) * 0.45;
    [[118, HY + 45, 1.48], [218, HY + 18, 1.12], [875, HY + 22, 1.32], [968, HY + 55, 1.52]].forEach(([px, py, ps]) => {
      G.drawPalmTree(ctx, px, py, ps, sway, "#190c0a", "rgba(255,152,66,0.65)");
    });

    // Highway US-101 with red brake lights & wind-whipped burning embers
    G.drawPerspectiveHighway(ctx, w, HY, 1345, t, {
      speed: 0.55, roadTopW: 145, roadBotW: 890, groundC: [36, 18, 14], asphaltC: [24, 18, 18],
      wet: false, lanes: 4, traffic: true,
    });
    for (let i = 0; i < 55; i++) {
      const ex = (G.hash(i * 19.3) * w + t * (120 + G.hash(i) * 90)) % w;
      const ey = (G.hash(i * 31.7) * 1200 + t * 165) % 1200;
      ctx.fillStyle = "rgba(255,178,72,0.88)"; ctx.fillRect(ex, ey, 4.5, 4.5);
      if (i % 7 === 0) G.glow(ctx, ex, ey, 16, [255, 120, 40], 0.55);
    }

    G.drawTargetBox(ctx, 645, 595, 220, "LA WILDFIRE · AQI RED", "#f97316", 0.5 + 0.5 * Math.sin(t * 8));
    G.drawCinematicVehicleCab(ctx, w, h, t, ox, oy, {
      status: "US-101 // WILDFIRE", speed: "AQI 218 · EVAC", sub: "SANTA ANA WIND 48KT",
      accent: "#f97316", alert: 0.72, hoodC: [56, 26, 22], drops: 0,
    });
  };
})();
