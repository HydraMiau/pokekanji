/* =========================================================================
   POKÉKANJI ULTIMATE v4:
   - Cargador automático de ~5.000+ Conjuntos de Kanji JLPT N5-N1 (español)
   - Modo Práctica Suprema (mezcla TODOS los Kanjis y Conjuntos 5/5 + SRS)
   - Clínica de Fallos, Audio Japonés TTS, Pistas Progresivas, Flashcards y Stats
   - +20 Logros Hardcore (Total: 52) + Recompensas Ultra-Caras (hasta 300.000🪙)
   - 6.ª categoría en Tienda: Títulos de Prestigio
   ========================================================================= */
(function () {
  if (window.__POKEKANJI_V4_LOADED__) return;
  window.__POKEKANJI_V4_LOADED__ = true;

  // Fallback safety if Step 1 wasn't added yet
  if (!window.COMPOUND_DB) window.COMPOUND_DB = [];
  if (!window.COMPOUND_LEVEL_MAP) {
    window.COMPOUND_LEVEL_MAP = {};
    for (let i = 1; i <= 18; i++) window.COMPOUND_LEVEL_MAP[i] = [];
  }

  /* -----------------------------------------------------------------------
     1. EXTRA CSS: ULTRA BALLS, THEMES, AURAS, SUPREME MODE & STUDY TOOLS
     ----------------------------------------------------------------------- */
  const css = document.createElement("style");
  css.textContent = `
    .mode-btn.active-supreme {
      background: linear-gradient(135deg, #ff006e, #8338ec, #3a86ff);
      color: #fff;
      text-shadow: 2px 2px 0 #111;
      box-shadow: 0 4px 0 #111, 0 0 16px rgba(131, 56, 236, 0.7);
      animation: shinyPulse 1.5s infinite;
    }
    .mode-btn.active-mistakes {
      background: linear-gradient(180deg, #ef476f, #b5173e);
      color: #fff;
      text-shadow: 1px 1px 0 #111;
    }
    .title-banner {
      font-family: var(--font-pixel);
      font-size: 8px;
      color: var(--accent-blue);
      margin-top: 3px;
      letter-spacing: 0.5px;
    }
    .tts-btn {
      position: absolute;
      top: 6px;
      right: 6px;
      background: rgba(255,255,255,0.12);
      border: 2px solid rgba(255,255,255,0.35);
      color: #fff;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      padding: 2px 5px;
      line-height: 1;
    }
    .tts-btn:hover { background: var(--accent-blue); color: #111; }

    /* ULTRA-EXPENSIVE BALLS */
    .ball-origin {
      background:
        radial-gradient(circle at 50% 25%, #00f5d4 0 22%, transparent 23%),
        linear-gradient(180deg, #1b263b 0% 44%, #f72585 44% 56%, #415a77 56% 100%);
      box-shadow: 0 0 14px #00f5d4;
    }
    .ball-origin::after { background: #ff9ebb; border-color: #00f5d4; }

    .ball-dynamax {
      background: linear-gradient(180deg, #ff0054 0% 42%, #111 42% 58%, #ffffff 58% 100%);
      box-shadow: 0 0 16px #ff0054, 0 0 26px #c77dff;
    }
    .ball-dynamax::after { background: #ff0054; border-color: #fff; }

    .ball-tera {
      background: conic-gradient(#72efdd, #48bfe3, #c77dff, #ff70a6, #ffe066, #72efdd);
      box-shadow: 0 0 16px #72efdd, 0 0 24px #ff70a6;
    }
    .ball-tera::after { background: #fff; border-color: #48bfe3; }

    .ball-genesis {
      background: radial-gradient(circle at 35% 30%, #ffffff 0 18%, #ffe066 22% 55%, #b8860b 85%);
      box-shadow: 0 0 18px #ffe066, 0 0 32px #ffffff;
    }
    .ball-genesis::after { background: #ffffff; border-color: #ffd166; }

    /* ULTRA-EXPENSIVE THEMES */
    body[data-theme="necrozma"] {
      --bg-dark: #07060d;
      --panel-top: #261e0c;
      --panel-bot: #120f08;
      --panel-inner: #05050a;
      --border-cream: #fff3b0;
      --border-gold: #ffffff;
      --accent-blue: #ffd166;
      --accent-green: #fff3b0;
      --accent-yellow: #ffffff;
      --text-muted: #e0cf8c;
    }
    body[data-theme="palace"] {
      --bg-dark: #0d1b2a;
      --panel-top: #1b3a5c;
      --panel-bot: #12263d;
      --panel-inner: #081321;
      --border-cream: #f8f9fa;
      --border-gold: #ffd166;
      --accent-blue: #90e0ef;
      --accent-green: #ffd166;
      --accent-yellow: #fff3b0;
      --text-muted: #caf0f8;
    }
    body[data-theme="singularity"] {
      --bg-dark: #06040f;
      --panel-top: #211042;
      --panel-bot: #0f0724;
      --panel-inner: #050212;
      --border-cream: #00f5d4;
      --border-gold: #ffe066;
      --accent-blue: #00f5d4;
      --accent-green: #ffe066;
      --accent-yellow: #ff70a6;
      --text-muted: #c8b6ff;
    }

    /* ULTRA-EXPENSIVE AURAS */
    @keyframes godGlow {
      0%   { border-color: #ffe066; box-shadow: 0 0 24px #ffe066, 0 0 46px rgba(255,255,255,0.65); }
      33%  { border-color: #00f5d4; box-shadow: 0 0 28px #00f5d4, 0 0 50px rgba(199,125,255,0.75); }
      66%  { border-color: #ff006e; box-shadow: 0 0 28px #ff006e, 0 0 50px rgba(255,224,102,0.75); }
      100% { border-color: #ffe066; box-shadow: 0 0 24px #ffe066, 0 0 46px rgba(255,255,255,0.65); }
    }
    [data-aura="infinity"] {
      --aura-c1: rgba(0, 245, 212, 0.95);
      --aura-c2: rgba(131, 56, 236, 0.85);
      border-color: #00f5d4 !important;
      animation: auraPulse 1.25s infinite;
    }
    [data-aura="bigbang"] {
      border-width: 4px !important;
      animation: godGlow 2.2s linear infinite;
    }
    [data-aura="joyogod"] {
      border-width: 5px !important;
      animation: godGlow 1.3s linear infinite;
      outline: 3px solid rgba(255, 255, 255, 0.55);
      outline-offset: 2px;
    }

    /* FLASHCARDS & STATS MODALS */
    .flashcard-stage {
      background: var(--panel-inner);
      border: 4px solid var(--accent-yellow);
      border-radius: 10px;
      padding: 26px 20px;
      min-height: 250px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      cursor: pointer;
      position: relative;
      gap: 10px;
    }
    .flashcard-kanji {
      font-family: var(--font-kanji);
      font-weight: 700;
      font-size: 74px;
      line-height: 1.1;
      color: #fff;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .stat-card {
      background: var(--panel-inner);
      border: 2px solid #48567a;
      border-radius: 6px;
      padding: 10px;
      text-align: center;
    }
    .stat-card-num {
      font-family: var(--font-pixel);
      font-size: 14px;
      color: var(--accent-yellow);
      margin-top: 4px;
    }
    .jlpt-bar-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
      font-size: 19px;
    }
    .jlpt-bar-track {
      flex: 1;
      height: 14px;
      background: #0d1221;
      border: 2px solid #495a85;
      border-radius: 4px;
      overflow: hidden;
    }
    .jlpt-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent-green), var(--accent-blue));
    }
  `;
  document.head.appendChild(css);

  /* -----------------------------------------------------------------------
     2. EXTEND SAVE STRUCTURE SAFELY (100% COMPATIBLE WITH pokekanji_save_v1)
     ----------------------------------------------------------------------- */
  function ensureV4Save() {
    if (!SAVE.stats) SAVE.stats = {};
    const defStats = {
      attempts: SAVE.stats.hits || 0,
      supremeHits: 0,
      supremeStreak: 0,
      bestSupremeStreak: 0,
      mistakesHealed: 0
    };
    Object.entries(defStats).forEach(([k, v]) => {
      if (typeof SAVE.stats[k] !== "number") SAVE.stats[k] = v;
    });
    if (typeof SAVE.autoSpeak !== "boolean") SAVE.autoSpeak = false;
    if (!SAVE.mistakes || typeof SAVE.mistakes !== "object") SAVE.mistakes = {};
    if (!SAVE.owned.titles) SAVE.owned.titles = ["novice"];
    if (!SAVE.owned.titles.includes("novice")) SAVE.owned.titles.unshift("novice");
    if (!SAVE.equipped.title) SAVE.equipped.title = "novice";
  }
  ensureV4Save();

  const _v3LoadSave = loadSave;
  loadSave = function () {
    const s = _v3LoadSave();
    SAVE = s;
    ensureV4Save();
    return SAVE;
  };
  const _v3DefaultSave = defaultSave;
  defaultSave = function () {
    const s = _v3DefaultSave();
    s.autoSpeak = false;
    s.mistakes = {};
    s.stats.attempts = 0;
    s.stats.supremeHits = 0;
    s.stats.supremeStreak = 0;
    s.stats.bestSupremeStreak = 0;
    s.stats.mistakesHealed = 0;
    s.owned.titles = ["novice"];
    s.equipped.title = "novice";
    return s;
  };

  /* -----------------------------------------------------------------------
     3. ULTRA-EXPENSIVE COSMETICS + 6TH CATEGORY: PRESTIGE TITLES
     ----------------------------------------------------------------------- */
  COSMETICS.balls.push(
    { id: "origin",  name: "Ball Origen",      price: 30000,  cls: "ball-origin",  desc: "Forjada del tiempo y el espacio." },
    { id: "dynamax", name: "Ball Dinamax",     price: 55000,  cls: "ball-dynamax", desc: "Pulsa con energía gigantesca." },
    { id: "tera",    name: "Ball Teracristal", price: 90000,  cls: "ball-tera",    desc: "Facetas de diamante multicolor." },
    { id: "genesis", name: "Ball Génesis ∞",   price: 180000, cls: "ball-genesis", desc: "Oro líquido primordial de creación." }
  );

  COSMETICS.themes.push(
    { id: "necrozma",    name: "Ultra Necrozma",     price: 35000,  colors: ["#07060d","#261e0c","#ffd166","#ffffff"], desc: "Oscuridad abisal y luz cegadora." },
    { id: "palace",      name: "Palacio Celestial",  price: 75000,  colors: ["#0d1b2a","#1b3a5c","#90e0ef","#ffd166"], desc: "Zafiro real y mármol luminoso." },
    { id: "singularity", name: "Singularidad Arceus",price: 150000, colors: ["#06040f","#211042","#00f5d4","#ffe066"], desc: "Cosmos prismático definitivo." }
  );

  COSMETICS.particles.push(
    { id: "judgment", name: "Juicio de Arceus",  price: 30000,  icon: "☄️", desc: "Rayos divinos de oro celestial." },
    { id: "eclipse",  name: "Eclipse Lunar",     price: 65000,  icon: "🌑", desc: "Destellos oscuros, cian y magenta." },
    { id: "bigbang",  name: "Explosión Big Bang",price: 120000, icon: "💥", desc: "Tormenta galáctica de gemas y estrellas." }
  );

  COSMETICS.auras.push(
    { id: "infinity", name: "Trono del Infinito", price: 45000,  icon: "♾️", desc: "Resplandor cósmico cian y violeta." },
    { id: "bigbang",  name: "Aura Big Bang ∞",    price: 100000, icon: "🌠", desc: "Borde prismático en rotación continua." },
    { id: "joyogod",  name: "Aura Dios del Jōyō", price: 250000, icon: "🔱", desc: "La corona máxima de los sabios." }
  );

  COSMETICS.titles = [
    { id: "novice",    name: "Explorador Novato",          price: 0,      icon: "🎒", desc: "Tu primer paso en el mundo Kanji." },
    { id: "hunter",    name: "Cazador de Kanjis",          price: 2000,   icon: "🔴", desc: "Un entrenador que domina los trazos." },
    { id: "jukugo",    name: "Maestro Jukugo",             price: 10000,  icon: "🈯", desc: "Experto en combinar significados." },
    { id: "champion",  name: "Campeón de la Liga",         price: 25000,  icon: "🏆", desc: "Reconocido en las 9 regiones." },
    { id: "shinylord", name: "Señor de los Shiny ★",       price: 60000,  icon: "✨", desc: "Cazador de constelaciones raras." },
    { id: "immortal",  name: "Sabio Inmortal",             price: 120000, icon: "🐉", desc: "Tu memoria es inquebrantable." },
    { id: "deity",     name: "Deidad Suprema del Jōyō ∞",  price: 300000, icon: "👑", desc: "El título más caro y legendario." }
  ];

  countExtraCosmetics = function () {
    return (SAVE.owned.balls.length - 1) +
           (SAVE.owned.themes.length - 1) +
           (SAVE.owned.particles.length - 1) +
           (SAVE.owned.auras.length - 1) +
           ((SAVE.owned.titles ? SAVE.owned.titles.length : 1) - 1);
  };

  /* -----------------------------------------------------------------------
     4. +20 NEW HARDCORE & ENDGAME ACHIEVEMENTS (TOTAL: 52 ACHIEVEMENTS!)
     ----------------------------------------------------------------------- */
  function totalCompCap(shinyOnly = false) {
    return window.COMPOUND_DB.filter(e => (!shinyOnly || e.shiny) && isCaptured(e.uid)).length;
  }

  ACHIEVEMENTS.push(
    { id: "sup_10",        icon: "⚡", name: "Despertar Supremo",      desc: "Consigue 10 aciertos en Práctica Suprema.",          coins: 250,   reward: null, check: s => s.stats.supremeHits >= 10 },
    { id: "sup_100",       icon: "🔥", name: "Guerrero Supremo",       desc: "Consigue 100 aciertos en Práctica Suprema.",         coins: 1200,  reward: null, check: s => s.stats.supremeHits >= 100 },
    { id: "sup_500",       icon: "🌌", name: "Leyenda Suprema",        desc: "Consigue 500 aciertos en Práctica Suprema.",         coins: 5000,  reward: { cat: "themes", id: "necrozma", label: "Tema Ultra Necrozma" }, check: s => s.stats.supremeHits >= 500 },
    { id: "sup_streak_25", icon: "💥", name: "Memoria de Acero",       desc: "Logra una racha de 25 en Práctica Suprema.",         coins: 2000,  reward: null, check: s => s.stats.bestSupremeStreak >= 25 },
    { id: "sup_streak_75", icon: "☄️", name: "Omnisciencia Kanji",     desc: "Logra una racha de 75 en Práctica Suprema.",         coins: 7500,  reward: { cat: "particles", id: "judgment", label: "Juicio de Arceus" }, check: s => s.stats.bestSupremeStreak >= 75 },
    { id: "comp_cap_500",  icon: "📖", name: "Enciclopedia Viviente",  desc: "Captura 500 Conjuntos de Kanji (5/5).",              coins: 6000,  reward: null, check: () => totalCompCap() >= 500 },
    { id: "comp_cap_1000", icon: "🏛️", name: "Gran Biblioteca",        desc: "Captura 1.000 Conjuntos de Kanji (5/5).",            coins: 15000, reward: { cat: "balls", id: "origin", label: "Ball Origen" }, check: () => totalCompCap() >= 1000 },
    { id: "comp_cap_2500", icon: "🌍", name: "Maestro del Idioma",     desc: "Captura 2.500 Conjuntos de Kanji (5/5).",            coins: 40000, reward: { cat: "auras", id: "infinity", label: "Trono del Infinito" }, check: () => totalCompCap() >= 2500 },
    { id: "cap_1500",      icon: "⛩️", name: "Oráculo del Kanji",      desc: "Captura 1.500 Kanjis individuales (5/5).",           coins: 12000, reward: null, check: () => countCaptured() >= 1500 },
    { id: "cap_2136",      icon: "👑", name: "Absoluto del Jōyō",      desc: "Captura 2.136 Kanjis individuales (5/5).",           coins: 50000, reward: { cat: "balls", id: "genesis", label: "Ball Génesis ∞" }, check: () => countCaptured() >= 2136 },
    { id: "streak_200",    icon: "🌪️", name: "Huracán de 200",         desc: "Alcanza una racha de 200 aciertos seguidos.",        coins: 8000,  reward: null, check: s => s.bestStreak >= 200 },
    { id: "streak_500",    icon: "💎", name: "Inmortal del Kanji",     desc: "Alcanza una racha de 500 aciertos seguidos.",        coins: 25000, reward: { cat: "themes", id: "palace", label: "Tema Palacio Celestial" }, check: s => s.bestStreak >= 500 },
    { id: "crit_1000",     icon: "⚡", name: "Reflejos de Deoxys",     desc: "Consigue 1.000 Golpes Críticos (<3.5s).",            coins: 10000, reward: null, check: s => s.stats.crits >= 1000 },
    { id: "crit_2500",     icon: "🌠", name: "Velocidad de la Luz",    desc: "Consigue 2.500 Golpes Críticos (<3.5s).",            coins: 30000, reward: { cat: "particles", id: "eclipse", label: "Eclipse Lunar" }, check: s => s.stats.crits >= 2500 },
    { id: "no_furi_100",   icon: "🔮", name: "Tercer Ojo",             desc: "Acierta 100 seguidos con Furigana OFF.",             coins: 6500,  reward: null, check: s => s.stats.bestNoFuriStreak >= 100 },
    { id: "jp_mode_500",   icon: "🎌", name: "Alma de Tokio",          desc: "Acierta 500 veces en Modo Japonés (日本語).",        coins: 6000,  reward: null, check: s => s.stats.jpHits >= 500 },
    { id: "shiny_250",     icon: "🌟", name: "Galaxia Shiny ★",        desc: "Captura 250 Pokémon Shiny (Kanjis o Conjuntos).",    coins: 18000, reward: null, check: () => (countCaptured(true) + totalCompCap(true)) >= 250 },
    { id: "heal_50",       icon: "💊", name: "Enfermera Joy",          desc: "Cura 50 fallos en la Clínica de Repaso.",            coins: 2000,  reward: null, check: s => s.stats.mistakesHealed >= 50 },
    { id: "coins_100000",  icon: "🏦", name: "Magnate de Kanto",       desc: "Acumula 100.000 Poké-Monedas ganadas en total.",     coins: 12000, reward: null, check: s => s.stats.totalCoinsEarned >= 100000 },
    { id: "coins_500000",  icon: "💰", name: "Emperador Dorado",       desc: "Acumula 500.000 Poké-Monedas ganadas en total.",     coins: 50000, reward: { cat: "auras", id: "bigbang", label: "Aura Big Bang ∞" }, check: s => s.stats.totalCoinsEarned >= 500000 }
  );

  /* -----------------------------------------------------------------------
     5. AUTO-LOADER OF ~5,000+ SPANISH COMPOUND WORDS (orme-jp/jlpt-kanji)
        Cached permanently in IndexedDB for instant offline startup!
     ----------------------------------------------------------------------- */
  const COMPOUNDS_PACK_KEY = "orme_compounds_full_v4";

  async function hydrateMassiveCompounds(forceNetwork = false) {
    const syncText = document.getElementById("syncStatusText");
    if (!forceNetwork) {
      const cached = await idbGet(COMPOUNDS_PACK_KEY);
      if (cached && Array.isArray(cached.compounds) && cached.compounds.length > 500) {
        mergeHydratedCompounds(cached.compounds, cached.extraKanjis || []);
        updateSyncBanner();
        return;
      }
    }

    try {
      const [ormeList, pokeRes] = await Promise.all([
        fetch("https://raw.githubusercontent.com/orme-jp/jlpt-kanji/main/jlpt-kanji.json").then(r => r.json()),
        fetch("https://pokeapi.co/api/v2/pokemon-species?limit=1025").then(r => r.json()).catch(() => null)
      ]);

      const pokeNames = {};
      if (pokeRes && pokeRes.results) {
        pokeRes.results.forEach((p, i) => {
          pokeNames[i + 1] = p.name.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        });
      }

      const jlptBuckets = {
        N5: [1, 2],
        N4: [3, 4, 5],
        N3: [6, 7, 8],
        N2: [9, 10, 11, 12],
        N1: [13, 14, 15, 16, 17, 18]
      };

      const existingWords = new Set(window.COMPOUND_DB.map(e => e.kanji));
      const existingKanjis = new Set(KANJI_DB.map(e => e.kanji));

      // Group words by JLPT level strictly preserving pedagogical order!
      const wordsByTier = { N5: [], N4: [], N3: [], N2: [], N1: [] };
      const extraKanjisByTier = { N5: [], N4: [], N3: [], N2: [], N1: [] };

      ormeList.forEach(item => {
        const tier = jlptBuckets[item.jlpt] ? item.jlpt : "N1";

        // Also capture any remaining JLPT kanji (up to 2,383!) with native Spanish meaning
        if (item.kanji && !existingKanjis.has(item.kanji) && item.meanings && item.meanings.es) {
          existingKanjis.add(item.kanji);
          const kun = (item.kunyomi || []).map(r => katakanaToHiragana(r.replace(/[-.]/g, "")));
          const on = (item.onyomi || []).map(r => katakanaToHiragana(r.replace(/[-.]/g, "")));
          const reads = [...new Set([...kun, ...on].filter(Boolean))].slice(0, 5);
          const esList = cleanSpanishMeaning(item.meanings.es);
          if (reads.length && esList.length) {
            extraKanjisByTier[tier].push({
              ch: item.kanji,
              readings: reads,
              meanings: esList,
              extra: item.meanings.en ? cleanSpanishMeaning(item.meanings.en) : []
            });
          }
        }

        // Extract every valid multi-character Kanji compound word!
        (item.words || []).forEach(w => {
          if (!w.word || !w.reading || !w.meanings || !w.meanings.es) return;
          const word = w.word.trim();
          if (Array.from(word).length < 2) return;
          if (!/[\u4e00-\u9faf]/.test(word)) return;
          if (existingWords.has(word)) return;

          const esMeanings = cleanSpanishMeaning(w.meanings.es);
          if (!esMeanings.length) return;
          existingWords.add(word);

          wordsByTier[tier].push({
            word,
            reading: katakanaToHiragana(w.reading.trim()),
            meanings: esMeanings.slice(0, 5),
            extra: w.meanings.en ? cleanSpanishMeaning(w.meanings.en).slice(0, 3) : []
          });
        });
      });

      // Build deterministic Dex cursors per level (unused Pokémon first!)
      const cursors = {};
      for (let lv = 1; lv <= 18; lv++) {
        const [minD, maxD] = LEVEL_META[lv - 1].dexRange;
        const used = new Set((window.COMPOUND_LEVEL_MAP[lv] || []).map(e => e.dex));
        const unused = [], all = [];
        for (let d = minD; d <= maxD; d++) {
          all.push(d);
          if (!used.has(d)) unused.push(d);
        }
        cursors[lv] = { unused, all, idx: 0 };
      }
      function nextDex(lv) {
        const c = cursors[lv];
        if (c.unused.length) return c.unused.shift();
        const d = c.all[c.idx % c.all.length];
        c.idx++;
        return d;
      }

      const newCompounds = [];
      const newExtraKanjis = [];

      Object.keys(jlptBuckets).forEach(tier => {
        const lvs = jlptBuckets[tier];
        const list = wordsByTier[tier];
        const perLv = Math.ceil(list.length / lvs.length) || 1;
        list.forEach((w, i) => {
          const lv = lvs[Math.min(lvs.length - 1, Math.floor(i / perLv))];
          const dex = nextDex(lv);
          newCompounds.push({
            uid: `WJ${lv}_${dex}_${w.word}`,
            isCompound: true,
            level: lv,
            shiny: lv > 9,
            dex,
            poke: pokeNames[dex] || `Pokémon #${dex}`,
            kanji: w.word,
            readings: [w.reading],
            meanings: w.meanings,
            extraMeanings: w.extra
          });
        });

        const kList = extraKanjisByTier[tier];
        const kPerLv = Math.ceil(kList.length / lvs.length) || 1;
        kList.forEach((k, i) => {
          const lv = lvs[Math.min(lvs.length - 1, Math.floor(i / kPerLv))];
          const dex = nextDex(lv);
          newExtraKanjis.push({
            uid: `O${lv}_${dex}_${k.ch}`,
            level: lv,
            shiny: lv > 9,
            dex,
            poke: pokeNames[dex] || `Pokémon #${dex}`,
            kanji: k.ch,
            readings: k.readings,
            meanings: k.meanings,
            extraMeanings: k.extra
          });
        });
      });

      await idbSet(COMPOUNDS_PACK_KEY, { compounds: newCompounds, extraKanjis: newExtraKanjis });
      mergeHydratedCompounds(newCompounds, newExtraKanjis);
      updateSyncBanner();
      checkAchievements(true);
    } catch (err) {
      console.warn("No se pudo descargar el pack masivo de Conjuntos (modo offline):", err);
    }
  }

  function mergeHydratedCompounds(compounds, extraKanjis) {
    const seenW = new Set(window.COMPOUND_DB.map(e => e.kanji));
    compounds.forEach(c => {
      if (seenW.has(c.kanji) || !window.COMPOUND_LEVEL_MAP[c.level]) return;
      seenW.add(c.kanji);
      window.COMPOUND_DB.push(c);
      window.COMPOUND_LEVEL_MAP[c.level].push(c);
    });

    const seenK = new Set(KANJI_DB.map(e => e.kanji));
    extraKanjis.forEach(k => {
      if (seenK.has(k.kanji) || !LEVEL_MAP[k.level]) return;
      seenK.add(k.kanji);
      KANJI_DB.push(k);
      LEVEL_MAP[k.level].push(k);
    });
    updateTopHUD();
  }

  function updateSyncBanner() {
    const strip = document.getElementById("syncStrip");
    const txt = document.getElementById("syncStatusText");
    if (strip && txt) {
      strip.classList.add("ready");
      txt.innerHTML = `✅ Base completa offline: <strong>${KANJI_DB.length} Kanjis</strong> + <strong>${window.COMPOUND_DB.length} Conjuntos</strong> (JLPT N5–N1)`;
    }
  }

  /* -----------------------------------------------------------------------
     6. LEARNING TOOLS: JAPANESE TTS AUDIO, PROGRESSIVE HINTS, FLASHCARDS & STATS
     ----------------------------------------------------------------------- */
  let jpVoice = null;
  function loadJpVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    jpVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("ja")) || null;
  }
  if ("speechSynthesis" in window) {
    loadJpVoice();
    window.speechSynthesis.onvoiceschanged = loadJpVoice;
  }

  window.speakJapanese = function (text) {
    if (!("speechSynthesis" in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ja-JP";
      if (jpVoice) u.voice = jpVoice;
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };

  // Progressive Hint System
  let hintLevel = 0;
  window.useProgressiveHint = function () {
    if (!currentEntry || isPaused || isAnimating) return;
    hintLevel++;
    activeElapsedSec = Math.max(activeElapsedSec, 4.0); // Disables crit on hinted turn
    SFX.click();
    speakJapanese(currentEntry.readings[0] || currentEntry.kanji);

    const target = SAVE.inputMode === "es" ? currentEntry.meanings[0] : currentEntry.readings[0];
    const chars = Array.from(target);

    if (hintLevel === 1) {
      const masked = chars.map((c, i) => (i === 0 || c === " " ? c : "_")).join(" ");
      const extra = currentEntry.isCompound && window.getCompoundBreakdown
        ? " · " + window.getCompoundBreakdown(currentEntry.kanji).replace(/<[^>]+>/g, "")
        : "";
      setDialogue(`💡 PISTA 1: ${masked.toUpperCase()} (${chars.length} letras)${extra}`, "gold");
    } else {
      const revealN = Math.max(2, Math.ceil(chars.length / 2));
      const masked = chars.map((c, i) => (i < revealN || c === " " ? c : "_")).join(" ");
      setDialogue(`💡 PISTA 2: ${masked.toUpperCase()} · Lectura: ${currentEntry.readings[0]} (${hiraganaToRomaji(currentEntry.readings[0])})`, "gold");
    }
    document.getElementById("answerInput").focus();
  };

  /* -----------------------------------------------------------------------
     7. INJECT NEW UI ELEMENTS (MODES, TTS, HINT, FLASHCARDS, STATS, TITLES)
     ----------------------------------------------------------------------- */
  // 1) Prestige Title under brand name
  const brandSub = document.querySelector(".brand > div > div:nth-child(2)");
  if (brandSub && !document.getElementById("playerTitleBanner")) {
    const tEl = document.createElement("div");
    tEl.id = "playerTitleBanner";
    tEl.className = "title-banner";
    brandSub.after(tEl);
  }

  // 2) Add Supreme Mode + Mistakes Clinic buttons to Mode Switcher Bar
  const modeBar = document.getElementById("modeSwitcherBar");
  if (modeBar && !document.getElementById("btnModeSupreme")) {
    modeBar.insertAdjacentHTML("beforeend", `
      <button class="mode-btn" id="btnModeSupreme" onclick="switchGameMode('supreme')" title="Mezcla TODOS tus Kanjis y Conjuntos capturados (5/5) · +50% monedas y XP">⚡ PRÁCTICA SUPREMA</button>
      <button class="mode-btn" id="btnModeMistakes" onclick="switchGameMode('mistakes')" title="Repasa los Kanjis y Conjuntos que hayas fallado">🩺 FALLOS (0)</button>
    `);
  }

  // 3) Add Flashcards & Stats buttons to Top Nav
  const navBtns = document.querySelector(".nav-buttons");
  if (navBtns && !document.getElementById("btnOpenFlashcards")) {
    const settingsBtn = navBtns.querySelector("button[onclick='openSettingsModal()']");
    const fcBtn = document.createElement("button");
    fcBtn.id = "btnOpenFlashcards";
    fcBtn.className = "btn btn-dark";
    fcBtn.textContent = "🃏 ESTUDIAR";
    fcBtn.onclick = () => openFlashcardsModal();

    const stBtn = document.createElement("button");
    stBtn.id = "btnOpenStats";
    stBtn.className = "btn btn-dark";
    stBtn.textContent = "📊 STATS";
    stBtn.onclick = () => openStatsModal();

    navBtns.insertBefore(fcBtn, settingsBtn);
    navBtns.insertBefore(stBtn, settingsBtn);
  }

  // 4) Add TTS Audio button to Kanji Card
  const kanjiCard = document.getElementById("kanjiCard");
  if (kanjiCard && !document.getElementById("btnKanjiTTS")) {
    const tts = document.createElement("button");
    tts.id = "btnKanjiTTS";
    tts.className = "tts-btn";
    tts.title = "Escuchar pronunciación japonesa";
    tts.textContent = "🗣️";
    tts.onclick = () => currentEntry && speakJapanese(currentEntry.readings[0] || currentEntry.kanji);
    kanjiCard.appendChild(tts);
  }

  // 5) Add Progressive Hint button next to NUEVO / SALTAR
  const cmdBtnsWrap = document.querySelector(".dialogue-row > div:last-child");
  if (cmdBtnsWrap && !document.getElementById("btnProgressiveHint")) {
    const hb = document.createElement("button");
    hb.id = "btnProgressiveHint";
    hb.className = "btn btn-primary";
    hb.style.cssText = "font-size:9px;padding:6px 9px;";
    hb.textContent = "💡 PISTA";
    hb.title = "Pista progresiva + audio (sin romper racha)";
    hb.onclick = () => useProgressiveHint();
    cmdBtnsWrap.prepend(hb);
  }

  // 6) Add 6th Shop Tab: Títulos + update tab counts
  const shopTabs = document.querySelector("#shopModal .levels-tabs");
  if (shopTabs && !document.getElementById("shopTabTitles")) {
    const tb = document.createElement("button");
    tb.id = "shopTabTitles";
    tb.className = "btn btn-dark";
    tb.textContent = `🎖️ TÍTULOS (${COSMETICS.titles.length})`;
    tb.onclick = () => renderShopTab("titles");
    shopTabs.appendChild(tb);

    document.getElementById("shopTabBalls").textContent = `🔴 BALLS (${COSMETICS.balls.length})`;
    document.getElementById("shopTabThemes").textContent = `🖼️ TEMAS (${COSMETICS.themes.length})`;
    document.getElementById("shopTabParticles").textContent = `✨ PARTÍCULAS (${COSMETICS.particles.length})`;
    document.getElementById("shopTabAuras").textContent = `👑 AURAS (${COSMETICS.auras.length})`;
  }

  // 7) Add Auto-Speak Toggle in Settings Modal
  const settingsBody = document.querySelector("#settingsModal .modal-body");
  if (settingsBody && !document.getElementById("btnSetAutoSpeak")) {
    const row = document.createElement("div");
    row.className = "setting-row";
    row.innerHTML = `
      <div>
        <strong>🗣️ Auto-pronunciación japonesa (TTS)</strong><br>
        <small style="color:var(--text-muted)">Lee automáticamente en voz alta cada nuevo encuentro</small>
      </div>
      <button class="btn btn-toggle ${SAVE.autoSpeak ? "active" : "inactive"}" id="btnSetAutoSpeak">${SAVE.autoSpeak ? "ON" : "OFF"}</button>
    `;
    settingsBody.prepend(row);
    document.getElementById("btnSetAutoSpeak").onclick = () => {
      SAVE.autoSpeak = !SAVE.autoSpeak;
      persistSave();
      SFX.click();
      const b = document.getElementById("btnSetAutoSpeak");
      b.textContent = SAVE.autoSpeak ? "ON" : "OFF";
      b.className = "btn btn-toggle " + (SAVE.autoSpeak ? "active" : "inactive");
    };
  }

  // 8) Inject Flashcards Modal & Stats Modal into <body>
  document.body.insertAdjacentHTML("beforeend", `
    <div class="modal-backdrop" id="flashcardsModal">
      <div class="pmd-box modal-card compact">
        <div class="modal-header">
          <div class="modal-title">🃏 MODO FLASHCARDS (ESTUDIO SIN TIEMPO)</div>
          <button class="btn btn-red" onclick="closeModal('flashcardsModal')">✖ CERRAR</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;align-items:center;">
            <select id="fcFilter" onchange="initFlashcardDeck()" style="flex:1;font-family:var(--font-body);font-size:20px;padding:6px;background:var(--panel-inner);color:#fff;border:2px solid #596c9e;border-radius:4px;">
              <option value="unmastered">Nivel actual: En progreso / Sin dominar</option>
              <option value="all_level">Nivel actual: Todos</option>
              <option value="mistakes">Mis Fallos registrados</option>
              <option value="captured">Capturados (Repaso Supremo)</option>
            </select>
            <span id="fcCounter" style="font-family:var(--font-pixel);font-size:10px;color:var(--accent-yellow);">0/0</span>
          </div>
          <div class="flashcard-stage" id="fcStage" onclick="flipFlashcard()">
            <div id="fcFront"></div>
            <div id="fcBack" style="display:none;"></div>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:12px;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-dark" onclick="stepFlashcard(-1)">⬅️ ANTERIOR</button>
            <button class="btn btn-blue" onclick="speakCurrentFlashcard()">🗣️ ESCUCHAR</button>
            <button class="btn btn-primary" onclick="flipFlashcard()">🔄 VOLTEAR</button>
            <button class="btn btn-green" onclick="stepFlashcard(1)">SIGUIENTE ➡️</button>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-backdrop" id="statsModal">
      <div class="pmd-box modal-card">
        <div class="modal-header">
          <div class="modal-title">📊 ESTADÍSTICAS Y DOMINIO JLPT</div>
          <button class="btn btn-red" onclick="closeModal('statsModal')">✖ CERRAR</button>
        </div>
        <div class="modal-body" id="statsModalBody"></div>
      </div>
    </div>
  `);

  /* -----------------------------------------------------------------------
     8. SUPREME MODE, MISTAKES CLINIC & ENHANCED GAMEPLAY HOOKS
     ----------------------------------------------------------------------- */
  function getAllEntries() {
    return [...KANJI_DB, ...window.COMPOUND_DB];
  }

  function getCapturedPool() {
    return getAllEntries().filter(e => isCaptured(e.uid));
  }

  function getMistakesPool() {
    return getAllEntries().filter(e => (SAVE.mistakes[e.uid] || 0) > 0);
  }

  const _v3SwitchMode = window.switchGameMode;
  window.switchGameMode = function (mode) {
    if (mode === "supreme") {
      const pool = getCapturedPool();
      if (pool.length === 0) {
        SFX.wrong();
        setDialogue("⚡ ¡Aún no tienes Pokémon capturados (5/5)! Captura al menos 1 Kanji o Conjunto para desbloquear la Práctica Suprema.", "bad");
        return;
      }
      SAVE.gameMode = "supreme";
      persistSave();
      SFX.capture();
      startEncounter();
      return;
    }
    if (mode === "mistakes") {
      const pool = getMistakesPool();
      if (pool.length === 0) {
        SFX.discover();
        setDialogue("🩺 ¡No tienes fallos pendientes! Tu Clínica de Repaso está impecable.", "good");
        return;
      }
      SAVE.gameMode = "mistakes";
      persistSave();
      SFX.discover();
      startEncounter();
      return;
    }
    _v3SwitchMode(mode);
  };

  const _v3PickNext = pickNextEntry;
  pickNextEntry = function (forceDiscover = false) {
    if (SAVE.gameMode === "supreme") {
      const pool = getCapturedPool();
      if (!pool.length) { SAVE.gameMode = "kanji"; return _v3PickNext(forceDiscover); }
      let cands = pool.filter(e => e.uid !== lastEntryUid);
      if (!cands.length) cands = pool;
      // SRS weighting: older lastSeen + past mistakes appear more often!
      const now = Date.now();
      const scored = cands.map(e => {
        const p = getProg(e.uid);
        const ageHours = Math.min(240, (now - (p.lastSeen || 0)) / 3600000);
        const missBoost = (SAVE.mistakes[e.uid] || 0) * 6;
        return { e, w: Math.max(1, Math.round(1 + ageHours / 12 + missBoost)) };
      });
      const totalW = scored.reduce((a, b) => a + b.w, 0);
      let r = Math.random() * totalW;
      for (const s of scored) {
        r -= s.w;
        if (r <= 0) return s.e;
      }
      return scored[0].e;
    }

    if (SAVE.gameMode === "mistakes") {
      const pool = getMistakesPool();
      if (!pool.length) {
        SAVE.gameMode = "kanji";
        persistSave();
        spawnFloatMsg("💊 ¡CLÍNICA COMPLETADA!", "#06d6a0");
        return _v3PickNext(false);
      }
      let cands = pool.filter(e => e.uid !== lastEntryUid);
      if (!cands.length) cands = pool;
      return cands[Math.floor(Math.random() * cands.length)];
    }

    return _v3PickNext(forceDiscover);
  };

  const _v3StartEnc = startEncounter;
  startEncounter = function (specificEntry = null, forceDiscover = false) {
    hintLevel = 0;
    _v3StartEnc(specificEntry, forceDiscover);

    if (currentEntry) {
      // Dynamic background biome for Supreme / Mistakes matches the Pokémon's actual region!
      if (SAVE.gameMode === "supreme" || SAVE.gameMode === "mistakes") {
        const meta = LEVEL_META[currentEntry.level - 1];
        document.getElementById("arenaWrapper").classList.toggle("shiny-arena", meta.shiny);
        document.getElementById("kanjiCard").classList.toggle("shiny", meta.shiny);
        document.getElementById("portraitFrame").classList.toggle("shiny", meta.shiny);
      }
      if (SAVE.autoSpeak && !isPaused) {
        speakJapanese(currentEntry.readings[0] || currentEntry.kanji);
      }
    }
    updateTopHUD();
  };

  // Dynamic background in Supreme & Mistakes uses currentEntry's own level!
  const _v3DrawBg = drawBackground;
  drawBackground = function (time) {
    if ((SAVE.gameMode === "supreme" || SAVE.gameMode === "mistakes") && currentEntry) {
      const savedLv = SAVE.currentLevel;
      SAVE.currentLevel = currentEntry.level;
      _v3DrawBg(time);
      SAVE.currentLevel = savedLv;
      return;
    }
    _v3DrawBg(time);
  };

  // Track Attempts, Supreme Bonus (+50% Coins/XP!), & Mistake Healing!
  const _v3HandleCorrect = handleCorrectCapture;
  handleCorrectCapture = function () {
    SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1;
    const prevCoins = SAVE.coins;
    const prevXp = SAVE.xp;
    const entry = currentEntry;

    if (SAVE.gameMode === "supreme") {
      SAVE.stats.supremeHits = (SAVE.stats.supremeHits || 0) + 1;
      SAVE.stats.supremeStreak = (SAVE.stats.supremeStreak || 0) + 1;
      if (SAVE.stats.supremeStreak > SAVE.stats.bestSupremeStreak) {
        SAVE.stats.bestSupremeStreak = SAVE.stats.supremeStreak;
      }
    }

    // Heal mistakes on correct answer!
    let healedNow = false;
    if (entry && SAVE.mistakes[entry.uid] > 0) {
      SAVE.mistakes[entry.uid]--;
      if (SAVE.mistakes[entry.uid] <= 0) {
        delete SAVE.mistakes[entry.uid];
        SAVE.stats.mistakesHealed = (SAVE.stats.mistakesHealed || 0) + 1;
        healedNow = true;
      }
    }

    _v3HandleCorrect();

    // Apply +50% Supreme Mode Bonus!
    if (SAVE.gameMode === "supreme") {
      const extraC = Math.round((SAVE.coins - prevCoins) * 0.5);
      const extraX = Math.round((SAVE.xp - prevXp) * 0.5);
      if (extraC > 0) {
        SAVE.coins += extraC;
        SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + extraC;
      }
      if (extraX > 0) SAVE.xp += extraX;
    }

    if (healedNow) spawnFloatMsg("💊 ¡FALLO CURADO!", "#06d6a0");
    persistSave();
    updateTopHUD();
    checkAchievements();
  };

  const _v3HandleWrong = handleWrongAnswer;
  handleWrongAnswer = function () {
    SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1;
    if (SAVE.gameMode === "supreme") SAVE.stats.supremeStreak = 0;
    if (currentEntry) {
      SAVE.mistakes[currentEntry.uid] = Math.min(5, (SAVE.mistakes[currentEntry.uid] || 0) + 1);
    }
    _v3HandleWrong();
    persistSave();
    updateTopHUD();
  };

  const _v3HandleTimeout = handleTimeOut;
  handleTimeOut = function (skipped = false) {
    if (!skipped) SAVE.stats.attempts = (SAVE.stats.attempts || 0) + 1;
    if (SAVE.gameMode === "supreme") SAVE.stats.supremeStreak = 0;
    if (currentEntry && !skipped) {
      SAVE.mistakes[currentEntry.uid] = Math.min(5, (SAVE.mistakes[currentEntry.uid] || 0) + 1);
    }
    _v3HandleTimeout(skipped);
    persistSave();
    updateTopHUD();
  };

  // Support 3 new Ultra Particle Effects!
  const _v3SpawnParticles = spawnEquippedParticles;
  spawnEquippedParticles = function (count) {
    const st = SAVE.equipped.particle || "stars";
    if (!["judgment", "eclipse", "bigbang"].includes(st)) {
      return _v3SpawnParticles(count);
    }
    const arena = document.getElementById("arenaWrapper");
    const cfg = {
      judgment: { glyphs: ["☄️","✨","⚡","👑"], colors: ["#ffe066","#ffffff","#ffd166"] },
      eclipse:  { glyphs: ["🌑","✦","💫","★"], colors: ["#c77dff","#00f5d4","#ff006e"] },
      bigbang:  { glyphs: ["💥","🌠","💎","👑","✦","⚡"], colors: ["#ffe066","#00f5d4","#ff006e","#c77dff","#ffffff"] }
    }[st];

    for (let i = 0; i < count + 8; i++) {
      const p = document.createElement("div");
      p.className = "fx-particle";
      p.style.left = "50%";
      p.style.bottom = "92px";
      const col = cfg.colors[i % cfg.colors.length];
      p.textContent = cfg.glyphs[i % cfg.glyphs.length];
      p.style.color = col;
      p.style.fontSize = (16 + (i % 3) * 4) + "px";
      p.style.textShadow = `0 0 12px ${col}`;
      arena.appendChild(p);
      const ang = (Math.PI * 2 * i) / (count + 8) + Math.random() * 0.4;
      const dist = 60 + Math.random() * 125;
      p.animate([
        { transform: "translate(0,0) scale(1.4) rotate(0deg)", opacity: 1 },
        { transform: `translate(${Math.cos(ang)*dist}px, ${-Math.sin(ang)*dist - 25}px) scale(0.3) rotate(${(Math.random()-0.5)*540}deg)`, opacity: 0 }
      ], { duration: 820 + Math.random() * 400, easing: "ease-out" });
      setTimeout(() => p.remove(), 1260);
    }
  };

  // Update Top HUD + Prestige Title + Achievement Count (/52) + Mode Badges
  const _v3UpdateTopHUD = updateTopHUD;
  updateTopHUD = function () {
    _v3UpdateTopHUD();

    const achBtn = document.querySelector("button[onclick='openAchievementsModal()']");
    if (achBtn) achBtn.innerHTML = `🏆 <span id="statAchCount">${Object.keys(SAVE.achievements).length}</span>/${ACHIEVEMENTS.length}`;

    const tObj = COSMETICS.titles.find(t => t.id === SAVE.equipped.title) || COSMETICS.titles[0];
    const tEl = document.getElementById("playerTitleBanner");
    if (tEl) tEl.textContent = `${tObj.icon} ${tObj.name}`;

    const supCount = getCapturedPool().length;
    const misCount = getMistakesPool().length;
    const bSup = document.getElementById("btnModeSupreme");
    const bMis = document.getElementById("btnModeMistakes");
    const bK = document.getElementById("btnModeKanji");
    const bC = document.getElementById("btnModeCompound");

    if (bSup) {
      bSup.className = "mode-btn" + (SAVE.gameMode === "supreme" ? " active-supreme" : "");
      bSup.textContent = `⚡ SUPREMA (${supCount})`;
    }
    if (bMis) {
      bMis.className = "mode-btn" + (SAVE.gameMode === "mistakes" ? " active-mistakes" : "");
      bMis.textContent = `🩺 FALLOS (${misCount})`;
    }
    if (SAVE.gameMode === "supreme" || SAVE.gameMode === "mistakes") {
      if (bK) bK.className = "mode-btn";
      if (bC) bC.className = "mode-btn";
    }

    if (SAVE.gameMode === "supreme") {
      document.getElementById("levelBadge").textContent = "⚡ SUPREMA";
      document.getElementById("levelBadge").className = "level-badge shiny";
      document.getElementById("levelName").textContent = "MODO PRÁCTICA SUPREMA (+50% 🪙 Y XP)";
      document.getElementById("levelSub").textContent = `Repaso inteligente SRS de tus ${supCount} Kanjis y Conjuntos capturados · Racha Suprema: ${SAVE.stats.supremeStreak}`;
      document.getElementById("poolStatus").textContent = `Pool Supremo: ${supCount} capturados | Mejor racha suprema: ${SAVE.stats.bestSupremeStreak}`;
    } else if (SAVE.gameMode === "mistakes") {
      document.getElementById("levelBadge").textContent = "🩺 CLÍNICA";
      document.getElementById("levelBadge").className = "level-badge";
      document.getElementById("levelName").textContent = "CLÍNICA DE REPASO DE FALLOS";
      document.getElementById("levelSub").textContent = `Acierta tus ${misCount} Kanjis/Conjuntos pendientes para curarlos`;
      document.getElementById("poolStatus").textContent = `Pendientes: ${misCount} | Fallos curados en total: ${SAVE.stats.mistakesHealed}`;
    }
  };

  // Extend Shop to support 6th Tab: Prestige Titles!
  const _v3RenderShop = renderShopTab;
  renderShopTab = function (tab) {
    if (tab === "titles") {
      currentShopTab = "titles";
      document.getElementById("shopCoinsLabel").textContent = SAVE.coins;
      const grid = document.getElementById("shopGrid");
      const hint = document.getElementById("shopTabHint");
      grid.innerHTML = "";
      hint.textContent = "Títulos de prestigio que se muestran bajo el logotipo de POKÉKANJI en tu cabecera.";
      COSMETICS.titles.forEach(item => {
        const owned = SAVE.owned.titles.includes(item.id);
        const eq = SAVE.equipped.title === item.id;
        const card = document.createElement("div");
        card.className = "shop-card" + (owned ? " owned" : "") + (eq ? " equipped" : "");
        card.innerHTML = `
          <div class="shop-preview">${item.icon}</div>
          <div class="shop-name">${item.name}</div>
          <div class="shop-desc">${item.desc}</div>
          ${shopActionBtn("titles", "title", item, owned, eq)}
        `;
        grid.appendChild(card);
      });
      return;
    }
    _v3RenderShop(tab);
  };

  /* -----------------------------------------------------------------------
     9. FLASHCARDS MODAL LOGIC (NO-TIMER STUDY MODE)
     ----------------------------------------------------------------------- */
  let fcDeck = [], fcIdx = 0, fcFlipped = false;

  window.openFlashcardsModal = function () {
    isPaused = true;
    SFX.click();
    initFlashcardDeck();
    document.getElementById("flashcardsModal").classList.add("open");
  };

  window.initFlashcardDeck = function () {
    const mode = document.getElementById("fcFilter").value;
    const isComp = SAVE.gameMode === "compound";
    const lv = isComp ? SAVE.currentCompoundLevel : SAVE.currentLevel;
    const lvList = (isComp ? window.COMPOUND_LEVEL_MAP[lv] : LEVEL_MAP[lv]) || [];

    if (mode === "unmastered") fcDeck = lvList.filter(e => !isCaptured(e.uid));
    else if (mode === "all_level") fcDeck = [...lvList];
    else if (mode === "mistakes") fcDeck = getMistakesPool();
    else if (mode === "captured") fcDeck = getCapturedPool();

    fcIdx = 0;
    fcFlipped = false;
    renderFlashcard();
  };

  function renderFlashcard() {
    const front = document.getElementById("fcFront");
    const back = document.getElementById("fcBack");
    const cnt = document.getElementById("fcCounter");

    if (!fcDeck.length) {
      cnt.textContent = "0/0";
      front.style.display = "block";
      back.style.display = "none";
      front.innerHTML = `<div style="color:var(--text-muted);font-size:22px;">No hay tarjetas en este filtro. Prueba otro arriba.</div>`;
      return;
    }
    const e = fcDeck[fcIdx];
    const len = Array.from(e.kanji).length;
    const fSize = len <= 1 ? "78px" : len === 2 ? "58px" : len === 3 ? "44px" : "34px";
    cnt.textContent = `${fcIdx + 1}/${fcDeck.length}`;

    front.innerHTML = `
      <div style="font-family:var(--font-pixel);font-size:9px;color:var(--accent-blue);margin-bottom:8px;">
        NV.${e.level}${e.shiny ? " ★" : ""} · ${e.isCompound ? "CONJUNTO" : "KANJI"} · #${pad4(e.dex)} ${e.poke}
      </div>
      <div class="flashcard-kanji" style="font-size:${fSize}">${e.kanji}</div>
      <div style="font-size:18px;color:var(--text-muted);margin-top:12px;">(Haz clic o pulsa ESPACIO para voltear)</div>
    `;

    const bd = e.isCompound && window.getCompoundBreakdown ? `<div class="kanji-breakdown" style="margin-top:8px;">${window.getCompoundBreakdown(e.kanji)}</div>` : "";
    back.innerHTML = `
      <div style="font-family:var(--font-kanji);font-size:28px;color:var(--accent-yellow);">${e.readings.join(" · ")}</div>
      <div style="font-family:var(--font-pixel);font-size:10px;color:var(--accent-blue);margin:4px 0 8px;">${e.readings.map(hiraganaToRomaji).join(" · ")}</div>
      <div style="font-family:var(--font-pixel);font-size:15px;color:var(--accent-green);margin:6px 0;">${e.meanings[0].toUpperCase()}</div>
      ${e.meanings.length > 1 ? `<div style="font-size:19px;color:var(--text-muted);">También: ${e.meanings.slice(1).join(", ")}</div>` : ""}
      ${bd}
    `;

    front.style.display = fcFlipped ? "none" : "block";
    back.style.display = fcFlipped ? "block" : "none";
  }

  window.flipFlashcard = function () {
    if (!fcDeck.length) return;
    fcFlipped = !fcFlipped;
    SFX.click();
    renderFlashcard();
    if (fcFlipped) speakCurrentFlashcard();
  };

  window.stepFlashcard = function (delta) {
    if (!fcDeck.length) return;
    fcIdx = (fcIdx + delta + fcDeck.length) % fcDeck.length;
    fcFlipped = false;
    SFX.click();
    renderFlashcard();
  };

  window.speakCurrentFlashcard = function () {
    if (!fcDeck.length) return;
    const e = fcDeck[fcIdx];
    speakJapanese(e.readings[0] || e.kanji);
  };

  /* -----------------------------------------------------------------------
     10. STATISTICS & JLPT MASTERY MODAL
     ----------------------------------------------------------------------- */
  window.openStatsModal = function () {
    isPaused = true;
    SFX.click();
    const acc = SAVE.stats.attempts > 0 ? Math.min(100, Math.round((SAVE.stats.hits / SAVE.stats.attempts) * 100)) : 100;
    const kCap = countCaptured();
    const cCap = totalCompCap();

    const tiers = [
      { label: "JLPT N5 (Nv. 1–2)",   lvs: [1, 2] },
      { label: "JLPT N4 (Nv. 3–5)",   lvs: [3, 4, 5] },
      { label: "JLPT N3 (Nv. 6–8)",   lvs: [6, 7, 8] },
      { label: "JLPT N2 (Nv. 9–12)",  lvs: [9, 10, 11, 12] },
      { label: "JLPT N1 (Nv. 13–18)", lvs: [13, 14, 15, 16, 17, 18] }
    ];

    const barsHtml = tiers.map(t => {
      const kAll = KANJI_DB.filter(e => t.lvs.includes(e.level));
      const kDone = kAll.filter(e => isCaptured(e.uid)).length;
      const cAll = window.COMPOUND_DB.filter(e => t.lvs.includes(e.level));
      const cDone = cAll.filter(e => isCaptured(e.uid)).length;
      const tot = kAll.length + cAll.length;
      const done = kDone + cDone;
      const pct = tot ? Math.round((done / tot) * 100) : 0;
      return `
        <div class="jlpt-bar-row">
          <div style="width:170px;font-weight:bold;">${t.label}</div>
          <div class="jlpt-bar-track"><div class="jlpt-bar-fill" style="width:${pct}%"></div></div>
          <div style="width:165px;text-align:right;font-size:17px;color:var(--accent-yellow);">${pct}% (${kDone}K · ${cDone}C)</div>
        </div>
      `;
    }).join("");

    const topMisses = getMistakesPool()
      .sort((a, b) => (SAVE.mistakes[b.uid] || 0) - (SAVE.mistakes[a.uid] || 0))
      .slice(0, 6);

    const missHtml = topMisses.length
      ? topMisses.map(e => `<span style="background:var(--panel-inner);border:2px solid var(--accent-red);padding:4px 10px;border-radius:6px;display:inline-block;margin:3px;"><strong>${e.kanji}</strong> (${e.meanings[0]}) ×${SAVE.mistakes[e.uid]}</span>`).join("")
      : `<span style="color:var(--accent-green);">¡Sin fallos acumulados! Excelente memoria.</span>`;

    document.getElementById("statsModalBody").innerHTML = `
      <div class="stats-grid">
        <div class="stat-card"><div>🎯 Precisión</div><div class="stat-card-num">${acc}%</div></div>
        <div class="stat-card"><div>🈳 Kanjis 5/5</div><div class="stat-card-num">${kCap}/${KANJI_DB.length}</div></div>
        <div class="stat-card"><div>🈯 Conjuntos 5/5</div><div class="stat-card-num">${cCap}/${window.COMPOUND_DB.length}</div></div>
        <div class="stat-card"><div>⚡ Críticos</div><div class="stat-card-num">${SAVE.stats.crits}</div></div>
        <div class="stat-card"><div>🔥 Mejor Racha</div><div class="stat-card-num">${SAVE.bestStreak}</div></div>
        <div class="stat-card"><div>⚡ Racha Suprema</div><div class="stat-card-num">${SAVE.stats.bestSupremeStreak}</div></div>
        <div class="stat-card"><div>🪙 Total Ganado</div><div class="stat-card-num">${SAVE.stats.totalCoinsEarned}</div></div>
        <div class="stat-card"><div>💊 Fallos Curados</div><div class="stat-card-num">${SAVE.stats.mistakesHealed}</div></div>
      </div>
      <div style="font-family:var(--font-pixel);font-size:10px;color:var(--accent-blue);margin:10px 0 8px;">PROGRESO POR NIVEL JLPT</div>
      ${barsHtml}
      <div style="font-family:var(--font-pixel);font-size:10px;color:var(--accent-red);margin:14px 0 6px;">🩺 PUNTOS DÉBILES A REPASAR</div>
      <div>${missHtml}</div>
      ${topMisses.length ? `<button class="btn btn-red" style="margin-top:10px;" onclick="closeModal('statsModal');switchGameMode('mistakes');">🩺 ENTRAR EN CLÍNICA DE FALLOS</button>` : ""}
    `;
    document.getElementById("statsModal").classList.add("open");
  };

  // Keyboard shortcuts for Flashcards & closing new modals
  document.addEventListener("keydown", (e) => {
    if (document.getElementById("flashcardsModal").classList.contains("open")) {
      if (e.key === "Escape") closeModal("flashcardsModal");
      else if (e.key === " ") { e.preventDefault(); flipFlashcard(); }
      else if (e.key === "ArrowRight") stepFlashcard(1);
      else if (e.key === "ArrowLeft") stepFlashcard(-1);
      return;
    }
    if (document.getElementById("statsModal").classList.contains("open") && e.key === "Escape") {
      closeModal("statsModal");
    }
  });

  // Update footer attribution for orme-jp/jlpt-kanji (CC BY-SA 4.0)
  const footer = document.querySelector("footer.credits");
  if (footer && !footer.textContent.includes("orme-jp")) {
    footer.innerHTML += ` · Vocabulario JLPT en español por <a href="https://github.com/orme-jp/jlpt-kanji" target="_blank" rel="noopener">orme-jp/jlpt-kanji</a> (CC BY-SA 4.0).`;
  }

  /* -----------------------------------------------------------------------
     11. BOOT ULTIMATE EXPANSION
     ----------------------------------------------------------------------- */
  applyCosmetics();
  checkAchievements(true);
  updateTopHUD();
  hydrateMassiveCompounds(false);
  const _origRenderBuddyFav = renderBuddy;
  renderBuddy = function (emotion = "Normal", msg = null) {
    _origRenderBuddyFav(emotion, msg);
    const b = SAVE.equipped.buddy || { dex: 25, shiny: false };
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = getPortraitUrl(b.dex, b.shiny, "Happy");
  };
  renderBuddy("Normal");
 /* -----------------------------------------------------------------------
     12. ADAPTACIÓN MÓVIL ESTABLE: SOLO ACTIVA AL TOCAR EL CUADRO DE TEXTO
     ----------------------------------------------------------------------- */
  const mobCss = document.createElement("style");
  mobCss.textContent = `
    :root {
      --vv-top: 0px;
      --vv-h: 100vh;
    }

    .mob-close-kb { display: none; }

    @media (max-width: 860px) {
      body.mobile-typing {
        overflow: hidden;
      }

      body.mobile-typing #arenaWrapper {
        position: fixed;
        top: var(--vv-top);
        left: 0;
        right: 0;
        height: var(--vv-h);
        z-index: 90;
        border-radius: 0;
        border-left: none;
        border-right: none;
        margin: 0;
      }

      body.mobile-typing .timer-container {
        top: 8px;
        left: 10px;
        right: 10px;
        gap: 6px;
      }

      body.mobile-typing .kanji-stage { top: 38px; }

      body.mobile-typing .kanji-card {
        padding: 4px 18px 6px;
        min-width: 120px;
        background: rgba(16, 22, 38, 0.88);
      }

      body.mobile-typing .kanji-furigana { font-size: 16px; min-height: 18px; }
      body.mobile-typing .kanji-char { font-size: 46px; }
      body.mobile-typing .pokemon-stage { bottom: 94px; }

      body.mobile-typing .sprite-holder { width: 108px; height: 108px; }
      body.mobile-typing #spriteCanvas,
      body.mobile-typing #spriteFallbackImg { max-width: 102px; max-height: 102px; }
      body.mobile-typing .ground-shadow { width: 74px; height: 16px; bottom: 6px; }

      body.mobile-typing .buddy-widget { bottom: 100px; right: 10px; }
      body.mobile-typing .buddy-frame { width: 52px; height: 52px; }
      body.mobile-typing .buddy-bubble,
      body.mobile-typing .portrait-widget { display: none; }
      body.mobile-typing .thrown-ball { bottom: 132px; }

      /* Caja de escritura flotando sobre la parte baja de la arena */
      body.mobile-typing .command-panel {
        position: fixed;
        left: 8px;
        right: 8px;
        top: calc(var(--vv-top) + var(--vv-h) - 92px);
        z-index: 96;
        padding: 7px 10px;
        gap: 6px;
        background: rgba(18, 24, 42, 0.86);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        border: 3px solid var(--border-gold);
        box-shadow: 0 -4px 18px rgba(0, 0, 0, 0.55);
      }

      body.mobile-typing .dialogue-row { flex-wrap: nowrap; gap: 6px; }
      body.mobile-typing .dialogue-text {
        font-size: 16px;
        min-height: 18px;
        line-height: 1.05;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      body.mobile-typing .dialogue-row > div:last-child { flex-shrink: 0; gap: 4px !important; }
      body.mobile-typing .dialogue-row button { padding: 4px 6px !important; font-size: 8px !important; }

      body.mobile-typing .input-row { flex-wrap: nowrap; gap: 6px; }
      body.mobile-typing .answer-wrap { min-width: 0; }
      body.mobile-typing #answerInput { font-size: 19px; padding: 7px 10px; border-width: 2px; }
      body.mobile-typing .input-row > button { padding: 8px 12px !important; font-size: 10px !important; white-space: nowrap; }

      body.mobile-typing .controls-footer { display: none; }
      body.mobile-typing .mob-close-kb { display: inline-flex; }
    }

    @media (max-width: 860px) and (max-height: 430px) {
      body.mobile-typing .kanji-char { font-size: 38px; }
      body.mobile-typing .sprite-holder { width: 84px; height: 84px; }
      body.mobile-typing .buddy-widget { display: none; }
    }
  `;
  document.head.appendChild(mobCss);

  const ansInput = document.getElementById("answerInput");
  let isMobileTyping = false;
  let userTappedInput = false;
  let keepFocusUntil = 0;
  let baseViewportH = window.innerHeight;
  let keyboardWasVisible = false;

  // Botones rápidos (Furigana + Cerrar teclado) en la barra flotante
  const cmdBtns = document.querySelector(".dialogue-row > div:last-child");
  if (cmdBtns && !document.getElementById("btnMobCloseKb")) {
    const fBtn = document.createElement("button");
    fBtn.id = "btnMobQuickFuri";
    fBtn.className = "btn btn-blue mob-close-kb";
    fBtn.textContent = "あ";
    fBtn.title = "Furigana ON/OFF";
    fBtn.onclick = () => toggleFurigana();

    const cBtn = document.createElement("button");
    cBtn.id = "btnMobCloseKb";
    cBtn.className = "btn btn-red mob-close-kb";
    cBtn.textContent = "⬇️";
    cBtn.title = "Salir del teclado";
    cBtn.onclick = () => exitMobileTyping();

    cmdBtns.prepend(fBtn);
    cmdBtns.appendChild(cBtn);
  }

  // Tocar los botones de la barra flotante (excepto ⬇️) NO cierra el modo escritura
  document.querySelectorAll(".command-panel button").forEach(btn => {
    if (btn.id === "btnMobCloseKb") return;
    btn.addEventListener("pointerdown", () => {
      if (isMobileTyping) keepFocusUntil = Date.now() + 450;
    });
    btn.addEventListener("mousedown", e => {
      if (isMobileTyping) e.preventDefault();
    });
  });

  function syncKanjiSize() {
    if (!currentEntry) return;
    const len = Array.from(currentEntry.kanji).length;
    const ch = document.getElementById("kanjiChar");
    if (isMobileTyping) {
      ch.style.fontSize = len <= 1 ? "46px" : len === 2 ? "38px" : len === 3 ? "30px" : "24px";
    } else {
      ch.style.fontSize = len <= 1 ? "72px" : len === 2 ? "56px" : len === 3 ? "44px" : "34px";
    }
  }

  function syncVisualViewport() {
    if (!isMobileTyping) return;
    const vv = window.visualViewport;
    const h = vv ? vv.height : window.innerHeight;
    const top = vv ? vv.offsetTop : 0;
    document.documentElement.style.setProperty("--vv-h", `${Math.round(h)}px`);
    document.documentElement.style.setProperty("--vv-top", `${Math.round(top)}px`);

    // Detectar si el usuario cerró el teclado con el botón del sistema (Android/iOS)
    if (h < baseViewportH - 110) {
      keyboardWasVisible = true;
    } else if (keyboardWasVisible && h >= baseViewportH - 55) {
      exitMobileTyping();
    }
  }

  function enterMobileTyping() {
    if (window.innerWidth > 860) return;
    if (document.querySelector(".modal-backdrop.open")) return;
    if (isMobileTyping) return;

    baseViewportH = Math.max(window.innerHeight, window.visualViewport ? window.visualViewport.height : window.innerHeight);
    keyboardWasVisible = false;
    isMobileTyping = true;
    document.body.classList.add("mobile-typing");
    syncKanjiSize();
    syncVisualViewport();
    setTimeout(syncVisualViewport, 150);
    setTimeout(syncVisualViewport, 350);
  }

  function exitMobileTyping() {
    if (!isMobileTyping) return;
    isMobileTyping = false;
    userTappedInput = false;
    keyboardWasVisible = false;
    document.body.classList.remove("mobile-typing");
    if (document.activeElement === ansInput) ansInput.blur();
    syncKanjiSize();
  }

  // SOLO activar cuando el usuario toca explícitamente el input
  ansInput.addEventListener("pointerdown", () => {
    if (window.innerWidth <= 860) {
      userTappedInput = true;
      setTimeout(() => { userTappedInput = false; }, 700);
    }
  });

  ansInput.addEventListener("focus", () => {
    if (window.innerWidth > 860) return; // En PC funciona normal
    if (isMobileTyping) return;          // Ya estamos estables en modo escritura
    if (!userTappedInput) {
      // Bloquea auto-focus automático del juego en móvil para que no salte solo
      ansInput.blur();
      return;
    }
    userTappedInput = false;
    enterMobileTyping();
  });

  ansInput.addEventListener("blur", () => {
    if (!isMobileTyping) return;
    if (Date.now() < keepFocusUntil) {
      // El usuario tocó CAPTURAR / PISTA / あ: mantener teclado abierto
      setTimeout(() => {
        if (isMobileTyping) ansInput.focus();
      }, 20);
      return;
    }
    // El usuario salió del teclado -> volver a la pantalla normal
    exitMobileTyping();
  });

  // Tocar en el fondo de la arena también cierra el teclado cómodamente
  document.getElementById("arenaWrapper").addEventListener("pointerdown", (e) => {
    if (!isMobileTyping) return;
    if (e.target.closest("button")) return;
    exitMobileTyping();
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncVisualViewport);
    window.visualViewport.addEventListener("scroll", syncVisualViewport);
  }

  // Si se abre cualquier modal (Descubrimiento, Dex, Tienda...), volver a pantalla normal
  const modalObs = new MutationObserver(() => {
    if (isMobileTyping && document.querySelector(".modal-backdrop.open")) {
      exitMobileTyping();
    }
  });
  document.querySelectorAll(".modal-backdrop").forEach(m => {
    modalObs.observe(m, { attributes: true, attributeFilter: ["class"] });
  });

  const _v4StartMobStable = startEncounter;
  startEncounter = function (specificEntry = null, forceDiscover = false) {
    _v4StartMobStable(specificEntry, forceDiscover);
    syncKanjiSize();
  };
  
  
  /* -----------------------------------------------------------------------
     13. TEMPORIZADOR SOLO ACTIVO CUANDO ESTÁS EN EL CUADRO DE TEXTO (PC + MÓVIL)
     ----------------------------------------------------------------------- */
  const _origUpdateTimerFocus = updateTimer;
  updateTimer = function (dt) {
    if (isPaused || isAnimating || !currentEntry) return;

    const inInput = document.activeElement === document.getElementById("answerInput");
    const lbl = document.getElementById("timerLabel");

    if (!inInput) {
      if (timeMax > 0 && lbl) {
        const waitTxt = `⏸️ ${timeLeft.toFixed(1)}s`;
        if (lbl.textContent !== waitTxt) lbl.textContent = waitTxt;
      }
      return;
    }

    _origUpdateTimerFocus(dt);
  };
})();