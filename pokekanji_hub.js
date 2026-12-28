/* =========================================================================
   POKÉKANJI HUB v5:
   - Interfaz reorganizada en 2 niveles claros (PC + Móvil):
     [🈳 KANJIS | 🈯 CONJUNTOS | 📚 VOCABULARIO] -> [🎯 Aprender | ⚡ Supremo | 💀 Tryhard]
   - 3 Modos de Repaso Supremo SEPARADOS (Kanjis / Conjuntos / Vocabulario)
   - Modo Tryhard (Torre con Líderes de Gimnasio y golpes 8-bit) para VOCABULARIO
   - Panel 🏰 TORRE con pestañas para las 3 Torres + 3 logros nuevos (antes del Platino)
   - 100% compatible con pokekanji_save_v1 y Cross-Save GitHub Gist
   ========================================================================= */
(function () {
  if (window.__POKEKANJI_HUB_LOADED__) return;
  window.__POKEKANJI_HUB_LOADED__ = true;

  /* -----------------------------------------------------------------------
     1. CSS DE LA NUEVA BARRA DE MODOS EN 2 SECCIONES (INTUITIVA PC + MÓVIL)
     ----------------------------------------------------------------------- */
  const css = document.createElement("style");
  css.textContent = `
    #modeSwitcherBar {
      display: flex !important;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px !important;
    }
    .hub-pillars {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      width: 100%;
    }
    .hub-pillar-btn {
      font-family: var(--font-pixel);
      font-size: 9.5px;
      padding: 10px 8px;
      border: 3px solid #111;
      border-radius: 6px;
      cursor: pointer;
      background: var(--panel-inner);
      color: var(--text-muted);
      box-shadow: 0 4px 0 #111;
      transition: transform 0.08s, filter 0.12s, background 0.15s;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      text-align: center;
    }
    .hub-pillar-btn:hover { filter: brightness(1.12); transform: translateY(-1px); }
    .hub-pillar-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #111; }
    .hub-pillar-sub {
      font-family: var(--font-body);
      font-size: 16px;
      opacity: 0.9;
      line-height: 1;
    }
    .hub-pillar-btn.active-k { background: linear-gradient(180deg, #ffd166, #f4a261); color: #1a1004; }
    .hub-pillar-btn.active-c { background: linear-gradient(180deg, #06d6a0, #118ab2); color: #041d1c; }
    .hub-pillar-btn.active-v { background: linear-gradient(180deg, #4cc9f0, #4361ee); color: #ffffff; text-shadow: 1px 1px 0 #111; }

    .hub-submodes {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding-top: 6px;
      border-top: 2px dashed rgba(255, 255, 255, 0.14);
    }
    .hub-sub-group {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
    }
    .hub-pill {
      font-family: var(--font-pixel);
      font-size: 8.5px;
      padding: 8px 11px;
      border: 3px solid #111;
      border-radius: 5px;
      cursor: pointer;
      background: #242f4d;
      color: #c2cde8;
      box-shadow: 0 3px 0 #111;
      transition: transform 0.08s, filter 0.12s;
    }
    .hub-pill:hover { filter: brightness(1.12); transform: translateY(-1px); }
    .hub-pill:active { transform: translateY(2px); box-shadow: 0 1px 0 #111; }
    .hub-pill.on-learn { background: var(--accent-green); color: #062119; }
    .hub-pill.on-supreme {
      background: linear-gradient(135deg, #ff006e, #8338ec, #3a86ff);
      color: #fff; text-shadow: 1px 1px 0 #111;
      box-shadow: 0 3px 0 #111, 0 0 12px rgba(131, 56, 236, 0.65);
    }
    .hub-pill.on-tryhard {
      background: linear-gradient(135deg, #d90429, #8d0801, #ff4d6d);
      color: #fff; text-shadow: 1px 1px 0 #000;
      box-shadow: 0 3px 0 #111, 0 0 12px rgba(217, 4, 41, 0.65);
    }
    .hub-pill.on-mistakes { background: #ef476f; color: #fff; }
    .hub-pill.tower-btn { background: #3b1d2e; color: #ffd166; border-color: #ef476f; }

    .tower-cat-floors {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 4px;
      margin-top: 8px;
    }
    .tower-cat-floor {
      font-family: var(--font-pixel);
      font-size: 8px;
      text-align: center;
      padding: 5px 2px;
      border-radius: 4px;
      background: #141a2b;
      border: 2px solid #354163;
      color: #8b9ac2;
    }
    .tower-cat-floor.best { border-color: var(--border-gold); color: var(--accent-yellow); }
    .tower-cat-floor.cleared { background: #144d3c; border-color: #06d6a0; color: #fff; }
    .tower-cat-floor.current { background: #b5173e; border-color: #fff; color: #fff; animation: shinyPulse 1.2s infinite; }

    @media (max-width: 680px) {
      #modeSwitcherBar { padding: 8px !important; gap: 6px; }
      .hub-pillar-btn { font-size: 8px; padding: 7px 4px; }
      .hub-pillar-sub { font-size: 14px; }
      .hub-submodes { justify-content: center; }
      .hub-pill { font-size: 7.5px; padding: 7px 8px; }
      .tower-cat-floors { grid-template-columns: repeat(4, 1fr); }
    }
  `;
  document.head.appendChild(css);

  /* -----------------------------------------------------------------------
     2. GUARDADO COMPATIBLE (AÑADE TRYHARD VOCABULARIO + MIGRA "supreme")
     ----------------------------------------------------------------------- */
  function defVocabTryhardSlot() {
    return { current:0, best:0, bestKanji:"", bestLevel:1, lastCleared:"", lastFailIdx:0, lastFailKanji:"", lastFailMeaning:"", lastFailReading:"", runs:0, clears:0 };
  }

  function ensureHubSave() {
    if (!SAVE.tryhard) SAVE.tryhard = {};
    SAVE.tryhard.vocab = Object.assign(defVocabTryhardSlot(), SAVE.tryhard.vocab || {});
    if (SAVE.gameMode === "supreme") SAVE.gameMode = "supreme_kanji";
    if (!SAVE.lastPillar) SAVE.lastPillar = "kanji";
  }
  ensureHubSave();

  const _prevLoadHub = loadSave;
  loadSave = function () { const s = _prevLoadHub(); SAVE = s; ensureHubSave(); return SAVE; };
  const _prevDefHub = defaultSave;
  defaultSave = function () { const s = _prevDefHub(); if (!s.tryhard) s.tryhard = {}; s.tryhard.vocab = defVocabTryhardSlot(); s.lastPillar = "kanji"; return s; };

  /* -----------------------------------------------------------------------
     3. HELPERS DE PILAR (kanji | compound | vocab) Y SUB-MODO (learn | supreme | tryhard)
     ----------------------------------------------------------------------- */
  function getPillarFromMode(mode) {
    if (mode === "compound" || mode === "supreme_compound" || mode === "tryhard_compound") return "compound";
    if (mode === "vocab" || mode === "supreme_vocab" || mode === "tryhard_vocab") return "vocab";
    if (mode === "mistakes") return SAVE.lastPillar || "kanji";
    return "kanji";
  }
  function getSubmodeFromMode(mode) {
    if (mode === "mistakes") return "mistakes";
    if (mode.startsWith("supreme_")) return "supreme";
    if (mode.startsWith("tryhard_")) return "tryhard";
    return "learn";
  }
  function isHubSupreme() {
    return SAVE.gameMode === "supreme_kanji" || SAVE.gameMode === "supreme_compound" || SAVE.gameMode === "supreme_vocab";
  }
  function isVocabTryhard() { return SAVE.gameMode === "tryhard_vocab"; }

  function getDBForPillar(pillar) {
    if (pillar === "compound") return window.COMPOUND_DB || [];
    if (pillar === "vocab") return window.VOCAB_DB || [];
    return KANJI_DB || [];
  }
  function getCapturedForPillar(pillar) {
    return getDBForPillar(pillar).filter(e => isCaptured(e.uid));
  }
  function getAllEntriesWithVocab() {
    return [...KANJI_DB, ...(window.COMPOUND_DB || []), ...(window.VOCAB_DB || [])];
  }
  function getAllMistakes() {
    return getAllEntriesWithVocab().filter(e => (SAVE.mistakes && SAVE.mistakes[e.uid] > 0));
  }

  /* -----------------------------------------------------------------------
     4. +3 LOGROS DE TRYHARD VOCABULARIO (INSERTADOS ANTES DEL PLATINO!)
     ----------------------------------------------------------------------- */
  const hubAchs = [
    { id:"th_v_25",    icon:"🍎", name:"Maratón Cotidiano",          desc:"Llega al #25 en Tryhard Vocabulario sin fallar.",             coins:500,    reward:null, check:s=>(s.tryhard?.vocab?.best||0)>=25 },
    { id:"th_v_100",   icon:"🏪", name:"Torre del Habla",            desc:"Llega al #100 en Tryhard Vocabulario sin fallar.",            coins:3000,   reward:null, check:s=>(s.tryhard?.vocab?.best||0)>=100 },
    { id:"th_v_clear", icon:"🎌", name:"Conquistador Torre Vocab",   desc:"Completa las 32 categorías de Tryhard Vocabulario sin fallar.",coins:120000, reward:null, check:s=>(s.tryhard?.vocab?.clears||0)>=1 }
  ];
  const pIdx = ACHIEVEMENTS.findIndex(a => a.id === "platinum_master");
  if (pIdx >= 0) ACHIEVEMENTS.splice(pIdx, 0, ...hubAchs);
  else ACHIEVEMENTS.push(...hubAchs);

  /* -----------------------------------------------------------------------
     5. CONSTRUIR LA NUEVA INTERFAZ DE MODOS EN 2 NIVELES DENTRO DE #modeSwitcherBar
     ----------------------------------------------------------------------- */
  const modeBar = document.getElementById("modeSwitcherBar");
  if (modeBar) {
    modeBar.innerHTML = `
      <div class="hub-pillars">
        <button class="hub-pillar-btn" id="hubPilKanji" onclick="selectHubPillar('kanji')">
          <span>🈳 KANJIS</span>
          <span class="hub-pillar-sub" id="hubSubKanji">0/0</span>
        </button>
        <button class="hub-pillar-btn" id="hubPilCompound" onclick="selectHubPillar('compound')">
          <span>🈯 CONJUNTOS</span>
          <span class="hub-pillar-sub" id="hubSubCompound">0/0</span>
        </button>
        <button class="hub-pillar-btn" id="hubPilVocab" onclick="selectHubPillar('vocab')">
          <span>📚 VOCABULARIO</span>
          <span class="hub-pillar-sub" id="hubSubVocab">0/0</span>
        </button>
      </div>
      <div class="hub-submodes">
        <div class="hub-sub-group">
          <button class="hub-pill" id="hubBtnLearn" onclick="selectHubSubmode('learn')">🎯 APRENDER</button>
          <button class="hub-pill" id="hubBtnSupreme" onclick="selectHubSubmode('supreme')">⚡ SUPREMO (0)</button>
          <button class="hub-pill" id="hubBtnTryhard" onclick="selectHubSubmode('tryhard')">💀 TRYHARD (#1)</button>
        </div>
        <div class="hub-sub-group">
          <button class="hub-pill tower-btn" id="hubBtnTower" onclick="openTryhardModal()">🏰 TORRE</button>
          <button class="hub-pill" id="hubBtnMistakes" onclick="switchGameMode('mistakes')">🩺 FALLOS (0)</button>
        </div>
      </div>
    `;
  }

  window.selectHubPillar = function (pillar) {
    SAVE.lastPillar = pillar;
    const sub = getSubmodeFromMode(SAVE.gameMode);
    if (sub === "supreme") return switchGameMode(`supreme_${pillar}`);
    if (sub === "tryhard") return switchGameMode(`tryhard_${pillar}`);
    return switchGameMode(pillar);
  };

  window.selectHubSubmode = function (sub) {
    const pillar = getPillarFromMode(SAVE.gameMode);
    SAVE.lastPillar = pillar;
    if (sub === "learn") return switchGameMode(pillar);
    if (sub === "supreme") return switchGameMode(`supreme_${pillar}`);
    if (sub === "tryhard") return switchGameMode(`tryhard_${pillar}`);
  };

  /* -----------------------------------------------------------------------
     6. LÍDERES DE GIMNASIO, FONDO Y GOLPES 8-BIT PARA TRYHARD VOCABULARIO
     ----------------------------------------------------------------------- */
  const VOCAB_GYM_LEADERS = [
    ["Brock","🪨","Roca","#a67c52","#5c4033"],["Misty","💧","Agua","#38bdf8","#f97316"],["Lt. Surge","⚡","Eléctrico","#facc15","#4d7c0f"],
    ["Erika","🌿","Planta","#22c55e","#ec4899"],["Sabrina","🔮","Psíquico","#e11d48","#581c87"],["Giovanni","🌍","Tierra","#d97706","#1f2937"],
    ["Blanca","🎀","Normal","#f472b6","#9d174d"],["Morti","👻","Fantasma","#a855f7","#312e81"],["Débora","🐉","Dragón","#2563eb","#dc2626"],
    ["Candela","🔥","Fuego","#ef4444","#991b1b"],["Plubio","💧","Agua","#06b6d4","#0f766e"],["Lectro","⚡","Eléctrico","#eab308","#1e293b"],
    ["Camila","⚡","Eléctrico","#facc15","#ec4899"],["Corelia","🥊","Lucha","#ef4444","#facc15"],["Roy","🐉","Dragón","#2563eb","#ea580c"],
    ["e-Nigma","⚡","Eléctrico","#06b6d4","#ec4899"],["Cintia","👑","Campeona","#111827","#ffd166"],["Rojo","🔥","Leyenda","#dc2626","#111827"]
  ];
  const VGYM_THEMES = {
    1:{w1:"#3b3330",w2:"#544741",p:"#7a6a61",f:"#8c7b70",c:"#c2b2a3",l:"#ef476f",lt:"#ffd166"},
    2:{w1:"#3b1f16",w2:"#5c2e1f",p:"#a63429",f:"#b07d4f",c:"#d9a86c",l:"#e63946",lt:"#ffbe0b"},
    3:{w1:"#0d2a42",w2:"#154266",p:"#266b9c",f:"#1f5e8a",c:"#7bdff2",l:"#ffffff",lt:"#90e0ef"},
    4:{w1:"#262c40",w2:"#394361",p:"#7a86a8",f:"#5c6784",c:"#cbd5e1",l:"#38bdf8",lt:"#e0fbfc"},
    5:{w1:"#120b24",w2:"#211342",p:"#4c1d95",f:"#1e1b4b",c:"#312e81",l:"#ff006e",lt:"#00f5d4"},
    6:{w1:"#2b143b",w2:"#47205e",p:"#7b2cbf",f:"#3d1c54",c:"#e0c3fc",l:"#ffd166",lt:"#ff9ebb"},
    7:{w1:"#421d12",w2:"#6e321a",p:"#b85d19",f:"#9e5a2b",c:"#f4d35e",l:"#ff5400",lt:"#ffbe0b"},
    8:{w1:"#1c1033",w2:"#2f1a54",p:"#5a189a",f:"#2d6a4f",c:"#52b788",l:"#ffffff",lt:"#ff006e"},
    9:{w1:"#0d2638",w2:"#16425b",p:"#3a7ca5",f:"#2f6690",c:"#81c3d7",l:"#72efdd",lt:"#ff70a6"}
  };

  function getVocabGymLeader() {
    const st = SAVE.tryhard.vocab;
    const idx = Math.floor(st.current / 6) % VOCAB_GYM_LEADERS.length;
    const [name, icon, gym, c1, c2] = VOCAB_GYM_LEADERS[idx];
    return { name, icon, gym, c1, c2, isChamp: idx >= 16, slot: st.current % 6, rem: 6 - (st.current % 6) };
  }

  function updateVocabGymHud() {
    if (!isVocabTryhard() || !currentEntry) return;
    const hud = document.getElementById("gymLeaderHud"), hp = document.getElementById("gymHpBox");
    if (!hud || !hp) return;
    const g = getVocabGymLeader();
    hud.classList.add("visible"); hud.classList.toggle("shiny-boss", g.isChamp);
    hp.classList.add("visible");
    document.getElementById("gymAvatar").innerHTML = `<svg viewBox="0 0 16 16" width="32" height="32" shape-rendering="crispEdges"><rect x="4" y="1" width="8" height="3" fill="${g.isChamp?"#ffd166":g.c1}"/><rect x="3" y="3" width="10" height="2" fill="${g.c1}"/><rect x="4" y="5" width="8" height="4" fill="#ffddb3"/><rect x="5" y="6" width="2" height="2" fill="#111"/><rect x="9" y="6" width="2" height="2" fill="#111"/><rect x="3" y="9" width="10" height="6" fill="${g.c2}"/><rect x="6" y="9" width="4" height="6" fill="${g.c1}"/></svg>`;
    document.getElementById("gymRole").textContent = g.isChamp ? `★ ${g.gym.toUpperCase()} ★` : `GIMNASIO ${g.gym.toUpperCase()}`;
    document.getElementById("gymName").textContent = `${g.icon} ${g.name.toUpperCase()}`;
    document.getElementById("gymTeamBalls").innerHTML = Array.from({length:6}, (_,i) => `<span class="gym-tball ${i<g.slot?"ko":""}"></span>`).join("");
    const fill = document.getElementById("gymHpFill"); fill.style.width = "100%"; fill.classList.remove("low");
  }

  function playVocabHitSfx() {
    const ctx = ensureAudio(); if (!ctx) return;
    const now = ctx.currentTime, bs = Math.floor(ctx.sampleRate * 0.13);
    const buf = ctx.createBuffer(1, bs, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i=0;i<bs;i++) d[i] = (Math.random()*2-1)*(1-i/bs);
    const ns = ctx.createBufferSource(); ns.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.setValueAtTime(900, now);
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.22, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    ns.connect(flt); flt.connect(ng); ng.connect(ctx.destination); ns.start(now);
    playTone(360, 0.12, "sawtooth", 0.12, 0);
    playTone(110, 0.28, "triangle", 0.1, 0.16);
  }

  function drawVocabGymBg(time, lv) {
    const gt = VGYM_THEMES[((lv - 1) % 9) + 1] || VGYM_THEMES[1];
    const w = bgCanvas.width, h = bgCanvas.height, sw = Math.sin(time * 0.0022) * 26;
    bgCtx.fillStyle = gt.w1; bgCtx.fillRect(0, 0, w, 58);
    bgCtx.fillStyle = gt.w2; bgCtx.fillRect(0, 12, w, 46);
    bgCtx.fillStyle = "rgba(255,255,255,0.1)";
    bgCtx.beginPath(); bgCtx.moveTo(45,0); bgCtx.lineTo(15+sw,62); bgCtx.lineTo(75+sw,62); bgCtx.fill();
    bgCtx.beginPath(); bgCtx.moveTo(195,0); bgCtx.lineTo(165-sw,62); bgCtx.lineTo(225-sw,62); bgCtx.fill();
    [10,52,178,220].forEach(px => { bgCtx.fillStyle = gt.p; bgCtx.fillRect(px,6,10,54); bgCtx.fillStyle = gt.lt; bgCtx.fillRect(px+3,12,4,8); });
    bgCtx.fillStyle = gt.f; bgCtx.fillRect(0, 58, w, h-58);
    bgCtx.fillStyle = gt.c; bgCtx.fillRect(42, 66, 156, 28);
    bgCtx.fillStyle = gt.l; bgCtx.fillRect(42,66,156,2); bgCtx.fillRect(42,92,156,2); bgCtx.fillRect(44,79,152,2);
    bgCtx.fillStyle = "#fff"; bgCtx.fillRect(110,74,20,12);
    bgCtx.fillStyle = gt.c; bgCtx.fillRect(113,76,14,8);
  }

  /* -----------------------------------------------------------------------
     7. MOTOR UNIFICADO PARA LOS 3 SUPREMOS SEPARADOS + TRYHARD VOCAB + FALLOS
     ----------------------------------------------------------------------- */
  const _prevSwitchHub = window.switchGameMode;
  window.switchGameMode = function (mode) {
    if (mode === "supreme") mode = "supreme_kanji";

    if (mode === "supreme_kanji" || mode === "supreme_compound" || mode === "supreme_vocab") {
      const pil = getPillarFromMode(mode);
      const pool = getCapturedForPillar(pil);
      const labels = { kanji:"Kanjis", compound:"Conjuntos", vocab:"palabras de Vocabulario" };
      if (!pool.length) {
        SFX.wrong();
        setDialogue(`⚡ ¡Aún no tienes ${labels[pil]} capturados (5/5)! Captura al menos 1 en modo Aprender para desbloquear su Repaso Supremo.`, "bad");
        return;
      }
      SAVE.lastPillar = pil;
      SAVE.gameMode = mode;
      persistSave();
      SFX.capture();
      startEncounter();
      return;
    }

    if (mode === "tryhard_vocab") {
      if (!(window.VOCAB_DB && window.VOCAB_DB.length)) return;
      SAVE.lastPillar = "vocab";
      SAVE.gameMode = "tryhard_vocab";
      persistSave();
      SFX.encounter();
      startEncounter();
      return;
    }

    if (mode === "mistakes") {
      if (!getAllMistakes().length) {
        SFX.discover();
        setDialogue("🩺 ¡Sin fallos pendientes! Tu Clínica de Repaso está limpia.", "good");
        return;
      }
      SAVE.gameMode = "mistakes";
      persistSave();
      SFX.discover();
      startEncounter();
      return;
    }

    SAVE.lastPillar = getPillarFromMode(mode);
    _prevSwitchHub(mode);
  };

  const _prevPickHub = pickNextEntry;
  pickNextEntry = function (forceDiscover = false) {
    // 1. Repaso Supremo SEPARADO por materia (SRS inteligente!)
    if (isHubSupreme()) {
      const pil = getPillarFromMode(SAVE.gameMode);
      const pool = getCapturedForPillar(pil);
      if (!pool.length) { SAVE.gameMode = pil; return _prevPickHub(forceDiscover); }
      let cands = pool.filter(e => e.uid !== lastEntryUid);
      if (!cands.length) cands = pool;
      const now = Date.now();
      const scored = cands.map(e => {
        const p = getProg(e.uid);
        const ageH = Math.min(240, (now - (p.lastSeen || 0)) / 3600000);
        const miss = (SAVE.mistakes && SAVE.mistakes[e.uid] ? SAVE.mistakes[e.uid] : 0) * 6;
        return { e, w: Math.max(1, Math.round(1 + ageH / 12 + miss)) };
      });
      let r = Math.random() * scored.reduce((a, b) => a + b.w, 0);
      for (const s of scored) { r -= s.w; if (r <= 0) return s.e; }
      return scored[0].e;
    }

    // 2. Tryhard Vocabulario (orden estricto por las 32 categorías!)
    if (isVocabTryhard()) {
      const list = window.VOCAB_DB || [], st = SAVE.tryhard.vocab;
      if (!list.length) return null;
      if (st.current >= list.length) st.current = 0;
      return list[st.current];
    }

    // 3. Clínica de Fallos global (incluye Kanjis + Conjuntos + Vocabulario!)
    if (SAVE.gameMode === "mistakes") {
      const pool = getAllMistakes();
      if (!pool.length) {
        SAVE.gameMode = SAVE.lastPillar || "kanji";
        persistSave();
        spawnFloatMsg("💊 ¡CLÍNICA COMPLETADA!", "#06d6a0");
        return _prevPickHub(false);
      }
      let cands = pool.filter(e => e.uid !== lastEntryUid);
      if (!cands.length) cands = pool;
      return cands[Math.floor(Math.random() * cands.length)];
    }

    return _prevPickHub(forceDiscover);
  };

  // Suprimir spoilers de Descubrimiento y pistas en Tryhard Vocabulario
  const _prevDiscHub = openDiscoveryModal;
  openDiscoveryModal = function (entry) {
    if (isVocabTryhard()) { isPaused = false; SFX.encounter(); return; }
    _prevDiscHub(entry);
  };

  const _prevHintHub = window.useProgressiveHint;
  window.useProgressiveHint = function () {
    if (isVocabTryhard()) { SFX.wrong(); setDialogue("💀 ¡Sin pistas en Modo Tryhard Vocabulario!", "bad"); return; }
    _prevHintHub();
  };

  // Fondo dinámico en los 3 Supremos + Gimnasio en Tryhard Vocabulario
  const _prevDrawHub = drawBackground;
  drawBackground = function (time) {
    if (isVocabTryhard() && currentEntry) { drawVocabGymBg(time, currentEntry.level || 1); return; }
    if ((isHubSupreme() || SAVE.gameMode === "mistakes") && currentEntry) {
      const sv = SAVE.currentLevel; SAVE.currentLevel = currentEntry.level || 1;
      _prevDrawHub(time);
      SAVE.currentLevel = sv;
      return;
    }
    _prevDrawHub(time);
  };

  const _prevStartHub = startEncounter;
  startEncounter = function (sp = null, fd = false) {
    const h = document.getElementById("spriteHolder"); if (h) h.classList.remove("anim-ko-faint");
    _prevStartHub(sp, fd);
    if (isVocabTryhard()) {
      updateVocabGymHud();
    } else if (SAVE.gameMode !== "tryhard_kanji" && SAVE.gameMode !== "tryhard_compound") {
      const hud = document.getElementById("gymLeaderHud"), hp = document.getElementById("gymHpBox");
      if (hud) hud.classList.remove("visible");
      if (hp) hp.classList.remove("visible");
    }
    if (isHubSupreme() && currentEntry) {
      const m = LEVEL_META[(currentEntry.level || 1) - 1];
      document.getElementById("arenaWrapper").classList.toggle("shiny-arena", Boolean(m && m.shiny));
      document.getElementById("kanjiCard").classList.toggle("shiny", Boolean(m && m.shiny));
      document.getElementById("portraitFrame").classList.toggle("shiny", Boolean(m && m.shiny));
    }
    updateTopHUD();
  };

  // Aciertos: +50% en cualquiera de los 3 Supremos · x2 + Golpe Gimnasio en Tryhard Vocabulario
  const _prevCorrectHub = handleCorrectCapture;
  handleCorrectCapture = function () {
    const prevC = SAVE.coins, prevX = SAVE.xp;
    const isSup = isHubSupreme(), isVTh = isVocabTryhard();
    const leaderBefore = isVTh ? getVocabGymLeader() : null;
    const e = currentEntry;

    if (isSup) {
      SAVE.stats.supremeHits = (SAVE.stats.supremeHits || 0) + 1;
      SAVE.stats.supremeStreak = (SAVE.stats.supremeStreak || 0) + 1;
      if (SAVE.stats.supremeStreak > (SAVE.stats.bestSupremeStreak || 0)) {
        SAVE.stats.bestSupremeStreak = SAVE.stats.supremeStreak;
      }
    }

    if (isVTh) {
      const st = SAVE.tryhard.vocab, list = window.VOCAB_DB || [];
      st.current++; st.lastCleared = e.kanji;
      if (st.current > st.best) { st.best = st.current; st.bestKanji = e.kanji; st.bestLevel = e.level; }
      if (st.current >= list.length) {
        st.clears = (st.clears || 0) + 1; st.current = 0;
        SAVE.coins += 50000; SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + 50000;
        spawnFloatMsg("👑 ¡TORRE VOCABULARIO COMPLETADA! +50.000🪙", "#ffd166");
      }
    }

    _prevCorrectHub();

    if (isSup) {
      const ec = Math.round((SAVE.coins - prevC) * 0.5), ex = Math.round((SAVE.xp - prevX) * 0.5);
      if (ec > 0) { SAVE.coins += ec; SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + ec; }
      if (ex > 0) SAVE.xp += ex;
    }

    if (isVTh) {
      const ec = Math.max(0, SAVE.coins - prevC), ex = Math.max(0, SAVE.xp - prevX);
      SAVE.coins += ec; SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + ec; SAVE.xp += ex;
      const ball = document.getElementById("thrownBall"); if (ball) { ball.style.display="none"; ball.classList.remove("anim-wobble"); }
      playVocabHitSfx();
      const h = document.getElementById("spriteHolder");
      if (h) {
        const s = document.createElement("div"); s.className = "attack-slash"; s.textContent = "💥"; h.appendChild(s);
        setTimeout(() => s.remove(), 450);
        setTimeout(() => h.classList.add("anim-ko-faint"), 220);
      }
      const f = document.getElementById("gymHpFill"); if (f) { f.classList.add("low"); f.style.width = "0%"; }
      if (leaderBefore && (SAVE.tryhard.vocab.current % 6 === 0)) {
        SAVE.coins += 300; SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + 300;
        spawnFloatMsg(`🏅 ¡DERROTASTE A ${leaderBefore.name.toUpperCase()}! +300🪙`, "#ffd166");
        setDialogue(`🏅 ¡VICTORIA contra ${leaderBefore.icon} ${leaderBefore.name}! (+300🪙 bonus)`, "gold");
      } else if (leaderBefore) {
        setDialogue(`💥 ¡GOLPE MUY EFICAZ! Debilitaste a ${e.poke} de ${leaderBefore.icon} ${leaderBefore.name} (${leaderBefore.rem - 1} restantes).`, "good");
      }
    }

    persistSave(); updateTopHUD(); checkAchievements();
  };

  // Derrota instantánea en Tryhard Vocabulario (1 fallo = vuelta al #1!)
  function triggerVocabTryhardFail(reason) {
    if (isAnimating || !currentEntry) return;
    isAnimating = true; isPaused = true;
    document.body.classList.remove("mobile-typing");
    if (document.activeElement && document.activeElement.id === "answerInput") document.activeElement.blur();

    SFX.wrong(); setTimeout(() => SFX.flee(), 160);
    const st = SAVE.tryhard.vocab, list = window.VOCAB_DB || [], e = currentEntry;
    const pos = st.current + 1, cleared = st.current;
    st.runs = (st.runs || 0) + 1;
    st.lastFailIdx = pos; st.lastFailKanji = e.kanji; st.lastFailMeaning = e.meanings[0]; st.lastFailReading = e.displayReading || e.readings[0];
    st.current = 0; st.lastCleared = "";
    SAVE.mistakes[e.uid] = Math.min(5, (SAVE.mistakes[e.uid] || 0) + 1);
    SAVE.streak = 0; SAVE.stats.noFuriStreak = 0;
    persistSave(); updateTopHUD();

    document.getElementById("tryhardFailBody").innerHTML = `
      <div style="font-size:20px;color:#ff8fa3;margin-bottom:8px;">${reason}</div>
      <div style="background:var(--panel-inner);border:3px solid var(--accent-yellow);border-radius:8px;padding:12px;margin:8px 0;">
        <div style="font-family:var(--font-pixel);font-size:9px;color:var(--accent-blue);">
          CAÍSTE EN #${pos}/${list.length} · ${e.catIcon} ${e.catName.toUpperCase()}
        </div>
        <div style="font-family:var(--font-kanji);font-weight:700;font-size:44px;color:#fff;margin:8px 0;">
          <span class="vocab-ruby">${e.rubyHtml || e.kanji}</span>
        </div>
        <div style="font-size:20px;color:var(--accent-yellow);">${e.displayReading || e.readings[0]}</div>
        <div style="font-family:var(--font-pixel);font-size:13px;color:var(--accent-green);margin-top:6px;">${e.meanings.join(", ").toUpperCase()}</div>
      </div>
      <div style="font-size:20px;margin:10px 0;">
        Superadas: <strong style="color:var(--accent-blue);">${cleared}</strong> &nbsp;|&nbsp;
        🏆 Récord: <strong style="color:var(--accent-yellow);">${st.best}/${list.length}</strong>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        <button class="btn btn-red" style="font-size:11px;padding:11px 18px;" onclick="retryTryhardFromOne()">🔥 REINTENTAR DESDE #1</button>
        <button class="btn btn-dark" style="font-size:10px;padding:11px 14px;" onclick="document.getElementById('tryhardFailModal').classList.remove('open');openTryhardModal();">🏰 VER TORRE</button>
      </div>
    `;
    document.getElementById("tryhardFailModal").classList.add("open");
  }

  const _prevWrongHub = handleWrongAnswer;
  handleWrongAnswer = function () {
    if (isHubSupreme()) SAVE.stats.supremeStreak = 0;
    if (isVocabTryhard()) { SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1; triggerVocabTryhardFail("❌ Fallo en Tryhard Vocabulario — ¡Vuelves al #1!"); return; }
    _prevWrongHub();
  };
  const _prevTimeHub = handleTimeOut;
  handleTimeOut = function (sk = false) {
    if (isHubSupreme()) SAVE.stats.supremeStreak = 0;
    if (isVocabTryhard()) { if (!sk) SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1; triggerVocabTryhardFail(sk ? "💨 Saltaste — ¡Vuelves al #1!" : "⏰ Se acabó el tiempo — ¡Vuelves al #1!"); return; }
    _prevTimeHub(sk);
  };

  /* -----------------------------------------------------------------------
     8. ACTUALIZAR HUD DEL HUB (2 NIVELES) + MODAL 🏰 TORRE CON 3 PESTAÑAS
     ----------------------------------------------------------------------- */
  const _prevHudHub = updateTopHUD;
  updateTopHUD = function () {
    _prevHudHub();
    const pil = getPillarFromMode(SAVE.gameMode);
    const sub = getSubmodeFromMode(SAVE.gameMode);

    const kCap = getCapturedForPillar("kanji").length, kTot = KANJI_DB.length;
    const cCap = getCapturedForPillar("compound").length, cTot = (window.COMPOUND_DB || []).length;
    const vCap = getCapturedForPillar("vocab").length, vTot = (window.VOCAB_DB || []).length;

    const pk = document.getElementById("hubPilKanji"), pc = document.getElementById("hubPilCompound"), pv = document.getElementById("hubPilVocab");
    if (pk && pc && pv) {
      pk.className = "hub-pillar-btn" + (pil === "kanji" && sub !== "mistakes" ? " active-k" : "");
      pc.className = "hub-pillar-btn" + (pil === "compound" && sub !== "mistakes" ? " active-c" : "");
      pv.className = "hub-pillar-btn" + (pil === "vocab" && sub !== "mistakes" ? " active-v" : "");
      document.getElementById("hubSubKanji").textContent = `${kCap}/${kTot}`;
      document.getElementById("hubSubCompound").textContent = `${cCap}/${cTot}`;
      document.getElementById("hubSubVocab").textContent = `${vCap}/${vTot}`;
    }

    const bL = document.getElementById("hubBtnLearn"), bS = document.getElementById("hubBtnSupreme"), bT = document.getElementById("hubBtnTryhard"), bM = document.getElementById("hubBtnMistakes");
    const pilCap = pil === "compound" ? cCap : pil === "vocab" ? vCap : kCap;
    const thSlot = SAVE.tryhard[pil] || { current: 0 };

    if (bL) bL.className = "hub-pill" + (sub === "learn" ? " on-learn" : "");
    if (bS) { bS.className = "hub-pill" + (sub === "supreme" ? " on-supreme" : ""); bS.textContent = `⚡ SUPREMO (${pilCap})`; }
    if (bT) { bT.className = "hub-pill" + (sub === "tryhard" ? " on-tryhard" : ""); bT.textContent = `💀 TRYHARD (#${thSlot.current + 1})`; }
    if (bM) { bM.className = "hub-pill" + (sub === "mistakes" ? " on-mistakes" : ""); bM.textContent = `🩺 FALLOS (${getAllMistakes().length})`; }

    // Cabecera descriptiva en los 3 Supremos y en Tryhard Vocabulario
    if (isHubSupreme()) {
      const names = { kanji:"KANJIS", compound:"CONJUNTOS", vocab:"VOCABULARIO" };
      document.getElementById("statCaptured").textContent = pilCap;
      document.getElementById("statTotal").textContent = getDBForPillar(pil).length;
      document.getElementById("levelBadge").textContent = "⚡ SUPREMO";
      document.getElementById("levelBadge").className = "level-badge shiny";
      document.getElementById("levelName").textContent = `REPASO SUPREMO DE ${names[pil]} (+50% 🪙 Y XP)`;
      document.getElementById("levelSub").textContent = `SRS inteligente de tus ${pilCap} capturados · Racha Suprema: ${SAVE.stats.supremeStreak}`;
      document.getElementById("poolStatus").textContent = `Pool Supremo ${names[pil]}: ${pilCap} | Mejor racha: ${SAVE.stats.bestSupremeStreak}`;
    } else if (isVocabTryhard()) {
      const st = SAVE.tryhard.vocab, list = window.VOCAB_DB || [];
      const cat = currentEntry ? `${currentEntry.catIcon} ${currentEntry.catName}` : "Vocabulario";
      document.getElementById("statCaptured").textContent = vCap;
      document.getElementById("statTotal").textContent = vTot;
      document.getElementById("levelBadge").textContent = `💀 #${st.current + 1}/${list.length}`;
      document.getElementById("levelBadge").className = "level-badge";
      document.getElementById("levelName").textContent = `TRYHARD VOCABULARIO · ${cat.toUpperCase()} · x2 🪙`;
      document.getElementById("levelSub").textContent = `🏆 Récord: #${st.best}/${list.length}${st.bestKanji ? ` (${st.bestKanji})` : ""} · 1 fallo = #1`;
      document.getElementById("poolStatus").textContent = `Puesto: #${st.current + 1}/${list.length} | Intentos: ${st.runs} | Sin pistas`;
      updateVocabGymHud();
    }
  };

  // Modal 🏰 TORRE TRYHARD con 3 pestañas (Kanjis | Conjuntos | Vocabulario)
  let currentTowerTab = "kanji";
  const _prevOpenTower = window.openTryhardModal;

  function buildVocabTowerHtml() {
    const list = window.VOCAB_DB || [], st = SAVE.tryhard.vocab;
    const curItem = list[st.current] || list[0];
    const pctCur = list.length ? Math.round((st.current / list.length) * 100) : 0;
    const pctBest = list.length ? Math.round((st.best / list.length) * 100) : 0;

    let off = 0;
    const floors = (window.VOCAB_CATEGORIES || []).map(c => {
      const cnt = (window.VOCAB_CAT_MAP[c.id] || []).length;
      const start = off, end = off + cnt; off = end;
      let cls = "tower-cat-floor";
      if (st.current >= end && cnt) cls += " cleared";
      else if (st.current >= start && st.current < end) cls += " current";
      else if (st.best > start) cls += " best";
      return `<div class="${cls}" title="${c.icon} ${c.name}: #${start+1}–#${end}">${c.icon}</div>`;
    }).join("");

    const failTxt = st.lastFailKanji
      ? `Última caída: <strong>#${st.lastFailIdx}</strong> 「${st.lastFailKanji}」 (${st.lastFailReading} = ${st.lastFailMeaning})`
      : "Aún no has caído en Tryhard Vocabulario.";

    return `
      <div class="tryhard-card" style="border-color:#4cc9f0;">
        <div class="tryhard-head">
          <div class="tryhard-title">💀 TRYHARD VOCABULARIO (32 CATEGORÍAS · ${list.length} PALABRAS)</div>
          <button class="btn btn-red" onclick="closeModal('tryhardModal');switchGameMode('tryhard_vocab');">
            ${st.current > 0 ? `▶️ CONTINUAR #${st.current + 1}` : "🔥 EMPEZAR #1"}
          </button>
        </div>
        <div class="tryhard-stats">
          <div class="th-stat"><div>📍 Dónde vas</div><div class="th-stat-val">#${st.current + 1}/${list.length}</div><small style="color:var(--text-muted)">${pctCur}% · ${curItem ? curItem.catIcon + " " + curItem.catName : ""}</small></div>
          <div class="th-stat"><div>🏆 Récord</div><div class="th-stat-val gold">${st.best}/${list.length}</div><small style="color:var(--text-muted)">${pctBest}%${st.bestKanji ? ` · ${st.bestKanji}` : ""}</small></div>
          <div class="th-stat"><div>✅ Última</div><div class="th-stat-val">${st.lastCleared || "—"}</div><small style="color:var(--text-muted)">En este intento</small></div>
          <div class="th-stat"><div>💀 Intentos</div><div class="th-stat-val red">${st.runs}</div><small style="color:var(--text-muted)">Completadas: ${st.clears || 0}</small></div>
        </div>
        <div style="font-size:18px;color:#f5c2cd;margin-bottom:6px;">${failTxt}</div>
        <div style="font-size:15px;color:var(--text-muted);">Mapa de las 32 categorías (🟥 Actual · 🟩 Superada · 🟨 Récord):</div>
        <div class="tower-cat-floors">${floors}</div>
      </div>
    `;
  }

  window.renderTowerTab = function (tab) {
    currentTowerTab = tab;
    const body = document.getElementById("tryhardModalBody");
    const tabsBar = `
      <div class="levels-tabs">
        <button class="btn ${tab==="kanji"?"btn-primary":"btn-dark"}" onclick="renderTowerTab('kanji')">🈳 KANJIS (#${SAVE.tryhard.kanji.current+1})</button>
        <button class="btn ${tab==="compound"?"btn-green":"btn-dark"}" onclick="renderTowerTab('compound')">🈯 CONJUNTOS (#${SAVE.tryhard.compound.current+1})</button>
        <button class="btn ${tab==="vocab"?"btn-blue":"btn-dark"}" onclick="renderTowerTab('vocab')">📚 VOCABULARIO (#${SAVE.tryhard.vocab.current+1})</button>
      </div>
    `;
    if (tab === "vocab") {
      body.innerHTML = tabsBar + buildVocabTowerHtml();
      return;
    }
    // Reusar el renderizador de Kanjis/Conjuntos de pokekanji_tryhard.js y filtrar la pestaña activa
    _prevOpenTower();
    const cards = Array.from(body.querySelectorAll(".tryhard-card"));
    const chosenHtml = tab === "compound" ? (cards[1] ? cards[1].outerHTML : "") : (cards[0] ? cards[0].outerHTML : "");
    body.innerHTML = tabsBar + chosenHtml;
  };

  window.openTryhardModal = function () {
    isPaused = true; SFX.click();
    renderTowerTab(getPillarFromMode(SAVE.gameMode));
    document.getElementById("tryhardModal").classList.add("open");
  };

  // Que 🗺️ NIVELES y 📖 DEX respeten el pilar Vocabulario también desde Supremo/Tryhard Vocab!
  const _prevOpenLvHub = openLevelsModal;
  openLevelsModal = function () {
    if (getPillarFromMode(SAVE.gameMode) === "vocab" && SAVE.gameMode !== "mistakes") {
      openVocabCatsModal(); return;
    }
    _prevOpenLvHub();
  };

  const _prevOpenDexHub = openDexModal;
  openDexModal = function () {
    if (getPillarFromMode(SAVE.gameMode) === "vocab" && SAVE.gameMode !== "vocab") {
      const prevMode = SAVE.gameMode;
      SAVE.gameMode = "vocab";
      _prevOpenDexHub();
      SAVE.gameMode = prevMode;
      return;
    }
    _prevOpenDexHub();
  };

  // Arrancar el Hub limpio!
  checkAchievements(true);
  updateTopHUD();
  if (isHubSupreme() || isVocabTryhard()) startEncounter();

   /* Hotkey para 💡 PISTA: F1 o Ctrl + Espacio */
  document.addEventListener("keydown", (e) => {
    const isHintKey = e.key === "F1" || (e.ctrlKey && e.code === "Space");
    if (!isHintKey) return;
    if (document.querySelector(".modal-backdrop.open")) return;
    e.preventDefault();
    if (typeof useProgressiveHint === "function") useProgressiveHint();
  });

  const hintBtnEl = document.getElementById("btnProgressiveHint") || document.querySelector("button[onclick='useProgressiveHint()']");
  if (hintBtnEl) hintBtnEl.title = "Pista progresiva (Atajo: F1 o Ctrl + Espacio)";
})();
