// FPV V2 03: Northern Rockies — Grand Teton & Yellowstone Golden Sunrise Timber Lodge (Tier T1)
(function () {
  window.FPV_SCENES["northern_rockies_lodge"] = function (ctx, w, h, t, G) {
    const HY = 865;
    const dawn = G.easeInOut(G.clamp01(t / 2.2));
    const sunY = G.lerp(HY - 40, HY - 155, dawn);
    const SUNX = 565;

    G.skyGrad(ctx, w, HY, [
      [0, G.rgb(G.mixc([20, 42, 86], [26, 78, 146], dawn))],
      [0.36, G.rgb(G.mixc([68, 92, 138], [86, 142, 194], dawn))],
      [0.72, G.rgb(G.mixc([196, 152, 148], [228, 198, 156], dawn))],
      [0.92, G.rgb(G.mixc([242, 194, 142], [255, 232, 172], dawn))],
      [1, "#fff4d8"],
    ]);
    G.glow(ctx, SUNX, sunY, 620, [255, 226, 142], 0.48 + 0.34 * dawn);
    ctx.fillStyle = "#fffbe6"; ctx.beginPath(); ctx.arc(SUNX, sunY, 52, 0, Math.PI * 2); ctx.fill();
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 38, topC: [120, 148, 188], botC: [248, 212, 174], rimC: [255, 244, 198],
      lx: SUNX, ly: sunY, lk: 0.78, speed: 9, alpha: 0.42, hazeC: [255, 232, 178], hazeA: 0.34,
    });

    // Twin Grand Teton Jagged Snow-Capped Ranges with Golden Rim Light
    G.drawMountainRange(ctx, w, HY + 4, { amp: 325, freq: 0.0046, phase: 0.55, baseC: [48, 68, 98], rimC: [255, 232, 168], rimA: 0.76, snow: true });
    G.drawMountainRange(ctx, w, HY + 12, { amp: 175, freq: 0.0074, phase: 2.3, baseC: [32, 54, 68], rimC: [255, 216, 142], rimA: 0.52, snow: false });

    // Volumetric Golden Morning God-Rays Streaming Across Alpine Valley
    G.drawGodRays(ctx, SUNX, sunY, 9, 980, [255, 236, 172], 0.16 + 0.14 * dawn, t);

    // 76-Row Mirror-Like Turquoise Alpine Lake Reflecting Golden Sunrise
    G.drawCinematicWater(ctx, w, HY + 8, 1345, t, {
      topC: [246, 214, 162], midC: [28, 108, 128], botC: [12, 46, 62],
      sunX: SUNX, sunCol: [255, 240, 176], sunK: 0.65 + 0.35 * dawn, rippleC: [112, 184, 198], rows: 76,
    });

    // Layered Sun-Rim Alpine Pine Forest Framing Both Banks
    for (let i = 0; i < 19; i++) {
      const px = 30 + i * 58, ps = 0.65 + (i % 4) * 0.24;
      G.drawPineTree(ctx, px, HY + 28 + (i % 3) * 14, ps, i % 2 ? "#122e24" : "#1a3e30", "rgba(255,222,144,0.34)");
    }

    // Soaring Bald Eagle Banking Gracefully Across Golden Sky
    const ex = 190 + t * 168, ey = 375 + Math.sin(t * 2.1) * 20;
    ctx.strokeStyle = "#181e28"; ctx.lineWidth = 6.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(ex - 48, ey + 12); ctx.quadraticCurveTo(ex - 18, ey - 20, ex, ey);
    ctx.quadraticCurveTo(ex + 18, ey - 20, ex + 48, ey + 12); ctx.stroke();
    ctx.fillStyle = "#f7f3e8"; ctx.beginPath(); ctx.arc(ex + 6, ey - 2, 5.5, 0, Math.PI * 2); ctx.fill();

    // Rustic Cedar Cabin Panoramic Veranda + Steaming Enamel Mug
    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 170, sillY: 1345, frameC: "#26180f", accent: "#22c55e", mullions: false,
      leftTitle: "WYOMING // GRAND TETON", leftVal: "CLEAR · 54°F", rightTitle: "SAFETY INDEX", rightVal: "TOP TIER +20",
      alert: 0, drops: 0, sheenCol: [255, 240, 196],
    });
    G.drawCoffeeMug(ctx, 855, 1346, t, "#b22234");
    G.drawTargetBox(ctx, 540, 500, 215, "N. ROCKIES · LOW CRIME", "#22c55e", 0.5 + 0.5 * Math.sin(t * 3));
  };
})();
