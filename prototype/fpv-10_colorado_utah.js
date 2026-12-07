// FPV V2 10: Colorado & Utah — Maroon Bells Autumn Golden Aspen Mirror Lake (Tier T1)
(function () {
  window.FPV_SCENES["colorado_utah_alpine"] = function (ctx, w, h, t, G) {
    const HY = 885;
    const SUNX = 520, SUNY = 525;
    const bloom = 0.5 + 0.5 * G.easeOut(G.clamp01(t / 2.2));

    G.skyGrad(ctx, w, HY, [[0, "#103a78"], [0.38, "#3478c4"], [0.74, "#8ec2e8"], [0.92, "#f8d89e"], [1, "#fff2d2"]]);
    G.glow(ctx, SUNX, SUNY, 580, [255, 232, 158], 0.56 + 0.28 * bloom);
    ctx.fillStyle = "#fffbe4"; ctx.beginPath(); ctx.arc(SUNX, SUNY, 48, 0, Math.PI * 2); ctx.fill();
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 36, topC: [148, 184, 224], botC: [255, 232, 198], rimC: [255, 248, 212],
      lx: SUNX, ly: SUNY, lk: 0.78, speed: 10, alpha: 0.44, hazeC: [255, 236, 188], hazeA: 0.30,
    });

    // Iconic Maroon Bells Layered Burgundy-Slate Pyramidal Peaks + Snow Couloirs
    G.drawMountainRange(ctx, w, HY + 4, { amp: 335, freq: 0.0052, phase: 1.15, baseC: [68, 52, 68], rimC: [255, 226, 156], rimA: 0.78, snow: true });
    G.drawGodRays(ctx, SUNX, SUNY, 8, 920, [255, 238, 178], 0.16 + 0.12 * bloom, t);

    // 76-Row Glassy Alpine Mirror Lake Reflecting Snow Peaks & Golden Aspen
    G.drawCinematicWater(ctx, w, HY + 6, 1345, t, {
      topC: [232, 192, 118], midC: [36, 98, 112], botC: [14, 42, 54],
      sunX: SUNX, sunCol: [255, 238, 165], sunK: 0.78, rippleC: [138, 186, 168], rows: 76,
    });

    // Crisp Layered Golden-Yellow Colorado Aspen Groves & Evergreens on Both Banks
    [[98, HY + 36, 1.12, "#ca8a04", "#facc15"], [186, HY + 48, 0.92, "#d97706", "#fbbf24"],
     [896, HY + 30, 1.15, "#ca8a04", "#fde047"], [976, HY + 46, 0.98, "#b45309", "#f59e0b"]].forEach(([tx, ty, ts, c1, c2]) => {
      ctx.fillStyle = "#e2ddd2"; ctx.fillRect(tx - 5 * ts, ty - 85 * ts, 10 * ts, 90 * ts);
      [[0, -115, 44], [-28, -88, 36], [30, -90, 36], [0, -138, 28]].forEach(([dx, dy, r], j) => {
        ctx.fillStyle = j % 2 ? c2 : c1;
        ctx.beginPath(); ctx.arc(tx + dx * ts, ty + dy * ts, r * ts, 0, Math.PI * 2); ctx.fill();
      });
    });
    for (let i = 0; i < 8; i++) {
      G.drawPineTree(ctx, 275 + i * 80, HY + 24, 0.62 + (i % 3) * 0.18, "#163829", "rgba(255,222,132,0.38)");
    }
    // Gently drifting golden aspen leaves
    for (let i = 0; i < 18; i++) {
      const lx = (G.hash(i * 17.3) * w + Math.sin(t * 1.9 + i) * 58) % w;
      const ly = (G.hash(i * 29.1) * 1240 + t * 88) % 1240;
      ctx.fillStyle = i % 2 ? "#facc15" : "#f59e0b";
      ctx.beginPath(); ctx.ellipse(lx, ly, 8, 4.5, t + i, 0, Math.PI * 2); ctx.fill();
    }

    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 170, sillY: 1345, frameC: "#241911", accent: "#22c55e", mullions: false,
      leftTitle: "COLORADO // MAROON BELLS", leftVal: "CLEAR · 62°F", rightTitle: "SILICON SLOPES", rightVal: "ORDER +19",
      alert: 0, drops: 0, sheenCol: [255, 242, 196],
    });
    G.drawCoffeeMug(ctx, 845, 1348, t, "#d4a24c");
    G.drawTargetBox(ctx, 540, 520, 215, "ROCKY PEAKS · TOP ORDER", "#22c55e", 0.5 + 0.5 * Math.sin(t * 3));
  };
})();
