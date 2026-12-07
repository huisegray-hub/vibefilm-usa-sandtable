// Unified 5-Tier Custom SVG Face Icons (100% OS-independent & color-locked to T1..T5)
(function () {
  window.getTierFaceSvg = function (tier, size = 44, isInline = false) {
    const cls = isInline ? 'class="tier-face-inline"' : "";
    const wh = `width="${size}" height="${size}"`;
    if (tier === "T1") {
      return `<svg ${cls} ${wh} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#22c55e" stroke="#dcfce7" stroke-width="3.5" />
        <circle cx="22" cy="26" r="4" fill="#052e16" /><circle cx="42" cy="26" r="4" fill="#052e16" />
        <path d="M 19 37 Q 32 49 45 37" fill="none" stroke="#052e16" stroke-width="4.5" stroke-linecap="round" />
      </svg>`;
    }
    if (tier === "T2") {
      return `<svg ${cls} ${wh} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#f59e0b" stroke="#fef3c7" stroke-width="3.5" />
        <path d="M 15 22 L 26 18" stroke="#451a03" stroke-width="3.6" stroke-linecap="round" />
        <path d="M 49 22 L 38 18" stroke="#451a03" stroke-width="3.6" stroke-linecap="round" />
        <circle cx="22" cy="29" r="3.8" fill="#451a03" /><circle cx="42" cy="29" r="3.8" fill="#451a03" />
        <path d="M 21 44 Q 32 37 43 44" fill="none" stroke="#451a03" stroke-width="4.2" stroke-linecap="round" />
      </svg>`;
    }
    if (tier === "T3") {
      return `<svg ${cls} ${wh} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" fill="#f97316" stroke="#ffedd5" stroke-width="3.5" />
        <path d="M 15 19 L 27 25" stroke="#431407" stroke-width="4.2" stroke-linecap="round" />
        <path d="M 49 19 L 37 25" stroke="#431407" stroke-width="4.2" stroke-linecap="round" />
        <circle cx="22" cy="30" r="3.8" fill="#431407" /><circle cx="42" cy="30" r="3.8" fill="#431407" />
        <path d="M 20 46 Q 32 36 44 46" fill="none" stroke="#431407" stroke-width="4.5" stroke-linecap="round" />
      </svg>`;
    }
    if (tier === "T4") {
      return `<svg ${cls} ${wh} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <path d="M 14 20 L 6 5 L 24 12 Z" fill="#a855f7" stroke="#f3e8ff" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M 50 20 L 58 5 L 40 12 Z" fill="#a855f7" stroke="#f3e8ff" stroke-width="2.4" stroke-linejoin="round" />
        <circle cx="32" cy="34" r="26" fill="#a855f7" stroke="#f3e8ff" stroke-width="3.2" />
        <path d="M 16 23 L 28 28" stroke="#2e1065" stroke-width="4.2" stroke-linecap="round" />
        <path d="M 48 23 L 36 28" stroke="#2e1065" stroke-width="4.2" stroke-linecap="round" />
        <circle cx="22" cy="33" r="3.8" fill="#2e1065" /><circle cx="42" cy="33" r="3.8" fill="#2e1065" />
        <path d="M 20 46 Q 32 38 44 46" fill="none" stroke="#2e1065" stroke-width="4.2" stroke-linecap="round" />
      </svg>`;
    }
    return `<svg ${cls} ${wh} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <path d="M 14 20 L 5 4 L 25 12 Z" fill="#180406" stroke="#ef4444" stroke-width="2.8" stroke-linejoin="round" />
      <path d="M 50 20 L 59 4 L 39 12 Z" fill="#180406" stroke="#ef4444" stroke-width="2.8" stroke-linejoin="round" />
      <circle cx="32" cy="34" r="26" fill="#140406" stroke="#ef4444" stroke-width="3.6" />
      <path d="M 15 23 L 28 29" stroke="#ef4444" stroke-width="4.2" stroke-linecap="round" />
      <path d="M 49 23 L 36 29" stroke="#ef4444" stroke-width="4.2" stroke-linecap="round" />
      <polygon points="18,32 27,34 22,38" fill="#ff3b3b" /><polygon points="46,32 37,34 42,38" fill="#ff3b3b" />
      <path d="M 19 47 Q 32 38 45 47" fill="none" stroke="#ff3b3b" stroke-width="4.2" stroke-linecap="round" />
    </svg>`;
  };

  window.getMapPinFace = function (tier, cx, cy, r = 22) {
    const scale = (r * 2) / 64;
    const tx = cx - r, ty = cy - r;
    const inner = window.getTierFaceSvg(tier, 64, false).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    return `<g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${scale.toFixed(4)})">${inner}</g>`;
  };
})();
