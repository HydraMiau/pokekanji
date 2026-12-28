/* =========================================================================
   CLOUD CROSS-SAVE MULTIUSUARIO (FIREBASE AUTH + FIRESTORE)
   - Sirve tanto para PokéKanji como para PokéFrançais (detecta el juego solo!)
   - Inicio de sesión con Google o Email + Contraseña
   - Fusión inteligente de progreso offline (PC <-> Móvil) sin perder datos
   ========================================================================= */
(function () {
  if (window.__POKE_MULTI_CLOUD_LOADED__) return;
  window.__POKE_MULTI_CLOUD_LOADED__ = true;

  // Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBxjJAAmv8HvZdTnwGfHca3Tq2Q07OxBls",
  authDomain: "pokekanji-cloud.firebaseapp.com",
  projectId: "pokekanji-cloud",
  storageBucket: "pokekanji-cloud.firebasestorage.app",
  messagingSenderId: "689566840963",
  appId: "1:689566840963:web:e859334dbc03317a4503b6",
  measurementId: "G-VFWFBGFTD5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

  // Detecta automáticamente si está corriendo en PokéKanji o PokéFrançais
  const GAME_ID = (typeof SAVE_KEY !== "undefined" && SAVE_KEY.includes("francais"))
    ? "pokefrancais"
    : "pokekanji";

  let auth = null, db = null, fbMods = null, currentUser = null;
  let syncBusy = false, autoTimer = null;

  function setUiMsg(msg, color = "var(--accent-blue)") {
    const el = document.getElementById("mcStatus");
    if (el) { el.textContent = msg; el.style.color = color; }
  }

  // Fusión inteligente universal (Kanjis, Conjuntos, Vocabulario, Francés, Tryhard, Arcade, Logros y Tienda)
  function mergeMultiSave(local, remote) {
    if (!remote || typeof remote !== "object") return local;
    const locNewer = (local.savedAt || 0) >= (remote.savedAt || 0);
    const base = JSON.parse(JSON.stringify(locNewer ? local : remote));
    const other = locNewer ? remote : local;

    base.progress = base.progress || {};
    Object.entries(other.progress || {}).forEach(([uid, p]) => {
      const c = base.progress[uid];
      base.progress[uid] = c
        ? { seen: Boolean(c.seen || p.seen), count: Math.max(c.count || 0, p.count || 0), lastSeen: Math.max(c.lastSeen || 0, p.lastSeen || 0) }
        : p;
    });

    base.achievements = Object.assign({}, other.achievements || {}, base.achievements || {});
    base.completedLevels = Object.assign({}, other.completedLevels || {}, base.completedLevels || {});
    base.completedVocabCats = Object.assign({}, other.completedVocabCats || {}, base.completedVocabCats || {});

    base.owned = base.owned || {};
    ["balls", "themes", "particles", "auras", "titles"].forEach(cat => {
      base.owned[cat] = Array.from(new Set([...(base.owned[cat] || []), ...((other.owned && other.owned[cat]) || [])]));
    });

    base.xp = Math.max(base.xp || 0, other.xp || 0);
    base.bestStreak = Math.max(base.bestStreak || 0, other.bestStreak || 0);
    base.stats = base.stats || {};
    const os = other.stats || {};
    Object.keys(os).forEach(k => {
      if (typeof os[k] === "number") base.stats[k] = Math.max(base.stats[k] || 0, os[k]);
    });
    if (Array.isArray(os.levelsPlayed)) {
      base.stats.levelsPlayed = Array.from(new Set([...(base.stats.levelsPlayed || []), ...os.levelsPlayed]));
    }

    if (base.tryhard && other.tryhard) {
      Object.keys(other.tryhard).forEach(kind => {
        const a = base.tryhard[kind], b = other.tryhard[kind];
        if (!a || !b) return;
        if ((b.best || 0) > (a.best || 0)) {
          a.best = b.best; a.bestKanji = b.bestKanji || a.bestKanji; a.bestWord = b.bestWord || a.bestWord; a.bestLevel = b.bestLevel || a.bestLevel;
        }
        a.runs = Math.max(a.runs || 0, b.runs || 0);
        a.clears = Math.max(a.clears || 0, b.clears || 0);
      });
    }

    if (base.arcade && other.arcade) {
      base.arcade.bestScore = Math.max(base.arcade.bestScore || 0, other.arcade.bestScore || 0);
      base.arcade.bestWave = Math.max(base.arcade.bestWave || 0, other.arcade.bestWave || 0);
      base.arcade.totalKills = Math.max(base.arcade.totalKills || 0, other.arcade.totalKills || 0);
      base.arcade.gamesPlayed = Math.max(base.arcade.gamesPlayed || 0, other.arcade.gamesPlayed || 0);
      base.arcade.bossesBeaten = Math.max(base.arcade.bossesBeaten || 0, other.arcade.bossesBeaten || 0);
    }

    base.savedAt = Date.now();
    return base;
  }

  async function initFirebase() {
    if (auth) return true;
    if (FIREBASE_CONFIG.apiKey.includes("PEGA_AQUI")) {
      setUiMsg("⚠️ Falta pegar tu firebaseConfig en pokekanji_cloud_multi.js", "var(--accent-yellow)");
      return false;
    }
    try {
      const [appM, authM, fsM] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
        import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
      ]);
      fbMods = { ...authM, ...fsM };
      const app = appM.initializeApp(FIREBASE_CONFIG);
      auth = authM.getAuth(app);
      db = fsM.getFirestore(app);

      authM.onAuthStateChanged(auth, (user) => {
        currentUser = user;
        renderCloudPanel();
        if (user && navigator.onLine) syncMultiCloud(true);
      });
      return true;
    } catch (e) {
      setUiMsg("❌ Sin conexión para conectar con la nube.", "var(--accent-red)");
      return false;
    }
  }

  window.syncMultiCloud = async function (silent = false) {
    if (!currentUser || !db || !navigator.onLine || syncBusy) return;
    syncBusy = true;
    if (!silent) setUiMsg("☁️ Sincronizando cuenta...", "var(--accent-yellow)");
    try {
      const ref = fbMods.doc(db, "users", currentUser.uid, "saves", GAME_ID);
      const snap = await fbMods.getDoc(ref);
      if (snap.exists() && snap.data().payload) {
        const remote = JSON.parse(snap.data().payload);
        const merged = mergeMultiSave(SAVE, remote);
        localStorage.setItem(SAVE_KEY, JSON.stringify(merged));
        SAVE = loadSave();
        if (typeof buildDatabase === "function") buildDatabase();
        if (typeof applyCosmetics === "function") applyCosmetics();
        if (typeof updateTopHUD === "function") updateTopHUD();
      }
      SAVE.savedAt = Date.now();
      await fbMods.setDoc(ref, { payload: JSON.stringify(SAVE), updatedAt: Date.now() });
      const hhmm = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setUiMsg(`✅ Nube sincronizada (${hhmm})`, "var(--accent-green)");
      if (!silent && typeof SFX !== "undefined") SFX.discover();
    } catch (e) {
      setUiMsg("❌ Error al sincronizar (revisa reglas Firestore).", "var(--accent-red)");
    } finally {
      syncBusy = false;
    }
  };

  window.mcLoginGoogle = async function () {
    if (!(await initFirebase())) return;
    try {
      const prov = new fbMods.GoogleAuthProvider();
      await fbMods.signInWithPopup(auth, prov);
    } catch (e) {
      setUiMsg("⚠️ Si estás en app instalada (PWA), usa Email + Contraseña.", "var(--accent-yellow)");
    }
  };

  window.mcLoginEmail = async function (isRegister) {
    if (!(await initFirebase())) return;
    const email = (document.getElementById("mcEmail")?.value || "").trim();
    const pass = (document.getElementById("mcPass")?.value || "");
    if (!email || pass.length < 6) {
      setUiMsg("⚠️ Introduce un email válido y contraseña (mín. 6 caracteres).", "var(--accent-yellow)");
      return;
    }
    try {
      setUiMsg(isRegister ? "Creando cuenta..." : "Iniciando sesión...", "var(--accent-yellow)");
      if (isRegister) await fbMods.createUserWithEmailAndPassword(auth, email, pass);
      else await fbMods.signInWithEmailAndPassword(auth, email, pass);
    } catch (e) {
      const msg = e.code === "auth/email-already-in-use" ? "Ese email ya existe, pulsa ENTRAR."
        : e.code === "auth/invalid-credential" ? "Email o contraseña incorrectos."
        : "Error de acceso: " + (e.code || e.message);
      setUiMsg("❌ " + msg, "var(--accent-red)");
    }
  };

  window.mcLogout = async function () {
    if (!auth) return;
    await fbMods.signOut(auth);
    setUiMsg("🚪 Sesión cerrada (tu progreso local sigue guardado).", "var(--text-muted)");
  };

  function renderCloudPanel() {
    const box = document.getElementById("mcAuthArea");
    if (!box) return;
    if (currentUser) {
      box.innerHTML = `
        <div style="font-size:18px;color:var(--accent-green);margin:4px 0;">
          👤 Conectado como <strong>${currentUser.email || currentUser.displayName}</strong>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <button class="btn btn-green" onclick="syncMultiCloud(false)">🔄 SINCRONIZAR AHORA</button>
          <button class="btn btn-red" onclick="mcLogout()">🚪 CERRAR SESIÓN</button>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <input type="email" id="mcEmail" placeholder="tu@email.com" style="flex:1;min-width:140px;background:var(--panel-inner);color:#fff;border:2px solid #4e608f;border-radius:4px;padding:6px 8px;">
          <input type="password" id="mcPass" placeholder="Contraseña (6+)" style="flex:1;min-width:120px;background:var(--panel-inner);color:#fff;border:2px solid #4e608f;border-radius:4px;padding:6px 8px;">
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <button class="btn btn-green" onclick="mcLoginEmail(false)">🔑 ENTRAR</button>
          <button class="btn btn-purple" onclick="mcLoginEmail(true)">✨ CREAR CUENTA</button>
          <button class="btn btn-blue" onclick="mcLoginGoogle()">🔵 GOOGLE</button>
        </div>
      `;
    }
  }

  // Inyectar panel de Cuenta en la Nube arriba del modal ⚙️ AJUSTES (y ocultar el viejo de GitHub Gist si existía)
  const settingsBody = document.querySelector("#settingsModal .modal-body");
  if (settingsBody && !document.getElementById("mcCloudRow")) {
    const oldGist = document.getElementById("cloudSyncRow");
    if (oldGist) oldGist.style.display = "none";

    const row = document.createElement("div");
    row.id = "mcCloudRow";
    row.className = "setting-row";
    row.style.cssText = "flex-direction:column;align-items:stretch;";
    row.innerHTML = `
      <div>
        <strong>☁️ Cuenta en la Nube (Cross-Save PC ↔ Móvil)</strong><br>
        <small id="mcStatus" style="color:var(--text-muted)">Inicia sesión para guardar y sincronizar tu partida en cualquier dispositivo</small>
      </div>
      <div id="mcAuthArea"></div>
    `;
    settingsBody.prepend(row);
    renderCloudPanel();
  }

  // Auto-sync inteligente al guardar, al recuperar internet y al minimizar/cerrar pestaña!
  const _origPersistMC = persistSave;
  persistSave = function () {
    _origPersistMC();
    if (currentUser && navigator.onLine) {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(() => syncMultiCloud(true), 15000);
    }
  };
  window.addEventListener("online", () => currentUser && syncMultiCloud(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && currentUser && navigator.onLine) {
      clearTimeout(autoTimer);
      syncMultiCloud(true);
    }
  });

  // Inicializar Firebase al arrancar si ya tiene credenciales puestas
  if (!FIREBASE_CONFIG.apiKey.includes("PEGA_AQUI")) {
    setTimeout(initFirebase, 1200);
  }
})();