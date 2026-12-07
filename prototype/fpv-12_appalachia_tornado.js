// FPV V2 12: Appalachia & Tornado Alley — Supercell EF-4 Tornado Funnel & Storm-Chaser SUV (Tier T4)
(function () {
  window.FPV_SCENES["appalachia_tornado"] = function (ctx, w, h, t, G) {
    const HY = 935;
    const boltA = (t % 1.18) < 0.20 ? 1 - (t % 1.18) / 0.20 : 0;
    const sh = 3.5 + boltA * 7.5;
    const ox = Math.sin(t * 32) * sh, oy = Math.cos(t * 38) * sh * 0.8;
    const fx = 555 + Math.sin(t * 2.5) * 28;

    G.skyGrad(ctx, w, HY, [
      [0, "#080a16"], [0.30, "#1c1a32"], [0.62, "#2f3e42"], [0.88, "#476058"], [1, "#6c8474"],
    ]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 48, topC: [22, 26, 42], botC: [56, 74, 68], rimC: [212, 132, 255],
      lx: fx - 120, ly: 520, lk: 0.28 + boltA * 0.95, speed: 46, dir: -1, alpha: 0.64, hazeC: [112, 138, 128], hazeA: 0.36,
    });

    // Colossal Swirling EF-4 Tornado Funnel Descending from Supercell Mesocyclone
    for (let k = 0; k < 32; k++) {
      const u = k / 31;
      const ty = 415 + u * (HY - 405);
      const rw = 185 * Math.pow(1 - u, 1.42) + 28;
      const sx = fx + Math.sin(u * 5.6 + t * 6.0) * (28 * u);
      const col = G.mixc([34, 42, 50], [136, 94, 162], boltA * 0.65);
      G.blob(ctx, sx, ty, rw, 28, col, 0.78);
      if (k % 3 === 0) G.blob(ctx, sx - rw * 0.35, ty, rw * 0.45, 16, [188, 152, 218], 0.16 + boltA * 0.28);
    }
    // Violent Dark Ground Debris Skirt
    G.blob(ctx, fx, HY - 8, 245, 76, [38, 32, 28], 0.88);
    if (boltA > 0.04) {
      G.glow(ctx, fx - 140, 520, 560, [216, 128, 255], boltA * 0.82);
      G.drawLightning(ctx, fx - 195, 245, fx - 85, HY - 10, Math.floor(t * 3), boltA, [216, 140, 255]);
    }

    // Appalachian Mountain Ridge + Abandoned Rust Coal Tipple Tower Silhouette
    G.drawMountainRange(ctx, w, HY + 6, { amp: 155, freq: 0.0054, phase: 1.8, baseC: [22, 26, 30], rimC: [195, 148, 232], rimA: 0.25 + boltA * 0.55 });
    ctx.fillStyle = "#12151b";
    ctx.fillRect(138, 695, 92, 248); ctx.fillRect(118, 665, 132, 36);
    ctx.strokeStyle = "#1c202a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(184, 665); ctx.lineTo(310, HY); ctx.stroke();

    // Storm-Swept Valley Highway + Whipping Debris Vortex & Rain
    G.drawPerspectiveHighway(ctx, w, HY, 1345, t, {
      speed: 0.45, roadTopW: 132, roadBotW: 880, groundC: [28, 32, 28], asphaltC: [22, 26, 32],
      wet: true, neonA: [216, 112, 255], neonB: [239, 68, 68], lanes: 2, traffic: false,
    });
    for (let i = 0; i < 60; i++) {
      const ang = t * 7.2 + i * 1.6, rad = 42 + G.hash(i * 13) * 210;
      const dx = fx + Math.cos(ang) * rad, dy = HY - 18 - G.hash(i * 7) * 370;
      ctx.fillStyle = "rgba(28,22,20,0.88)"; ctx.fillRect(dx, dy, 9, 5);
    }
    G.drawRain(ctx, w, 1345, t, 185, -38, "rgba(195,214,240,0.48)");

    G.drawTargetBox(ctx, fx, 680, 235, "TORNADO ALLEY · EF-4", "#d946ef", 0.5 + 0.5 * Math.sin(t * 9));
    G.drawCinematicVehicleCab(ctx, w, h, t, ox, oy, {
      status: "NWS // EF-4 TORNADO", speed: "TAKE COVER · 165 MPH", sub: "I-40 · DOPPLER HOOK",
      accent: "#d946ef", alert: 0.85, hoodC: [36, 32, 46], drops: 48,
    });
  };
})();
