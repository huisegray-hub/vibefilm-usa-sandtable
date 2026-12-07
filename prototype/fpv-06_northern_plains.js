// FPV V2 06: Northern Plains — Golden Heartland Wheat Fields, Red Barn & Open Highway (Tier T1)
(function () {
  window.FPV_SCENES["northern_plains_road"] = function (ctx, w, h, t, G) {
    const HY = 890;
    const ox = Math.sin(t * 1.8) * 1.8, oy = Math.cos(t * 2.5) * 1.4;
    const SUNX = 765, SUNY = 385;

    G.skyGrad(ctx, w, HY, [[0, "#1554a2"], [0.36, "#3f8cd8"], [0.74, "#96ccf4"], [0.92, "#d8effd"], [1, "#fff8e2"]]);
    G.glow(ctx, SUNX, SUNY, 480, [255, 248, 212], 0.62);
    ctx.fillStyle = "#fffef0"; ctx.beginPath(); ctx.arc(SUNX, SUNY, 48, 0, Math.PI * 2); ctx.fill();
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 34, topC: [232, 244, 255], botC: [255, 255, 255], rimC: [255, 252, 232],
      lx: SUNX, ly: SUNY, lk: 0.72, speed: 12, alpha: 0.56, hazeC: [242, 248, 255], hazeA: 0.28,
    });
    G.drawGodRays(ctx, SUNX, SUNY, 7, 880, [255, 248, 216], 0.14, t);

    // Distant Badlands / Dakota gentle ridge
    G.drawMountainRange(ctx, w, HY + 4, { amp: 64, freq: 0.005, phase: 0.9, baseC: [126, 134, 98], rimC: [255, 242, 192], rimA: 0.45 });

    // Endless Golden Wheat & Corn Plains with Wind-Rippled Furrows
    const fg = ctx.createLinearGradient(0, HY, 0, 1350);
    fg.addColorStop(0, "#d9ae46"); fg.addColorStop(0.45, "#b48624"); fg.addColorStop(1, "#6b4f14");
    ctx.fillStyle = fg; ctx.fillRect(-160, HY, w + 320, 460);
    for (let i = 0; i < 42; i++) {
      const d = i / 42, y = HY + 8 + d * d * 430;
      const sway = Math.sin(t * 3.2 + i * 0.6) * 26;
      ctx.fillStyle = `rgba(255,232,148,${(0.16 + 0.14 * (1 - d)).toFixed(2)})`;
      ctx.fillRect(sway, y, w, 2 + d * 4);
    }

    // Iconic American Red Barn + Sunlit Aluminum Grain Silo (left)
    ctx.fillStyle = "#9e2020";
    G.poly(ctx, [[132, HY + 14], [132, HY - 72], [182, HY - 114], [262, HY - 114], [312, HY - 72], [312, HY + 14]]);
    ctx.fillStyle = "#c22b2b";
    G.poly(ctx, [[222, HY - 114], [262, HY - 114], [312, HY - 72], [312, HY + 14], [222, HY + 14]]);
    ctx.strokeStyle = "#f7f3e8"; ctx.lineWidth = 4.5;
    ctx.strokeRect(198, HY - 52, 48, 62);
    ctx.beginPath(); ctx.moveTo(198, HY - 52); ctx.lineTo(246, HY + 10); ctx.moveTo(246, HY - 52); ctx.lineTo(198, HY + 10); ctx.stroke();
    const sg = ctx.createLinearGradient(318, 0, 366, 0);
    sg.addColorStop(0, "#94a3b8"); sg.addColorStop(0.45, "#f8fafc"); sg.addColorStop(1, "#64748b");
    ctx.fillStyle = sg; ctx.fillRect(318, HY - 128, 48, 142);
    ctx.beginPath(); ctx.arc(342, HY - 128, 24, Math.PI, 0); ctx.fill();

    // Classic Multi-Blade Prairie Windmill (right)
    ctx.strokeStyle = "#2c3848"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(818, HY + 14); ctx.lineTo(842, HY - 134); ctx.lineTo(866, HY + 14); ctx.stroke();
    ctx.save(); ctx.translate(842, HY - 134); ctx.rotate(t * 2.4);
    for (let k = 0; k < 10; k++) { ctx.rotate(Math.PI / 5); ctx.fillStyle = "#cbd5e1"; ctx.fillRect(-3, -38, 6, 34); }
    ctx.restore();

    // Open Clean Two-Lane Heartland Highway
    G.drawPerspectiveHighway(ctx, w, HY, 1345, t, {
      speed: 0.78, roadTopW: 126, roadBotW: 860, groundC: [132, 98, 32], asphaltC: [38, 42, 48],
      wet: false, lanes: 2, traffic: false,
    });

    G.drawTargetBox(ctx, 540, 725, 215, "HEARTLAND · LOW COST", "#22c55e", 0.5 + 0.5 * Math.sin(t * 3));
    G.drawCinematicVehicleCab(ctx, w, h, t, ox, oy, {
      status: "US-83 // HEARTLAND", speed: "CLEAR · 68 MPH", sub: "LOW COST · HIGH ORDER",
      accent: "#22c55e", alert: 0, hoodC: [38, 64, 96], drops: 0,
    });
  };
})();
