// FPV V2 11: Pacific Northwest — Seattle Space Needle, Misty Mt. Rainier & Rainy Cafe Window (Tier T2)
(function () {
  window.FPV_SCENES["pacific_nw_rain"] = function (ctx, w, h, t, G) {
    const HY = 945;
    const strobe = Math.sin(t * 11);

    G.skyGrad(ctx, w, HY, [[0, "#0b1622"], [0.36, "#1d3246"], [0.72, "#3f5d72"], [0.92, "#6a889a"], [1, "#90aebc"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 44, topC: [22, 38, 52], botC: [86, 114, 130], rimC: [188, 216, 232],
      lx: 480, ly: 520, lk: 0.42, speed: 20, alpha: 0.54, hazeC: [152, 182, 198], hazeA: 0.44,
    });

    // Colossal Misty Snow Cone of Mount Rainier Rising Through Pacific Clouds
    ctx.fillStyle = "rgba(182,210,226,0.36)";
    G.poly(ctx, [[510, HY], [710, 540], [810, 488], [912, 542], [1120, HY]]);
    ctx.fillStyle = "rgba(232,244,252,0.44)";
    G.poly(ctx, [[710, 540], [810, 488], [866, 558], [790, 546], [748, 580]]);
    G.blob(ctx, 805, 650, 290, 74, [142, 174, 192], 0.52);

    // Rim-Lit Seattle Downtown Skyline + Iconic Glowing Space Needle
    G.drawDetailedSkyline(ctx, HY, [
      [76, 86, 260, 0], [172, 96, 345, 22], [278, 84, 295, 0],
      [602, 96, 330, 0], [708, 92, 285, 0], [810, 96, 240, 0], [914, 88, 200, 0],
    ], 475, 460, [148, 212, 248], 0.52, true);
    // Space Needle Tripod Core & Illuminated Saucer Deck
    ctx.strokeStyle = "#182c3b"; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(426, HY); ctx.quadraticCurveTo(464, 685, 475, 440);
    ctx.moveTo(524, HY); ctx.quadraticCurveTo(486, 685, 475, 440);
    ctx.moveTo(475, HY); ctx.lineTo(475, 440); ctx.stroke();
    ctx.fillStyle = "#e2eef6"; ctx.beginPath(); ctx.ellipse(475, 440, 84, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#182c3b"; ctx.fillRect(471, 335, 8, 98);
    G.glow(ctx, 475, 440, 175, [125, 211, 252], 0.44);

    // 76-Row Rain-Rippled Puget Sound Waterfront + Downtown Alley Siren Bleed
    G.drawCinematicWater(ctx, w, HY, 1355, t, {
      topC: [86, 118, 136], midC: [24, 52, 68], botC: [10, 24, 34],
      sunX: 475, sunCol: [148, 214, 248], sunK: 0.46, rippleC: [112, 152, 172], rows: 72,
    });
    G.glow(ctx, 255, HY + 105, 240, strobe > 0 ? [239, 68, 68] : [56, 189, 248], 0.42);
    G.drawRain(ctx, w, 1355, t, 190, -12, "rgba(205,234,252,0.46)");

    // Warm Espresso Cafe Window Frame + Raindrop Beads + Steaming Mug
    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 180, sillY: 1355, frameC: "#1c1512", accent: "#eab308", mullions: true,
      leftTitle: "SEA // PUGET RAIN WATCH", leftVal: "51°F · OVERCAST", rightTitle: "3RD AVE STATUS", rightVal: "STREET ALERT",
      alert: 0.18, drops: 52, sheenCol: [186, 224, 248],
    });
    G.drawCoffeeMug(ctx, 845, 1356, t, "#2a9d8f");
    G.drawTargetBox(ctx, 475, 455, 215, "SEATTLE · RAIN & SPLIT", "#eab308", 0.5 + 0.5 * Math.sin(t * 5));
  };
})();
