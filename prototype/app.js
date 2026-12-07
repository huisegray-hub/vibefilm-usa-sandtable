// Main controller for IF YOU WERE IN THE USA — V2 Sandtable + Full-Screen Monitor FPV
(function () {
  const DATA = window.USA_DATA;
  if (!DATA) return;

  const $ = (id) => document.getElementById(id);
  const stage = $("cardStage");
  const scaler = $("stageScaler");
  const viewport = $("stageViewport");
  const summaryOverlay = $("summaryOverlay");

  let currentIndex = -1;
  let fpvActive = false;
  const params = new URLSearchParams(window.location.search);
  const formatScore = (s) => (s > 0 ? `+${s}` : `${s}`);

  function fitStage() {
    if (document.body.classList.contains("render-mode")) {
      const scale = Math.min(window.innerWidth / 1080, window.innerHeight / 1920);
      scaler.style.transform = `scale(${scale})`;
      return;
    }
    const scale = Math.min((viewport.clientWidth - 28) / 1080, (viewport.clientHeight - 28) / 1920, 1);
    scaler.style.transform = `scale(${scale})`;
  }

  function renderMiniRegionBlock(card, tier) {
    const geom = window.USA_MAP_GEOM;
    const reg = geom ? geom.regions.find((r) => r.id === card.id) : null;
    const el = $("monMiniMap");
    if (!el || !reg) return;
    const col = card.tier === "T5" ? "#ef4444" : tier.color;
    el.innerHTML = `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="miniGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="${col}" flood-opacity="0.82" />
          </filter>
        </defs>
        <path d="${reg.mini_d}" fill="${col}" fill-opacity="0.46" stroke="#f7f3e8" stroke-width="3.2" stroke-linejoin="round" filter="url(#miniGlow)" />
      </svg>`;
  }

  function setFpvVisible(show, fpvT = 1.5) {
    fpvActive = !!show;
    const ov = $("fpvFullscreen");
    if (!ov) return;
    ov.classList.toggle("visible", fpvActive);
    ov.style.opacity = fpvActive ? "1" : "0";
    if (fpvActive && currentIndex >= 0 && currentIndex < DATA.cards.length) {
      if (window.renderFpvFrame) window.renderFpvFrame(DATA.cards[currentIndex], fpvT);
    }
  }

  function renderIntro() {
    currentIndex = -1;
    setFpvVisible(false);
    summaryOverlay.classList.remove("visible");
    stage.classList.add("is-intro");
    $("introThemeBlock").classList.add("visible");
    $("introThemeBlock").style.opacity = "1";
    $("sceneryReconCard").classList.remove("visible");
    stage.dataset.tier = "T1";
    $("tacTelemetry").textContent = "USA // CONTINENTAL RECON";
    window.renderUsaMap($("usaMapSvg"), null, DATA.cards, DATA.tiers);
    syncSelectorHighlight();
  }

  function renderCard(index) {
    currentIndex = Math.max(0, Math.min(DATA.cards.length - 1, index));
    setFpvVisible(false);
    stage.classList.remove("is-intro");
    $("introThemeBlock").classList.remove("visible");
    $("introThemeBlock").style.opacity = "0";
    summaryOverlay.classList.remove("visible");

    const card = DATA.cards[currentIndex];
    const tier = DATA.tiers[card.tier];
    stage.dataset.tier = card.tier;
    stage.style.setProperty("--tier-color", tier.color);
    stage.style.setProperty("--tier-glow", tier.glow);

    $("tacTelemetry").textContent = `USA · ${String(card.order).padStart(2, "0")}/${DATA.meta.total_cards} · ${card.coords}`;
    window.renderUsaMap($("usaMapSvg"), card, DATA.cards, DATA.tiers);

    $("sceneryImg").src = card.scenery_img;
    $("sceneryMotto").textContent = card.motto || card.en_name;
    $("sceneryCaption").textContent = card.scenery_caption;
    $("sceneryReconCard").classList.add("visible");

    renderMiniRegionBlock(card, tier);
    $("monRegionName").textContent = card.name;
    $("monRegionSub").textContent = `${card.motto} · ${card.route}`;
    if ($("monEventNote")) $("monEventNote").textContent = card.fpv_note || card.highlight;
    $("monCamText").textContent = `US-SAT // CAM-${String(card.order).padStart(2, "0")}`;

    if (window.renderCapitolShield) window.renderCapitolShield($("capitolShield"), card, tier, card.score);
    if (window.renderFederalMatrix) window.renderFederalMatrix($("federalMatrix"), card, tier, DATA.meta.dimensions, 1.0);

    const badgeMap = { T1: "SAFE TIP", T2: "ADVISORY", T3: "WARNING", T4: "HIGH RISK", T5: "RED ALERT" };
    $("envPill").textContent = `★ ${card.env_tag}`;
    $("dossierHead").textContent = card.landmarks;
    $("dossierBody").innerHTML = card.summary_html;
    if ($("cautionBadge")) $("cautionBadge").textContent = badgeMap[card.tier] || "ADVISORY";
    $("dossierWarn").textContent = card.warning.replace(/^⚠\s*/, "");
    syncSelectorHighlight();
  }

  function renderSummary() {
    currentIndex = DATA.cards.length;
    setFpvVisible(false);
    stage.classList.remove("is-intro");
    $("introThemeBlock").classList.remove("visible");
    summaryOverlay.classList.add("visible");
    const counts = { T1: 0, T2: 0, T3: 0, T4: 0, T5: 0 };
    DATA.cards.forEach((c) => { counts[c.tier] += 1; });
    $("summaryTierBar").innerHTML = Object.keys(counts).map((k) => {
      const pct = (counts[k] / DATA.cards.length) * 100;
      const t = DATA.tiers[k];
      const face = window.getTierFaceSvg ? window.getTierFaceSvg(k, 22, true) : t.emoji;
      return `<div class="tier-slice" style="width:${pct}%;background:${k === "T5" ? "#7f1d1d" : t.color}">${face} ${t.name} ${counts[k]}</div>`;
    }).join("");
    $("summaryGrid").innerHTML = DATA.cards.map((c) => {
      const t = DATA.tiers[c.tier];
      const face = window.getTierFaceSvg ? window.getTierFaceSvg(c.tier, 24, true) : t.emoji;
      return `<div class="summary-chip" style="border-color:${t.color}"><div class="summary-chip-top"><span class="summary-chip-name">${face} ${c.name}</span><span class="summary-chip-score" style="color:${c.tier === "T5" ? "#ff5555" : t.color}">${formatScore(c.score)}</span></div><div class="summary-chip-hl">${c.highlight}</div><div class="summary-chip-meta">${c.motto || ""} · ${c.rating}</div></div>`;
    }).join("");
    syncSelectorHighlight();
  }

  function buildSelector() {
    $("cardSelector").innerHTML = DATA.cards.map((c, idx) =>
      `<button class="card-pill" data-index="${idx}"><span>${DATA.tiers[c.tier].emoji} ${String(c.order).padStart(2, "0")}. ${c.name}</span><span style="color:${DATA.tiers[c.tier].color}">${formatScore(c.score)}</span></button>`
    ).join("");
    $("cardSelector").querySelectorAll(".card-pill").forEach((b) => b.addEventListener("click", () => renderCard(Number(b.dataset.index))));
  }
  function syncSelectorHighlight() { document.querySelectorAll(".card-pill").forEach((b) => b.classList.toggle("active", Number(b.dataset.index) === currentIndex)); }
  $("btnPrev").addEventListener("click", () => renderCard(currentIndex > 0 ? currentIndex - 1 : DATA.cards.length - 1));
  $("btnNext").addEventListener("click", () => renderCard((currentIndex + 1) % DATA.cards.length));
  $("btnIntro").addEventListener("click", renderIntro);
  $("btnSummary").addEventListener("click", renderSummary);
  $("btnFpvToggle").addEventListener("click", () => setFpvVisible(!fpvActive, 1.5));
  $("btnRenderMode").addEventListener("click", () => { document.body.classList.toggle("render-mode"); fitStage(); });
  window.addEventListener("resize", fitStage);
  window.renderIntro = renderIntro; window.renderCard = renderCard; window.renderSummary = renderSummary; window.setFpvVisible = setFpvVisible;
  if (params.get("render") === "1") document.body.classList.add("render-mode");
  buildSelector(); fitStage(); renderIntro();
})();
