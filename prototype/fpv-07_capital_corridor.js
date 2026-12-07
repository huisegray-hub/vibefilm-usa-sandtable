// FPV V2 07: Capital Corridor — Washington D.C. National Mall Dusk & Reflecting Pool (Tier T2)
(function () {
  window.FPV_SCENES["capital_corridor_mall"] = function (ctx, w, h, t, G) {
    const HY = 890;
    const strobe = Math.sin(t * 11);

    G.skyGrad(ctx, w, HY, [[0, "#0b1630"], [0.34, "#24345c"], [0.68, "#6f445c"], [0.90, "#c87862"], [1, "#f2b880"]]);
    G.drawVolumetricClouds(ctx, w, HY, t, {
      count: 38, topC: [38, 48, 82], botC: [176, 98, 92], rimC: [255, 214, 152],
      lx: 540, ly: HY - 95, lk: 0.78, speed: 12, alpha: 0.48, hazeC: [248, 186, 134], hazeA: 0.36,
    });
    G.glow(ctx, 540, HY - 90, 520, [255, 206, 136], 0.52);

    // Iconic U.S. Capitol Dome & Neoclassical Colonade (center) + Washington Monument (right-mid)
    ctx.fillStyle = "#1c2438";
    ctx.fillRect(280, HY - 72, 520, 74);
    ctx.fillStyle = "#d8d4c8";
    ctx.fillRect(310, HY - 64, 460, 64);
    for (let cx = 324; cx <= 754; cx += 24) {
      ctx.fillStyle = "#1d273c"; ctx.fillRect(cx, HY - 56, 8, 46);
    }
    // Capitol Rotunda Drum + Illuminated White Dome + Lantern + Statue of Freedom
    ctx.fillStyle = "#e6e0d2"; ctx.fillRect(458, HY - 154, 164, 92);
    for (let cx = 466; cx <= 612; cx += 16) { ctx.fillStyle = "#2b364d"; ctx.fillRect(cx, HY - 144, 6, 48); }
    ctx.fillStyle = "#f7f3e8";
    ctx.beginPath(); ctx.arc(540, HY - 154, 78, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "rgba(176,158,136,0.45)";
    ctx.beginPath(); ctx.arc(540, HY - 154, 78, -Math.PI * 0.5, 0); ctx.lineTo(540, HY - 154); ctx.fill();
    ctx.fillStyle = "#f7f3e8"; ctx.fillRect(528, HY - 252, 24, 24);
    G.poly(ctx, [[540, HY - 278], [548, HY - 252], [532, HY - 252]]);
    G.glow(ctx, 540, HY - 190, 220, [255, 234, 176], 0.52);

    // Washington Monument Obelisk silhouette on distant right
    ctx.fillStyle = "#e2dccd";
    G.poly(ctx, [[856, HY], [862, HY - 285], [872, HY - 315], [882, HY - 285], [888, HY]]);
    G.glow(ctx, 872, HY - 305, 26, [255, 70, 60], 0.85);

    // Federal Patrol / Marine Helicopter cruising across twilight sky
    const hx = 190 + ((t * 140) % 760), hy = 435 + Math.sin(t * 2.6) * 10;
    ctx.fillStyle = "#101828"; ctx.fillRect(hx - 32, hy - 9, 64, 18); ctx.fillRect(hx - 74, hy - 3, 44, 6);
    const rot = Math.abs(Math.sin(t * 46)) * 78;
    ctx.strokeStyle = "rgba(240,248,255,0.82)"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(hx - rot, hy - 16); ctx.lineTo(hx + rot, hy - 16); ctx.stroke();
    G.glow(ctx, hx + 28, hy + 2, 34, [255, 72, 62], 0.85);

    // 76-Row National Mall Reflecting Pool Mirroring Capitol Dome & Dusk Sky
    G.drawCinematicWater(ctx, w, HY + 4, 1355, t, {
      topC: [232, 168, 132], midC: [42, 62, 98], botC: [12, 20, 38],
      sunX: 540, sunCol: [255, 232, 172], sunK: 0.72, rippleC: [118, 146, 188], rows: 76,
    });
    // Reflecting Pool stone curbs + motorcade strobe glow along Constitution Ave
    ctx.fillStyle = "#262d3d";
    G.poly(ctx, [[0, HY + 4], [240, HY + 4], [60, 1355], [0, 1355]]);
    G.poly(ctx, [[w, HY + 4], [840, HY + 4], [1020, 1355], [w, 1355]]);
    G.glow(ctx, 170, HY + 125, 190, strobe > 0 ? [239, 68, 68] : [56, 189, 248], 0.44);

    G.drawCinematicGlassFrame(ctx, w, h, t, {
      topH: 180, sillY: 1355, frameC: "#0e1626", accent: "#f3cf7a", mullions: true,
      leftTitle: "DC // CAPITOL MALL", leftVal: "MOTORCADE · WATCH", rightTitle: "BELTWAY INDEX", rightVal: "SPLIT +07",
      alert: 0, drops: 0, sheenCol: [255, 224, 176],
    });
    G.drawTargetBox(ctx, 540, HY - 165, 220, "DC MALL · CAPITAL SPLIT", "#eab308", 0.5 + 0.5 * Math.sin(t * 5));
  };
})();
