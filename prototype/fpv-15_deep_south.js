// FPV V2 15: Deep South Gulf Delta — New Orleans Cat-5 Hurricane Levee & Substation Blast (Tier T5 FINALE!)
(function () {
  window.FPV_SCENES["deep_south_storm"] = function (ctx, w, h, t, G) {
    const HY = 915;
    const BX = 655, BY = HY - 18;
    const hitT = t - 1.15;
    const flash = hitT >= 0 ? Math.exp(-hitT * 6.4) : 0;
    const blast = hitT >= 0 ? Math.min(1, hitT / 0.045) * (0.48 + 0.52 * Math.exp(-hitT * 1.45)) * (0.92 + 0.08 * Math.sin(t * 28)) : 0;
    const sh = 4.5 + (hitT > 0.02 ? 24 * Math.exp(-(hitT - 0.02) * 3.6) : 0);
    const ox = Math.sin(t * 36) * sh, oy = Math.cos(t * 42) * sh * 0.8;

    ctx.save(); ctx.translate(ox, oy);
    G.skyGrad(ctx, w, HY, [
      [0, flash > 0.25 ? "#44151e" : "#07040b"],
      [0.28, "#220a16"], [0.58, "#56171c"], [0.84, "#962c1e"], [1, "#d95b26"],
    ]);
    // 50 Fiery Crimson Cat-5 Storm Clouds Lit from Below by Substation Fireball
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 50, topC: [26, 12, 24], botC: [132, 38, 32], rimC: [255, 168, 76],
      lx: BX, ly: BY, lk: 0.42 + blast * 0.98 + flash, speed: 68, dir: -1, alpha: 0.62, hazeC: [235, 96, 44], hazeA: 0.44,
    });
    // Twin Rotating Crimson Emergency Beacons Sweeping Upper Storm Sky
    const b1 = 0.5 + 0.5 * Math.sin(t * 15), b2 = 0.5 + 0.5 * Math.sin(t * 15 + Math.PI);
    G.glow(ctx, 190, 290, 520, [255, 38, 38], 0.30 + b1 * 0.48);
    G.glow(ctx, 890, 290, 520, [255, 38, 38], 0.30 + b2 * 0.48);

    // Fire-Rim-Lit New Orleans Riverfront & French Quarter Skyline
    G.drawDetailedSkyline(ctx, HY, [
      [72, 92, 235, 0], [174, 108, 295, 22], [292, 90, 255, 0], [392, 118, 345, 36],
      [522, 106, 285, 0], [640, 114, 320, 0], [766, 116, 265, 0], [892, 104, 220, 0],
    ], BX, BY, [255, 162, 72], 0.42 + blast * 0.92, false);

    // APOCALYPTIC SUBSTATION EXPLOSION: Lightning Strike -> Blazing Fireball + Shockwave Dome + Smoke Mushroom!
    if (blast > 0.04) {
      G.glow(ctx, BX, BY, 920, [255, 168, 72], 0.85 * Math.min(1, blast + flash));
      G.drawFireball(ctx, BX, BY - 35, 295 * (0.72 + 0.42 * blast), Math.min(1, blast + flash * 0.5));
      G.drawSmokeColumn(ctx, BX, BY - 65, t, 1.65, true, 0.98);
      // Expanding white-gold shockwave ring
      if (hitT < 0.85) {
        const sr = 60 + hitT * 680;
        ctx.save(); ctx.strokeStyle = `rgba(255,236,195,${(0.75 * (1 - hitT / 0.85)).toFixed(2)})`;
        ctx.lineWidth = 7 * (1 - hitT / 0.85); ctx.beginPath(); ctx.arc(BX, BY - 35, sr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }
    if (flash > 0.06 || (t % 0.95) < 0.14) {
      G.drawLightning(ctx, BX + 45, 170, BX, BY, Math.floor(t * 4), Math.max(flash, 0.86), [190, 226, 255]);
    }

    // 76-Row Surging Mississippi Floodwaters Reflecting Red Fire & Emergency Beacons
    G.drawCinematicWater(ctx, w, HY, 1355, t, {
      topC: [162, 58, 36], midC: [38, 18, 24], botC: [12, 6, 10],
      sunX: BX, sunCol: [255, 148, 68], sunK: 0.48 + blast * 0.85, rippleC: [185, 86, 62], rows: 76,
    });

    // Iconic New Orleans French Quarter Wrought-Iron Balcony Silhouetted Against Firestorm
    ctx.strokeStyle = "#0a0608"; ctx.lineWidth = 7.5;
    for (let rx = 74; rx < w - 74; rx += 54) {
      ctx.beginPath(); ctx.moveTo(rx, 1185); ctx.lineTo(rx, 1355); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx + 27, 1258, 18, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#0a0608"; ctx.fillRect(68, 1180, w - 136, 14);
    G.drawRain(ctx, w, 1355, t, 280, -58, "rgba(255,212,188,0.52)");

    // 3-Pane Armored Command Window with Spiderweb Impact Crack, Raindrops & Crimson Console
    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 180, sillY: 1355, frameC: "#14070a", accent: "#ef4444", mullions: true,
      leftTitle: "NOLA // CAT-5 RED ALERT", leftVal: "LEVEE SURGE · -48", rightTitle: "SUBSTATION GRID", rightVal: "CRITICAL FAIL",
      alert: 1.0, drops: 64, crack: hitT > 0.08, sheenCol: [255, 140, 96],
    });
    G.drawTargetBox(ctx, BX, BY - 90, 245, "DEEP SOUTH · CAT-5 ALERT", "#ef4444", 0.5 + 0.5 * Math.sin(t * 16));
    ctx.restore();
  };
})();
