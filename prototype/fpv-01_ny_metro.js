// FPV V2 01: New York Tri-State — Rainy Dusk Manhattan Yellow Cab (Tier T2)
(function () {
  window.FPV_SCENES["ny_metro_cab"] = function (ctx, w, h, t, G) {
    const HY = 940;
    const ox = Math.sin(t * 2.4) * 3.0, oy = Math.cos(t * 3.3) * 2.2;
    const strobe = Math.sin(t * 14);
    G.skyGrad(ctx, w, HY, [[0, "#050918"], [0.38, "#101e3d"], [0.74, "#26284c"], [0.92, "#4d314d"], [1, "#7c4654"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 38, topC: [18, 26, 48], botC: [98, 52, 74], rimC: [255, 198, 122],
      lx: 540, ly: 680, lk: 0.72, speed: 16, hazeC: [235, 152, 112], hazeA: 0.28,
    });
    // Neon Times Square sky wash + NYPD red/blue cruiser strobe bleed
    G.glow(ctx, 540, 760, 560, [255, 186, 86], 0.34);
    G.glow(ctx, 250, 880, 420, strobe > 0 ? [239, 68, 68] : [56, 189, 248], 0.36);
    G.glow(ctx, 830, 880, 420, strobe > 0 ? [56, 189, 248] : [239, 68, 68], 0.32);

    // Detailed Rim-Lit Manhattan Skyline + Iconic Stepped Empire State Building
    G.drawDetailedSkyline(ctx, HY, [
      [52, 108, 360, 0], [166, 98, 445, 38], [272, 92, 390, 0], [372, 96, 495, 52],
      [612, 104, 465, 44], [724, 96, 410, 0], [828, 108, 440, 32], [944, 94, 345, 0],
    ], 540, 520, [255, 206, 128], 0.78, true);
    // Centerpiece Empire State Art-Deco Tower + Glowing Mast
    ctx.fillStyle = "#162238";
    ctx.fillRect(486, 365, 108, HY - 365); ctx.fillRect(504, 298, 72, 70);
    ctx.fillRect(520, 252, 40, 48); ctx.fillStyle = "#f3cf7a"; ctx.fillRect(538, 176, 4, 78);
    ctx.strokeStyle = "rgba(243,207,122,0.58)"; ctx.lineWidth = 2; ctx.strokeRect(486, 365, 108, HY - 365);
    G.glow(ctx, 540, 260, 185, [255, 212, 128], 0.56);
    // Glowing Times Square vertical neon signs
    [[378, 650, 24, 130, "#ef4444"], [676, 630, 26, 145, "#38bdf8"], [290, 680, 22, 110, "#facc15"]].forEach(([x, y, bw, bh, c]) => {
      ctx.fillStyle = c; ctx.globalAlpha = 0.82; ctx.fillRect(x, y, bw, bh); ctx.globalAlpha = 1;
      G.glow(ctx, x + bw * 0.5, y + bh * 0.5, 95, c === "#ef4444" ? [255, 70, 70] : (c === "#38bdf8" ? [56, 189, 248] : [255, 210, 65]), 0.42);
    });

    // Wet 5th Avenue Perspective Highway with Neon Reflections & Traffic
    G.drawPerspectiveHighway(ctx, w, HY, 1350, t, {
      speed: 0.72, roadTopW: 165, roadBotW: 940, groundC: [14, 18, 28], asphaltC: [16, 20, 30],
      wet: true, neonA: [255, 192, 65], neonB: [56, 189, 248], lanes: 4, traffic: true,
    });
    // Elevated Subway Steel Viaduct & Illuminated Train Streaking Across
    const tx = ((t * 620) % (w + 520)) - 260;
    ctx.fillStyle = "#121a2a"; ctx.fillRect(0, 780, w, 26);
    G.glow(ctx, tx + 130, 764, 145, [255, 232, 165], 0.62);
    ctx.fillStyle = "#dbe6f2"; ctx.fillRect(tx, 750, 260, 28);
    ctx.fillStyle = "#fde047";
    for (let wi = 0; wi < 8; wi++) ctx.fillRect(tx + 12 + wi * 30, 756, 20, 14);

    // NYPD Cruiser with Flashing Lightbar ahead-left
    const cx = 365 + Math.sin(t * 0.9) * 14;
    ctx.fillStyle = "#0b111e"; ctx.fillRect(cx - 56, HY + 58, 112, 52);
    G.glow(ctx, cx - 26, HY + 56, 86, strobe > 0 ? [255, 55, 55] : [56, 189, 248], 0.96);
    G.glow(ctx, cx + 26, HY + 56, 86, strobe > 0 ? [56, 189, 248] : [255, 55, 55], 0.96);

    G.drawRain(ctx, w, 1340, t, 175, -14, "rgba(188,224,255,0.44)");
    G.drawTargetBox(ctx, 540, 420, 210, "MIDTOWN NYC · HIGH COST", "#f3cf7a", 0.5 + 0.5 * Math.sin(t * 5));
    G.drawCinematicVehicleCab(ctx, w, h, t, ox, oy, {
      status: "NYC // MANHATTAN CAB", speed: "RENT $4,200/MO", sub: "I-95 · MIDTOWN WET",
      accent: "#facc15", alert: strobe > 0.6 ? 0.35 : 0, hoodC: [184, 138, 22], drops: 42,
    });
  };
})();
