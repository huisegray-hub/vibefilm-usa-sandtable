// FPV V2 08: Southwest Border — Sonoran Desert Watchtower, Steel Bollard Wall & Chopper Searchlight (Tier T4)
(function () {
  window.FPV_SCENES["southwest_border_watch"] = function (ctx, w, h, t, G) {
    const HY = 925;
    const beamX = 540 + Math.sin(t * 2.5) * 290;

    G.skyGrad(ctx, w, HY, [[0, "#160712"], [0.30, "#521622"], [0.64, "#b2381c"], [0.88, "#ea7d26"], [1, "#fcc462"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 44, topC: [64, 22, 34], botC: [192, 74, 34], rimC: [255, 192, 92],
      lx: 540, ly: HY - 85, lk: 0.90, speed: 26, alpha: 0.54, hazeC: [255, 148, 68], hazeA: 0.44,
    });
    G.glow(ctx, 540, HY - 85, 580, [255, 134, 48], 0.68);
    ctx.fillStyle = "#ffe6a6"; ctx.beginPath(); ctx.arc(540, HY - 88, 66, 0, Math.PI * 2); ctx.fill();

    // Monument Valley / Sonoran Red-Rock Mesas & Buttes with Blazing Rim-Light
    G.drawMountainRange(ctx, w, HY + 4, { amp: 165, freq: 0.0056, phase: 0.7, baseC: [68, 24, 24], rimC: [255, 168, 78], rimA: 0.72 });
    ctx.fillStyle = "#3a1516";
    G.poly(ctx, [[120, HY], [142, 755], [228, 755], [250, HY]]);
    G.poly(ctx, [[785, HY], [812, 740], [925, 740], [952, HY]]);
    ctx.fillStyle = "rgba(255,182,88,0.68)";
    ctx.fillRect(224, 755, 4, HY - 755); ctx.fillRect(812, 740, 4, HY - 740);

    // CBP Border Patrol Helicopter with Sweeping Volumetric Searchlight Cone
    const hx = 680 + Math.sin(t * 1.4) * 62, hy = 465 + Math.cos(t * 2.2) * 14;
    ctx.save(); ctx.globalCompositeOperation = "screen";
    const bg = ctx.createLinearGradient(hx, hy + 12, beamX, HY + 145);
    bg.addColorStop(0, "rgba(255,248,212,0.58)"); bg.addColorStop(0.7, "rgba(255,232,168,0.18)"); bg.addColorStop(1, "rgba(255,220,145,0)");
    ctx.fillStyle = bg; G.poly(ctx, [[hx - 9, hy + 12], [hx + 9, hy + 12], [beamX + 145, HY + 145], [beamX - 145, HY + 145]]);
    ctx.restore();
    G.glow(ctx, beamX, HY + 120, 165, [255, 232, 168], 0.45);
    ctx.fillStyle = "#160a0e"; ctx.fillRect(hx - 38, hy - 11, 76, 22); ctx.fillRect(hx + 38, hy - 4, 46, 7);
    const rot = Math.abs(Math.sin(t * 48)) * 84;
    ctx.strokeStyle = "rgba(255,224,180,0.88)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(hx - rot, hy - 19); ctx.lineTo(hx + rot, hy - 19); ctx.stroke();
    G.glow(ctx, hx - 30, hy, 48, [239, 68, 68], 0.6 + 0.4 * Math.sin(t * 15));

    // Scorched Sonoran Desert Floor + Receding 3D Steel Bollard Border Wall
    const dg = ctx.createLinearGradient(0, HY, 0, 1360);
    dg.addColorStop(0, "#5c281c"); dg.addColorStop(0.5, "#331612"); dg.addColorStop(1, "#140908");
    ctx.fillStyle = dg; ctx.fillRect(-160, HY, w + 320, 440);
    for (let i = 0; i < 28; i++) {
      const k = i / 27, bx = 85 + k * 910, topY = HY - 14 - k * 165, botY = HY + 32 + k * 235;
      ctx.strokeStyle = "#1a0b09"; ctx.lineWidth = 5 + k * 6;
      ctx.beginPath(); ctx.moveTo(bx, topY); ctx.lineTo(bx, botY); ctx.stroke();
      ctx.strokeStyle = "rgba(255,168,78,0.45)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(bx - 2, topY); ctx.lineTo(bx - 2, botY); ctx.stroke();
    }
    ctx.strokeStyle = "#1a0b09"; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(85, HY - 14); ctx.lineTo(995, HY - 179); ctx.stroke();

    // Towering Saguaro Cactus Silhouette + Blowing Red Desert Dust Gusts
    ctx.strokeStyle = "#180a08"; ctx.lineWidth = 26; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(178, 1345); ctx.lineTo(178, 945);
    ctx.moveTo(178, 1110); ctx.lineTo(125, 1110); ctx.lineTo(125, 1005);
    ctx.moveTo(178, 1055); ctx.lineTo(232, 1055); ctx.lineTo(232, 980); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const dx = ((i * 190 + t * 280) % (w + 340)) - 170;
      G.blob(ctx, dx, HY + 90 + (i % 4) * 58, 240, 52, [242, 136, 72], 0.24);
    }

    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 180, sillY: 1355, frameC: "#160a12", accent: "#d946ef", mullions: true,
      leftTitle: "CBP // SONORAN SECTOR", leftVal: "116°F · HEAT RED", rightTitle: "BORDER RADAR", rightVal: "HIGH ALERT",
      alert: 0.65, drops: 0, sheenCol: [255, 180, 120],
    });
    G.drawTargetBox(ctx, hx, hy, 200, "SONORAN BORDER · ALERT", "#d946ef", 0.5 + 0.5 * Math.sin(t * 8));
  };
})();
