// 100% Original American HUD Architecture (COMPLETELY DISTINCT from Sudan's Compass + Horizontal Bars):
// 1. Left Module (376x402): Authentic U.S. Interstate Highway Shield Score + 5-Level DEFCON Status Ladder
// 2. Right Module (636x402): Dual Tactical Display — 6-Axis Hexagonal Radar Spider + 6 Vertical LED Spectrum Columns
(function () {
  function sevCol(val) {
    if (val <= 32) return "#22c55e";
    if (val <= 58) return "#eab308";
    if (val <= 80) return "#f97316";
    return "#ef4444";
  }

  // 1. Left Module: U.S. Interstate Highway Shield + 5-Tier DEFCON Status Ladder
  window.renderCapitolShield = function (container, card, tier, displayScore) {
    if (!container || !card || !tier) return;
    const tCol = card.tier === "T5" ? "#ff3b30" : tier.color;
    const scoreStr = displayScore > 0 ? `+${displayScore}` : `${displayScore}`;
    const route = card.route || "US-1";

    const levels = [
      { id: "T1", code: "LV-1", name: "LIVABLE", col: "#22c55e" },
      { id: "T2", code: "LV-2", name: "MIXED", col: "#eab308" },
      { id: "T3", code: "LV-3", name: "STRAINED", col: "#f97316" },
      { id: "T4", code: "LV-4", name: "CRITICAL", col: "#d946ef" },
      { id: "T5", code: "LV-5", name: "RED ZONE", col: "#ef4444" },
    ];

    const ladderSvg = levels.map((lv, i) => {
      const y = 216 + i * 33;
      const act = card.tier === lv.id;
      const bg = act ? lv.col : "rgba(25, 42, 74, 0.55)";
      const op = act ? "0.95" : "0.42";
      const txtC = act ? "#070c16" : "rgba(215, 224, 240, 0.52)";
      const indicator = act
        ? `<polygon points="20,${y + 6} 31,${y + 13} 20,${y + 20}" fill="#f7f3e8" />` +
          `<circle cx="338" cy="${y + 13}" r="5" fill="#fff8e0" />`
        : `<circle cx="338" cy="${y + 13}" r="3.5" fill="${lv.col}" opacity="0.45" />`;
      return `
        <g opacity="${act ? 1 : 0.72}">
          <rect x="36" y="${y}" width="318" height="26" rx="4" fill="${bg}" fill-opacity="${op}" stroke="${act ? "#fff7dc" : "rgba(212,162,76,0.28)"}" stroke-width="${act ? 1.8 : 1}" />
          ${indicator}
          <text x="50" y="${y + 18}" fill="${txtC}" font-size="13.5" font-weight="900" font-family="Consolas, monospace">${lv.code}</text>
          <text x="195" y="${y + 18.5}" text-anchor="middle" fill="${txtC}" font-size="14" font-weight="900" letter-spacing="1.5">${lv.name}</text>
        </g>`;
    }).join("");

    // Authentic curved U.S. Interstate Highway Shield path centered at x=188
    const shieldBody = "M 54 54 C 54 142, 98 176, 188 192 C 278 176, 322 142, 322 54 Z";
    const shieldCrown = "M 54 54 C 58 24, 102 16, 128 26 C 154 36, 174 26, 188 16 C 202 26, 222 36, 248 26 C 274 16, 318 24, 322 54 Z";

    container.innerHTML = `
      <svg viewBox="0 0 376 402" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="shieldPanelBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#162747" stop-opacity="0.97" />
            <stop offset="100%" stop-color="#09101f" stop-opacity="0.99" />
          </linearGradient>
          <linearGradient id="interstateBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e3c72" />
            <stop offset="100%" stop-color="#0f2042" />
          </linearGradient>
          <filter id="usaGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect x="4" y="4" width="368" height="394" rx="8" fill="url(#shieldPanelBg)" stroke="#d4a24c" stroke-width="2.0" />
        <rect x="12" y="12" width="352" height="378" rx="4" fill="none" stroke="rgba(212,162,76,0.24)" stroke-width="1" />

        <!-- Authentic U.S. Interstate Shield -->
        <path d="${shieldCrown}" fill="#b22234" stroke="#f7f3e8" stroke-width="3.2" stroke-linejoin="round" />
        <path d="${shieldBody}" fill="url(#interstateBlue)" stroke="#f7f3e8" stroke-width="3.2" stroke-linejoin="round" />
        <line x1="56" y1="54" x2="320" y2="54" stroke="#f7f3e8" stroke-width="2.8" />
        <text x="188" y="46" text-anchor="middle" fill="#f7f3e8" font-size="14.5" font-weight="900" letter-spacing="2.2">INTERSTATE · ${route}</text>

        <text x="188" y="80" text-anchor="middle" fill="#f3cf7a" font-size="14" font-weight="800" letter-spacing="1.6">★ ${card.rating} ★</text>
        <text id="crestScoreText" x="188" y="140" text-anchor="middle" fill="${tCol}" font-size="62" font-weight="900" font-family="Consolas, 'Segoe UI', sans-serif" filter="url(#usaGlow)">${scoreStr}</text>
        <text x="188" y="166" text-anchor="middle" fill="#cbd5e1" font-size="13" font-weight="800" letter-spacing="1.8">COMPOSITE SCORE</text>

        <!-- 5-Tier Federal DEFCON Status Ladder -->
        <text x="36" y="208" fill="#f3cf7a" font-size="12.5" font-weight="900" letter-spacing="1.5">FEDERAL ALERT LADDER</text>
        ${ladderSvg}
      </svg>`;
  };

  // 2. Right Module (636x402): Dual Tactical Display — Hexagonal 6-Axis Radar + 6 Vertical LED Spectrum Columns
  window.renderFederalMatrix = function (container, card, tier, dims, animP = 1.0) {
    if (!container || !card || !tier || !dims) return;
    const p = Math.max(0.05, Math.min(1, animP));
    const tCol = card.tier === "T5" ? "#ff3b30" : tier.color;
    const RCX = 160, RCY = 236, RR = 104;

    // 4 Concentric Hexagonal Radar Grids
    const rings = [0.25, 0.50, 0.75, 1.0].map((f) => {
      const pts = dims.map((_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
        return `${(RCX + Math.cos(a) * RR * f).toFixed(1)},${(RCY + Math.sin(a) * RR * f).toFixed(1)}`;
      }).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="rgba(212,162,76,${f === 1 ? 0.52 : 0.22})" stroke-width="${f === 1 ? 1.6 : 1}" />`;
    }).join("");

    // Radial Spokes & Axis Labels
    const spokesAndLabels = dims.map((d, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const ex = RCX + Math.cos(a) * RR, ey = RCY + Math.sin(a) * RR;
      const lx = RCX + Math.cos(a) * (RR + 28), ly = RCY + Math.sin(a) * (RR + 23) + 6;
      return `<line x1="${RCX}" y1="${RCY}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="rgba(212,162,76,0.26)" stroke-width="1" />` +
        `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="#f7f3e8" font-size="13.5" font-weight="900">${d.label}</text>`;
    }).join("");

    // Animated Radar Data Polygon & Vertices
    const dataPts = dims.map((d, i) => {
      const raw = Number((card.risks && card.risks[d.key]) || 20);
      const val = (raw * p) / 100;
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      return [RCX + Math.cos(a) * RR * val, RCY + Math.sin(a) * RR * val, Math.round(raw * p), raw];
    });
    const polyStr = dataPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const dotsSvg = dataPts.map(([x, y, _, raw]) =>
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.8" fill="${sevCol(raw)}" stroke="#fff8e0" stroke-width="1.6" />`
    ).join("");

    // Right Half: 6 Vertical LED Spectrum Columns (x = 326..614, baseline y = 344, maxH = 220)
    const BAR_BASE = 344, BAR_MAX = 216, SEG_N = 12;
    const eqSvg = dims.map((d, i) => {
      const raw = Number((card.risks && card.risks[d.key]) || 20);
      const val = Math.round(raw * p);
      const lit = Math.max(1, Math.min(SEG_N, Math.round((val / 100) * SEG_N)));
      const bx = 330 + i * 48;
      const col = sevCol(raw);
      let segs = "";
      for (let s = 0; s < SEG_N; s++) {
        const sy = BAR_BASE - (s + 1) * (BAR_MAX / SEG_N) + 3;
        const on = s < lit;
        const sc = s < 4 ? "#22c55e" : (s < 7 ? "#eab308" : (s < 10 ? "#f97316" : "#ef4444"));
        segs += `<rect x="${bx}" y="${sy.toFixed(1)}" width="34" height="13" rx="2" fill="${on ? sc : "rgba(247,243,232,0.08)"}" stroke="${on ? "rgba(255,250,235,0.35)" : "rgba(212,162,76,0.14)"}" stroke-width="0.9" />`;
      }
      const topY = BAR_BASE - lit * (BAR_MAX / SEG_N) - 6;
      return `${segs}
        <text x="${bx + 17}" y="${topY.toFixed(1)}" text-anchor="middle" fill="${col}" font-size="17" font-weight="900" font-family="Consolas, monospace">${val}</text>
        <text x="${bx + 17}" y="368" text-anchor="middle" fill="#f7f3e8" font-size="10.5" font-weight="900" letter-spacing="0.4">${d.label}</text>`;
    }).join("");

    container.innerHTML = `
      <svg viewBox="0 0 636 402" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fedPanelBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#162747" stop-opacity="0.97" />
            <stop offset="100%" stop-color="#09101f" stop-opacity="0.99" />
          </linearGradient>
          <filter id="fedGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4.0" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect x="4" y="4" width="628" height="394" rx="8" fill="url(#fedPanelBg)" stroke="#d4a24c" stroke-width="2.0" />
        <rect x="10" y="10" width="616" height="44" rx="4" fill="#101f3a" stroke="rgba(212,162,76,0.36)" stroke-width="1" />
        <text x="24" y="38" fill="#f3cf7a" font-size="17.5" font-weight="900" letter-spacing="1.6">★ 6-AXIS RADAR &amp; RISK SPECTRUM</text>
        <text x="612" y="37" text-anchor="end" fill="#cbd5e1" font-size="14" font-weight="800" letter-spacing="1.4">${card.motto || card.en_name}</text>

        <!-- Vertical divider between Radar & Equalizer -->
        <line x1="312" y1="68" x2="312" y2="380" stroke="rgba(212,162,76,0.32)" stroke-width="1.4" stroke-dasharray="4 5" />

        <!-- Left: 6-Axis Hexagonal Radar -->
        <text x="160" y="84" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="800" letter-spacing="1.8">HEX-RADAR PROFILE</text>
        ${rings}${spokesAndLabels}
        <polygon points="${polyStr}" fill="${tCol}" fill-opacity="0.34" stroke="${tCol}" stroke-width="2.8" filter="url(#fedGlow)" />
        ${dotsSvg}

        <!-- Right: 6 Vertical LED Spectrum Columns -->
        <text x="472" y="84" text-anchor="middle" fill="#93c5fd" font-size="13" font-weight="800" letter-spacing="1.8">6-AXIS RISK SPECTRUM (0-100)</text>
        <line x1="324" y1="345" x2="618" y2="345" stroke="rgba(243,207,122,0.52)" stroke-width="1.6" />
        ${eqSvg}
      </svg>`;
  };
})();
