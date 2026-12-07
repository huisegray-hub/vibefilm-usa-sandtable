// Deterministic 30fps Frame Driver: USA Satellite Map + Top-Left Scenery + Full-Screen Monitor FPV
(function () {
  const DATA = window.USA_DATA;
  if (!DATA) return;

  const params = new URLSearchParams(window.location.search);
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInOutCubic = (x) => {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  let mode = "card";
  let activeCard = null;
  let cardDur = DATA.meta.card_duration_sec || 9.0;
  if (params.get("frame") === "1") document.body.classList.add("frame-mode");

  window.prepareCard = function (arg, durSec) {
    document.body.classList.add("render-mode", "frame-mode");
    if (durSec) cardDur = Number(durSec);
    const sumOv = document.getElementById("summaryOverlay");
    if (sumOv) sumOv.style.opacity = "";
    if (arg === "intro") { mode = "intro"; activeCard = null; window.renderIntro(); }
    else if (arg === "summary") { mode = "summary"; activeCard = null; window.renderSummary(); }
    else { mode = "card"; activeCard = DATA.cards[Number(arg)]; window.renderCard(Number(arg)); }
    window.setAnimTime(0);
  };

  const HUD_SELECTORS = ".usa-hud-row, .briefing-panel, .map-legend";
  function setHudOpacity(val, dy = 0) {
    document.querySelectorAll(HUD_SELECTORS).forEach((el) => {
      el.style.opacity = val.toFixed(3);
      el.style.transform = dy > 0.1 ? `translateY(${dy.toFixed(1)}px)` : "";
    });
  }

  function animateIntro(t) {
    if (window.setMapZoom) window.setMapZoom(0.0, 0.96 + 0.045 * easeOutCubic(t / 1.5));
    setHudOpacity(0);
    const recon = document.getElementById("sceneryReconCard");
    if (recon) recon.style.opacity = "0";
    const fpv = document.getElementById("fpvFullscreen");
    if (fpv) fpv.style.opacity = "0";
    const themeEl = document.getElementById("introThemeBlock");
    if (themeEl) {
      const fadeIn = easeOutCubic(t / 0.25);
      const fadeOut = t > 2.85 ? 1 - easeInOutCubic((t - 2.85) / 0.60) : 1;
      themeEl.style.opacity = (fadeIn * fadeOut).toFixed(3);
      [["hookMotto", 0.05], ["hookTitle", 0.16], ["hookDiv", 0.42], ["hookQ", 0.55], ["hookTeaser", 0.90]].forEach(([id, st]) => {
        const el = document.getElementById(id);
        if (!el) return;
        const p = easeOutCubic((t - st) / 0.34);
        el.style.opacity = p.toFixed(3);
        el.style.transform = `translateY(${((1 - p) * 20).toFixed(1)}px)`;
      });
    }
  }

  window.setAnimTime = function (tSec) {
    const t = Math.max(0, Number(tSec) || 0);
    if (mode === "intro") { animateIntro(t); return; }
    if (mode === "summary") {
      document.getElementById("summaryOverlay").style.opacity = easeOutCubic(t / 0.40).toFixed(3);
      return;
    }
    if (!activeCard) return;

    const zoomInDur = 1.00;
    const zoomOutStart = Math.max(5.5, cardDur - 0.90);
    let zoomP = 1.0;
    if (t < zoomInDur) zoomP = easeInOutCubic(t / zoomInDur);
    else if (t > zoomOutStart) zoomP = 1.0 - easeInOutCubic((t - zoomOutStart) / (cardDur - zoomOutStart));
    if (window.setMapZoom) window.setMapZoom(zoomP);

    if (activeCard.order === 1) {
      const hp = easeOutCubic((t - 0.05) / 0.85);
      setHudOpacity(hp, (1 - hp) * 18);
    } else {
      setHudOpacity(1, 0);
    }

    const recon = document.getElementById("sceneryReconCard");
    const sImg = document.getElementById("sceneryImg");
    if (recon) {
      const rIn = easeOutCubic((t - 0.25) / 0.48);
      const rOut = t > 4.95 ? 1 - easeOutCubic((t - 4.95) / 0.28) : 1;
      recon.style.opacity = (rIn * rOut).toFixed(3);
      recon.style.transform = `translateY(${((1 - rIn) * -14).toFixed(1)}px)`;
      if (sImg) sImg.style.transform = `scale(${(1.0 + clamp01((t - 0.25) / 4.8) * 0.07).toFixed(4)})`;
    }

    const fpvEl = document.getElementById("fpvFullscreen");
    const pulseEl = document.querySelector(".danger-pulse");
    let fpvOp = 0;
    if (fpvEl) {
      if (t >= 5.00 && t <= 8.45) {
        const fIn = easeOutCubic((t - 5.00) / 0.26);
        const fOut = t > 8.10 ? 1 - easeOutCubic((t - 8.10) / 0.35) : 1;
        fpvOp = fIn * fOut;
        const fpvT = Math.max(0, t - 5.00);
        if (window.renderFpvFrame) window.renderFpvFrame(activeCard, fpvT);
        const ss = String(Math.floor(fpvT) % 60).padStart(2, "0");
        const ff = String(Math.floor((fpvT % 1) * 30)).padStart(2, "0");
        const tm = document.getElementById("monTime");
        if (tm) tm.textContent = `00:00:${ss}:${ff}`;
      }
      fpvEl.style.opacity = fpvOp.toFixed(3);
    }

    const gp = clamp01((t - 0.16) / 0.85);
    const tier = DATA.tiers[activeCard.tier];
    const curScore = Math.round(activeCard.score * easeOutCubic(gp));
    if (window.renderCapitolShield) {
      window.renderCapitolShield(document.getElementById("capitolShield"), activeCard, tier, curScore);
    }
    const rp = clamp01((t - 0.20) / 0.80);
    if (window.renderFederalMatrix) {
      window.renderFederalMatrix(document.getElementById("federalMatrix"), activeCard, tier, DATA.meta.dimensions, easeOutCubic(rp));
    }

    const wave = 0.5 - 0.5 * Math.cos(((t % 1.8) / 1.8) * Math.PI * 2);
    const ring = document.getElementById("mapPulseRing");
    if (ring) {
      const br = parseFloat(ring.getAttribute("data-base-r")) || 28;
      ring.setAttribute("r", (br * (1 + wave * 0.78)).toFixed(1));
      ring.setAttribute("opacity", (0.90 - wave * 0.78).toFixed(3));
    }
    if (pulseEl) {
      const showDanger = activeCard.tier === "T5" && fpvOp < 0.05;
      pulseEl.style.opacity = showDanger ? "1" : "0";
      if (showDanger) {
        pulseEl.style.boxShadow = `inset 0 0 ${Math.round(88 + wave * 74)}px rgba(220,38,38,${(0.34 + wave * 0.46).toFixed(2)})`;
      }
    }
  };
})();
