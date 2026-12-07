// FPV V2 09: Florida — Miami Biscayne Bay Category-3 Hurricane Storm-Watch Window (Tier T3)
(function () {
  window.FPV_SCENES["florida_hurricane"] = function (ctx, w, h, t, G) {
    const HY = 930;
    const boltA = (t % 1.35) < 0.18 ? 1 - (t % 1.35) / 0.18 : 0;

    G.skyGrad(ctx, w, HY, [
      [0, boltA > 0.3 ? "#1e3a58" : "#07101c"],
      [0.36, "#162a3e"], [0.70, "#274458"], [0.92, "#3e6274"], [1, "#577e8e"],
    ]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 48, topC: [16, 28, 42], botC: [44, 72, 88], rimC: [168, 224, 255],
      lx: 680, ly: 420, lk: 0.35 + boltA * 0.95, speed: 58, dir: -1, alpha: 0.62, hazeC: [120, 175, 198], hazeA: 0.36,
    });
    if (boltA > 0.04) {
      G.glow(ctx, 690, 440, 620, [165, 222, 255], boltA * 0.85);
      G.drawLightning(ctx, 720, 175, 645, HY - 10, Math.floor(t * 2), boltA, [155, 218, 255]);
    }

    // Lightning-Illuminated Miami Biscayne Bay Glass Condos & Brickell Skyline
    G.drawDetailedSkyline(ctx, HY, [
      [82, 86, 260, 0], [178, 94, 340, 26], [282, 84, 295, 0],
      [668, 92, 330, 34], [770, 96, 285, 0], [876, 92, 240, 0],
    ], 680, 480, [165, 224, 255], 0.28 + boltA * 0.82, true);

    // 76-Row Roaring Atlantic Storm-Surge Swell + Whitecap Foam Streaks
    G.drawCinematicWater(ctx, w, HY, 1355, t, {
      topC: [48, 96, 114], midC: [16, 56, 72], botC: [6, 24, 34],
      sunX: 650, sunCol: [185, 232, 255], sunK: 0.35 + boltA * 0.72, rippleC: [128, 198, 218], rows: 76,
    });
    for (let r = 0; r < 8; r++) {
      const wy = HY + 36 + r * 48;
      ctx.strokeStyle = `rgba(218,244,255,${(0.24 + r * 0.045).toFixed(2)})`; ctx.lineWidth = 4.5 + r * 0.8;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 50) {
        const y = wy + Math.sin(x * 0.016 + t * 6.4 + r) * (10 + r * 2.2);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Violently Wind-Bent Miami Coastal Palms
    const bend = 1.42 + Math.sin(t * 9.2) * 0.48;
    G.drawPalmTree(ctx, 148, 1345, 1.58, bend, "#0c1b1e", "rgba(165,222,255,0.42)");
    G.drawPalmTree(ctx, 905, 1350, 1.48, bend * 0.92, "#0c1b1e", "rgba(165,222,255,0.42)");

    G.drawRain(ctx, w, 1355, t, 240, -52, "rgba(195,235,255,0.56)");
    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 180, sillY: 1355, frameC: "#0d1824", accent: "#f97316", mullions: true,
      leftTitle: "NOAA // ATLANTIC SURGE", leftVal: "CAT-3 · 118 MPH", rightTitle: "MIAMI INSURANCE", rightVal: "EXTREME RISK",
      alert: 0.52, drops: 58, sheenCol: [165, 224, 255],
    });
    G.drawTargetBox(ctx, 645, 520, 220, "MIAMI · CAT-3 HURRICANE", "#f97316", 0.5 + 0.5 * Math.sin(t * 7));
  };
})();
