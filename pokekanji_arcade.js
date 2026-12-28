/* =========================================================================
   POKÉKANJI ARCADE: ⚔️ MODO DEFENSA / SUPERVIVENCIA (60 FPS)
   - Luchas con tu Compañero equipado (PMDCollab) contra oleadas de Kanjis,
     Conjuntos o Vocabulario que avanzan hacia ti.
   - Enemigos Curativos (💚 +25 PS), Dorados (⚡ x2) y Jefes cada 5 oleadas (👹 3 PS).
   - Barra de Ataque Especial (⚡ HIPERRAYO barre-pantalla) + Mira en vivo 🎯.
   - Casi pantalla completa en PC (96vw x 92vh) + adaptación exacta al teclado móvil.
   - Guarda High Score en pokekanji_save_v1, da monedas/XP reales y +4 logros.
   ========================================================================= */
(function () {
  if (window.__POKEKANJI_ARCADE_LOADED__) return;
  window.__POKEKANJI_ARCADE_LOADED__ = true;

  /* -----------------------------------------------------------------------
     1. CSS DE LA VENTANA ARCADE (CASI FULLSCREEN EN PC + COMPACTA EN MÓVIL)
     ----------------------------------------------------------------------- */
  const css = document.createElement("style");
  css.textContent = `
    .arcade-backdrop {
      position: fixed;
      inset: 0;
      z-index: 220;
      background: rgba(5, 8, 18, 0.92);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 12px;
    }
    .arcade-backdrop.open { display: flex; }

    .arcade-shell {
      width: 96vw;
      max-width: 1280px;
      height: 92vh;
      display: flex;
      flex-direction: column;
      background: #0d1222;
      border: 4px solid var(--border-gold);
      border-radius: 10px;
      box-shadow: 0 0 40px rgba(245, 197, 66, 0.35), inset 0 0 0 3px #182038;
      overflow: hidden;
      position: relative;
    }

    .arc-hud {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding: 8px 14px;
      background: linear-gradient(180deg, #1b2440, #11172a);
      border-bottom: 3px solid var(--border-cream);
      z-index: 5;
    }
    .arc-bars {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .arc-bar-group {
      display: flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-pixel);
      font-size: 9px;
    }
    .arc-track {
      width: 130px;
      height: 15px;
      background: #090d1a;
      border: 2px solid #fff;
      border-radius: 4px;
      overflow: hidden;
    }
    .arc-hp-fill {
      height: 100%;
      width: 100%;
      background: linear-gradient(90deg, #06d6a0, #4cc9f0);
      transition: width 0.2s, background 0.2s;
    }
    .arc-hp-fill.warn { background: #ffd166; }
    .arc-hp-fill.low { background: #ef476f; }
    .arc-sp-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #c77dff, #ffd166);
      transition: width 0.2s;
    }
    .arc-sp-fill.ready {
      background: linear-gradient(90deg, #ff006e, #ffd166, #00f5d4);
      animation: shinyPulse 0.7s infinite;
    }
    .arc-score-strip {
      display: flex;
      gap: 10px;
      align-items: center;
      font-family: var(--font-pixel);
      font-size: 10px;
    }

    .arc-stage-wrap {
      position: relative;
      flex: 1;
      min-height: 180px;
      overflow: hidden;
      background: #0a0f1f;
    }
    #arcCanvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .arc-damage-flash {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(circle, transparent 40%, rgba(239, 71, 111, 0.65) 100%);
      opacity: 0;
      transition: opacity 0.22s;
    }
    .arc-damage-flash.hit { opacity: 1; }
    .arc-heal-flash {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(circle, transparent 45%, rgba(6, 214, 160, 0.5) 100%);
      opacity: 0;
      transition: opacity 0.25s;
    }
    .arc-heal-flash.heal { opacity: 1; }

    /* Pantalla de Inicio / Game Over sobre el canvas */
    .arc-center-panel {
      position: absolute;
      inset: 0;
      z-index: 12;
      background: rgba(8, 12, 24, 0.86);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      text-align: center;
      gap: 10px;
      overflow-y: auto;
    }
    .arc-center-panel.hidden { display: none; }
    .arc-big-title {
      font-family: var(--font-pixel);
      font-size: 18px;
      color: var(--accent-yellow);
      text-shadow: 3px 3px 0 #111, 0 0 18px rgba(255, 209, 102, 0.6);
    }
    .arc-opt-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      justify-content: center;
      max-width: 680px;
    }

    /* Barra inferior de ataque / entrada */
    .arc-input-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: linear-gradient(180deg, #161e36, #0f1526);
      border-top: 3px solid var(--border-cream);
      z-index: 6;
    }
    #arcInput {
      flex: 1;
      min-width: 0;
      font-family: var(--font-kanji);
      font-size: 23px;
      padding: 9px 14px;
      background: #090d1a;
      color: #fff;
      border: 3px solid var(--accent-blue);
      border-radius: 6px;
      outline: none;
    }
    #arcInput:focus { border-color: var(--accent-yellow); }
    .arc-kana-prev {
      font-family: var(--font-kanji);
      font-size: 20px;
      color: var(--accent-yellow);
      min-width: 0;
      white-space: nowrap;
    }

    /* Móvil: encajar 100% en la ventana visible sobre el teclado */
    @media (max-width: 820px) {
      .arcade-backdrop { padding: 0; align-items: flex-start; }
      .arcade-shell {
        position: fixed;
        top: var(--arc-vv-top, 0px);
        left: 0;
        width: 100vw;
        height: var(--arc-vv-h, 100vh);
        max-width: none;
        border-radius: 0;
        border-width: 3px;
      }
      .arc-hud { padding: 5px 8px; gap: 5px; }
      .arc-track { width: 76px; height: 11px; }
      .arc-bar-group, .arc-score-strip { font-size: 8px; gap: 5px; }
      .arc-input-bar { padding: 6px 8px; gap: 5px; }
      #arcInput { font-size: 18px; padding: 7px 9px; }
      .arc-big-title { font-size: 13px; }
    }
  `;
  document.head.appendChild(css);

  /* -----------------------------------------------------------------------
     2. SAVE COMPATIBLE + 4 LOGROS ARCADE (ANTES DEL PLATINO!)
     ----------------------------------------------------------------------- */
  function defArcadeSave() {
    return { bestScore: 0, bestWave: 0, totalKills: 0, gamesPlayed: 0, bossesBeaten: 0, source: "mixed" };
  }
  function ensureArcadeSave() {
    SAVE.arcade = Object.assign(defArcadeSave(), SAVE.arcade || {});
  }
  ensureArcadeSave();

  const _prevLoadArc = loadSave;
  loadSave = function () { const s = _prevLoadArc(); SAVE = s; ensureArcadeSave(); return SAVE; };
  const _prevDefArc = defaultSave;
  defaultSave = function () { const s = _prevDefArc(); s.arcade = defArcadeSave(); return s; };

  const arcAchs = [
    { id:"arc_play",     icon:"⚔️", name:"Defensor Novato",     desc:"Juega tu primera partida en Modo Defensa Arcade.",   coins:150,   reward:null, check:s=>(s.arcade?.gamesPlayed||0)>=1 },
    { id:"arc_wave_5",   icon:"👹", name:"Cazador de Jefes",    desc:"Derrota a un Jefe de Oleada en Modo Defensa.",       coins:1000,  reward:null, check:s=>(s.arcade?.bossesBeaten||0)>=1 },
    { id:"arc_score_5k", icon:"💥", name:"Guerrero Arcade",     desc:"Supera los 5.000 puntos en Modo Defensa Arcade.",    coins:2500,  reward:null, check:s=>(s.arcade?.bestScore||0)>=5000 },
    { id:"arc_score_20k",icon:"👑", name:"Leyenda Inmortal",    desc:"Supera los 20.000 puntos en Modo Defensa Arcade.",   coins:12000, reward:null, check:s=>(s.arcade?.bestScore||0)>=20000 }
  ];
  const platI = ACHIEVEMENTS.findIndex(a => a.id === "platinum_master");
  if (platI >= 0) ACHIEVEMENTS.splice(platI, 0, ...arcAchs);
  else ACHIEVEMENTS.push(...arcAchs);

  /* -----------------------------------------------------------------------
     3. INYECTAR BOTÓN ⚔️ DEFENSA EN LA BARRA SUPERIOR Y OVERLAY ARCADE
     ----------------------------------------------------------------------- */
  const nav = document.querySelector(".nav-buttons");
  if (nav && !document.getElementById("btnOpenArcade")) {
    const ab = document.createElement("button");
    ab.id = "btnOpenArcade";
    ab.className = "btn btn-red";
    ab.style.cssText = "background:linear-gradient(135deg,#ff006e,#ff5400);color:#fff;";
    ab.textContent = "⚔️ DEFENSA";
    ab.title = "Modo Arcade de acción: defiende con tu Pokémon contra oleadas";
    ab.onclick = () => openArcadeOverlay();
    nav.prepend(ab);
  }

  document.body.insertAdjacentHTML("beforeend", `
    <div class="arcade-backdrop" id="arcadeOverlay">
      <div class="arcade-shell" id="arcadeShell">
        <!-- HUD Superior -->
        <div class="arc-hud">
          <div class="arc-bars">
            <div class="arc-bar-group">
              <span>❤️</span>
              <div class="arc-track"><div class="arc-hp-fill" id="arcHpFill"></div></div>
              <span id="arcHpTxt">100</span>
            </div>
            <div class="arc-bar-group">
              <span>⚡</span>
              <div class="arc-track"><div class="arc-sp-fill" id="arcSpFill"></div></div>
              <span id="arcSpTxt">0%</span>
            </div>
          </div>
          <div class="arc-score-strip">
            <span style="color:var(--accent-blue);" id="arcWaveTxt">OLA 1</span>
            <span style="color:var(--accent-yellow);" id="arcScoreTxt">0 PTS</span>
            <span style="color:var(--accent-green);" id="arcComboTxt">x1</span>
            <span style="color:var(--text-muted);" id="arcBestTxt">🏆 0</span>
          </div>
          <div style="display:flex;gap:5px;">
            <button class="btn btn-toggle active" style="padding:5px 7px;font-size:8px;" id="arcBtnFuri" onclick="toggleArcadeFuri()">あ</button>
            <button class="btn btn-dark" style="padding:5px 7px;font-size:8px;" id="arcBtnPause" onclick="toggleArcadePause()">⏸️</button>
            <button class="btn btn-red" style="padding:5px 8px;font-size:8px;" onclick="closeArcadeOverlay()">✖</button>
          </div>
        </div>

        <!-- Campo de Batalla 60 FPS -->
        <div class="arc-stage-wrap" id="arcStageWrap">
          <canvas id="arcCanvas"></canvas>
          <div class="arc-damage-flash" id="arcDmgFlash"></div>
          <div class="arc-heal-flash" id="arcHealFlash"></div>

          <!-- Pantalla de Inicio / Game Over -->
          <div class="arc-center-panel" id="arcMenuPanel"></div>
        </div>

        <!-- Barra de Ataque / Teclado -->
        <div class="arc-input-bar">
          <button class="btn btn-purple" id="arcUltBtn" style="padding:9px 10px;font-size:10px;opacity:0.45;" onclick="triggerArcadeUltimate()" title="Ataque Especial al 100% (Ctrl+Espacio)">⚡ RAYO</button>
          <input type="text" id="arcInput" autocomplete="off" spellcheck="false" placeholder="Escribe la palabra y pulsa ENTER para atacar...">
          <span class="arc-kana-prev" id="arcKanaPrev"></span>
          <button class="btn btn-primary" id="arcFireBtn" style="padding:9px 14px;font-size:11px;" onclick="fireArcadeAnswer()">⚔️ ATACAR</button>
        </div>
      </div>
    </div>
  `);

  // Mantener teclado móvil abierto al tocar ATACAR / RAYO / FURIGANA
  ["arcUltBtn", "arcFireBtn", "arcBtnFuri"].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.addEventListener("mousedown", e => e.preventDefault());
  });

  /* -----------------------------------------------------------------------
     4. MOTOR DE AUDIO ARCADE 8-BIT (DISPARO, EXPLOSIÓN, CURA, JEFE, RAYO)
     ----------------------------------------------------------------------- */
  const ARC_SFX = {
    fire(combo) {
      const base = 420 + Math.min(480, combo * 28);
      playTone(base, 0.06, "square", 0.08, 0);
      playTone(base * 1.4, 0.09, "triangle", 0.09, 0.05);
    },
    explode() {
      const ctx = ensureAudio(); if (!ctx) return;
      const now = ctx.currentTime, bs = Math.floor(ctx.sampleRate * 0.16);
      const buf = ctx.createBuffer(1, bs, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i=0;i<bs;i++) d[i] = (Math.random()*2-1)*(1-i/bs);
      const ns = ctx.createBufferSource(); ns.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.setValueAtTime(1100, now);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now+0.16);
      ns.connect(f); f.connect(g); g.connect(ctx.destination); ns.start(now);
    },
    heal() {
      // Melodía clásica de curación Centro Pokémon!
      [[523,0.1,0],[523,0.1,0.12],[523,0.1,0.24],[659,0.22,0.36]].forEach(([f,d,t])=>playTone(f,d,"triangle",0.11,t));
    },
    hurt() {
      playTone(170, 0.14, "sawtooth", 0.13, 0);
      playTone(115, 0.22, "sawtooth", 0.12, 0.1);
    },
    ult() {
      [220,330,440,660,880,1320].forEach((f,i)=>playTone(f,0.14,"sawtooth",0.1,i*0.045));
      setTimeout(()=>ARC_SFX.explode(), 180);
    },
    bossWarn() {
      [260,195,260,195].forEach((f,i)=>playTone(f,0.14,"sawtooth",0.1,i*0.16));
    },
    waveUp() {
      [523,659,784,1046].forEach((f,i)=>playTone(f,0.09,"square",0.08,i*0.07));
    },
    gameOver() {
      [392,349,330,261,196].forEach((f,i)=>playTone(f,0.18,"sawtooth",0.1,i*0.14));
    }
  };

  /* -----------------------------------------------------------------------
     5. ESTADO DEL JUEGO ARCADE (60 FPS CANVAS)
     ----------------------------------------------------------------------- */
  const canvas = document.getElementById("arcCanvas");
  const ctx = canvas.getContext("2d");

  const BOSS_DEXES = [
    { dex:150, name:"Mewtwo" }, { dex:384, name:"Rayquaza" }, { dex:445, name:"Garchomp" },
    { dex:487, name:"Giratina" }, { dex:890, name:"Eternatus" }, { dex:493, name:"Arceus" }
  ];
  const HEAL_DEXES = [
    { dex:113, name:"Chansey" }, { dex:531, name:"Audino" },
    { dex:492, name:"Shaymin" }, { dex:468, name:"Togekiss" }
  ];

  let arcOpen = false, arcRunning = false, arcPaused = false, arcRaf = null, arcLastT = 0;
  let arcSource = SAVE.arcade.source || "mixed"; // "kanji" | "compound" | "vocab" | "mixed"
  let arcOnlyCaptured = false;

  const G = {
    hp: 100, maxHp: 100, sp: 0, score: 0, wave: 1, kills: 0, waveKills: 0, waveTarget: 6,
    combo: 0, maxCombo: 0, bossesDefeated: 0, coinsEarned: 0,
    shake: 0, hitStop: 0, beamFlash: 0, playerLunge: 0, playerHurt: 0,
    spawnTimer: 1.0, bossActive: false,
    enemies: [], projectiles: [], particles: [], floats: [], stars: [],
    buddySprite: null, buddyPortrait: null
  };

  // Estrellas de fondo parallax
  for (let i = 0; i < 45; i++) {
    G.stars.push({ x: Math.random(), y: Math.random() * 0.68, sp: 0.02 + Math.random() * 0.08, sz: (i % 3 === 0) ? 3 : 2, ph: Math.random() * 6 });
  }

  const spriteImgCache = new Map();
  async function loadEnemyVisual(dex, shiny) {
    const key = `${dex}_${shiny ? 1 : 0}`;
    if (spriteImgCache.has(key)) return spriteImgCache.get(key);
    spriteImgCache.set(key, { loading: true });

    let sd = await fetchPMDSprite(dex, shiny);
    if (sd) {
      const obj = { type: "sheet", ...sd, rows: Math.max(1, Math.round(sd.img.height / sd.fh)) };
      spriteImgCache.set(key, obj);
      return obj;
    }
    // Fallback retrato / PokeAPI
    const urls = [getPortraitUrl(dex, shiny, "Normal"), getPokeApiSprite(dex, shiny)];
    for (const u of urls) {
      try {
        const img = await loadImage(u);
        const obj = { type: "img", img };
        spriteImgCache.set(key, obj);
        return obj;
      } catch {}
    }
    spriteImgCache.set(key, null);
    return null;
  }

  // Construir pool progresivo según la Oleada actual (Wave 1 = N5 fácil -> Wave 15+ = N1/Maestro!)
  function pickArcadeWord(wave) {
    const maxLv = Math.min(18, 1 + Math.floor((wave - 1) * 1.2));
    const minLv = Math.max(1, maxLv - 4);

    let pool = [];
    const addFrom = (arr) => {
      if (!arr) return;
      arr.forEach(e => {
        if (arcOnlyCaptured && !isCaptured(e.uid)) return;
        pool.push(e);
      });
    };
    if (arcSource === "kanji" || arcSource === "mixed") addFrom(KANJI_DB);
    if (arcSource === "compound" || arcSource === "mixed") addFrom(window.COMPOUND_DB || []);
    if (arcSource === "vocab" || arcSource === "mixed") addFrom(window.VOCAB_DB || []);

    if (!pool.length) pool = [...KANJI_DB];

    // Filtrar por banda de dificultad de la oleada (con fallback si el jugador tiene pocos capturados)
    let tierPool = pool.filter(e => (e.level || 1) >= minLv && (e.level || 1) <= maxLv);
    if (tierPool.length < 5) tierPool = pool;

    // Evitar duplicar una palabra que ya esté viva en pantalla ahora mismo
    const aliveUids = new Set(G.enemies.map(en => en.entry.uid));
    const fresh = tierPool.filter(e => !aliveUids.has(e.uid));
    const pickPool = fresh.length ? fresh : tierPool;
    return pickPool[Math.floor(Math.random() * pickPool.length)];
  }

  function resizeArcadeCanvas() {
    const wrap = document.getElementById("arcStageWrap");
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    canvas.width = Math.max(320, Math.floor(rect.width));
    canvas.height = Math.max(180, Math.floor(rect.height));
  }

  function syncArcadeMobileVV() {
    if (!arcOpen) return;
    const vv = window.visualViewport;
    if (window.innerWidth <= 820 && vv) {
      document.documentElement.style.setProperty("--arc-vv-h", `${Math.round(vv.height)}px`);
      document.documentElement.style.setProperty("--arc-vv-top", `${Math.round(vv.offsetTop)}px`);
    } else {
      document.documentElement.style.setProperty("--arc-vv-h", "100vh");
      document.documentElement.style.setProperty("--arc-vv-top", "0px");
    }
    resizeArcadeCanvas();
  }

  function spawnParticlesAt(x, y, count, colors, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * speed;
      G.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        sz: 4 + Math.random() * 6,
        color: colors[i % colors.length],
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9
      });
    }
  }

  function spawnArcFloat(x, y, text, color = "#ffd166", size = 16) {
    G.floats.push({ x, y, text, color, size, life: 1.05, maxLife: 1.05 });
  }

  function spawnEnemy(forceKind = null) {
    const w = canvas.width, h = canvas.height;
    const entry = pickArcadeWord(G.wave);
    if (!entry) return;

    let kind = forceKind || "normal";
    if (!forceKind) {
      const needHeal = G.hp <= 75 ? 0.17 : 0.08;
      const r = Math.random();
      if (r < needHeal) kind = "heal";
      else if (r < needHeal + 0.14) kind = "gold";
    }

    let dex = entry.dex, shiny = Boolean(entry.shiny || G.wave >= 10), hp = 1, maxHp = 1, dmg = 16;
    let speedFactor = 0.042 + Math.min(0.065, (G.wave - 1) * 0.0055);

    if (kind === "heal") {
      const hm = HEAL_DEXES[Math.floor(Math.random() * HEAL_DEXES.length)];
      dex = hm.dex; shiny = false; dmg = 10; speedFactor *= 0.92;
    } else if (kind === "gold") {
      shiny = true; dmg = 14; speedFactor *= 1.28;
    } else if (kind === "boss") {
      const bm = BOSS_DEXES[Math.floor(G.wave / 5 - 1) % BOSS_DEXES.length];
      dex = bm.dex; shiny = G.wave >= 10; hp = 3; maxHp = 3; dmg = 34; speedFactor *= 0.56;
      G.bossActive = true;
      ARC_SFX.bossWarn();
      spawnArcFloat(w * 0.52, h * 0.28, `👹 ¡JEFE ${bm.name.toUpperCase()} APARECE!`, "#ff006e", 20);
    }

    // Repartir altura en 3 carriles limpios sin pisar el borde superior/inferior
    const lanes = [h * 0.34, h * 0.54, h * 0.74];
    const laneY = kind === "boss" ? h * 0.54 : lanes[Math.floor(Math.random() * lanes.length)];

    const enemy = {
      id: Math.random().toString(36).slice(2),
      kind, entry, dex, shiny, hp, maxHp, dmg,
      x: w + 48,
      y: laneY,
      speed: w * speedFactor,
      flash: 0,
      frameIdx: 0,
      frameElapsed: 0,
      bobPhase: Math.random() * 6
    };
    G.enemies.push(enemy);
    loadEnemyVisual(dex, shiny);
  }

  function updateArcadeHud() {
    const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
    const hf = document.getElementById("arcHpFill");
    hf.style.width = hpPct + "%";
    hf.className = "arc-hp-fill" + (hpPct <= 30 ? " low" : hpPct <= 60 ? " warn" : "");
    document.getElementById("arcHpTxt").textContent = Math.max(0, Math.round(G.hp));

    const spPct = Math.min(100, Math.round(G.sp));
    const sf = document.getElementById("arcSpFill");
    sf.style.width = spPct + "%";
    sf.className = "arc-sp-fill" + (spPct >= 100 ? " ready" : "");
    document.getElementById("arcSpTxt").textContent = spPct + "%";

    const ultBtn = document.getElementById("arcUltBtn");
    ultBtn.style.opacity = spPct >= 100 ? "1" : "0.45";
    ultBtn.className = spPct >= 100 ? "btn btn-primary" : "btn btn-purple";

    document.getElementById("arcWaveTxt").textContent = `OLA ${G.wave}`;
    document.getElementById("arcScoreTxt").textContent = `${G.score} PTS`;
    document.getElementById("arcComboTxt").textContent = `x${Math.max(1, Math.min(8, 1 + Math.floor(G.combo / 3)))}`;
    document.getElementById("arcBestTxt").textContent = `🏆 ${Math.max(SAVE.arcade.bestScore, G.score)}`;

    const bf = document.getElementById("arcBtnFuri");
    bf.className = "btn btn-toggle " + (SAVE.furigana ? "active" : "inactive");
  }

  /* -----------------------------------------------------------------------
     6. DISPARO, RESPUESTA, ATAQUE ESPECIAL ⚡ Y GAME OVER
     ----------------------------------------------------------------------- */
  function matchArcadeEntry(raw, entry) {
    if (!raw.trim()) return false;
    // Reusar el validador exacto del juego (soporta Español, Hiragana, Katakana, Romaji y Vocabulario!)
    return checkAnswerMatch(raw, entry);
  }

  function getDisplayPromptForEnemy(e) {
    if (e.entry.isVocab && SAVE.inputMode === "jp") {
      return { main: e.entry.meanings[0], furi: `${e.entry.catIcon} ${e.entry.catName}` };
    }
    return {
      main: e.entry.kanji,
      furi: SAVE.furigana ? (e.entry.displayReading || e.entry.readings[0] || "") : ""
    };
  }

  function findLockedEnemy(rawTyped) {
    const q = normalizeSpanish(rawTyped || "");
    if (!q || q.length < 1) return null;
    // Buscar el enemigo más cercano al jugador cuya respuesta empiece por lo escrito
    const sorted = [...G.enemies].sort((a, b) => a.x - b.x);
    for (const en of sorted) {
      if (SAVE.inputMode === "es") {
        if (en.entry.meanings.some(m => normalizeSpanish(m).startsWith(q))) return en;
      } else {
        const kanaQ = romajiToHiragana(rawTyped.trim());
        if (en.entry.readings.some(r => r.startsWith(kanaQ) || hiraganaToRomaji(r).startsWith(rawTyped.toLowerCase().trim()))) return en;
      }
    }
    return null;
  }

  window.fireArcadeAnswer = function () {
    if (!arcRunning || arcPaused) return;
    const inp = document.getElementById("arcInput");
    const raw = inp.value;
    if (!raw.trim()) return;

    // Buscar el enemigo más cercano al jugador que coincida exactamente
    const sorted = [...G.enemies].sort((a, b) => a.x - b.x);
    const hitEnemy = sorted.find(en => matchArcadeEntry(raw, en.entry));

    if (!hitEnemy) {
      SFX.wrong();
      G.combo = 0;
      G.shake = 7;
      inp.select();
      updateArcadeHud();
      return;
    }

    inp.value = "";
    document.getElementById("arcKanaPrev").textContent = "";
    strikeEnemy(hitEnemy, false);
  };

  function strikeEnemy(en, fromUlt = false) {
    const px = Math.max(54, canvas.width * 0.11);
    const py = canvas.height * 0.54;
    G.playerLunge = 1.0;
    G.combo++;
    if (G.combo > G.maxCombo) G.maxCombo = G.combo;
    const mult = Math.max(1, Math.min(8, 1 + Math.floor(G.combo / 3)));

    if (!fromUlt) ARC_SFX.fire(G.combo);

    // Lanzar proyectil brillante desde tu Compañero Pokémon hacia el enemigo!
    const projColor = en.kind === "heal" ? "#06d6a0" : en.kind === "gold" ? "#ffd166" : "#4cc9f0";
    G.projectiles.push({
      x: px + 26, y: py,
      tx: en.x, ty: en.y,
      color: projColor,
      progress: 0
    });

    en.hp--;
    en.flash = 0.25;
    G.hitStop = 0.035;
    G.shake = Math.max(G.shake, en.kind === "boss" ? 16 : 9);

    // Si es un JEFE y aún le quedan PS: empujarlo atrás y cambiar su palabra!
    if (en.hp > 0) {
      en.x = Math.min(canvas.width - 70, en.x + canvas.width * 0.18);
      en.entry = pickArcadeWord(G.wave + 1);
      ARC_SFX.explode();
      spawnParticlesAt(en.x, en.y, 18, ["#ff006e", "#ffd166", "#ffffff"], 260);
      spawnArcFloat(en.x, en.y - 34, `💥 ¡GOLPE AL JEFE! (${en.hp}/${en.maxHp} PS)`, "#ffbe0b", 16);
      G.score += 200 * mult;
      G.sp = Math.min(100, G.sp + 14);
      updateArcadeHud();
      return;
    }

    // Enemigo derrotado!
    G.enemies = G.enemies.filter(x => x.id !== en.id);
    G.kills++;
    G.waveKills++;
    ARC_SFX.explode();

    let pts = 100 * mult;
    let spAdd = 16;
    let pCols = ["#4cc9f0", "#ffd166", "#ffffff"];

    if (en.kind === "heal") {
      G.hp = Math.min(G.maxHp, G.hp + 25);
      ARC_SFX.heal();
      pCols = ["#06d6a0", "#80ed99", "#ffffff"];
      spawnArcFloat(en.x, en.y - 26, `💚 ¡+25 PS CURADOS!`, "#06d6a0", 18);
      const hf = document.getElementById("arcHealFlash");
      hf.classList.add("heal"); setTimeout(() => hf.classList.remove("heal"), 320);
    } else if (en.kind === "gold") {
      pts = 260 * mult; spAdd = 24;
      G.coinsEarned += 15;
      pCols = ["#ffd166", "#fff3b0", "#ff9f1c"];
      spawnArcFloat(en.x, en.y - 26, `⚡ +${pts} PTS · +15🪙`, "#ffd166", 17);
    } else if (en.kind === "boss") {
      G.bossActive = false;
      G.bossesDefeated++;
      pts = 1500 * mult; spAdd = 35;
      G.coinsEarned += 100;
      G.hp = Math.min(G.maxHp, G.hp + 30);
      G.shake = 22;
      pCols = ["#ff006e", "#ffd166", "#00f5d4", "#c77dff", "#ffffff"];
      spawnArcFloat(en.x, en.y - 30, `👑 ¡JEFE DERROTADO! +${pts} · +30 PS`, "#ffd166", 20);
    } else {
      spawnArcFloat(en.x, en.y - 22, `+${pts}${mult > 1 ? ` (x${mult})` : ""}`, "#06d6a0", 15);
    }

    G.score += pts;
    if (!fromUlt) G.sp = Math.min(100, G.sp + spAdd);
    spawnParticlesAt(en.x, en.y, en.kind === "boss" ? 45 : 22, pCols, en.kind === "boss" ? 340 : 230);

    // ¿Subir de Oleada?
    if (!G.bossActive && G.waveKills >= G.waveTarget) {
      G.wave++;
      G.waveKills = 0;
      G.waveTarget = 6 + Math.min(10, Math.floor(G.wave * 0.9));
      ARC_SFX.waveUp();
      spawnArcFloat(canvas.width * 0.5, canvas.height * 0.22, `🌊 ¡OLEADA ${G.wave}!`, "#4cc9f0", 22);
      if (G.wave % 5 === 0) {
        setTimeout(() => arcRunning && spawnEnemy("boss"), 900);
      }
    }
    updateArcadeHud();
  }

  window.triggerArcadeUltimate = function () {
    if (!arcRunning || arcPaused || G.sp < 100) return;
    G.sp = 0;
    G.beamFlash = 0.55;
    G.shake = 24;
    ARC_SFX.ult();
    spawnArcFloat(canvas.width * 0.5, canvas.height * 0.35, "⚡ ¡HIPERRAYO DEFINITIVO! ⚡", "#ffd166", 22);

    const targets = [...G.enemies];
    targets.forEach(en => strikeEnemy(en, true));
    updateArcadeHud();
  };

  function finishArcadeGame() {
    arcRunning = false;
    ARC_SFX.gameOver();

    // Calcular monedas y XP reales ganadas para tu partida principal!
    const scoreCoins = Math.floor(G.score / 40) + G.coinsEarned;
    const xpGain = Math.floor(G.score / 12);
    const isRecord = G.score > SAVE.arcade.bestScore;

    if (isRecord) SAVE.arcade.bestScore = G.score;
    if (G.wave > SAVE.arcade.bestWave) SAVE.arcade.bestWave = G.wave;
    SAVE.arcade.totalKills += G.kills;
    SAVE.arcade.bossesBeaten += G.bossesDefeated;
    SAVE.arcade.gamesPlayed++;
    SAVE.arcade.source = arcSource;
    SAVE.coins += scoreCoins;
    SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + scoreCoins;
    SAVE.xp += xpGain;
    persistSave();
    updateTopHUD();
    checkAchievements();

    const buddy = SAVE.equipped.buddy || { poke: "Pikachu" };
    const panel = document.getElementById("arcMenuPanel");
    panel.classList.remove("hidden");
    panel.innerHTML = `
      <div class="arc-big-title" style="color:${isRecord?"#ffd166":"#ef476f"};">
        ${isRecord ? "🏆 ¡NUEVO RÉCORD ARCADE!" : "💀 ¡TU POKÉMON SE DEBILITÓ!"}
      </div>
      <div style="font-size:22px;color:#fff;">
        ${buddy.poke} resistió hasta la <strong style="color:var(--accent-blue);">OLEADA ${G.wave}</strong>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin:6px 0;">
        <div class="stat-pill" style="font-size:11px;">PUNTOS: <span class="val">${G.score}</span></div>
        <div class="stat-pill coins" style="font-size:11px;">🏆 RÉCORD: <span class="val">${SAVE.arcade.bestScore}</span></div>
        <div class="stat-pill" style="font-size:11px;">DERROTADOS: <span class="val">${G.kills}</span></div>
        <div class="stat-pill streak" style="font-size:11px;">COMBO MÁX: <span class="val">${G.maxCombo}</span></div>
      </div>
      <div style="font-family:var(--font-pixel);font-size:11px;color:var(--accent-green);background:#121a30;padding:10px 16px;border:2px solid var(--accent-green);border-radius:6px;">
        🎁 BOTÍN GANADO: +${scoreCoins}🪙 · +${xpGain} XP
      </div>
      <div class="arc-opt-row" style="margin-top:8px;">
        <button class="btn btn-green" style="font-size:12px;padding:12px 22px;" onclick="startArcadeRun()">🔥 JUGAR OTRA VEZ</button>
        <button class="btn btn-blue" style="font-size:10px;padding:12px 16px;" onclick="renderArcadeStartMenu()">⚙️ CAMBIAR OPCIONES</button>
        <button class="btn btn-dark" style="font-size:10px;padding:12px 16px;" onclick="closeArcadeOverlay()">🚪 SALIR</button>
      </div>
    `;
  }

  /* -----------------------------------------------------------------------
     7. BUCLE PRINCIPAL DE 60 FPS (UPDATE + RENDER CON SPRITES PMDCOLLAB)
     ----------------------------------------------------------------------- */
  function arcadeLoop(now) {
    if (!arcOpen) return;
    arcRaf = requestAnimationFrame(arcadeLoop);

    const rawDt = Math.min(0.05, (now - arcLastT) / 1000);
    arcLastT = now;

    if (arcRunning && !arcPaused) {
      if (G.hitStop > 0) { G.hitStop -= rawDt; }
      else updateArcadeWorld(rawDt);
    }
    renderArcadeWorld(now);
  }

  function updateArcadeWorld(dt) {
    const w = canvas.width, defenseX = Math.max(76, w * 0.14);

    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 38);
    if (G.beamFlash > 0) G.beamFlash = Math.max(0, G.beamFlash - dt);
    if (G.playerLunge > 0) G.playerLunge = Math.max(0, G.playerLunge - dt * 4.5);
    if (G.playerHurt > 0) G.playerHurt = Math.max(0, G.playerHurt - dt * 3.0);

    // Spawn de oleadas progresivo
    const maxOnScreen = Math.min(5, 2 + Math.floor(G.wave / 2));
    const spawnCd = Math.max(1.15, 3.2 - G.wave * 0.16);
    G.spawnTimer -= dt;
    if (G.spawnTimer <= 0 && G.enemies.length < maxOnScreen) {
      spawnEnemy();
      G.spawnTimer = spawnCd;
    }

    // Mover enemigos hacia tu Compañero Pokémon
    for (let i = G.enemies.length - 1; i >= 0; i--) {
      const en = G.enemies[i];
      en.x -= en.speed * dt;
      if (en.flash > 0) en.flash -= dt;
      en.frameElapsed += dt * 1000;

      // ¿Llegó hasta tu Pokémon? ¡TE HACE DAÑO!
      if (en.x <= defenseX) {
        G.hp -= en.dmg;
        G.combo = 0;
        G.shake = 18;
        G.playerHurt = 1.0;
        ARC_SFX.hurt();
        spawnParticlesAt(defenseX, en.y, 18, ["#ef476f", "#ff0054", "#ffffff"], 200);
        spawnArcFloat(defenseX + 18, en.y - 24, `-${en.dmg} PS · (${en.entry.meanings[0]})`, "#ef476f", 15);

        const df = document.getElementById("arcDmgFlash");
        df.classList.add("hit"); setTimeout(() => df.classList.remove("hit"), 280);

        if (en.kind === "boss") {
          // El jefe rebota atrás si aún sigues vivo
          en.x = Math.min(w - 60, defenseX + w * 0.32);
        } else {
          G.enemies.splice(i, 1);
        }

        updateArcadeHud();
        if (G.hp <= 0) {
          G.hp = 0; updateArcadeHud();
          finishArcadeGame();
          return;
        }
      }
    }

    // Proyectiles
    for (let i = G.projectiles.length - 1; i >= 0; i--) {
      G.projectiles[i].progress += dt * 7.5;
      if (G.projectiles[i].progress >= 1) G.projectiles.splice(i, 1);
    }

    // Partículas
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
      if (p.life <= 0) G.particles.splice(i, 1);
    }

    // Textos flotantes
    for (let i = G.floats.length - 1; i >= 0; i--) {
      const f = G.floats[i];
      f.y -= 36 * dt; f.life -= dt;
      if (f.life <= 0) G.floats.splice(i, 1);
    }
  }

  function drawVisualOnCanvas(vis, x, y, scaleMult, faceRight, frameElapsed, tintColor) {
    if (!vis || vis.loading) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y);

    if (vis.type === "sheet") {
      const dur = 110;
      const fIdx = Math.floor(frameElapsed / dur) % vis.frames;
      // En hojas de 8 filas PMDCollab: fila 2 mira Derecha, fila 6 mira Izquierda!
      const row = vis.rows >= 8 ? (faceRight ? 2 : 6) : 0;
      if (vis.rows < 8 && !faceRight) ctx.scale(-1, 1);
      const baseScale = Math.max(1.6, Math.min(3.2, 76 / Math.max(vis.fw, vis.fh))) * scaleMult;
      const dw = vis.fw * baseScale, dh = vis.fh * baseScale;
      if (tintColor) ctx.filter = tintColor;
      ctx.drawImage(vis.img, fIdx * vis.fw, row * vis.fh, vis.fw, vis.fh, -dw / 2, -dh / 2, dw, dh);
    } else if (vis.type === "img") {
      const sz = 56 * scaleMult;
      if (faceRight) ctx.scale(-1, 1);
      if (tintColor) ctx.filter = tintColor;
      ctx.drawImage(vis.img, -sz / 2, -sz / 2, sz, sz);
    }
    ctx.restore();
  }

  function renderArcadeWorld(now) {
    const w = canvas.width, h = canvas.height;
    ctx.save();

    // Temblor de cámara!
    if (G.shake > 0) {
      ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    }

    // 1. Fondo espacial/estadio arcade parallax que cambia de paleta cada 3 oleadas
    const skyPalettes = [
      ["#0e1530", "#1e2e5c", "#1d4e3f"],
      ["#1f1038", "#3d1b6b", "#2a1b4a"],
      ["#2b0d1e", "#591933", "#361422"],
      ["#071e2b", "#10455e", "#0e3345"]
    ];
    const pal = skyPalettes[Math.floor((G.wave - 1) / 3) % skyPalettes.length];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, pal[0]); grad.addColorStop(0.65, pal[1]); grad.addColorStop(1, pal[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Estrellas en movimiento
    G.stars.forEach(s => {
      const sx = ((s.x * w - now * s.sp * 0.08) % w + w) % w;
      const sy = s.y * h;
      ctx.fillStyle = Math.sin(now * 0.005 + s.ph) > 0.2 ? "rgba(255,255,255,0.7)" : "rgba(255,209,102,0.4)";
      ctx.fillRect(Math.floor(sx), Math.floor(sy), s.sz, s.sz);
    });

    // Cuadrícula retro synth/estadio en el suelo
    ctx.strokeStyle = "rgba(76, 201, 240, 0.14)";
    ctx.lineWidth = 2;
    for (let ly of [h * 0.34, h * 0.54, h * 0.74]) {
      ctx.beginPath(); ctx.moveTo(0, ly + 22); ctx.lineTo(w, ly + 22); ctx.stroke();
    }

    // Línea de escudo defensivo de tu Pokémon
    const defX = Math.max(76, w * 0.14);
    ctx.strokeStyle = G.playerHurt > 0 ? "#ef476f" : "rgba(6, 214, 160, 0.55)";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(defX, 18); ctx.lineTo(defX, h - 14); ctx.stroke();
    ctx.setLineDash([]);

    // 2. Tu Compañero Pokémon (Buddy) a la izquierda!
    const px = Math.max(46, w * 0.08) + G.playerLunge * 26;
    const py = h * 0.54 + Math.sin(now * 0.006) * 4;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(px, py + 28, 28, 9, 0, 0, Math.PI * 2); ctx.fill();

    const buddy = SAVE.equipped.buddy || { dex: 25, shiny: false };
    const bVis = spriteImgCache.get(`${buddy.dex}_${buddy.shiny ? 1 : 0}`);
    const bTint = G.playerHurt > 0 ? "brightness(2) sepia(1) hue-rotate(-50deg) saturate(5)" : null;
    drawVisualOnCanvas(bVis, px, py, w < 520 ? 0.9 : 1.15, true, now, bTint);

    // 3. Efecto visual del HIPERRAYO!
    if (G.beamFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, G.beamFlash * 2);
      const bh = 70 + G.beamFlash * 80;
      const bGrad = ctx.createLinearGradient(0, py - bh / 2, 0, py + bh / 2);
      bGrad.addColorStop(0, "rgba(76,201,240,0)");
      bGrad.addColorStop(0.3, "#4cc9f0");
      bGrad.addColorStop(0.5, "#ffffff");
      bGrad.addColorStop(0.7, "#ffd166");
      bGrad.addColorStop(1, "rgba(255,0,110,0)");
      ctx.fillStyle = bGrad;
      ctx.fillRect(px + 18, py - bh / 2, w - px, bh);
      ctx.restore();
    }

    // 4. Enemigos acercándose + Tarjetas de Kanji/Vocab + Mira 🎯
    const locked = findLockedEnemy(document.getElementById("arcInput").value);
    const isSmall = w < 540;

    G.enemies.forEach(en => {
      const bob = Math.sin(now * 0.007 + en.bobPhase) * 4;
      const ey = en.y + bob;

      // Aura de tipo (verde curativo, dorado, jefe rojo)
      if (en.kind !== "normal") {
        ctx.save();
        ctx.strokeStyle = en.kind === "heal" ? "#06d6a0" : en.kind === "gold" ? "#ffd166" : "#ff006e";
        ctx.lineWidth = en.kind === "boss" ? 5 : 3;
        ctx.beginPath();
        ctx.arc(en.x, ey, en.kind === "boss" ? 48 : 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Sombra + Sprite del Pokémon enemigo
      ctx.fillStyle = "rgba(0,0,0,0.42)";
      ctx.beginPath(); ctx.ellipse(en.x, ey + (en.kind === "boss" ? 38 : 22), en.kind === "boss" ? 36 : 22, 8, 0, 0, Math.PI * 2); ctx.fill();

      const vis = spriteImgCache.get(`${en.dex}_${en.shiny ? 1 : 0}`);
      const sc = en.kind === "boss" ? (isSmall ? 1.25 : 1.65) : (isSmall ? 0.78 : 1.0);
      drawVisualOnCanvas(vis, en.x, ey, sc, false, en.frameElapsed, en.flash > 0 ? "brightness(3)" : null);

      // Mira de fijación 🎯 si el texto coincide
      if (locked && locked.id === en.id) {
        ctx.strokeStyle = "#06d6a0";
        ctx.lineWidth = 3;
        ctx.strokeRect(en.x - 32, ey - 32, 64, 64);
      }

      // Tarjeta limpia con la palabra encima del Pokémon
      const pr = getDisplayPromptForEnemy(en);
      const fontSz = isSmall
        ? (pr.main.length <= 2 ? 22 : pr.main.length <= 5 ? 17 : 13)
        : (pr.main.length <= 2 ? 30 : pr.main.length <= 5 ? 22 : 16);

      ctx.font = `700 ${fontSz}px "Noto Sans JP", sans-serif`;
      const tw = ctx.measureText(pr.main).width;
      const furiSz = isSmall ? 11 : 13;
      ctx.font = `500 ${furiSz}px "Noto Sans JP", sans-serif`;
      const fw = pr.furi ? ctx.measureText(pr.furi).width : 0;

      const boxW = Math.max(54, Math.max(tw, fw) + 22);
      const boxH = pr.furi ? (fontSz + furiSz + 14) : (fontSz + 14);
      const bx = Math.max(defX + 6, Math.min(w - boxW - 6, en.x - boxW / 2));
      const by = Math.max(8, ey - (en.kind === "boss" ? 56 : 36) - boxH);

      ctx.fillStyle = "rgba(12, 16, 32, 0.92)";
      ctx.strokeStyle = en.kind === "heal" ? "#06d6a0" : en.kind === "gold" ? "#ffd166" : en.kind === "boss" ? "#ff006e" : (locked && locked.id === en.id ? "#06d6a0" : "#f8f1d4");
      ctx.lineWidth = 3;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (pr.furi) {
        ctx.font = `500 ${furiSz}px "Noto Sans JP", sans-serif`;
        ctx.fillStyle = "#ffd166";
        ctx.fillText(pr.furi, bx + boxW / 2, by + furiSz * 0.8 + 2);
      }
      ctx.font = `700 ${fontSz}px "Noto Sans JP", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(pr.main, bx + boxW / 2, by + boxH - fontSz * 0.55 - 3);

      // Etiqueta de bonus / vida de Jefe
      if (en.kind === "heal") {
        ctx.font = "bold 11px sans-serif"; ctx.fillStyle = "#06d6a0";
        ctx.fillText("💚 +25 PS", en.x, ey + 34);
      } else if (en.kind === "gold") {
        ctx.font = "bold 11px sans-serif"; ctx.fillStyle = "#ffd166";
        ctx.fillText("⚡ x2 +15🪙", en.x, ey + 34);
      } else if (en.kind === "boss") {
        const bw = 72;
        ctx.fillStyle = "#111"; ctx.fillRect(en.x - bw / 2, ey + 42, bw, 9);
        ctx.fillStyle = "#ff006e"; ctx.fillRect(en.x - bw / 2 + 1, ey + 43, (bw - 2) * (en.hp / en.maxHp), 7);
      }
    });

    // 5. Proyectiles de energía
    G.projectiles.forEach(pr => {
      const cx = pr.x + (pr.tx - pr.x) * pr.progress;
      const cy = pr.y + (pr.ty - pr.y) * pr.progress;
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(pr.x, pr.y); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    });

    // 6. Partículas de explosión
    G.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz);
    });
    ctx.globalAlpha = 1;

    // 7. Textos flotantes de puntos / curación / oleada
    G.floats.forEach(f => {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = `700 ${f.size}px "Press Start 2P", monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#000";
      ctx.fillText(f.text, f.x + 2, f.y + 2);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  /* -----------------------------------------------------------------------
     8. MENÚ DE INICIO, ARRANQUE Y CONTROLES
     ----------------------------------------------------------------------- */
  window.setArcadeSource = function (src) {
    arcSource = src; SAVE.arcade.source = src; persistSave(); SFX.click();
    renderArcadeStartMenu();
  };
  window.toggleArcadeCapturedOnly = function () {
    arcOnlyCaptured = !arcOnlyCaptured; SFX.click();
    renderArcadeStartMenu();
  };
  window.toggleArcadeFuri = function () {
    toggleFurigana(); updateArcadeHud();
  };
  window.toggleArcadePause = function () {
    if (!arcRunning) return;
    arcPaused = !arcPaused;
    document.getElementById("arcBtnPause").textContent = arcPaused ? "▶️" : "⏸️";
  };

  window.renderArcadeStartMenu = function () {
    const buddy = SAVE.equipped.buddy || { dex: 25, poke: "Pikachu", shiny: false };
    const panel = document.getElementById("arcMenuPanel");
    panel.classList.remove("hidden");
    panel.innerHTML = `
      <div class="arc-big-title">⚔️ MODO DEFENSA POKÉKANJI ⚔️</div>
      <div style="font-size:20px;color:#dbe4ff;max-width:600px;">
        Lucha con tu compañero <strong style="color:var(--accent-yellow);">${buddy.shiny ? "★ " : ""}${buddy.poke}</strong>:
        derrota las oleadas antes de que rompan tu escudo.<br>
        💚 <strong>Curativos (+25 PS)</strong> · ⚡ <strong>Dorados (+15🪙)</strong> · 👹 <strong>Jefes cada 5 oleadas</strong> · ⚡ <strong>Hiperrayo al 100%</strong>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <div class="stat-pill coins">🏆 RÉCORD: <span class="val">${SAVE.arcade.bestScore}</span></div>
        <div class="stat-pill">🌊 OLA MÁX: <span class="val">${SAVE.arcade.bestWave}</span></div>
        <div class="stat-pill">💀 DERROTADOS: <span class="val">${SAVE.arcade.totalKills}</span></div>
      </div>
      <div class="arc-opt-row">
        <button class="btn ${arcSource==="mixed"?"btn-primary":"btn-dark"}" onclick="setArcadeSource('mixed')">🌈 TODO MEZCLADO</button>
        <button class="btn ${arcSource==="kanji"?"btn-primary":"btn-dark"}" onclick="setArcadeSource('kanji')">🈳 KANJIS</button>
        <button class="btn ${arcSource==="compound"?"btn-green":"btn-dark"}" onclick="setArcadeSource('compound')">🈯 CONJUNTOS</button>
        <button class="btn ${arcSource==="vocab"?"btn-blue":"btn-dark"}" onclick="setArcadeSource('vocab')">📚 VOCABULARIO</button>
      </div>
      <div class="arc-opt-row">
        <button class="btn btn-toggle ${arcOnlyCaptured?"active":"inactive"}" onclick="toggleArcadeCapturedOnly()">
          ${arcOnlyCaptured ? "✅ SOLO MIS CAPTURADOS" : "🌍 TODOS (PROGRESIVO N5→N1)"}
        </button>
        <button class="btn btn-purple" onclick="toggleInputMode();renderArcadeStartMenu();">
          ${SAVE.inputMode==="es" ? "🇪🇸 ESCRIBIR EN ESPAÑOL" : "🇯🇵 ESCRIBIR EN 日本語"}
        </button>
      </div>
      <button class="btn btn-green" style="font-size:13px;padding:14px 32px;margin-top:6px;" onclick="startArcadeRun()">
        ⚔️ ¡COMENZAR BATALLA!
      </button>
    `;
  };

  window.startArcadeRun = function () {
    const buddy = SAVE.equipped.buddy || { dex: 25, shiny: false };
    loadEnemyVisual(buddy.dex, buddy.shiny);

    Object.assign(G, {
      hp: 100, maxHp: 100, sp: 0, score: 0, wave: 1, kills: 0, waveKills: 0, waveTarget: 6,
      combo: 0, maxCombo: 0, bossesDefeated: 0, coinsEarned: 0,
      shake: 0, hitStop: 0, beamFlash: 0, playerLunge: 0, playerHurt: 0,
      spawnTimer: 0.4, bossActive: false,
      enemies: [], projectiles: [], particles: [], floats: []
    });

    arcRunning = true;
    arcPaused = false;
    document.getElementById("arcBtnPause").textContent = "⏸️";
    document.getElementById("arcMenuPanel").classList.add("hidden");
    const inp = document.getElementById("arcInput");
    inp.value = "";
    inp.placeholder = SAVE.inputMode === "es"
      ? "Escribe en español y pulsa ENTER para atacar..."
      : "Escribe en Romaji/Kana y pulsa ENTER para atacar...";
    updateArcadeHud();
    SFX.discover();
    spawnEnemy("normal");
    inp.focus();
  };

  window.openArcadeOverlay = function () {
    isPaused = true;
    document.body.classList.remove("mobile-typing");
    SFX.click();
    arcOpen = true;
    arcRunning = false;
    document.getElementById("arcadeOverlay").classList.add("open");
    syncArcadeMobileVV();
    const buddy = SAVE.equipped.buddy || { dex: 25, shiny: false };
    loadEnemyVisual(buddy.dex, buddy.shiny);
    renderArcadeStartMenu();
    updateArcadeHud();
    arcLastT = performance.now();
    cancelAnimationFrame(arcRaf);
    arcRaf = requestAnimationFrame(arcadeLoop);
  };

  window.closeArcadeOverlay = function () {
    arcOpen = false;
    arcRunning = false;
    cancelAnimationFrame(arcRaf);
    document.getElementById("arcadeOverlay").classList.remove("open");
    document.getElementById("arcInput").blur();
    isPaused = false;
    SFX.click();
  };

  // Eventos de teclado y viewport móvil del Modo Arcade
  document.getElementById("arcInput").addEventListener("input", (e) => {
    const pv = document.getElementById("arcKanaPrev");
    pv.textContent = (SAVE.inputMode === "jp" && e.target.value) ? romajiToHiragana(e.target.value) : "";
  });

  document.addEventListener("keydown", (e) => {
    if (!arcOpen) return;
    if (e.key === "Escape") {
      e.preventDefault(); e.stopImmediatePropagation();
      if (arcRunning) toggleArcadePause(); else closeArcadeOverlay();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault(); e.stopImmediatePropagation();
      toggleArcadeFuri();
      return;
    }
    if (e.ctrlKey && e.code === "Space") {
      e.preventDefault(); e.stopImmediatePropagation();
      triggerArcadeUltimate();
      return;
    }
    if (e.key === "Enter" && arcRunning) {
      e.preventDefault(); e.stopImmediatePropagation();
      fireArcadeAnswer();
    }
  }, true);

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncArcadeMobileVV);
    window.visualViewport.addEventListener("scroll", syncArcadeMobileVV);
  }
  window.addEventListener("resize", syncArcadeMobileVV);

  checkAchievements(true);
  updateTopHUD();
})();