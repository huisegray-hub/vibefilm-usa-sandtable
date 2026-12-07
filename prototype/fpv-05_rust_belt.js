// FPV V2 05: Great Lakes Rust Belt — Chicago L-Train Polar Vortex Blizzard Window (Tier T3)
(function () {
  window.FPV_SCENES["rust_belt_ltrain"] = function (ctx, w, h, t, G) {
    const HY = 935;
    const shX = Math.sin(t * 17) * 2.4, shY = Math.cos(t * 23) * 1.8;
    const strobe = Math.sin(t * 13);

    G.skyGrad(ctx, w, HY, [[0, "#070e1c"], [0.36, "#16263e"], [0.72, "#324964"], [0.92, "#576e88"], [1, "#7c92aa"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 44, topC: [20, 32, 48], botC: [76, 98, 122], rimC: [188, 214, 240],
      lx: 540, ly: 660, lk: 0.45, speed: 34, dir: -1, alpha: 0.54, hazeC: [164, 190, 216], hazeA: 0.36,
    });
    // Distant South Side red/blue police strobe bleeding through snow fog
    G.glow(ctx, 795, 895, 340, strobe > 0 ? [239, 68, 68] : [56, 189, 248], 0.48);

    // Rim-Lit Chicago Loop Skyline + Iconic Willis Tower Twin Spires
    G.drawDetailedSkyline(ctx, HY, [
      [58, 98, 340, 0], [164, 106, 420, 28], [278, 94, 375, 0],
      [564, 102, 430, 0], [674, 114, 370, 0], [796, 102, 330, 0], [906, 104, 295, 0],
    ], 540, 520, [168, 206, 242], 0.55, true);
    // Centerpiece Willis Tower (stepped black bundled-tube silhouette)
    ctx.fillStyle = "#101a2c";
    ctx.fillRect(398, 355, 146, HY - 355); ctx.fillRect(416, 305, 110, 52);
    ctx.fillStyle = "rgba(182,216,246,0.45)"; ctx.fillRect(398, 355, 3, HY - 355);
    for (let wy = 375; wy < HY - 24; wy += 18) {
      for (let wx = 410; wx < 532; wx += 16) {
        if (G.hash(wx * 3 + wy * 5) > 0.48) { ctx.fillStyle = "rgba(255,226,154,0.75)"; ctx.fillRect(wx, wy, 7, 10); }
      }
    }
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(442, 188, 5, 118); ctx.fillRect(496, 188, 5, 118);
    G.glow(ctx, 444, 190, 34, [255, 62, 62], 0.90); G.glow(ctx, 498, 190, 34, [255, 62, 62], 0.90);

    // Icy Lake Michigan Shore + Rushing Steel L-Train Elevated Truss Viaduct
    G.drawCinematicWater(ctx, w, HY, 1360, t, {
      topC: [88, 108, 132], midC: [26, 44, 66], botC: [10, 18, 30],
      sunX: 795, sunCol: strobe > 0 ? [255, 110, 110] : [135, 205, 255], sunK: 0.42, rippleC: [125, 152, 182], rows: 56,
    });
    const girderOff = (t * 680) % 240;
    ctx.fillStyle = "#162030"; ctx.fillRect(0, HY + 125, w, 24);
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(0, HY + 122, w, 6);
    for (let gx = -240; gx < w + 240; gx += 240) {
      const x = gx - girderOff;
      ctx.strokeStyle = "#2b394e"; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(x, HY + 126); ctx.lineTo(x + 100, HY + 4); ctx.lineTo(x + 200, HY + 126); ctx.stroke();
    }

    // Heavy Blowing Lake-Effect Polar Vortex Snowflakes
    for (let i = 0; i < 200; i++) {
      const sx = (((G.hash(i * 11.3) * (w + 300) - t * 390) % (w + 300)) + w + 300) % (w + 300) - 150;
      const sy = (G.hash(i * 23.7) * 1360 + t * (280 + G.hash(i) * 210)) % 1360;
      const r = 1.8 + G.hash(i * 5) * 4.6;
      ctx.fillStyle = `rgba(232,244,255,${(0.55 + 0.35 * G.hash(i * 7)).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save(); ctx.translate(shX, shY);
    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 180, sillY: 1355, frameC: "#101826", accent: "#f97316", mullions: true,
      leftTitle: "CHI L-TRAIN // POLAR VORTEX", leftVal: "-12°F · BLIZZARD", rightTitle: "SOUTH LOOP WATCH", rightVal: "CRIME ALERT",
      alert: 0.45, drops: 34, sheenCol: [186, 220, 255],
    });
    ctx.restore();
    G.drawTargetBox(ctx, 470, 420, 215, "CHICAGO · POLAR VORTEX", "#f97316", 0.5 + 0.5 * Math.sin(t * 6));
  };
})();
