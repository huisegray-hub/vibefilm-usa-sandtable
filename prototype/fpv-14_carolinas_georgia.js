// FPV V2 14: Carolinas & Georgia — Atlanta I-85 Dusk Megacity Gridlock & Thunderhead (Tier T3)
(function () {
  window.FPV_SCENES["carolinas_georgia_gridlock"] = function (ctx, w, h, t, G) {
    const HY = 935;
    const ox = Math.sin(t * 2.2) * 2.4, oy = Math.cos(t * 3.1) * 1.8;
    const boltA = (t % 1.65) < 0.16 ? 1 - (t % 1.65) / 0.16 : 0;
    const strobe = Math.sin(t * 14);

    G.skyGrad(ctx, w, HY, [[0, "#0c0f22"], [0.34, "#241d3c"], [0.68, "#5e334a"], [0.90, "#b55c42"], [1, "#e69454"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 42, topC: [36, 26, 56], botC: [148, 68, 62], rimC: [255, 198, 126],
      lx: 540, ly: 660, lk: 0.65 + boltA * 0.6, speed: 22, alpha: 0.54, hazeC: [232, 136, 86], hazeA: 0.36,
    });
    if (boltA > 0.05) {
      G.glow(ctx, 290, 460, 480, [195, 220, 255], boltA * 0.72);
      G.drawLightning(ctx, 275, 200, 320, HY - 120, Math.floor(t * 2), boltA, [185, 218, 255]);
    }

    // Rim-Lit Atlanta Midtown & Peachtree Skyline + Iconic Bank of America Plaza Spire
    G.drawDetailedSkyline(ctx, HY, [
      [78, 96, 305, 0], [182, 92, 365, 24], [282, 102, 330, 0], [392, 96, 385, 0],
      [602, 98, 355, 0], [708, 104, 395, 28], [820, 96, 320, 0], [924, 92, 265, 0],
    ], 540, 560, [255, 192, 126], 0.72, true);
    // Centerpiece Bank of America Plaza Obelisk Crown
    ctx.fillStyle = "#161e34"; ctx.fillRect(496, 395, 96, HY - 395);
    ctx.fillStyle = "#d4a24c"; G.poly(ctx, [[496, 395], [544, 302], [592, 395]]);
    ctx.fillStyle = "#f7f3e8"; ctx.fillRect(542, 232, 4, 72);
    G.glow(ctx, 544, 325, 175, [255, 198, 108], 0.52);

    // Massive 8-Lane Gridlocked I-85 Connector Choked with Crimson Brake-Light Sea
    G.drawPerspectiveHighway(ctx, w, HY, 1345, t, {
      speed: 0.16, roadTopW: 210, roadBotW: 1020, groundC: [22, 20, 26], asphaltC: [18, 20, 28],
      wet: true, neonA: [255, 62, 52], neonB: [255, 212, 128], lanes: 5, traffic: true,
    });
    // Dense foreground brake-light jam + Georgia State Patrol flashing lightbar
    [[260, HY + 140], [450, HY + 175], [640, HY + 165], [820, HY + 145]].forEach(([cx, cy], idx) => {
      ctx.fillStyle = "#0c101a"; ctx.fillRect(cx - 58, cy - 42, 116, 48);
      G.glow(ctx, cx - 38, cy - 18, 48, [255, 48, 42], 0.88);
      G.glow(ctx, cx + 38, cy - 18, 48, [255, 48, 42], 0.88);
      if (idx === 2) {
        G.glow(ctx, cx - 22, cy - 46, 86, strobe > 0 ? [255, 50, 50] : [56, 189, 248], 0.94);
        G.glow(ctx, cx + 22, cy - 46, 86, strobe > 0 ? [56, 189, 248] : [255, 50, 50], 0.94);
      }
    });
    G.drawRain(ctx, w, 1345, t, 145, -18, "rgba(210,224,248,0.42)");

    G.drawTargetBox(ctx, 544, 410, 215, "ATLANTA · I-85 GRIDLOCK", "#f97316", 0.5 + 0.5 * Math.sin(t * 6));
    G.drawCinematicVehicleCab(ctx, w, h, t, ox, oy, {
      status: "ATL I-85 // GRIDLOCK", speed: "14 MPH · DELAY", sub: "STORM & METRO ALERT",
      accent: "#f97316", alert: 0.42, hoodC: [42, 34, 48], drops: 38,
    });
  };
})();
