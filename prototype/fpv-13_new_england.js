// FPV V2 13: New England — Maine Autumn Maple Coast & Portland Head Lighthouse TOP 1 Sanctuary (Tier T1)
(function () {
  window.FPV_SCENES["new_england_lighthouse"] = function (ctx, w, h, t, G) {
    const HY = 865;
    const SUNX = 590;
    const dawn = G.easeInOut(G.clamp01(t / 2.2));
    const sunY = G.lerp(HY + 18, HY - 105, dawn);
    const bloom = G.clamp01(0.25 + 0.75 * dawn);

    // Pre-dawn pastel indigo-rose transitioning to radiant golden Atlantic sunrise
    G.skyGrad(ctx, w, HY, [
      [0, G.rgb(G.mixc([26, 44, 96], [28, 86, 152], dawn))],
      [0.34, G.rgb(G.mixc([82, 74, 132], [96, 146, 194], dawn))],
      [0.68, G.rgb(G.mixc([194, 128, 142], [240, 184, 142], dawn))],
      [0.90, G.rgb(G.mixc([244, 184, 140], [255, 228, 162], dawn))],
      [1, "#fff6da"],
    ]);
    G.glow(ctx, SUNX, sunY, 680, [255, 218, 126], 0.42 + 0.40 * bloom);
    ctx.fillStyle = "#fffdeb"; ctx.beginPath(); ctx.arc(SUNX, sunY, 54, 0, Math.PI * 2); ctx.fill();
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 40, topC: [142, 128, 168], botC: [252, 206, 168], rimC: [255, 244, 192],
      lx: SUNX, ly: sunY, lk: 0.85 * bloom, speed: 10, alpha: 0.46, hazeC: [255, 232, 168], hazeA: 0.34,
    });
    // 9 Volumetric Golden Sunrise God-Rays
    G.drawGodRays(ctx, SUNX, sunY, 9, 980, [255, 238, 174], 0.16 + 0.16 * bloom, t);

    // 76-Row Mirror Atlantic Cove Reflecting Golden Sunrise
    G.drawCinematicWater(ctx, w, HY + 6, 1345, t, {
      topC: [252, 222, 158], midC: [22, 108, 132], botC: [10, 44, 68],
      sunX: SUNX, sunCol: [255, 242, 178], sunK: 0.55 + 0.45 * bloom, rippleC: [98, 174, 192], rows: 76,
    });

    // Two Gliding White-Sailed New England Schooners with Water Reflections
    [[G.lerp(420, 510, t / 3.45), HY + 125, 0.78, 1], [G.lerp(765, 668, t / 3.45), HY + 230, 1.05, -1]].forEach(([bx, by, sc, dir]) => {
      ctx.save(); ctx.translate(bx, by + Math.sin(t * 2.2 + bx) * 2.5); ctx.scale(dir * sc, sc);
      ctx.fillStyle = "rgba(255,242,205,0.28)"; G.poly(ctx, [[-10, 10], [20, 10], [28, 76], [-20, 62]]);
      ctx.fillStyle = "#1d3557"; G.poly(ctx, [[-48, -4], [58, -4], [42, 15], [-34, 15]]);
      ctx.fillStyle = "#fff8e8";
      G.poly(ctx, [[0, -104], [52, -8], [0, -8]]); G.poly(ctx, [[-6, -84], [-40, -8], [-6, -8]]);
      ctx.restore();
    });

    // Sculpted Maine Granite Headland + Detailed Portland Head Lighthouse + Sweeping Beacon
    ctx.fillStyle = "#3f4654";
    G.poly(ctx, [[0, HY + 200], [0, HY - 36], [218, HY - 50], [348, HY + 36], [412, HY + 125], [225, HY + 200]]);
    ctx.fillStyle = "rgba(255,226,158,0.48)"; G.poly(ctx, [[218, HY - 50], [348, HY + 36], [312, HY + 46], [204, HY - 38]]);
    ctx.fillStyle = "#f7f3e8"; G.poly(ctx, [[188, HY - 44], [202, HY - 252], [238, HY - 252], [252, HY - 44]]);
    ctx.fillStyle = "rgba(180,192,210,0.42)"; G.poly(ctx, [[188, HY - 44], [202, HY - 252], [216, HY - 252], [212, HY - 44]]);
    ctx.fillStyle = "#b22234"; ctx.fillRect(196, HY - 274, 48, 22);
    G.poly(ctx, [[194, HY - 274], [220, HY - 304], [246, HY - 274]]);
    ctx.fillStyle = "#b22234"; G.poly(ctx, [[252, HY - 76], [302, HY - 116], [352, HY - 76]]);
    ctx.fillStyle = "#f7f3e8"; ctx.fillRect(262, HY - 76, 80, 48);
    G.glow(ctx, 220, HY - 262, 165 + Math.sin(t * 4) * 35, [255, 240, 172], 0.78);

    // Sculpted Right Shore Headland + Crisp Layered Crimson & Amber Autumn Maple Trees
    ctx.fillStyle = "#363c48";
    G.poly(ctx, [[w, HY + 185], [w, HY - 15], [845, HY - 8], [765, HY + 68], [810, HY + 185]]);
    [[865, HY + 14, 1.05, "#b91c1c", "#ef4444"], [948, HY + 2, 1.25, "#c2410c", "#f97316"], [802, HY + 58, 0.82, "#b45309", "#f59e0b"]].forEach(([tx, ty, ts, c1, c2]) => {
      ctx.fillStyle = "#3a2418"; ctx.fillRect(tx - 7 * ts, ty - 70 * ts, 14 * ts, 76 * ts);
      [[0, -108, 52], [-34, -84, 40], [36, -82, 42], [-16, -124, 34], [22, -118, 32]].forEach(([dx, dy, r], j) => {
        ctx.fillStyle = j % 2 ? c2 : c1;
        ctx.beginPath(); ctx.arc(tx + dx * ts, ty + dy * ts, r * ts, 0, Math.PI * 2); ctx.fill();
      });
    });
    for (let i = 0; i < 18; i++) {
      const lx = (G.hash(i * 19.7) * w + Math.sin(t * 1.8 + i) * 60) % w;
      const ly = (G.hash(i * 31.1) * 1240 + t * 92) % 1240;
      ctx.fillStyle = i % 2 ? "#e65100" : "#c62828";
      ctx.beginPath(); ctx.ellipse(lx, ly, 9, 5, t + i, 0, Math.PI * 2); ctx.fill();
    }
    for (let b = 0; b < 7; b++) {
      const gx = 320 + b * 68 + t * 48, gy = 390 + (b % 3) * 44 + Math.sin(t * 5 + b) * 12;
      ctx.strokeStyle = "#fff8eb"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx - 12, gy + 4); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 12, gy + 4); ctx.stroke();
    }

    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 168, sillY: 1345, frameC: "#2a2018", accent: "#22c55e", mullions: false,
      leftTitle: "MAINE // NEW ENGLAND TOP 1", leftVal: "PEACEFUL · +24", rightTitle: "HOMICIDE / ORDER", rightVal: "SAFEST ZONE",
      alert: 0, drops: 0, sheenCol: [255, 240, 192],
    });
    G.drawCoffeeMug(ctx, 845, 1348, t, "#b22234");
    G.drawTargetBox(ctx, 240, 650, 225, "TOP 1 SAFE · NEW ENGLAND", "#22c55e", 0.5 + 0.5 * Math.sin(t * 3));
  };
})();
