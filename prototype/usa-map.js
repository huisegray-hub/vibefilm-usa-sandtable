// Realistic Satellite-Relief USA 12-Zone Tactical Map with Mississippi, Route 66/I-95 & Border (1028 x 1120)
(function () {
  const VW = 1028;
  const VH = 1120;
  const GROUP_FILLS = {
    safe:     "rgba(22, 163, 74, 0.25)",
    caution:  "rgba(234, 179, 8, 0.19)",
    danger:   "rgba(234, 88, 12, 0.26)",
    critical: "rgba(192, 38, 211, 0.25)",
    hellfire: "rgba(220, 38, 38, 0.38)",
  };

  let fullCam = { tx: 0, ty: 0, sc: 0.35 };
  let focusCam = { tx: 0, ty: 0, sc: 1.2 };
  let activeRegionId = null;

  function computeFullCam(geom) {
    const ub = geom.usa_bbox;
    const padX = 36, padY = 80;
    const scFit = Math.min((VW - padX * 2) / ub.w, (VH - padY * 2) / ub.h);
    const sc = Math.max(scFit, VW / geom.width, VH / geom.height);
    const cx = ub.x + ub.w * 0.5;
    const cy = ub.y + ub.h * 0.5;
    const tx = Math.min(0, Math.max(VW - geom.width * sc, VW * 0.50 - cx * sc));
    const ty = Math.min(0, Math.max(VH - geom.height * sc, VH * 0.50 - cy * sc));
    return { sc, tx, ty };
  }

  function computeFocusCam(geom, reg) {
    // Anchor active zone cleanly in center-lower-right (56% X, 58% Y) so top-left scenery NEVER occludes it
    const availW = VW * 0.66;
    const availH = VH * 0.58;
    const pad = Math.max(70, Math.min(150, Math.max(reg.bbox.w, reg.bbox.h) * 0.28));
    const sc = Math.max(0.68, Math.min(availW / (reg.bbox.w + pad * 1.4), availH / (reg.bbox.h + pad * 1.4), 2.35));
    const cx = reg.bbox.x + reg.bbox.w * 0.5;
    const cy = reg.bbox.y + reg.bbox.h * 0.5;
    return { sc, tx: VW * 0.56 - cx * sc, ty: VH * 0.58 - cy * sc };
  }

  window.setMapZoom = function (p01, extraScale = 1.0) {
    const camEl = document.getElementById("mapCameraGroup");
    if (!camEl) return;
    const p = Math.max(0, Math.min(1, p01));
    const sc = fullCam.sc * Math.pow(focusCam.sc / fullCam.sc, p) * extraScale;
    const fCx = (VW * 0.50 - fullCam.tx) / fullCam.sc;
    const fCy = (VH * 0.50 - fullCam.ty) / fullCam.sc;
    const tCx = (VW * 0.56 - focusCam.tx) / focusCam.sc;
    const tCy = (VH * 0.58 - focusCam.ty) / focusCam.sc;
    const sX = VW * (0.50 + 0.06 * p);
    const sY = VH * (0.50 + 0.08 * p);
    const cx = fCx + (tCx - fCx) * p;
    const cy = fCy + (tCy - fCy) * p;
    camEl.setAttribute("transform", `translate(${(sX - cx * sc).toFixed(1)}, ${(sY - cy * sc).toFixed(1)}) scale(${sc.toFixed(4)})`);

    const hl = document.getElementById("activeRegionHighlight");
    if (hl) hl.setAttribute("opacity", (0.28 + 0.72 * p).toFixed(3));
    const badge = document.getElementById("activeEmojiBadge");
    if (badge) badge.setAttribute("opacity", Math.max(0, Math.min(1, (p - 0.22) / 0.60)).toFixed(3));

    const otherOp = Math.max(0, 1 - p * 2.2).toFixed(3);
    document.querySelectorAll("#usaMapSvg .map-other-label").forEach((el) => el.setAttribute("opacity", otherOp));
    const lmOp = Math.max(0, Math.min(1, (p - 0.30) / 0.45)).toFixed(3);
    document.querySelectorAll("#usaMapSvg .map-active-lm").forEach((el) => el.setAttribute("opacity", lmOp));
  };

  window.renderUsaMap = function (container, card, allCards, tiers) {
    const geom = window.USA_MAP_GEOM;
    if (!geom) return;
    fullCam = computeFullCam(geom);
    activeRegionId = card ? card.id : null;

    const revealedIds = new Set(card ? allCards.slice(0, card.order - 1).map((c) => c.id) : []);
    const cardById = Object.fromEntries(allCards.map((c) => [c.id, c]));
    const activeReg = card ? geom.regions.find((r) => r.id === card.id) : null;
    focusCam = activeReg ? computeFocusCam(geom, activeReg) : fullCam;

    const allUsaMaskPaths = geom.regions.map((r) => `<path d="${r.d}" fill="#000" />`).join("");

    const baseRegions = geom.regions.map((r) => {
      const c = cardById[r.id];
      const isPast = revealedIds.has(r.id);
      const tCol = c ? (c.tier === "T5" ? "#dc2626" : tiers[c.tier].color) : "#d4a24c";
      const fillAttr = isPast ? `fill="${tCol}" fill-opacity="0.30"` : `fill="${GROUP_FILLS[r.group]}"`;
      const strokeAttr = isPast ? tCol : "rgba(247,243,232,0.72)";
      return `<path d="${r.d}" ${fillAttr} stroke="${strokeAttr}" stroke-width="2.4" stroke-linejoin="round" />`;
    }).join("");

    const invSc = activeReg ? (1.0 / Math.max(0.60, focusCam.sc)) : 1.0;

    let activeOverlay = "";
    if (card && activeReg) {
      const t = tiers[card.tier];
      const tCol = card.tier === "T5" ? "#dc2626" : t.color;
      const pinR = Math.round(28 * invSc);
      const px = activeReg.lx;
      const py = activeReg.ly - Math.round(58 * invSc);
      const pinFace = window.getMapPinFace ? window.getMapPinFace(card.tier, px, py, pinR) : "";
      activeOverlay = `
        <g id="activeRegionHighlight" opacity="1">
          <path d="${activeReg.d}" fill="${tCol}" fill-opacity="0.38" stroke="#f7f3e8" stroke-width="${(3.8 * invSc).toFixed(1)}" stroke-linejoin="round" />
          <path d="${activeReg.d}" fill="none" stroke="${tCol}" stroke-width="${(11 * invSc).toFixed(1)}" opacity="0.48" stroke-linejoin="round" />
        </g>
        <g id="activeEmojiBadge" opacity="1">
          <circle id="mapPulseRing" data-base-r="${(pinR + 4 * invSc).toFixed(1)}" cx="${px}" cy="${py}" r="${(pinR + 4 * invSc).toFixed(1)}" fill="none" stroke="${tCol}" stroke-width="${(3.8 * invSc).toFixed(1)}" opacity="0.92" />
          <circle cx="${px}" cy="${py}" r="${(pinR + 2 * invSc).toFixed(1)}" fill="rgba(10,16,30,0.90)" />
          ${pinFace}
        </g>`;
    }

    const geoLblSvg = geom.geo_labels.map((g) => {
      const col = g.kind === "alert" ? "#ff7b6b" : (g.kind === "sea" ? "rgba(125,211,252,0.88)" : "rgba(243,207,122,0.62)");
      const fs = g.kind === "sea" ? 36 : (g.kind === "alert" ? 32 : 34);
      return `<text x="${g.x}" y="${g.y}" text-anchor="middle" fill="${col}" font-size="${fs}" font-weight="900" letter-spacing="4" paint-order="stroke" stroke="rgba(8,14,26,0.88)" stroke-width="6">${g.text}</text>`;
    }).join("");

    const lmColors = { city: "#f7f3e8", sect: "#7dd3fc", danger: "#ff7466" };
    const lmsSvg = !activeRegionId ? "" : geom.landmarks.filter((l) => l.zone === activeRegionId).map((l) => {
      const lmFs = Math.round(19 * invSc);
      const lmDot = Math.max(2.8, 4.6 * invSc);
      const dx = l.anc === "start" ? lmDot * 2.2 : (l.anc === "end" ? -lmDot * 2.2 : 0);
      const dy = l.anc === "middle" ? lmFs * 1.15 : lmFs * 0.32;
      return `<g class="map-active-lm"><circle cx="${l.x}" cy="${l.y}" r="${lmDot.toFixed(1)}" fill="${lmColors[l.kind]}" stroke="#080e1a" stroke-width="${(1.6 * invSc).toFixed(1)}" />` +
        `<text x="${(l.x + dx).toFixed(1)}" y="${(l.y + dy).toFixed(1)}" text-anchor="${l.anc}" fill="${lmColors[l.kind]}" font-size="${lmFs}" font-weight="800" paint-order="stroke" stroke="#080e1a" stroke-width="${(4.5 * invSc).toFixed(1)}">${l.name}</text></g>`;
    }).join("");

    const labelsSvg = geom.regions.map((r) => {
      const isAct = r.id === activeRegionId;
      const isOther = activeRegionId && !isAct;
      const cls = isOther ? 'class="map-other-label"' : "";
      const effFs = isAct ? Math.round(40 * invSc) : Math.round(r.fs * 1.55);
      const sw = isAct ? (7.5 * invSc).toFixed(1) : "11";
      return `<text ${cls} x="${r.lx}" y="${r.ly}" text-anchor="middle" opacity="${isOther ? 0 : 1}" fill="${isAct ? "#ffffff" : "#f7f3e8"}" font-size="${effFs}" font-weight="900" letter-spacing="2" paint-order="stroke" stroke="#080e1a" stroke-width="${sw}">${r.name}</text>`;
    }).join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg">
        <defs><mask id="outsideUsaDim"><rect width="${geom.width}" height="${geom.height}" fill="#fff" />${allUsaMaskPaths}</mask></defs>
        <g id="mapCameraGroup">
          <image href="${geom.basemap}" x="0" y="0" width="${geom.width}" height="${geom.height}" preserveAspectRatio="none" />
          <rect x="0" y="0" width="${geom.width}" height="${geom.height}" fill="rgba(8,14,26,0.50)" mask="url(#outsideUsaDim)" />
          ${geoLblSvg}
          <path d="${geom.highway_lane}" fill="none" stroke="#f3cf7a" stroke-width="5.0" stroke-dasharray="16 10" opacity="0.80" />
          ${baseRegions}
          <path d="${geom.river_path}" fill="none" stroke="#0284c7" stroke-width="9.0" stroke-linecap="round" stroke-linejoin="round" opacity="0.48" />
          <path d="${geom.river_path}" fill="none" stroke="#38bdf8" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.92" />
          <path d="${geom.border_line}" fill="none" stroke="#ef4444" stroke-width="6.5" stroke-dasharray="12 8" opacity="0.95" />
          ${lmsSvg}${activeOverlay}${labelsSvg}
        </g>
      </svg>`;
    window.setMapZoom(card ? 1.0 : 0.0);
  };
})();
