/* =========================================================================
   POKÉKANJI MODO TRYHARD (MUERTE SÚBITA N5 → N1):
   - Tryhard Kanjis (todos los Kanjis en orden estricto N5 -> N1)
   - Tryhard Conjuntos (todos los Conjuntos en orden estricto N5 -> N1)
   - 1 fallo (error, tiempo o saltar) = vuelta al #1
   - Panel "💀 TORRE" con posición actual, récord, última caída y mapa 18 pisos
   - +4 Logros Tryhard (Total: 56) · +100% Monedas y XP
   ========================================================================= */
(function () {
  if (window.__POKEKANJI_TRYHARD_LOADED__) return;
  window.__POKEKANJI_TRYHARD_LOADED__ = true;

  /* -----------------------------------------------------------------------
     1. CSS PARA MODOS TRYHARD, BARRA DE PROGRESO Y MODAL DE TORRE
     ----------------------------------------------------------------------- */
  const css = document.createElement("style");
  css.textContent = `
    .mode-btn.active-tryhard {
      background: linear-gradient(135deg, #d90429, #8d0801, #ff4d6d);
      color: #fff;
      text-shadow: 2px 2px 0 #000;
      box-shadow: 0 4px 0 #111, 0 0 16px rgba(217, 4, 41, 0.75);
      animation: shinyPulse 1.4s infinite;
    }
    .tryhard-card {
      background: var(--panel-inner);
      border: 3px solid #ef476f;
      border-radius: 8px;
      padding: 14px;
      margin-bottom: 14px;
    }
    .tryhard-card.comp { border-color: #c77dff; }
    .tryhard-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
    }
    .tryhard-title {
      font-family: var(--font-pixel);
      font-size: 11px;
      color: var(--accent-yellow);
    }
    .tryhard-stats {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
      gap: 8px;
      margin-bottom: 10px;
    }
    .th-stat {
      background: rgba(255, 255, 255, 0.04);
      border: 2px solid #3c4b75;
      border-radius: 6px;
      padding: 8px;
      text-align: center;
    }
    .th-stat-val {
      font-family: var(--font-pixel);
      font-size: 11px;
      color: var(--accent-green);
      margin-top: 4px;
    }
    .th-stat-val.gold { color: var(--accent-yellow); }
    .th-stat-val.red { color: var(--accent-red); }
    .tower-floors {
      display: grid;
      grid-template-columns: repeat(9, 1fr);
      gap: 4px;
      margin-top: 8px;
    }
    .tower-floor {
      font-family: var(--font-pixel);
      font-size: 7px;
      text-align: center;
      padding: 5px 2px;
      border-radius: 4px;
      background: #141a2b;
      border: 2px solid #354163;
      color: #6d7ca6;
    }
    .tower-floor.best { border-color: var(--border-gold); color: var(--accent-yellow); }
    .tower-floor.cleared { background: #144d3c; border-color: #06d6a0; color: #fff; }
    .tower-floor.current { background: #b5173e; border-color: #fff; color: #fff; animation: shinyPulse 1.2s infinite; }

    @media (max-width: 560px) {
      .tower-floors { grid-template-columns: repeat(6, 1fr); }
    }
  `;
  document.head.appendChild(css);

  /* -----------------------------------------------------------------------
     2. GUARDADO COMPATIBLE (SAVE.tryhard)
     ----------------------------------------------------------------------- */
  function defaultTryhardSlot() {
    return {
      current: 0,         // Índice actual (0 = #1)
      best: 0,            // Récord de aciertos seguidos alcanzados
      bestKanji: "",      // Último Kanji/Conjunto superado en el récord
      bestLevel: 1,
      lastCleared: "",    // Último superado en la run actual
      lastFailIdx: 0,     // Puesto donde fallaste la última vez
      lastFailKanji: "",
      lastFailMeaning: "",
      lastFailReading: "",
      runs: 0,
      clears: 0           // Veces que completaste la torre entera
    };
  }

  function ensureTryhardSave() {
    if (!SAVE.tryhard || typeof SAVE.tryhard !== "object") SAVE.tryhard = {};
    SAVE.tryhard.kanji = Object.assign(defaultTryhardSlot(), SAVE.tryhard.kanji || {});
    SAVE.tryhard.compound = Object.assign(defaultTryhardSlot(), SAVE.tryhard.compound || {});
  }
  ensureTryhardSave();

  const _prevLoadSave = loadSave;
  loadSave = function () {
    const s = _prevLoadSave();
    SAVE = s;
    ensureTryhardSave();
    return SAVE;
  };
  const _prevDefaultSave = defaultSave;
  defaultSave = function () {
    const s = _prevDefaultSave();
    s.tryhard = { kanji: defaultTryhardSlot(), compound: defaultTryhardSlot() };
    return s;
  };

  /* -----------------------------------------------------------------------
     3. LISTAS ORDENADAS ESTRICTAS (NIVEL 1 N5 -> NIVEL 18 N1/JŌYŌ)
     ----------------------------------------------------------------------- */
  function getOrderedTryhardList(kind) {
    const lmap = kind === "compound" ? window.COMPOUND_LEVEL_MAP : LEVEL_MAP;
    const out = [];
    for (let lv = 1; lv <= 18; lv++) {
      const arr = lmap[lv] || [];
      for (let i = 0; i < arr.length; i++) out.push(arr[i]);
    }
    return out;
  }

  function isTryhardMode() {
    return SAVE.gameMode === "tryhard_kanji" || SAVE.gameMode === "tryhard_compound";
  }

  function currentTryhardKind() {
    return SAVE.gameMode === "tryhard_compound" ? "compound" : "kanji";
  }

  /* -----------------------------------------------------------------------
     4. +4 LOGROS TRYHARD (TOTAL: 56 LOGROS)
     ----------------------------------------------------------------------- */
  ACHIEVEMENTS.push(
    { id: "th_k_25",  icon: "💀", name: "Superviviente N5",     desc: "Llega al #25 en Tryhard Kanjis sin fallar.",     coins: 400,   reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 25 },
    { id: "th_k_100", icon: "🔥", name: "Torre de Acero",       desc: "Llega al #100 en Tryhard Kanjis sin fallar.",    coins: 2500,  reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 100 },
    { id: "th_k_500", icon: "👑", name: "Titán del Tryhard",    desc: "Llega al #500 en Tryhard Kanjis sin fallar.",    coins: 15000, reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 500 },
    { id: "th_c_50",  icon: "⚔️", name: "Maestro Sin Fallos",   desc: "Llega al #50 en Tryhard Conjuntos sin fallar.",  coins: 1800,  reward: null, check: s => (s.tryhard?.compound?.best || 0) >= 50 }
  );

  /* -----------------------------------------------------------------------
     5. INYECTAR BOTONES EN LA BARRA DE MODOS + MODALES DE TORRE Y DERROTA
     ----------------------------------------------------------------------- */
  const modeBar = document.getElementById("modeSwitcherBar");
  if (modeBar && !document.getElementById("btnModeTryhardK")) {
    modeBar.insertAdjacentHTML("beforeend", `
      <button class="mode-btn" id="btnModeTryhardK" onclick="switchGameMode('tryhard_kanji')" title="Todos los Kanjis en orden N5→N1 · 1 fallo = volver al #1 · x2 monedas">💀 TRYHARD K</button>
      <button class="mode-btn" id="btnModeTryhardC" onclick="switchGameMode('tryhard_compound')" title="Todos los Conjuntos en orden N5→N1 · 1 fallo = volver al #1 · x2 monedas">💀 TRYHARD C</button>
      <button class="mode-btn" id="btnOpenTryhardTower" onclick="openTryhardModal()" title="Ver dónde te quedaste y récords de ambos modos Tryhard" style="background:#381c2b;color:#ffd166;border-color:#ef476f;">🏰 VER TORRE</button>
    `);
  }

  document.body.insertAdjacentHTML("beforeend", `
    <!-- MODAL: DÓNDE TE QUEDASTE / TORRE TRYHARD -->
    <div class="modal-backdrop" id="tryhardModal">
      <div class="pmd-box modal-card">
        <div class="modal-header">
          <div class="modal-title">💀 TORRE TRYHARD — DÓNDE TE QUEDASTE (N5 → N1)</div>
          <button class="btn btn-red" onclick="closeModal('tryhardModal')">✖ CERRAR</button>
        </div>
        <div class="modal-body" id="tryhardModalBody"></div>
      </div>
    </div>

    <!-- MODAL: DERROTA TRYHARD (VUELTA AL #1) -->
    <div class="modal-backdrop" id="tryhardFailModal">
      <div class="pmd-box modal-card compact" style="border-color:#ef476f;">
        <div class="modal-header" style="border-bottom-color:#ef476f;">
          <div class="modal-title" style="color:#ef476f;">💀 ¡DERROTA EN MODO TRYHARD!</div>
        </div>
        <div class="modal-body" id="tryhardFailBody" style="text-align:center;"></div>
      </div>
    </div>
  `);

  /* -----------------------------------------------------------------------
     6. CAMBIO DE MODO Y MECÁNICA DE MUERTE SÚBITA EN ORDEN N5 → N1
     ----------------------------------------------------------------------- */
  const _prevSwitchMode = window.switchGameMode;
  window.switchGameMode = function (mode) {
    if (mode === "tryhard_kanji" || mode === "tryhard_compound") {
      const kind = mode === "tryhard_compound" ? "compound" : "kanji";
      const list = getOrderedTryhardList(kind);
      if (!list.length) {
        SFX.wrong();
        setDialogue("⚠️ No hay elementos cargados todavía para este modo Tryhard.", "bad");
        return;
      }
      SAVE.gameMode = mode;
      persistSave();
      SFX.encounter();
      startEncounter();
      return;
    }
    _prevSwitchMode(mode);
  };

  // Bloquear pistas en Tryhard (¡es modo Tryhard puro!)
  const _prevHint = window.useProgressiveHint;
  window.useProgressiveHint = function () {
    if (isTryhardMode()) {
      SFX.wrong();
      setDialogue("💀 ¡Sin pistas en Modo Tryhard! Solo vale tu memoria.", "bad");
      return;
    }
    _prevHint();
  };

  // No mostrar modal de descubrimiento (spoilers) en Tryhard
  const _prevOpenDisc = openDiscoveryModal;
  openDiscoveryModal = function (entry) {
    if (isTryhardMode()) {
      isPaused = false;
      SFX.encounter();
      return;
    }
    _prevOpenDisc(entry);
  };

  // Seleccionar SIEMPRE el siguiente Kanji/Conjunto exacto en orden N5 -> N1
  const _prevPickNext = pickNextEntry;
  pickNextEntry = function (forceDiscover = false) {
    if (isTryhardMode()) {
      const kind = currentTryhardKind();
      const list = getOrderedTryhardList(kind);
      const st = SAVE.tryhard[kind];
      if (!list.length) return null;
      if (st.current >= list.length) st.current = 0;
      return list[st.current];
    }
    return _prevPickNext(forceDiscover);
  };

  // Fondo dinámico según el nivel del Kanji actual en Tryhard
  const _prevDrawBg = drawBackground;
  drawBackground = function (time) {
    if (isTryhardMode() && currentEntry) {
      const savedLv = SAVE.currentLevel;
      SAVE.currentLevel = currentEntry.level;
      _prevDrawBg(time);
      SAVE.currentLevel = savedLv;
      return;
    }
    _prevDrawBg(time);
  };

  const _prevStartEnc = startEncounter;
  startEncounter = function (specificEntry = null, forceDiscover = false) {
    _prevStartEnc(specificEntry, forceDiscover);
    if (isTryhardMode() && currentEntry) {
      const meta = LEVEL_META[currentEntry.level - 1];
      document.getElementById("arenaWrapper").classList.toggle("shiny-arena", meta.shiny);
      document.getElementById("kanjiCard").classList.toggle("shiny", meta.shiny);
      document.getElementById("portraitFrame").classList.toggle("shiny", meta.shiny);
      updateTopHUD();
    }
  };

  // Acierto en Tryhard: avanzar +1 en orden, guardar récord y +100% monedas/XP!
  const _prevHandleCorrect = handleCorrectCapture;
  handleCorrectCapture = function () {
    if (!isTryhardMode()) return _prevHandleCorrect();

    const kind = currentTryhardKind();
    const list = getOrderedTryhardList(kind);
    const st = SAVE.tryhard[kind];
    const entry = currentEntry;
    const prevCoins = SAVE.coins;
    const prevXp = SAVE.xp;

    st.current++;
    st.lastCleared = entry.kanji;
    let newRecord = false;
    if (st.current > st.best) {
      st.best = st.current;
      st.bestKanji = entry.kanji;
      st.bestLevel = entry.level;
      newRecord = true;
    }

    _prevHandleCorrect();

    // Bonus Tryhard: +100% extra de monedas y XP!
    const extraC = Math.max(0, SAVE.coins - prevCoins);
    const extraX = Math.max(0, SAVE.xp - prevXp);
    SAVE.coins += extraC;
    SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + extraC;
    SAVE.xp += extraX;

    // ¿Completó la torre entera?!
    if (st.current >= list.length) {
      st.clears = (st.clears || 0) + 1;
      st.current = 0;
      SAVE.coins += 50000;
      SAVE.stats.totalCoinsEarned += 50000;
      spawnFloatMsg("👑 ¡TORRE TRYHARD COMPLETADA! +50.000🪙", "#ffd166");
    } else if (newRecord && st.current % 5 === 0) {
      spawnFloatMsg(`🏆 ¡NUEVO RÉCORD #${st.current}!`, "#ffd166");
    }

    persistSave();
    updateTopHUD();
    checkAchievements();
  };

  // 1 SOLO FALLO (respuesta incorrecta, tiempo agotado o saltar) = VUELTA AL #1!
  function triggerTryhardFail(reason) {
    if (isAnimating || !currentEntry) return;
    isAnimating = true;
    isPaused = true;

    // Sonido dramático de derrota 8-bit
    SFX.wrong();
    setTimeout(() => SFX.flee(), 180);

    const kind = currentTryhardKind();
    const list = getOrderedTryhardList(kind);
    const st = SAVE.tryhard[kind];
    const entry = currentEntry;
    const reachedNum = st.current + 1;
    const clearedBefore = st.current;
    const meta = LEVEL_META[entry.level - 1];

    st.runs = (st.runs || 0) + 1;
    st.lastFailIdx = reachedNum;
    st.lastFailKanji = entry.kanji;
    st.lastFailMeaning = entry.meanings[0];
    st.lastFailReading = entry.readings[0] || "";
    st.current = 0; // ¡VUELTA A EMPEZAR DESDE EL #1!
    st.lastCleared = "";

    // Registrar en Clínica de Fallos para que pueda repasarlo luego
    SAVE.mistakes[entry.uid] = Math.min(5, (SAVE.mistakes[entry.uid] || 0) + 1);
    SAVE.streak = 0;
    SAVE.stats.noFuriStreak = 0;
    persistSave();
    updateTopHUD();

    const arena = document.getElementById("arenaWrapper");
    arena.classList.remove("anim-screen-shake");
    void arena.offsetWidth;
    arena.classList.add("anim-screen-shake");
    renderBuddy("Sad", "¡Ánimo! ¡Otro intento!");

    document.getElementById("tryhardFailBody").innerHTML = `
      <div style="font-size:20px;color:#ff8fa3;margin-bottom:8px;">${reason}</div>
      <div style="background:var(--panel-inner);border:3px solid var(--accent-yellow);border-radius:8px;padding:12px;margin:8px 0;">
        <div style="font-family:var(--font-pixel);font-size:9px;color:var(--accent-blue);">
          CAÍSTE EN EL #${reachedNum} / ${list.length} · NV.${entry.level} (${meta.jlpt})
        </div>
        <div style="font-family:var(--font-kanji);font-weight:700;font-size:56px;color:#fff;line-height:1.15;margin:6px 0;">${entry.kanji}</div>
        <div style="font-family:var(--font-kanji);font-size:22px;color:var(--accent-yellow);">${entry.readings.join(" · ")} (${hiraganaToRomaji(entry.readings[0] || "")})</div>
        <div style="font-family:var(--font-pixel);font-size:13px;color:var(--accent-green);margin-top:6px;">${entry.meanings.join(", ").toUpperCase()}</div>
      </div>
      <div style="font-size:20px;margin:10px 0;">
        Superados en este intento: <strong style="color:var(--accent-blue);">${clearedBefore}</strong> &nbsp;|&nbsp;
        🏆 Récord: <strong style="color:var(--accent-yellow);">${st.best}/${list.length}</strong>
      </div>
      <div style="font-size:17px;color:var(--text-muted);margin-bottom:12px;">
        (Guardado en tu 🩺 Clínica de Fallos para que puedas repasarlo)
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button class="btn btn-red" style="font-size:11px;padding:11px 18px;" onclick="retryTryhardFromOne()">🔥 REINTENTAR DESDE #1</button>
        <button class="btn btn-dark" style="font-size:10px;padding:11px 14px;" onclick="document.getElementById('tryhardFailModal').classList.remove('open');openTryhardModal();">🏰 VER TORRE</button>
      </div>
    `;
    document.getElementById("tryhardFailModal").classList.add("open");
  }

  window.retryTryhardFromOne = function () {
    document.getElementById("tryhardFailModal").classList.remove("open");
    isAnimating = false;
    isPaused = false;
    startEncounter();
  };

  const _prevHandleWrong = handleWrongAnswer;
  handleWrongAnswer = function () {
    if (isTryhardMode()) {
      SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1;
      triggerTryhardFail("❌ Respuesta incorrecta — ¡Un fallo y vuelves al #1!");
      return;
    }
    _prevHandleWrong();
  };

  const _prevHandleTimeout = handleTimeOut;
  handleTimeOut = function (skipped = false) {
    if (isTryhardMode()) {
      if (!skipped) SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1;
      triggerTryhardFail(skipped ? "💨 Saltaste en Modo Tryhard — ¡Vuelves al #1!" : "⏰ ¡Se acabó el tiempo — Vuelves al #1!");
      return;
    }
    _prevHandleTimeout(skipped);
  };

  /* -----------------------------------------------------------------------
     7. HUD EN VIVO + PANEL "🏰 TORRE TRYHARD" (VER DÓNDE TE QUEDASTE)
     ----------------------------------------------------------------------- */
  const _prevUpdateHUD = updateTopHUD;
  updateTopHUD = function () {
    _prevUpdateHUD();

    const tk = SAVE.tryhard.kanji;
    const tc = SAVE.tryhard.compound;
    const bK = document.getElementById("btnModeTryhardK");
    const bC = document.getElementById("btnModeTryhardC");

    if (bK) {
      bK.className = "mode-btn" + (SAVE.gameMode === "tryhard_kanji" ? " active-tryhard" : "");
      bK.textContent = `💀 TRYHARD K (#${tk.current + 1})`;
    }
    if (bC) {
      bC.className = "mode-btn" + (SAVE.gameMode === "tryhard_compound" ? " active-tryhard" : "");
      bC.textContent = `💀 TRYHARD C (#${tc.current + 1})`;
    }

    if (isTryhardMode()) {
      ["btnModeKanji", "btnModeCompound", "btnModeSupreme", "btnModeMistakes"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.className = "mode-btn";
      });

      const kind = currentTryhardKind();
      const list = getOrderedTryhardList(kind);
      const st = SAVE.tryhard[kind];
      const meta = currentEntry ? LEVEL_META[currentEntry.level - 1] : LEVEL_META[0];
      const label = kind === "compound" ? "CONJUNTOS" : "KANJIS";

      document.getElementById("levelBadge").textContent = `💀 #${st.current + 1}/${list.length}`;
      document.getElementById("levelBadge").className = "level-badge" + (meta.shiny ? " shiny" : "");
      document.getElementById("levelName").textContent = `TRYHARD ${label} · NV.${meta.id} (${meta.jlpt}) · x2 🪙`;
      document.getElementById("levelSub").textContent =
        `🏆 Récord: #${st.best}/${list.length}${st.bestKanji ? ` (${st.bestKanji})` : ""} · 1 fallo = vuelta al #1`;
      document.getElementById("poolStatus").textContent =
        `Puesto actual: #${st.current + 1} de ${list.length} | Intentos: ${st.runs} | Sin pistas`;
    }
  };

  function buildTowerCardHtml(kind, title, modeName) {
    const list = getOrderedTryhardList(kind);
    const st = SAVE.tryhard[kind];
    const curItem = list[st.current] || list[0];
    const curLv = curItem ? curItem.level : 1;
    const curMeta = LEVEL_META[curLv - 1];
    const pctCur = list.length ? Math.round((st.current / list.length) * 100) : 0;
    const pctBest = list.length ? Math.round((st.best / list.length) * 100) : 0;

    // Construir mapa de 18 pisos (N5 -> N1)
    let offset = 0;
    const lmap = kind === "compound" ? window.COMPOUND_LEVEL_MAP : LEVEL_MAP;
    const floorsHtml = LEVEL_META.map(m => {
      const cnt = (lmap[m.id] || []).length;
      const start = offset;
      const end = offset + cnt;
      offset = end;

      let cls = "tower-floor";
      if (st.current >= end && cnt > 0) cls += " cleared";
      else if (st.current >= start && st.current < end) cls += " current";
      else if (st.best > start) cls += " best";

      return `<div class="${cls}" title="Nv.${m.id} ${m.region} (${m.jlpt}): #${start + 1}–#${end}">Nv.${m.id}${m.shiny ? "★" : ""}</div>`;
    }).join("");

    const failText = st.lastFailKanji
      ? `Última caída: <strong>#${st.lastFailIdx}</strong> 「${st.lastFailKanji}」 (${st.lastFailReading} = ${st.lastFailMeaning})`
      : "Aún no has caído en este modo.";

    return `
      <div class="tryhard-card ${kind === "compound" ? "comp" : ""}">
        <div class="tryhard-head">
          <div class="tryhard-title">${title} (${list.length} totales)</div>
          <button class="btn btn-red" onclick="closeModal('tryhardModal');switchGameMode('${modeName}');">
            ${st.current > 0 ? `▶️ CONTINUAR EN #${st.current + 1}` : "🔥 EMPEZAR DESDE #1"}
          </button>
        </div>
        <div class="tryhard-stats">
          <div class="th-stat">
            <div>📍 Dónde vas</div>
            <div class="th-stat-val">#${st.current + 1} / ${list.length}</div>
            <small style="color:var(--text-muted)">${pctCur}% · Nv.${curLv} (${curMeta.jlpt})</small>
          </div>
          <div class="th-stat">
            <div>🏆 Récord</div>
            <div class="th-stat-val gold">${st.best} / ${list.length}</div>
            <small style="color:var(--text-muted)">${pctBest}%${st.bestKanji ? ` · Hasta 「${st.bestKanji}」` : ""}</small>
          </div>
          <div class="th-stat">
            <div>✅ Último superado</div>
            <div class="th-stat-val">${st.lastCleared || "—"}</div>
            <small style="color:var(--text-muted)">En este intento</small>
          </div>
          <div class="th-stat">
            <div>💀 Intentos</div>
            <div class="th-stat-val red">${st.runs}</div>
            <small style="color:var(--text-muted)">Torre completada: ${st.clears || 0}</small>
          </div>
        </div>
        <div style="font-size:18px;color:#f5c2cd;margin-bottom:6px;">${failText}</div>
        <div style="font-size:15px;color:var(--text-muted);">Mapa de pisos (🟥 Piso actual · 🟩 Superado · 🟨 Alcanzado en récord):</div>
        <div class="tower-floors">${floorsHtml}</div>
      </div>
    `;
  }

  window.openTryhardModal = function () {
    isPaused = true;
    SFX.click();
    document.getElementById("tryhardModalBody").innerHTML =
      buildTowerCardHtml("kanji", "💀 TRYHARD KANJIS INDIVIDUALES", "tryhard_kanji") +
      buildTowerCardHtml("compound", "💀 TRYHARD CONJUNTOS DE KANJI", "tryhard_compound");
    document.getElementById("tryhardModal").classList.add("open");
  };

  // Añadir también acceso rápido desde 📊 STATS
  const _prevOpenStats = window.openStatsModal;
  window.openStatsModal = function () {
    _prevOpenStats();
    const body = document.getElementById("statsModalBody");
    if (body && !document.getElementById("statsTryhardBox")) {
      const tk = SAVE.tryhard.kanji;
      const tc = SAVE.tryhard.compound;
      body.insertAdjacentHTML("beforeend", `
        <div id="statsTryhardBox" style="margin-top:14px;padding-top:12px;border-top:2px dashed #495a85;">
          <div style="font-family:var(--font-pixel);font-size:10px;color:#ef476f;margin-bottom:6px;">💀 PROGRESO TORRE TRYHARD (N5 → N1)</div>
          <div style="font-size:19px;">
            Kanjis: <strong>#${tk.current + 1}</strong> actual · 🏆 Récord <strong>${tk.best}</strong> &nbsp;|&nbsp;
            Conjuntos: <strong>#${tc.current + 1}</strong> actual · 🏆 Récord <strong>${tc.best}</strong>
          </div>
          <button class="btn btn-red" style="margin-top:8px;" onclick="closeModal('statsModal');openTryhardModal();">🏰 ABRIR MAPA DE LA TORRE TRYHARD</button>
        </div>
      `);
    }
  };

  // Tecla Escape para cerrar los nuevos modales
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById("tryhardModal").classList.contains("open")) {
      closeModal("tryhardModal");
    } else if (e.key === "Enter" && document.getElementById("tryhardFailModal").classList.contains("open")) {
      e.preventDefault();
      retryTryhardFromOne();
    }
  });

  // Inicializar HUD con los botones y contadores Tryhard
  updateTopHUD();
  checkAchievements(true);
  if (isTryhardMode()) startEncounter();
})();