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
     4. +14 LOGROS TRYHARD (HASTA COMPLETAR LA TORRE) + 💠 TROFEO PLATINO
        (Total: 67 Logros)
     ----------------------------------------------------------------------- */
  // CSS especial para el Trofeo Platino y su Aura exclusiva
  const platCss = document.createElement("style");
  platCss.textContent = `
    .ach-card.platinum-ach {
      border-color: #72efdd !important;
      background: linear-gradient(135deg, rgba(114,239,221,0.16), rgba(199,125,255,0.16), rgba(18,23,38,0.95)) !important;
      box-shadow: 0 0 16px rgba(114, 239, 221, 0.35);
    }
    .ach-card.platinum-ach .ach-name { color: #72efdd !important; }
    @keyframes platinumShine {
      0%, 100% { border-color: #e0fbfc; box-shadow: 0 0 24px #72efdd, 0 0 48px rgba(199,125,255,0.75); }
      50%      { border-color: #ffffff; box-shadow: 0 0 36px #ffffff, 0 0 64px rgba(114,239,221,0.95); }
    }
    [data-aura="platinum"] {
      border-width: 5px !important;
      animation: platinumShine 1.6s ease-in-out infinite;
      outline: 3px solid rgba(114, 239, 221, 0.7);
      outline-offset: 2px;
    }
  `;
  document.head.appendChild(platCss);

  // Cosméticos exclusivos del Trofeo Platino (no se compran, solo se desbloquean con Platino)
  if (COSMETICS.auras && !COSMETICS.auras.some(a => a.id === "platinum")) {
    COSMETICS.auras.push({
      id: "platinum",
      name: "Aura Platino Absoluto",
      price: 999999,
      icon: "💠",
      desc: "Exclusiva del 💠 Trofeo Platino."
    });
  }
  if (COSMETICS.titles && !COSMETICS.titles.some(t => t.id === "platinum")) {
    COSMETICS.titles.push({
      id: "platinum",
      name: "Leyenda Platino 💠",
      price: 999999,
      icon: "💠",
      desc: "Exclusivo por conseguir TODOS los logros."
    });
  }

  // Actualizar contadores en pestañas de la Tienda
  const tabAurasBtn = document.getElementById("shopTabAuras");
  const tabTitlesBtn = document.getElementById("shopTabTitles");
  if (tabAurasBtn) tabAurasBtn.textContent = `👑 AURAS (${COSMETICS.auras.length})`;
  if (tabTitlesBtn) tabTitlesBtn.textContent = `🎖️ TÍTULOS (${COSMETICS.titles.length})`;

  ACHIEVEMENTS.push(
    // --- Escalera Tryhard Kanjis (N5 -> Completar Torre) ---
    { id: "th_k_25",    icon: "💀", name: "Superviviente N5",            desc: "Llega al #25 en Tryhard Kanjis sin fallar.",              coins: 400,    reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 25 },
    { id: "th_k_100",   icon: "🔥", name: "Torre de Acero",              desc: "Llega al #100 en Tryhard Kanjis sin fallar.",             coins: 2500,   reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 100 },
    { id: "th_k_250",   icon: "⚔️", name: "Asalto a N4",                 desc: "Llega al #250 en Tryhard Kanjis sin fallar.",             coins: 6000,   reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 250 },
    { id: "th_k_500",   icon: "👑", name: "Titán del Tryhard",           desc: "Llega al #500 en Tryhard Kanjis sin fallar.",             coins: 15000,  reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 500 },
    { id: "th_k_1000",  icon: "⚡", name: "Semidiós del Kanji",          desc: "Llega al #1.000 en Tryhard Kanjis sin fallar.",           coins: 40000,  reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 1000 },
    { id: "th_k_clear", icon: "🏯", name: "Conquistador Torre Kanjis",   desc: "Completa TODA la Torre Tryhard de Kanjis sin fallar.",    coins: 150000, reward: null, check: s => (s.tryhard?.kanji?.clears || 0) >= 1 },

    // --- Escalera Tryhard Conjuntos (N5 -> Completar Torre) ---
    { id: "th_c_25",    icon: "📘", name: "Bautismo Jukugo",             desc: "Llega al #25 en Tryhard Conjuntos sin fallar.",           coins: 600,    reward: null, check: s => (s.tryhard?.compound?.best || 0) >= 25 },
    { id: "th_c_50",    icon: "🗡️", name: "Maestro Sin Fallos",          desc: "Llega al #50 en Tryhard Conjuntos sin fallar.",           coins: 1800,   reward: null, check: s => (s.tryhard?.compound?.best || 0) >= 50 },
    { id: "th_c_150",   icon: "📜", name: "Filo del Vocabulario",        desc: "Llega al #150 en Tryhard Conjuntos sin fallar.",          coins: 5000,   reward: null, check: s => (s.tryhard?.compound?.best || 0) >= 150 },
    { id: "th_c_500",   icon: "🐉", name: "Señor del Léxico",            desc: "Llega al #500 en Tryhard Conjuntos sin fallar.",          coins: 20000,  reward: null, check: s => (s.tryhard?.compound?.best || 0) >= 500 },
    { id: "th_c_1500",  icon: "🌌", name: "Enciclopedia Inmortal",       desc: "Llega al #1.500 en Tryhard Conjuntos sin fallar.",        coins: 60000,  reward: null, check: s => (s.tryhard?.compound?.best || 0) >= 1500 },
    { id: "th_c_clear", icon: "🌠", name: "Conquistador Torre Conjuntos",desc: "Completa TODA la Torre Tryhard de Conjuntos sin fallar.", coins: 200000, reward: null, check: s => (s.tryhard?.compound?.clears || 0) >= 1 },

    // --- Retos combinados de Torre ---
    { id: "th_runs_20",  icon: "🩸", name: "Voluntad Inquebrantable",    desc: "Realiza 20 intentos en Modo Tryhard (Kanjis o Conjuntos).", coins: 1500,  reward: null, check: s => ((s.tryhard?.kanji?.runs || 0) + (s.tryhard?.compound?.runs || 0)) >= 20 },
    { id: "th_both_100", icon: "🔱", name: "Doble Leyenda Tryhard",      desc: "Llega al #100 en Tryhard Kanjis Y en Tryhard Conjuntos.",  coins: 12000, reward: null, check: s => (s.tryhard?.kanji?.best || 0) >= 100 && (s.tryhard?.compound?.best || 0) >= 100 },

    // --- 💠 TROFEO PLATINO (SIEMPRE EL ÚLTIMO: EXIGE TODOS LOS DEMÁS LOGROS) ---
    {
      id: "platinum_master",
      icon: "💠",
      name: "TROFEO PLATINO",
      desc: "Consigue TODOS los demás logros de POKÉKANJI.",
      coins: 500000,
      reward: { cat: "titles", id: "platinum", label: "Título + Aura 💠 Platino" },
      check: s => ACHIEVEMENTS.filter(a => a.id !== "platinum_master").every(a => Boolean(s.achievements[a.id]))
    }
  );

  // Al desbloquear el Platino, otorgar también automáticamente el Aura Platino
  const _prevCheckAchPlat = checkAchievements;
  checkAchievements = function (silent = false) {
    _prevCheckAchPlat(silent);
    if (SAVE.achievements.platinum_master) {
      let granted = false;
      if (SAVE.owned.auras && !SAVE.owned.auras.includes("platinum")) {
        SAVE.owned.auras.push("platinum");
        granted = true;
      }
      if (SAVE.owned.titles && !SAVE.owned.titles.includes("platinum")) {
        SAVE.owned.titles.push("platinum");
        granted = true;
      }
      if (granted) persistSave();
    }
  };

  // Destacar visualmente el Trofeo Platino en el modal de Logros
  const _prevOpenAchPlat = openAchievementsModal;
  openAchievementsModal = function () {
    _prevOpenAchPlat();
    const cards = document.querySelectorAll("#achGrid .ach-card");
    const platIdx = ACHIEVEMENTS.findIndex(a => a.id === "platinum_master");
    if (platIdx >= 0 && cards[platIdx]) {
      cards[platIdx].classList.add("platinum-ach");
      // Mostrarlo el primero arriba para tener siempre el objetivo Platino a la vista
      document.getElementById("achGrid").prepend(cards[platIdx]);
    }
  };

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
  
  /* -----------------------------------------------------------------------
     8. POPUP ÉPICO DE NIVEL COMPLETADO (HALL OF FAME + CONFETI + PREMIO)
     ----------------------------------------------------------------------- */
  if (!SAVE.completedLevels || typeof SAVE.completedLevels !== "object") {
    SAVE.completedLevels = {};
  }

  const hofCss = document.createElement("style");
  hofCss.textContent = `
    .hof-modal-card {
      position: relative;
      overflow: hidden;
      border: 5px solid #ffd166 !important;
      background: radial-gradient(circle at 50% 0%, #3a236b 0%, #17132b 65%, #0d0a1a 100%) !important;
      box-shadow: 0 0 40px rgba(255, 209, 102, 0.55), 0 0 80px rgba(199, 125, 255, 0.35) !important;
      animation: hofPop 0.45s cubic-bezier(0.2, 1.2, 0.4, 1);
    }
    @keyframes hofPop {
      0% { opacity: 0; transform: scale(0.72) rotate(-2deg); }
      100% { opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes medalFloat {
      0%, 100% { transform: translateY(0) scale(1); }
      50% { transform: translateY(-6px) scale(1.06); }
    }
    .hof-medal {
      font-size: 62px;
      line-height: 1;
      display: inline-block;
      filter: drop-shadow(0 0 16px rgba(255, 209, 102, 0.95));
      animation: medalFloat 2s ease-in-out infinite;
    }
    .hof-banner {
      font-family: var(--font-pixel);
      font-size: 16px;
      color: #ffd166;
      text-shadow: 3px 3px 0 #111, 0 0 14px rgba(255, 209, 102, 0.8);
      margin: 8px 0 4px;
    }
    .hof-region {
      font-family: var(--font-pixel);
      font-size: 11px;
      color: #4cc9f0;
      margin-bottom: 12px;
    }
    .hof-team {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
      margin: 12px 0;
      padding: 10px;
      background: rgba(10, 12, 26, 0.72);
      border: 3px solid rgba(255, 209, 102, 0.5);
      border-radius: 8px;
    }
    .hof-mon {
      width: 56px;
      height: 56px;
      border-radius: 6px;
      border: 2px solid #ffd166;
      background: #141a2b;
      overflow: hidden;
      box-shadow: 0 3px 0 #000;
    }
    .hof-mon img { width: 100%; height: 100%; object-fit: cover; }
    .hof-reward-pill {
      display: inline-block;
      font-family: var(--font-pixel);
      font-size: 11px;
      padding: 8px 14px;
      border-radius: 6px;
      background: linear-gradient(90deg, #ffd166, #ff9f1c);
      color: #1c1100;
      border: 3px solid #111;
      box-shadow: 0 4px 0 #111;
      margin: 8px 0 14px;
    }
    .hof-confetti {
      position: fixed;
      top: -16px;
      z-index: 260;
      pointer-events: none;
      font-size: 18px;
    }
  `;
  document.head.appendChild(hofCss);

  document.body.insertAdjacentHTML("beforeend", `
    <div class="modal-backdrop" id="levelCompleteModal" style="z-index:250;">
      <div class="pmd-box modal-card compact hof-modal-card">
        <div class="modal-body" id="levelCompleteBody" style="text-align:center;padding:22px 20px;"></div>
      </div>
    </div>
  `);

  function playHallOfFameFanfare() {
    // Melodía épica 8-bit de Salón de la Fama
    const seq = [
      [523, 0.11, 0.00], [659, 0.11, 0.11], [784, 0.11, 0.22], [1046, 0.22, 0.33],
      [880, 0.11, 0.56], [988, 0.11, 0.67], [1046, 0.14, 0.78], [1318, 0.42, 0.94]
    ];
    seq.forEach(([f, d, t]) => playTone(f, d, "square", 0.1, t));
  }

  function launchHofConfetti() {
    const glyphs = ["★", "✦", "🎉", "🪙", "✨", "💎"];
    const colors = ["#ffd166", "#06d6a0", "#4cc9f0", "#ef476f", "#c77dff", "#ffffff"];
    for (let i = 0; i < 42; i++) {
      const c = document.createElement("div");
      c.className = "hof-confetti";
      c.textContent = glyphs[i % glyphs.length];
      c.style.color = colors[i % colors.length];
      c.style.left = (Math.random() * 100) + "vw";
      document.body.appendChild(c);

      const drift = (Math.random() - 0.5) * 180;
      const rot = (Math.random() - 0.5) * 720;
      const dur = 1600 + Math.random() * 1400;
      c.animate([
        { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
        { transform: `translate(${drift}px, 105vh) rotate(${rot}deg)`, opacity: 0.2 }
      ], { duration: dur, delay: Math.random() * 450, easing: "cubic-bezier(0.25, 0.6, 0.4, 1)" });

      setTimeout(() => c.remove(), dur + 500);
    }
  }

  function showLevelCompletePopup(levelId, isComp, list) {
    isPaused = true;
    document.body.classList.remove("mobile-typing");
    if (document.activeElement && document.activeElement.id === "answerInput") {
      document.activeElement.blur();
    }

    const meta = LEVEL_META[levelId - 1];
    const bonusCoins = meta.shiny ? 2500 : 1000;
    const bonusXp = meta.shiny ? 1200 : 500;

    SAVE.coins += bonusCoins;
    SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + bonusCoins;
    SAVE.xp += bonusXp;
    persistSave();
    updateTopHUD();
    checkAchievements();

    playHallOfFameFanfare();
    launchHofConfetti();

    // Elegir hasta 6 Pokémon icónicos del nivel completado para el Salón de la Fama
    const step = Math.max(1, Math.floor(list.length / 6));
    const showcase = [];
    for (let i = 0; i < list.length && showcase.length < 6; i += step) {
      showcase.push(list[i]);
    }

    const nextLv = levelId < 18 ? levelId + 1 : null;
    const nextMeta = nextLv ? LEVEL_META[nextLv - 1] : null;
    const modeLabel = isComp ? "CONJUNTOS DE KANJI" : "KANJIS INDIVIDUALES";

    document.getElementById("levelCompleteBody").innerHTML = `
      <div class="hof-medal">${meta.shiny ? "👑" : "🏅"}</div>
      <div class="hof-banner">¡NIVEL ${levelId} COMPLETADO!</div>
      <div class="hof-region">GEN ${meta.gen}: ${meta.region.toUpperCase()} · ${meta.jlpt} (${modeLabel})</div>
      <div style="font-size:21px;color:#fffdf5;">
        ¡Has capturado el <strong>100%</strong> (${list.length}/${list.length}) de los Pokémon de esta región!
      </div>
      <div class="hof-team" id="hofTeamGrid"></div>
      <div class="hof-reward-pill">🎁 RECOMPENSA: +${bonusCoins}🪙 · +${bonusXp} XP</div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        ${nextLv ? `<button class="btn btn-green" style="font-size:11px;padding:12px 18px;" onclick="advanceToNextLevel(${nextLv}, ${isComp})">🚀 IR AL NV.${nextLv} (${nextMeta.region})</button>` : ""}
        <button class="btn btn-primary" style="font-size:11px;padding:12px 18px;" onclick="closeLevelCompletePopup()">✅ ¡GENIAL!</button>
      </div>
    `;

    const teamGrid = document.getElementById("hofTeamGrid");
    showcase.forEach(mon => {
      const box = document.createElement("div");
      box.className = "hof-mon";
      box.title = `${mon.poke} (${mon.kanji})`;
      const img = document.createElement("img");
      img.className = "pixel-art";
      setPortraitWithFallback(img, mon.dex, mon.shiny, "Joyous");
      box.appendChild(img);
      teamGrid.appendChild(box);
    });

    document.getElementById("levelCompleteModal").classList.add("open");
  }

  window.closeLevelCompletePopup = function () {
    document.getElementById("levelCompleteModal").classList.remove("open");
    isPaused = false;
    SFX.click();
  };

  window.advanceToNextLevel = function (nextLv, isComp) {
    document.getElementById("levelCompleteModal").classList.remove("open");
    if (isComp) {
      SAVE.gameMode = "compound";
      SAVE.currentCompoundLevel = nextLv;
    } else {
      SAVE.gameMode = "kanji";
      SAVE.currentLevel = nextLv;
    }
    persistSave();
    SFX.discover();
    isPaused = false;
    startEncounter();
  };

  // Detectar al instante cuando el último Pokémon de un nivel llega a 5/5!
  const _prevCorrectHof = handleCorrectCapture;
  handleCorrectCapture = function () {
    const entry = currentEntry;
    const wasBefore = entry ? getProg(entry.uid).count : 5;
    _prevCorrectHof();

    if (!entry || wasBefore >= 5 || getProg(entry.uid).count < 5) return;
    if (!SAVE.completedLevels) SAVE.completedLevels = {};

    const isComp = Boolean(entry.isCompound);
    const lmap = isComp ? window.COMPOUND_LEVEL_MAP : LEVEL_MAP;
    const list = lmap[entry.level] || [];
    const key = `${isComp ? "C" : "K"}_${entry.level}`;

    if (list.length > 0 && SAVE.completedLevels[key] !== list.length && list.every(e => isCaptured(e.uid))) {
      SAVE.completedLevels[key] = list.length;
      persistSave();
      // Esperar a que termine la animación de captura 5/5 y lanzar el Salón de la Fama!
      setTimeout(() => showLevelCompletePopup(entry.level, isComp, list), 2150);
    }
  };
  
  /* -----------------------------------------------------------------------
     9. MODO TRYHARD: COMBATES CONTRA LÍDERES DE GIMNASIO + FONDOS + GOLPES
     ----------------------------------------------------------------------- */
  const gymCss = document.createElement("style");
  gymCss.textContent = `
    /* Cartel del Líder de Gimnasio (esquina superior izquierda de la arena) */
    .gym-leader-hud {
      position: absolute;
      top: 46px;
      left: 12px;
      z-index: 8;
      display: none;
      align-items: center;
      gap: 8px;
      background: rgba(14, 18, 34, 0.9);
      border: 3px solid var(--border-cream);
      border-radius: 6px;
      padding: 5px 9px;
      box-shadow: 0 4px 0 rgba(0, 0, 0, 0.55);
      max-width: 235px;
    }
    .gym-leader-hud.visible { display: flex; }
    .gym-leader-hud.shiny-boss { border-color: var(--border-gold); box-shadow: 0 4px 0 #000, 0 0 14px rgba(255,209,102,0.5); }

    .gym-avatar {
      width: 38px;
      height: 38px;
      border-radius: 4px;
      border: 2px solid #fff;
      background: #1d2540;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .gym-info { min-width: 0; }
    .gym-role {
      font-family: var(--font-pixel);
      font-size: 7px;
      color: var(--accent-yellow);
      letter-spacing: 0.4px;
    }
    .gym-name {
      font-family: var(--font-pixel);
      font-size: 9px;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin: 2px 0 3px;
    }
    .gym-team-balls {
      display: flex;
      gap: 3px;
    }
    .gym-tball {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 1.5px solid #111;
      background: linear-gradient(180deg, #ef476f 0% 50%, #fff 50% 100%);
    }
    .gym-tball.ko {
      background: #2c3550;
      opacity: 0.45;
    }

    /* Barra de PS del Pokémon rival (solo visible en Tryhard) */
    .gym-hp-box {
      display: none;
      align-items: center;
      gap: 6px;
      background: rgba(14, 18, 34, 0.92);
      border: 2px solid var(--border-cream);
      border-radius: 12px;
      padding: 3px 10px;
      margin-bottom: 4px;
      min-width: 170px;
    }
    .gym-hp-box.visible { display: flex; }
    .gym-hp-label {
      font-family: var(--font-pixel);
      font-size: 8px;
      color: #ffd166;
    }
    .gym-hp-track {
      flex: 1;
      height: 9px;
      background: #1a2033;
      border: 2px solid #111;
      border-radius: 4px;
      overflow: hidden;
    }
    .gym-hp-fill {
      height: 100%;
      width: 100%;
      background: #06d6a0;
      transition: width 0.38s ease-out, background 0.25s;
    }
    .gym-hp-fill.low { background: #ef476f; }

    /* Tajo de golpe e impacto sobre el Pokémon enemigo */
    .attack-slash {
      position: absolute;
      inset: 0;
      z-index: 15;
      pointer-events: none;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 56px;
      animation: slashImpact 0.42s ease-out forwards;
    }
    @keyframes slashImpact {
      0%   { opacity: 0; transform: scale(0.3) rotate(-35deg); }
      35%  { opacity: 1; transform: scale(1.25) rotate(8deg); }
      100% { opacity: 0; transform: scale(1.6) rotate(20deg); }
    }
    .anim-ko-faint {
      animation: koDrop 0.65s ease-in forwards !important;
    }
    @keyframes koDrop {
      0%   { transform: translateY(0); opacity: 1; filter: brightness(2.2); }
      30%  { transform: translateY(-6px); opacity: 0.9; filter: brightness(1); }
      100% { transform: translateY(42px); opacity: 0; }
    }

    @media (max-width: 720px) {
      .gym-leader-hud { padding: 4px 6px; max-width: 145px; top: 44px; left: 6px; }
      .gym-avatar { width: 28px; height: 28px; }
      .gym-name { font-size: 7px; }
      body.mobile-typing .gym-leader-hud { top: 40px; left: 6px; }
    }
  `;
  document.head.appendChild(gymCss);

  // Catálogo de Líderes de Gimnasio (Gen 1–9) y Campeones/Alto Mando (Shiny 10–18)
  const GYM_ROSTER = {
    1: [
      { name:"Brock",     icon:"🪨", gym:"Roca",      c1:"#a67c52", c2:"#5c4033" },
      { name:"Misty",     icon:"💧", gym:"Agua",      c1:"#38bdf8", c2:"#f97316" },
      { name:"Lt. Surge", icon:"⚡", gym:"Eléctrico", c1:"#facc15", c2:"#4d7c0f" },
      { name:"Erika",     icon:"🌿", gym:"Planta",    c1:"#22c55e", c2:"#ec4899" },
      { name:"Koga",      icon:"☠️", gym:"Veneno",    c1:"#9333ea", c2:"#1e1b4b" },
      { name:"Sabrina",   icon:"🔮", gym:"Psíquico",  c1:"#e11d48", c2:"#581c87" },
      { name:"Blaine",    icon:"🔥", gym:"Fuego",     c1:"#ef4444", c2:"#f59e0b" },
      { name:"Giovanni",  icon:"🌍", gym:"Tierra",    c1:"#d97706", c2:"#1f2937" }
    ],
    2: [
      { name:"Pegaso",    icon:"🕊️", gym:"Volador",   c1:"#60a5fa", c2:"#1e3a8a" },
      { name:"Antón",     icon:"🐛", gym:"Bicho",     c1:"#84cc16", c2:"#365314" },
      { name:"Blanca",    icon:"🎀", gym:"Normal",    c1:"#f472b6", c2:"#9d174d" },
      { name:"Morti",     icon:"👻", gym:"Fantasma",  c1:"#a855f7", c2:"#312e81" },
      { name:"Aníbal",    icon:"🥊", gym:"Lucha",     c1:"#ea580c", c2:"#7c2d12" },
      { name:"Yasmina",   icon:"⚙️", gym:"Acero",     c1:"#94a3b8", c2:"#f8fafc" },
      { name:"Fredo",     icon:"❄️", gym:"Hielo",     c1:"#67e8f9", c2:"#0e7490" },
      { name:"Débora",    icon:"🐉", gym:"Dragón",    c1:"#2563eb", c2:"#dc2626" }
    ],
    3: [
      { name:"Petra",     icon:"🪨", gym:"Roca",      c1:"#b45309", c2:"#78350f" },
      { name:"Marcial",   icon:"🥊", gym:"Lucha",     c1:"#2563eb", c2:"#f97316" },
      { name:"Erico",     icon:"⚡", gym:"Eléctrico", c1:"#facc15", c2:"#854d0e" },
      { name:"Candela",   icon:"🔥", gym:"Fuego",     c1:"#ef4444", c2:"#991b1b" },
      { name:"Norman",    icon:"⭐", gym:"Normal",    c1:"#64748b", c2:"#dc2626" },
      { name:"Alana",     icon:"🕊️", gym:"Volador",   c1:"#38bdf8", c2:"#6d28d9" },
      { name:"Vito y Leti",icon:"🔮",gym:"Psíquico",  c1:"#ec4899", c2:"#3b82f6" },
      { name:"Plubio",    icon:"💧", gym:"Agua",      c1:"#06b6d4", c2:"#0f766e" }
    ],
    4: [
      { name:"Roco",      icon:"🪨", gym:"Roca",      c1:"#dc2626", c2:"#78350f" },
      { name:"Gardenia",  icon:"🌿", gym:"Planta",    c1:"#22c55e", c2:"#166534" },
      { name:"Brega",     icon:"🥊", gym:"Lucha",     c1:"#f43f5e", c2:"#9f1239" },
      { name:"Mananti",   icon:"💧", gym:"Agua",      c1:"#0284c7", c2:"#1e3a8a" },
      { name:"Fantina",   icon:"👻", gym:"Fantasma",  c1:"#9333ea", c2:"#db2777" },
      { name:"Acerón",    icon:"⚙️", gym:"Acero",     c1:"#64748b", c2:"#991b1b" },
      { name:"Inverna",   icon:"❄️", gym:"Hielo",     c1:"#38bdf8", c2:"#ec4899" },
      { name:"Lectro",    icon:"⚡", gym:"Eléctrico", c1:"#eab308", c2:"#1e293b" }
    ],
    5: [
      { name:"Millo",     icon:"🌿", gym:"Trío",      c1:"#22c55e", c2:"#14532d" },
      { name:"Aloe",      icon:"⭐", gym:"Normal",    c1:"#d97706", c2:"#78350f" },
      { name:"Camus",     icon:"🐛", gym:"Bicho",     c1:"#84cc16", c2:"#a16207" },
      { name:"Camila",    icon:"⚡", gym:"Eléctrico", c1:"#facc15", c2:"#ec4899" },
      { name:"Yakón",     icon:"🌍", gym:"Tierra",    c1:"#b45309", c2:"#451a03" },
      { name:"Gerania",   icon:"🕊️", gym:"Volador",   c1:"#38bdf8", c2:"#f43f5e" },
      { name:"Junco",     icon:"❄️", gym:"Hielo",     c1:"#06b6d4", c2:"#1e3a8a" },
      { name:"Lirio",     icon:"🐉", gym:"Dragón",    c1:"#4f46e5", c2:"#1e1b4b" }
    ],
    6: [
      { name:"Violeta",   icon:"🐛", gym:"Bicho",     c1:"#a3e635", c2:"#65a30d" },
      { name:"Lino",      icon:"🪨", gym:"Roca",      c1:"#ca8a04", c2:"#2563eb" },
      { name:"Corelia",   icon:"🥊", gym:"Lucha",     c1:"#ef4444", c2:"#facc15" },
      { name:"Amaro",     icon:"🌿", gym:"Planta",    c1:"#16a34a", c2:"#14532d" },
      { name:"Lem",       icon:"⚡", gym:"Eléctrico", c1:"#3b82f6", c2:"#facc15" },
      { name:"Valeria",   icon:"✨", gym:"Hada",      c1:"#f472b6", c2:"#db2777" },
      { name:"Ástrid",    icon:"🔮", gym:"Psíquico",  c1:"#7c3aed", c2:"#312e81" },
      { name:"Édel",      icon:"❄️", gym:"Hielo",     c1:"#38bdf8", c2:"#0c4a6e" }
    ],
    7: [
      { name:"Liam",      icon:"⭐", gym:"Normal",    c1:"#f472b6", c2:"#9d174d" },
      { name:"Nereida",   icon:"💧", gym:"Agua",      c1:"#0ea5e9", c2:"#0369a1" },
      { name:"Kiawe",     icon:"🔥", gym:"Fuego",     c1:"#f97316", c2:"#9a3412" },
      { name:"Lulú",      icon:"🌿", gym:"Planta",    c1:"#22c55e", c2:"#15803d" },
      { name:"Chris",     icon:"⚡", gym:"Eléctrico", c1:"#eab308", c2:"#f97316" },
      { name:"Zarala",    icon:"👻", gym:"Fantasma",  c1:"#9333ea", c2:"#4c1d95" },
      { name:"Rika",      icon:"✨", gym:"Hada",      c1:"#ec4899", c2:"#86198f" },
      { name:"Kaudan",    icon:"🥊", gym:"Kahuna",    c1:"#f59e0b", c2:"#78350f" }
    ],
    8: [
      { name:"Percy",     icon:"🌿", gym:"Planta",    c1:"#22c55e", c2:"#166534" },
      { name:"Cathy",     icon:"💧", gym:"Agua",      c1:"#0284c7", c2:"#075985" },
      { name:"Naboru",    icon:"🔥", gym:"Fuego",     c1:"#dc2626", c2:"#7f1d1d" },
      { name:"Judith",    icon:"🥊", gym:"Lucha",     c1:"#f97316", c2:"#1e293b" },
      { name:"Sally",     icon:"✨", gym:"Hada",      c1:"#f472b6", c2:"#9d174d" },
      { name:"Morris",    icon:"🪨", gym:"Roca",      c1:"#d97706", c2:"#451a03" },
      { name:"Nerio",     icon:"🌙", gym:"Siniestro", c1:"#6b21a8", c2:"#111827" },
      { name:"Roy",       icon:"🐉", gym:"Dragón",    c1:"#2563eb", c2:"#ea580c" }
    ],
    9: [
      { name:"Araceli",   icon:"🐛", gym:"Bicho",     c1:"#a3e635", c2:"#b45309" },
      { name:"Brais",     icon:"🌿", gym:"Planta",    c1:"#16a34a", c2:"#0f172a" },
      { name:"e-Nigma",   icon:"⚡", gym:"Eléctrico", c1:"#06b6d4", c2:"#ec4899" },
      { name:"Fuco",      icon:"💧", gym:"Agua",      c1:"#0ea5e9", c2:"#1e3a8a" },
      { name:"Laureano",  icon:"⭐", gym:"Normal",    c1:"#64748b", c2:"#334155" },
      { name:"Lima",      icon:"👻", gym:"Fantasma",  c1:"#9333ea", c2:"#facc15" },
      { name:"Tuli",      icon:"🔮", gym:"Psíquico",  c1:"#e879f9", c2:"#701a75" },
      { name:"Grusha",    icon:"❄️", gym:"Hielo",     c1:"#38bdf8", c2:"#0284c7" }
    ]
  };

  // Campeones & Alto Mando para niveles 10–18 (Shiny ★)
  const CHAMPION_ROSTER = {
    10: [
      { name:"Lorelei",   icon:"❄️", gym:"Alto Mando", c1:"#38bdf8", c2:"#991b1b" },
      { name:"Bruno",     icon:"🥊", gym:"Alto Mando", c1:"#ea580c", c2:"#431407" },
      { name:"Agatha",    icon:"👻", gym:"Alto Mando", c1:"#9333ea", c2:"#3b0764" },
      { name:"Azul",      icon:"👑", gym:"Campeón",    c1:"#2563eb", c2:"#eab308" },
      { name:"Rojo",      icon:"🔥", gym:"Leyenda",    c1:"#dc2626", c2:"#111827" }
    ],
    11: [
      { name:"Mento",     icon:"🔮", gym:"Alto Mando", c1:"#c026d3", c2:"#4a044e" },
      { name:"Karen",     icon:"🌙", gym:"Alto Mando", c1:"#1e293b", c2:"#60a5fa" },
      { name:"Lance",     icon:"🐉", gym:"Campeón",    c1:"#dc2626", c2:"#1d4ed8" }
    ],
    12: [
      { name:"Sixto",     icon:"🌙", gym:"Alto Mando", c1:"#374151", c2:"#dc2626" },
      { name:"Fátima",    icon:"👻", gym:"Alto Mando", c1:"#a855f7", c2:"#ec4899" },
      { name:"Dracón",    icon:"🐉", gym:"Alto Mando", c1:"#b91c1c", c2:"#f59e0b" },
      { name:"Máximo",    icon:"⚙️", gym:"Campeón",    c1:"#64748b", c2:"#38bdf8" }
    ],
    13: [
      { name:"Fausto",    icon:"🔥", gym:"Alto Mando", c1:"#ef4444", c2:"#facc15" },
      { name:"Delos",     icon:"🔮", gym:"Alto Mando", c1:"#a855f7", c2:"#4c1d95" },
      { name:"Cintia",    icon:"👑", gym:"Campeona",   c1:"#111827", c2:"#ffd166" },
      { name:"Volo",      icon:"✨", gym:"Mítico",     c1:"#fef08a", c2:"#312e81" }
    ],
    14: [
      { name:"Anís",      icon:"👻", gym:"Alto Mando", c1:"#7c3aed", c2:"#2e1065" },
      { name:"Aza",       icon:"🌙", gym:"Alto Mando", c1:"#1e293b", c2:"#ef4444" },
      { name:"N",         icon:"💚", gym:"Rey Plasma", c1:"#10b981", c2:"#111827" },
      { name:"Mirto",     icon:"👑", gym:"Campeón",    c1:"#f97316", c2:"#b91c1c" },
      { name:"Iris",      icon:"🐉", gym:"Campeona",   c1:"#ec4899", c2:"#7c3aed" }
    ],
    15: [
      { name:"Malva",     icon:"🔥", gym:"Alto Mando", c1:"#ef4444", c2:"#1f2937" },
      { name:"Narciso",   icon:"💧", gym:"Alto Mando", c1:"#0284c7", c2:"#0c4a6e" },
      { name:"Tileo",     icon:"⚙️", gym:"Alto Mando", c1:"#94a3b8", c2:"#334155" },
      { name:"Dianta",    icon:"👑", gym:"Campeona",   c1:"#f8fafc", c2:"#f472b6" }
    ],
    16: [
      { name:"Mayla",     icon:"🪨", gym:"Kahuna",     c1:"#d97706", c2:"#be123c" },
      { name:"Kahili",    icon:"🕊️", gym:"Alto Mando", c1:"#0ea5e9", c2:"#0284c7" },
      { name:"Kukui",     icon:"👑", gym:"Campeón",    c1:"#10b981", c2:"#f59e0b" }
    ],
    17: [
      { name:"Mostaz",    icon:"🥊", gym:"Maestro",    c1:"#facc15", c2:"#1e293b" },
      { name:"Berto",     icon:"✨", gym:"Rival",      c1:"#f472b6", c2:"#6d28d9" },
      { name:"Roxy",      icon:"🌙", gym:"Rival",      c1:"#111827", c2:"#ec4899" },
      { name:"Lionel",    icon:"👑", gym:"Campeón",    c1:"#7c3aed", c2:"#ef4444" }
    ],
    18: [
      { name:"Cayena",    icon:"🌍", gym:"Alto Mando", c1:"#ca8a04", c2:"#1e293b" },
      { name:"Pola",      icon:"⚙️", gym:"Alto Mando", c1:"#94a3b8", c2:"#0284c7" },
      { name:"Hesperio",  icon:"🐉", gym:"Alto Mando", c1:"#4f46e5", c2:"#f59e0b" },
      { name:"Ságita",    icon:"👑", gym:"Supercamp.", c1:"#1e1b4b", c2:"#00f5d4" },
      { name:"Mencía",    icon:"⚡", gym:"Campeona",   c1:"#f97316", c2:"#22c55e" }
    ]
  };

  function getActiveGymLeader() {
    if (!currentEntry) return null;
    const kind = currentTryhardKind();
    const st = SAVE.tryhard[kind];
    const lv = currentEntry.level;
    const roster = lv <= 9 ? GYM_ROSTER[lv] : CHAMPION_ROSTER[lv];
    const leaderIdx = Math.floor(st.current / 6) % roster.length;
    const slotInTeam = st.current % 6; // 0..5
    const leader = roster[leaderIdx];
    return { ...leader, isChampion: lv > 9, slotInTeam, remaining: 6 - slotInTeam };
  }

  // Crear mini-retrato SVG pixel art de entrenador con los colores del Líder
  function buildTrainerPixelSvg(c1, c2, isChamp) {
    return `
      <svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="1" width="8" height="3" fill="${isChamp ? "#ffd166" : c1}"/>
        <rect x="3" y="3" width="10" height="2" fill="${c1}"/>
        <rect x="4" y="5" width="8" height="4" fill="#ffddb3"/>
        <rect x="5" y="6" width="2" height="2" fill="#111"/>
        <rect x="9" y="6" width="2" height="2" fill="#111"/>
        <rect x="3" y="9" width="10" height="6" fill="${c2}"/>
        <rect x="6" y="9" width="4" height="6" fill="${c1}"/>
        <rect x="5" y="11" width="6" height="1" fill="${isChamp ? "#ffd166" : "#fff"}"/>
      </svg>
    `;
  }

  // Inyectar HUD del Líder y Barra de PS del Pokémon enemigo en la arena
  const arenaEl = document.getElementById("arenaWrapper");
  if (arenaEl && !document.getElementById("gymLeaderHud")) {
    arenaEl.insertAdjacentHTML("beforeend", `
      <div class="gym-leader-hud" id="gymLeaderHud">
        <div class="gym-avatar" id="gymAvatar"></div>
        <div class="gym-info">
          <div class="gym-role" id="gymRole">LÍDER ROCA</div>
          <div class="gym-name" id="gymName">🪨 BROCK</div>
          <div class="gym-team-balls" id="gymTeamBalls"></div>
        </div>
      </div>
    `);
  }

  const pokeStage = document.querySelector(".pokemon-stage");
  const pokePlate = document.querySelector(".poke-plate");
  if (pokeStage && pokePlate && !document.getElementById("gymHpBox")) {
    const hpDiv = document.createElement("div");
    hpDiv.id = "gymHpBox";
    hpDiv.className = "gym-hp-box";
    hpDiv.innerHTML = `
      <span class="gym-hp-label">PS</span>
      <div class="gym-hp-track"><div class="gym-hp-fill" id="gymHpFill"></div></div>
    `;
    pokeStage.insertBefore(hpDiv, pokePlate);
  }

  function updateGymLeaderHud() {
    const hud = document.getElementById("gymLeaderHud");
    const hpBox = document.getElementById("gymHpBox");
    if (!hud || !hpBox) return;

    if (!isTryhardMode() || !currentEntry) {
      hud.classList.remove("visible");
      hpBox.classList.remove("visible");
      return;
    }

    const g = getActiveGymLeader();
    hud.classList.add("visible");
    hud.classList.toggle("shiny-boss", g.isChampion);
    hpBox.classList.add("visible");

    document.getElementById("gymAvatar").innerHTML = buildTrainerPixelSvg(g.c1, g.c2, g.isChampion);
    document.getElementById("gymRole").textContent = g.isChampion
      ? `★ ${g.gym.toUpperCase()} ★`
      : `GIMNASIO ${g.gym.toUpperCase()}`;
    document.getElementById("gymName").textContent = `${g.icon} ${g.name.toUpperCase()}`;

    const balls = document.getElementById("gymTeamBalls");
    balls.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const b = document.createElement("span");
      b.className = "gym-tball" + (i < g.slotInTeam ? " ko" : "");
      balls.appendChild(b);
    }

    // Restablecer PS al 100% al entrar un nuevo Pokémon del Líder
    const hpFill = document.getElementById("gymHpFill");
    hpFill.style.width = "100%";
    hpFill.classList.remove("low");
  }

  /* --- SONIDO RETRO DE GOLPE / IMPACTO + KO DE 8 BITS --- */
  function playGymAttackSfx() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Ruido blanco filtrado (golpe seco estilo Game Boy / GBA)
    const bufSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 2. Barrido de impacto grave + chispa "¡Es muy eficaz!"
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.12);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    // 3. Silbido descendente de Pokémon debilitado (KO)
    const ko = ctx.createOscillator();
    const kg = ctx.createGain();
    ko.type = "triangle";
    ko.frequency.setValueAtTime(480, now + 0.16);
    ko.frequency.exponentialRampToValueAtTime(110, now + 0.44);
    kg.gain.setValueAtTime(0.1, now + 0.16);
    kg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    ko.connect(kg);
    kg.connect(ctx.destination);
    ko.start(now + 0.16);
    ko.stop(now + 0.46);
  }

  function playGymLeaderDefeatedSfx() {
    [[587,0.09,0],[740,0.09,0.09],[880,0.09,0.18],[1174,0.28,0.27]]
      .forEach(([f, d, t]) => playTone(f, d, "square", 0.1, t));
  }

  /* --- 9 FONDOS PIXEL ART DE GIMNASIO TEMÁTICOS POR GENERACIÓN (+ LIGA SHINY) --- */
  const GYM_THEMES = {
    1: { wall1:"#3b3330", wall2:"#544741", pillar:"#7a6a61", floor:"#8c7b70", court:"#c2b2a3", line:"#ef476f", light:"#ffd166" }, // Kanto: Gimnasio Piedra/Indigo
    2: { wall1:"#3b1f16", wall2:"#5c2e1f", pillar:"#a63429", floor:"#b07d4f", court:"#d9a86c", line:"#e63946", light:"#ffbe0b" }, // Johto: Dojo Japonés Madera
    3: { wall1:"#0d2a42", wall2:"#154266", pillar:"#266b9c", floor:"#1f5e8a", court:"#7bdff2", line:"#ffffff", light:"#90e0ef" }, // Hoenn: Gimnasio Acuático/Metálico
    4: { wall1:"#262c40", wall2:"#394361", pillar:"#7a86a8", floor:"#5c6784", court:"#cbd5e1", line:"#38bdf8", light:"#e0fbfc" }, // Sinnoh: Salón Mármol y Cristal
    5: { wall1:"#120b24", wall2:"#211342", pillar:"#4c1d95", floor:"#1e1b4b", court:"#312e81", line:"#ff006e", light:"#00f5d4" }, // Teselia: Escenario Neón Mayólica
    6: { wall1:"#2b143b", wall2:"#47205e", pillar:"#7b2cbf", floor:"#3d1c54", court:"#e0c3fc", line:"#ffd166", light:"#ff9ebb" }, // Kalos: Salón Prisma Luminalia
    7: { wall1:"#421d12", wall2:"#6e321a", pillar:"#b85d19", floor:"#9e5a2b", court:"#f4d35e", line:"#ff5400", light:"#ffbe0b" }, // Alola: Arena Tropical Antorchas
    8: { wall1:"#1c1033", wall2:"#2f1a54", pillar:"#5a189a", floor:"#2d6a4f", court:"#52b788", line:"#ffffff", light:"#ff006e" }, // Galar: Estadio Dinamax
    9: { wall1:"#0d2638", wall2:"#16425b", pillar:"#3a7ca5", floor:"#2f6690", court:"#81c3d7", line:"#72efdd", light:"#ff70a6" }  // Paldea: Cancha Teracristal
  };

  function drawGymBackground(time, levelId) {
    const meta = LEVEL_META[levelId - 1];
    const gt = GYM_THEMES[meta.gen] || GYM_THEMES[1];
    const isChamp = meta.shiny;
    const w = bgCanvas.width, h = bgCanvas.height;

    // 1. Pared interior del Gimnasio (o Salón de Campeones dorado)
    bgCtx.fillStyle = isChamp ? "#150c2b" : gt.wall1;
    bgCtx.fillRect(0, 0, w, 58);
    bgCtx.fillStyle = isChamp ? "#27174d" : gt.wall2;
    bgCtx.fillRect(0, 12, w, 46);

    // 2. Focos animados del estadio desde el techo
    const sweep = Math.sin(time * 0.0022) * 26;
    bgCtx.fillStyle = isChamp ? "rgba(255, 209, 102, 0.14)" : "rgba(255, 255, 255, 0.10)";
    bgCtx.beginPath();
    bgCtx.moveTo(45, 0); bgCtx.lineTo(15 + sweep, 62); bgCtx.lineTo(75 + sweep, 62);
    bgCtx.closePath(); bgCtx.fill();

    bgCtx.beginPath();
    bgCtx.moveTo(195, 0); bgCtx.lineTo(165 - sweep, 62); bgCtx.lineTo(225 - sweep, 62);
    bgCtx.closePath(); bgCtx.fill();

    // 3. Columnas / Decoración temática de cada generación
    const pillarPositions = [10, 52, 178, 220];
    pillarPositions.forEach((px, idx) => {
      bgCtx.fillStyle = isChamp ? "#d4a017" : gt.pillar;
      bgCtx.fillRect(px, 6, 10, 54);
      bgCtx.fillStyle = isChamp ? "#fff3b0" : gt.light;
      bgCtx.fillRect(px + 3, 12, 4, 6);
      // Estandartes / antorchas / neones según generación
      if (meta.gen === 2 || meta.gen === 7) {
        // Linternas de Johto / Antorchas de Alola parpadeantes
        const flick = Math.sin(time * 0.01 + idx) > 0 ? 1 : 0;
        bgCtx.fillStyle = "#ff5400";
        bgCtx.fillRect(px + 2, 18 - flick, 6, 6 + flick);
        bgCtx.fillStyle = "#ffea00";
        bgCtx.fillRect(px + 4, 20, 2, 3);
      } else if (meta.gen === 5 || meta.gen === 8 || meta.gen === 9) {
        // Luces neón / gradas Dinamax / cristales Teracristal
        const pulse = Math.sin(time * 0.006 + idx * 1.4) > 0;
        bgCtx.fillStyle = pulse ? gt.light : gt.line;
        bgCtx.fillRect(px + 2, 26, 6, 16);
      }
    });

    // Ventanal / Emblema central del Gimnasio al fondo
    bgCtx.fillStyle = isChamp ? "#ffd166" : gt.line;
    bgCtx.fillRect(98, 16, 44, 26);
    bgCtx.fillStyle = isChamp ? "#1e1238" : gt.wall1;
    bgCtx.fillRect(101, 19, 38, 20);
    // Mini Poké Ball decorativa en la pared del Gimnasio
    bgCtx.fillStyle = isChamp ? "#ffd166" : gt.light;
    bgCtx.fillRect(114, 23, 12, 5);
    bgCtx.fillStyle = "#ffffff";
    bgCtx.fillRect(114, 30, 12, 5);
    bgCtx.fillStyle = "#111";
    bgCtx.fillRect(114, 28, 12, 2);
    bgCtx.fillRect(118, 27, 4, 4);

    // 4. Suelo del campo de combate del Gimnasio
    bgCtx.fillStyle = isChamp ? "#2c1e52" : gt.floor;
    bgCtx.fillRect(0, 58, w, h - 58);

    // Baldosas / líneas de perspectiva del suelo
    bgCtx.fillStyle = isChamp ? "rgba(255,209,102,0.22)" : "rgba(255,255,255,0.14)";
    for (let y = 62; y < h; y += 8) bgCtx.fillRect(0, y, w, 1);
    for (let x = 20; x < w; x += 28) bgCtx.fillRect(x, 58, 1, h - 58);

    // 5. Pista central oficial con círculo de Poké Ball
    bgCtx.fillStyle = isChamp ? "#4a3282" : gt.court;
    bgCtx.fillRect(42, 66, 156, 28);
    bgCtx.fillStyle = isChamp ? "#ffd166" : gt.line;
    bgCtx.fillRect(42, 66, 156, 2);
    bgCtx.fillRect(42, 92, 156, 2);
    bgCtx.fillRect(42, 66, 2, 28);
    bgCtx.fillRect(196, 66, 2, 28);
    // Línea central del campo
    bgCtx.fillRect(44, 79, 152, 2);
    // Círculo central pixelado
    bgCtx.fillStyle = isChamp ? "#fff3b0" : "#ffffff";
    bgCtx.fillRect(110, 74, 20, 12);
    bgCtx.fillStyle = isChamp ? "#4a3282" : gt.court;
    bgCtx.fillRect(113, 76, 14, 8);

    // Destellos dorados en Liga de Campeones (10-18) o luces de estadio en Galar (8)
    if (isChamp || meta.gen === 8) {
      for (let i = 0; i < 16; i++) {
        if (Math.sin(time * 0.008 + i * 2.1) > 0.35) {
          bgCtx.fillStyle = isChamp ? "#ffd166" : (i % 2 ? "#ff006e" : "#ffffff");
          bgCtx.fillRect((i * 17 + 8) % w, 14 + (i % 4) * 9, 2, 2);
        }
      }
    }
  }

  // Reemplazar fondo SOLO cuando estemos en Modo Tryhard
  const _prevDrawBgGym = drawBackground;
  drawBackground = function (time) {
    if (isTryhardMode() && currentEntry) {
      drawGymBackground(time, currentEntry.level);
      return;
    }
    _prevDrawBgGym(time);
  };

  // Sincronizar Líder de Gimnasio al iniciar encuentro o actualizar HUD
  const _prevStartEncGym = startEncounter;
  startEncounter = function (specificEntry = null, forceDiscover = false) {
    // Limpiar animación de KO anterior si existía
    const holder = document.getElementById("spriteHolder");
    if (holder) holder.classList.remove("anim-ko-faint");
    _prevStartEncGym(specificEntry, forceDiscover);
    updateGymLeaderHud();
  };

  const _prevUpdateHudGym = updateTopHUD;
  updateTopHUD = function () {
    _prevUpdateHudGym();
    updateGymLeaderHud();
  };

  // En Tryhard: al acertar, ¡GOLPE DIRECTO + BAJADA DE PS A 0 + KO + LÍDER DERROTADO!
  const _prevCorrectGym = handleCorrectCapture;
  handleCorrectCapture = function () {
    if (!isTryhardMode()) return _prevCorrectGym();

    const leaderBefore = getActiveGymLeader();
    const kind = currentTryhardKind();
    const st = SAVE.tryhard[kind];
    const nextSlot = (st.current + 1) % 6;
    const defeatedLeader = nextSlot === 0; // ¡Acaba de derrotar al 6.º Pokémon del Líder!

    _prevCorrectGym();

    // Ocultar la Poké Ball lanzada (en Tryhard combates para derrotar, no capturas con bola)
    const ball = document.getElementById("thrownBall");
    if (ball) {
      ball.style.display = "none";
      ball.classList.remove("anim-wobble");
    }

    // Sonido retro de golpe + impacto visual sobre el Pokémon enemigo
    playGymAttackSfx();
    const holder = document.getElementById("spriteHolder");
    if (holder) {
      const slash = document.createElement("div");
      slash.className = "attack-slash";
      slash.textContent = "💥";
      holder.appendChild(slash);
      setTimeout(() => slash.remove(), 450);

      // El Pokémon rival cae debilitado (KO)
      setTimeout(() => holder.classList.add("anim-ko-faint"), 220);
    }

    // Drenar barra de PS del rival a 0%
    const hpFill = document.getElementById("gymHpFill");
    if (hpFill) {
      hpFill.classList.add("low");
      hpFill.style.width = "0%";
    }

    if (leaderBefore) {
      if (defeatedLeader) {
        // ¡LÍDER DE GIMNASIO DERROTADO!
        SAVE.coins += 300;
        SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + 300;
        persistSave();
        setTimeout(() => playGymLeaderDefeatedSfx(), 260);
        spawnFloatMsg(`🏅 ¡DERROTASTE A ${leaderBefore.name.toUpperCase()}! +300🪙`, "#ffd166");
        setDialogue(`🏅 ¡VICTORIA! Derrotaste al equipo de ${leaderBefore.icon} ${leaderBefore.name} (+300🪙 bonus). ¡Entra el siguiente Líder!`, "gold");
        renderBuddy("Joyous", `¡${leaderBefore.name} vencido! 🏅`);
      } else {
        setDialogue(`💥 ¡GOLPE MUY EFICAZ! Debilitaste a ${currentEntry.poke} de ${leaderBefore.icon} ${leaderBefore.name} (${leaderBefore.remaining - 1} restantes).`, "good");
      }
    }
  };

  // Inicializar HUD si ya estábamos en Tryhard
  updateGymLeaderHud();
  
  /* -----------------------------------------------------------------------
     10. DESCARGADOR DE SPRITES OFFLINE EN ⚙️ AJUSTES (PARA MODO AVIÓN)
     ----------------------------------------------------------------------- */
  const SPRITE_CACHE_NAME = "pokekanji-sprites-v1";
  let dlAbort = false;
  let dlRunning = false;

  async function cacheUrlIfMissing(cache, url) {
    const existing = await cache.match(url);
    if (existing) return true;
    try {
      const res = await fetch(url, { mode: "cors" });
      if (res && res.ok) {
        await cache.put(url, res.clone());
        return true;
      }
    } catch (e) {}
    return false;
  }

  async function downloadOnePokemon(cache, dex, shiny, includeAnim) {
    const d = pad4(dex);
    // 1. Retrato Normal (con fallback a PokeAPI si no existe en PMDCollab)
    const pUrl = shiny
      ? `${PMD_BASE}/portrait/${d}/0000/0001/Normal.png`
      : `${PMD_BASE}/portrait/${d}/Normal.png`;
    let gotPortrait = await cacheUrlIfMissing(cache, pUrl);
    if (!gotPortrait && shiny) {
      gotPortrait = await cacheUrlIfMissing(cache, `${PMD_BASE}/portrait/${d}/Normal.png`);
    }
    if (!gotPortrait) {
      await cacheUrlIfMissing(cache, getPokeApiSprite(dex, shiny));
    }

    if (!includeAnim) return;

    // 2. Sprite animado (AnimData.xml + Idle/Walk-Anim.png)
    const base = shiny ? `${PMD_BASE}/sprite/${d}/0000/0001` : `${PMD_BASE}/sprite/${d}`;
    const xmlUrl = `${base}/AnimData.xml`;
    let xmlRes = await cache.match(xmlUrl);
    if (!xmlRes) {
      try {
        const fetched = await fetch(xmlUrl, { mode: "cors" });
        if (fetched && fetched.ok) {
          await cache.put(xmlUrl, fetched.clone());
          xmlRes = fetched;
        }
      } catch (e) {}
    }
    if (!xmlRes) return;

    try {
      const text = await xmlRes.text();
      const doc = new DOMParser().parseFromString(text, "text/xml");
      const anims = Array.from(doc.querySelectorAll("Anim"));
      const findA = (n) => anims.find(a => a.querySelector("Name")?.textContent === n);
      let chosen = findA("Idle") || findA("Walk") || anims[0];
      if (!chosen) return;
      const copyOf = chosen.querySelector("CopyOf")?.textContent;
      if (copyOf) chosen = findA(copyOf) || chosen;
      const animName = chosen.querySelector("Name")?.textContent || "Idle";
      await cacheUrlIfMissing(cache, `${base}/${animName}-Anim.png`);
    } catch (e) {}
  }

  async function updateSpriteCacheCounter() {
    const el = document.getElementById("spriteCacheStatus");
    if (!el || !("caches" in window)) return;
    try {
      const c = await caches.open(SPRITE_CACHE_NAME);
      const keys = await c.keys();
      el.textContent = `Archivos de sprites guardados offline: ${keys.length}`;
    } catch (e) {}
  }

  window.runOfflineSpriteDownload = async function (scope) {
    if (!("caches" in window)) {
      alert("Tu navegador no soporta caché offline de sprites.");
      return;
    }
    if (dlRunning) {
      dlAbort = true;
      return;
    }

    // Construir lista única de { dex, shiny }
    const map = new Map();
    const addMon = (dex, shiny) => map.set(`${dex}_${shiny ? 1 : 0}`, { dex, shiny: Boolean(shiny) });

    if (scope === "level") {
      const isComp = SAVE.gameMode === "compound";
      const lv = isComp ? SAVE.currentCompoundLevel : SAVE.currentLevel;
      const list = (isComp ? window.COMPOUND_LEVEL_MAP[lv] : LEVEL_MAP[lv]) || [];
      list.forEach(e => addMon(e.dex, e.shiny));
      // Incluir también al Compañero Buddy actual
      if (SAVE.equipped && SAVE.equipped.buddy) {
        addMon(SAVE.equipped.buddy.dex, SAVE.equipped.buddy.shiny);
      }
    } else if (scope === "portraits_all") {
      for (let d = 1; d <= 1025; d++) addMon(d, false);
    } else if (scope === "anim_normal") {
      for (let d = 1; d <= 1025; d++) addMon(d, false);
    }

    const targets = Array.from(map.values());
    const includeAnim = scope !== "portraits_all";
    const statusEl = document.getElementById("spriteCacheStatus");
    const progBar = document.getElementById("spriteDlFill");
    const stopBtn = document.getElementById("btnStopSpriteDl");

    dlRunning = true;
    dlAbort = false;
    if (stopBtn) stopBtn.style.display = "inline-flex";

    const cache = await caches.open(SPRITE_CACHE_NAME);
    let done = 0;
    const concurrency = 8;
    let cursor = 0;

    async function worker() {
      while (cursor < targets.length && !dlAbort) {
        const item = targets[cursor++];
        await downloadOnePokemon(cache, item.dex, item.shiny, includeAnim);
        done++;
        if (done % 3 === 0 || done === targets.length) {
          const pct = Math.round((done / targets.length) * 100);
          if (statusEl) statusEl.textContent = `Descargando offline: ${done}/${targets.length} Pokémon (${pct}%)...`;
          if (progBar) progBar.style.width = pct + "%";
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, worker));
    dlRunning = false;
    if (stopBtn) stopBtn.style.display = "none";

    if (statusEl) {
      statusEl.textContent = dlAbort
        ? `⏸️ Descarga pausada (${done}/${targets.length} guardados; puedes reanudar cuando quieras).`
        : `✅ ¡Listo! ${targets.length} Pokémon guardados para jugar sin conexión.`;
    }
    setTimeout(updateSpriteCacheCounter, 1800);
  };

  window.clearOfflineSpriteCache = async function () {
    if (!confirm("¿Borrar los sprites descargados para modo offline?")) return;
    await caches.delete(SPRITE_CACHE_NAME);
    updateSpriteCacheCounter();
    const progBar = document.getElementById("spriteDlFill");
    if (progBar) progBar.style.width = "0%";
  };

  // Inyectar el panel en ⚙️ AJUSTES
  const settingsBodySp = document.querySelector("#settingsModal .modal-body");
  if (settingsBodySp && !document.getElementById("spriteCacheRow")) {
    const row = document.createElement("div");
    row.id = "spriteCacheRow";
    row.className = "setting-row";
    row.style.cssText = "flex-direction:column;align-items:stretch;";
    row.innerHTML = `
      <div>
        <strong>📦 Sprites de Pokémon sin conexión (Offline)</strong><br>
        <small id="spriteCacheStatus" style="color:var(--accent-blue)">Comprobando caché...</small>
      </div>
      <div class="mini-bar" style="margin:6px 0;"><div class="mini-bar-fill" id="spriteDlFill" style="width:0%"></div></div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button class="btn btn-green" onclick="runOfflineSpriteDownload('level')">📥 NIVEL ACTUAL (~2MB)</button>
        <button class="btn btn-blue" onclick="runOfflineSpriteDownload('portraits_all')">📥 1025 RETRATOS (~3MB)</button>
        <button class="btn btn-purple" onclick="runOfflineSpriteDownload('anim_normal')">📥 TODOS ANIMADOS (~15MB)</button>
        <button class="btn btn-red" id="btnStopSpriteDl" style="display:none;" onclick="runOfflineSpriteDownload('stop')">⏹️ PARAR</button>
        <button class="btn btn-dark" onclick="clearOfflineSpriteCache()">🗑️</button>
      </div>
    `;
    const refRow = settingsBodySp.querySelector("#dictCacheInfo")?.closest(".setting-row");
    if (refRow) refRow.after(row);
    else settingsBodySp.appendChild(row);
  }

  const _prevOpenSetSp = openSettingsModal;
  openSettingsModal = function () {
    _prevOpenSetSp();
    updateSpriteCacheCounter();
  };
  
  /* -----------------------------------------------------------------------
     11. CROSS-SAVE EN LA NUBE (PC <-> MÓVIL) VÍA GITHUB SECRET GIST
     ----------------------------------------------------------------------- */
  const CLOUD_CFG_KEY = "pokekanji_cloud_cfg_v1";
  const GIST_FILENAME = "pokekanji_cloud_save.json";

  function loadCloudCfg() {
    try {
      return Object.assign({ token: "", gistId: "", autoSync: true, lastSync: 0 }, JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || "{}"));
    } catch (e) {
      return { token: "", gistId: "", autoSync: true, lastSync: 0 };
    }
  }
  let CLOUD_CFG = loadCloudCfg();
  function saveCloudCfg() {
    try { localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(CLOUD_CFG)); } catch (e) {}
  }

  // Fusión inteligente: combina progreso offline del móvil + PC sin perder nada!
  function smartMergeSaves(local, remote) {
    if (!remote || typeof remote !== "object") return local;
    const localNewer = (local.savedAt || 0) >= (remote.savedAt || 0);
    const base = JSON.parse(JSON.stringify(localNewer ? local : remote));
    const other = localNewer ? remote : local;

    // 1. Fusionar progreso de todos los Kanjis y Conjuntos (siempre el mayor acierto 0..5)
    base.progress = base.progress || {};
    Object.entries(other.progress || {}).forEach(([uid, p]) => {
      const cur = base.progress[uid];
      if (!cur) base.progress[uid] = p;
      else {
        base.progress[uid] = {
          seen: Boolean(cur.seen || p.seen),
          count: Math.max(cur.count || 0, p.count || 0),
          lastSeen: Math.max(cur.lastSeen || 0, p.lastSeen || 0)
        };
      }
    });

    // 2. Unión de logros, cosméticos y niveles completados
    base.achievements = Object.assign({}, other.achievements || {}, base.achievements || {});
    base.completedLevels = Object.assign({}, other.completedLevels || {}, base.completedLevels || {});

    base.owned = base.owned || {};
    ["balls", "themes", "particles", "auras", "titles"].forEach(cat => {
      const s = new Set([...(base.owned[cat] || []), ...((other.owned && other.owned[cat]) || [])]);
      base.owned[cat] = Array.from(s);
    });

    // 3. Estadísticas y récords máximos
    base.xp = Math.max(base.xp || 0, other.xp || 0);
    base.bestStreak = Math.max(base.bestStreak || 0, other.bestStreak || 0);
    base.stats = base.stats || {};
    const os = other.stats || {};
    ["hits", "attempts", "crits", "jpHits", "bestNoFuriStreak", "compoundHits", "totalCoinsEarned", "supremeHits", "bestSupremeStreak", "mistakesHealed"]
      .forEach(k => { base.stats[k] = Math.max(base.stats[k] || 0, os[k] || 0); });
    base.stats.levelsPlayed = Array.from(new Set([...(base.stats.levelsPlayed || []), ...(os.levelsPlayed || [])]));

    // 4. Récords Tryhard (mantiene siempre el mejor récord y el puesto actual del más reciente)
    if (base.tryhard && other.tryhard) {
      ["kanji", "compound"].forEach(kind => {
        const a = base.tryhard[kind], b = other.tryhard[kind];
        if (!a || !b) return;
        if ((b.best || 0) > (a.best || 0)) {
          a.best = b.best; a.bestKanji = b.bestKanji; a.bestLevel = b.bestLevel;
        }
        a.runs = Math.max(a.runs || 0, b.runs || 0);
        a.clears = Math.max(a.clears || 0, b.clears || 0);
      });
    }

    base.savedAt = Date.now();
    return base;
  }

  async function ghApi(path, opts = {}) {
    const res = await fetch(`https://api.github.com${path}`, {
      ...opts,
      headers: {
        Authorization: `Bearer ${CLOUD_CFG.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        ...(opts.headers || {})
      }
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    return res.json();
  }

  let cloudSyncBusy = false;
  let autoSyncTimer = null;

  function setCloudStatus(msg, color = "var(--accent-blue)") {
    const el = document.getElementById("cloudSyncStatus");
    if (el) { el.textContent = msg; el.style.color = color; }
  }

  window.syncWithCloud = async function (silent = false) {
    if (!CLOUD_CFG.token || !navigator.onLine || cloudSyncBusy) return;
    cloudSyncBusy = true;
    if (!silent) setCloudStatus("☁️ Sincronizando con tu nube de GitHub...", "var(--accent-yellow)");

    try {
      // 1. Buscar Gist existente si aún no tenemos gistId guardado en este dispositivo
      if (!CLOUD_CFG.gistId) {
        const list = await ghApi("/gists?per_page=50");
        const found = list.find(g => g.files && g.files[GIST_FILENAME]);
        if (found) {
          CLOUD_CFG.gistId = found.id;
          saveCloudCfg();
        }
      }

      // 2. Si existe en la nube, descargar y fusionar con la partida local
      if (CLOUD_CFG.gistId) {
        const gist = await ghApi(`/gists/${CLOUD_CFG.gistId}`);
        const file = gist.files && gist.files[GIST_FILENAME];
        if (file) {
          const rawText = file.truncated && file.raw_url
            ? await fetch(file.raw_url).then(r => r.text())
            : file.content;
          const remoteSave = JSON.parse(rawText);
          const merged = smartMergeSaves(SAVE, remoteSave);
          localStorage.setItem(SAVE_KEY, JSON.stringify(merged));
          SAVE = loadSave();
          buildDatabase();
          applyCosmetics();
          updateTopHUD();
        }
        // Subir versión fusionada
        await ghApi(`/gists/${CLOUD_CFG.gistId}`, {
          method: "PATCH",
          body: JSON.stringify({ files: { [GIST_FILENAME]: { content: JSON.stringify(SAVE) } } })
        });
      } else {
        // 3. Primera vez: crear Gist secreto privado
        SAVE.savedAt = Date.now();
        const created = await ghApi("/gists", {
          method: "POST",
          body: JSON.stringify({
            description: "POKÉKANJI Cloud Cross-Save (privado)",
            public: false,
            files: { [GIST_FILENAME]: { content: JSON.stringify(SAVE) } }
          })
        });
        CLOUD_CFG.gistId = created.id;
      }

      CLOUD_CFG.lastSync = Date.now();
      saveCloudCfg();
      const hhmm = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setCloudStatus(`✅ Sincronizado correctamente (${hhmm})`, "var(--accent-green)");
      if (!silent) SFX.discover();
    } catch (err) {
      setCloudStatus(`❌ Error al sincronizar (revisa tu token "gist").`, "var(--accent-red)");
    } finally {
      cloudSyncBusy = false;
    }
  };

  window.saveCloudTokenAndSync = function () {
    const inp = document.getElementById("cloudTokenInput");
    const val = inp ? inp.value.trim() : "";
    if (!val) {
      CLOUD_CFG.token = "";
      CLOUD_CFG.gistId = "";
      saveCloudCfg();
      setCloudStatus("☁️ Cross-Save desconectado.", "var(--text-muted)");
      return;
    }
    if (val !== CLOUD_CFG.token) CLOUD_CFG.gistId = "";
    CLOUD_CFG.token = val;
    saveCloudCfg();
    syncWithCloud(false);
  };

  // Marcar timestamp al guardar y lanzar auto-sync en segundo plano (cada ~20s máx.)
  const _prevPersistCloud = persistSave;
  persistSave = function () {
    SAVE.savedAt = Date.now();
    _prevPersistCloud();
    if (CLOUD_CFG.token && CLOUD_CFG.autoSync && navigator.onLine) {
      clearTimeout(autoSyncTimer);
      autoSyncTimer = setTimeout(() => syncWithCloud(true), 18000);
    }
  };

  // Inyectar panel de Cross-Save en ⚙️ AJUSTES
  const settingsBodyCloud = document.querySelector("#settingsModal .modal-body");
  if (settingsBodyCloud && !document.getElementById("cloudSyncRow")) {
    const row = document.createElement("div");
    row.id = "cloudSyncRow";
    row.className = "setting-row";
    row.style.cssText = "flex-direction:column;align-items:stretch;";
    const lastStr = CLOUD_CFG.lastSync
      ? `Última sync: ${new Date(CLOUD_CFG.lastSync).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
      : "Sin conectar (pega tu token GitHub con permiso 'gist')";
    row.innerHTML = `
      <div>
        <strong>☁️ Cross-Save PC ↔ Móvil (GitHub Gist privado)</strong><br>
        <small id="cloudSyncStatus" style="color:${CLOUD_CFG.token ? "var(--accent-green)" : "var(--text-muted)"}">${lastStr}</small>
      </div>
      <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;">
        <input type="password" id="cloudTokenInput" value="${CLOUD_CFG.token}" placeholder="Pega tu token ghp_..." style="flex:1;min-width:160px;background:var(--panel-inner);color:#fff;border:2px solid #4e608f;border-radius:4px;padding:6px 8px;font-family:monospace;">
        <button class="btn btn-green" onclick="saveCloudTokenAndSync()">🔄 SINCRONIZAR</button>
      </div>
    `;
    const ref = settingsBodyCloud.querySelector("#spriteCacheRow");
    if (ref) ref.after(row);
    else settingsBodyCloud.appendChild(row);
  }

  // Auto-sincronizar al abrir la app y al recuperar conexión tras estar offline!
  window.addEventListener("online", () => {
    if (CLOUD_CFG.token && CLOUD_CFG.autoSync) syncWithCloud(true);
  });
  if (CLOUD_CFG.token && CLOUD_CFG.autoSync && navigator.onLine) {
    setTimeout(() => syncWithCloud(true), 2200);
  }
})();