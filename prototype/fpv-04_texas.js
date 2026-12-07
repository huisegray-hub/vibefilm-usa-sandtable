// FPV V2 04: Texas — Lone Star Sunset Highway, Oil Pumpjacks, Wind Turbines & ERCOT Grid (Tier T2)
(function () {
  window.FPV_SCENES["texas_highway"] = function (ctx, w, h, t, G) {
    const HY = 905;
    const ox = Math.sin(t * 2.5) * 2.6, oy = Math.cos(t * 3.5) * 2.0;
    const spark = (t % 0.95) < 0.14 ? 1 - (t % 0.95) / 0.14 : 0;

    G.skyGrad(ctx, w, HY, [[0, "#14102a"], [0.32, "#4f1e36"], [0.64, "#bc4926"], [0.88, "#ee9232"], [1, "#ffe086"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 42, topC: [56, 28, 48], botC: [188, 82, 42], rimC: [255, 214, 118],
      lx: 540, ly: HY - 40, lk: 0.90, speed: 15, alpha: 0.50, hazeC: [255, 178, 84], hazeA: 0.42,
    });
    G.glow(ctx, 540, HY - 36, 580, [255, 178, 66], 0.65);
    ctx.fillStyle = "#fff4c8"; ctx.beginPath(); ctx.arc(540, HY - 38, 72, 0, Math.PI * 2); ctx.fill();
    G.drawGodRays(ctx, 540, HY - 38, 7, 760, [255, 212, 118], 0.18, t);

    // West Texas flat-top mesas & desert rim
    G.drawMountainRange(ctx, w, HY + 4, { amp: 96, freq: 0.0052, phase: 1.9, baseC: [48, 22, 22], rimC: [255, 178, 88], rimA: 0.62 });

    // Nodding Oil Pumpjacks (left) & High-Voltage ERCOT Transmission Towers + Wind Turbines (right)
    [[195, HY - 6, 1.08], [325, HY - 14, 0.72]].forEach(([px, py, s], idx) => {
      const nod = Math.sin(t * 3.1 + idx) * 0.26;
      ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
      ctx.strokeStyle = "#1c1012"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(0, -108); ctx.lineTo(26, 0); ctx.stroke();
      ctx.save(); ctx.translate(0, -108); ctx.rotate(nod);
      ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-64, 0); ctx.lineTo(58, 0); ctx.stroke();
      ctx.fillStyle = "#1c1012"; ctx.beginPath(); ctx.arc(-68, 0, 21, -1.2, 1.2); ctx.fill();
      ctx.restore(); ctx.restore();
    });
    // Spinning West Texas Wind Turbines + ERCOT Pylon
    [[775, HY - 8, 1.22], [905, HY - 18, 0.92], [995, HY - 22, 0.72]].forEach(([tx, ty, ts], idx) => {
      ctx.strokeStyle = "#22171d"; ctx.lineWidth = 7 * ts;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty - 175 * ts); ctx.stroke();
      ctx.save(); ctx.translate(tx, ty - 175 * ts); ctx.rotate(t * 2.1 + idx * 1.1);
      for (let b = 0; b < 3; b++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.fillStyle = "#261a20"; G.poly(ctx, [[0, 0], [-5 * ts, -88 * ts], [4 * ts, -88 * ts]]);
      }
      ctx.restore();
    });
    if (spark > 0.1) G.glow(ctx, 775, HY - 175, 110, [130, 215, 255], spark * 0.85);

    // Sun-baked Texas I-35 Highway + Heat Mirage Shimmer Bands
    G.drawPerspectiveHighway(ctx, w, HY, 1345, t, {
      speed: 0.92, roadTopW: 132, roadBotW: 880, groundC: [54, 28, 20], asphaltC: [28, 24, 24],
      wet: false, lanes: 3, traffic: true,
    });
    for (let i = 0; i < 9; i++) {
      const sy = HY + 18 + i * 24 + Math.sin(t * 7 + i) * 4;
      ctx.fillStyle = "rgba(255,212,126,0.11)"; ctx.fillRect(240, sy, 600, 6);
    }

    G.drawTargetBox(ctx, 540, 725, 215, "TEXAS · 108°F GRID STRAIN", "#eab308", 0.5 + 0.5 * Math.sin(t * 5));
    G.drawCinematicVehicleCab(ctx, w, h, t, ox, oy, {
      status: "TX // ERCOT GRID 94%", speed: "108°F · 75 MPH", sub: "I-35 · HEAT ADVISORY",
      accent: "#f3cf7a", alert: 0.15, hoodC: [98, 42, 34], drops: 0,
    });
  };
})();
