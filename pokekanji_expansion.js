/* =========================================================================
   POKÉKANJI EXPANSIÓN v3:
   - Modo Conjuntos de Kanji / Jukugo (360 palabras en 18 niveles)
   - 14 Logros Hardcore / Endgame nuevos (Total: 32 Logros)
   - Tienda Endgame cara (12 Balls, 11 Temas, 8 Partículas + 6 Auras/Marcos)
   - 100% compatible con guardados anteriores (pokekanji_save_v1)
   ========================================================================= */
(function () {
  if (window.__POKEKANJI_V3_LOADED__) return;
  window.__POKEKANJI_V3_LOADED__ = true;

  /* -----------------------------------------------------------------------
     1. EXTRA CSS: MODE SWITCHER, NEW EXPENSIVE BALLS, THEMES & 5 AURAS
     ----------------------------------------------------------------------- */
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    /* Mode Switcher Bar */
    .mode-switcher {
      display: flex;
      gap: 8px;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      padding: 8px 12px;
    }
    .mode-btn {
      font-family: var(--font-pixel);
      font-size: 10px;
      padding: 9px 16px;
      border: 3px solid #111;
      border-radius: 5px;
      cursor: pointer;
      background: #232d4a;
      color: #b5c1e0;
      box-shadow: 0 4px 0 #111;
      transition: transform 0.08s, background 0.15s;
    }
    .mode-btn:hover { filter: brightness(1.1); }
    .mode-btn.active {
      background: linear-gradient(180deg, #ffd166, #f4a261);
      color: #161008;
      transform: translateY(-1px);
    }
    .mode-btn.active-compound {
      background: linear-gradient(180deg, #06d6a0, #118ab2);
      color: #041c1a;
      transform: translateY(-1px);
    }
    .kanji-breakdown {
      font-size: 18px;
      color: var(--accent-blue);
      background: rgba(12, 18, 34, 0.85);
      border: 2px dashed #4a5d8f;
      border-radius: 6px;
      padding: 6px 12px;
      width: 100%;
    }

    /* 4 NEW EXPENSIVE POKEBALLS */
    .ball-beast {
      background:
        linear-gradient(135deg, transparent 40%, #ffd166 40% 48%, transparent 48%),
        linear-gradient(45deg, transparent 40%, #ffd166 40% 48%, transparent 48%),
        linear-gradient(180deg, #1d4ed8 0% 46%, #111 46% 54%, #38bdf8 54% 100%);
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.85);
    }
    .ball-beast::after { background: #ffd166; }

    .ball-cherish {
      background: linear-gradient(180deg, #d90429 0% 44%, #111 44% 56%, #ef233c 56% 100%);
      box-shadow: 0 0 10px rgba(239, 35, 60, 0.9);
    }
    .ball-cherish::after { background: #ffb703; }

    .ball-gs {
      background: linear-gradient(180deg, #ffd166 0% 45%, #8a5a00 45% 55%, #e5e5e5 55% 100%);
      box-shadow: 0 0 12px rgba(255, 209, 102, 0.95);
    }
    .ball-gs::after { background: #fff3b0; border-color: #8a5a00; }

    .ball-astral {
      background: conic-gradient(from 0deg, #ffd166, #ffffff, #c77dff, #4cc9f0, #ffd166);
      box-shadow: 0 0 14px rgba(255, 224, 102, 1), 0 0 24px rgba(199, 125, 255, 0.7);
    }
    .ball-astral::after { background: #ffffff; border-color: #ffd166; }

    /* 4 NEW EXPENSIVE THEMES */
    body[data-theme="distortion"] {
      --bg-dark: #100817;
      --panel-top: #2c1438;
      --panel-bot: #1a0b24;
      --panel-inner: #0d0514;
      --border-cream: #ff4d6d;
      --border-gold: #ffba08;
      --accent-blue: #ff758f;
      --accent-green: #c77dff;
      --accent-yellow: #ffba08;
      --text-muted: #c9a7d9;
    }
    body[data-theme="terastal"] {
      --bg-dark: #071929;
      --panel-top: #10375c;
      --panel-bot: #0a233d;
      --panel-inner: #051321;
      --border-cream: #72efdd;
      --border-gold: #ff70a6;
      --accent-blue: #48bfe3;
      --accent-green: #72efdd;
      --accent-yellow: #ffea00;
      --text-muted: #98d8eb;
    }
    body[data-theme="champion"] {
      --bg-dark: #1c1506;
      --panel-top: #473610;
      --panel-bot: #2b2009;
      --panel-inner: #171104;
      --border-cream: #ffe066;
      --border-gold: #fff3b0;
      --accent-blue: #ffd166;
      --accent-green: #ffea00;
      --accent-yellow: #fff3b0;
      --text-muted: #e6cc80;
    }
    body[data-theme="eternatus"] {
      --bg-dark: #090612;
      --panel-top: #290d36;
      --panel-bot: #160721;
      --panel-inner: #08040f;
      --border-cream: #ff006e;
      --border-gold: #00f5d4;
      --accent-blue: #00f5d4;
      --accent-green: #ff006e;
      --accent-yellow: #ffbe0b;
      --text-muted: #d49be8;
    }

    /* 5 PRESTIGE AURAS & FRAMES */
    @keyframes auraPulse {
      0%, 100% { box-shadow: 0 0 14px var(--aura-c1), inset 0 0 10px var(--aura-c2); }
      50% { box-shadow: 0 0 28px var(--aura-c1), 0 0 42px var(--aura-c2), inset 0 0 16px var(--aura-c1); }
    }
    @keyframes rainbowBorder {
      0% { border-color: #ff595e; box-shadow: 0 0 20px #ff595e; }
      25% { border-color: #ffd166; box-shadow: 0 0 24px #ffd166; }
      50% { border-color: #06d6a0; box-shadow: 0 0 24px #06d6a0; }
      75% { border-color: #4cc9f0; box-shadow: 0 0 24px #4cc9f0; }
      100% { border-color: #c77dff; box-shadow: 0 0 20px #c77dff; }
    }

    [data-aura="electric"] {
      --aura-c1: rgba(255, 230, 0, 0.9);
      --aura-c2: rgba(76, 201, 240, 0.55);
      border-color: #ffe600 !important;
      animation: auraPulse 1.6s infinite;
    }
    [data-aura="sacredfire"] {
      --aura-c1: rgba(255, 94, 0, 0.95);
      --aura-c2: rgba(255, 209, 102, 0.65);
      border-color: #ff6b35 !important;
      animation: auraPulse 1.4s infinite;
    }
    [data-aura="teracrystal"] {
      border-width: 4px !important;
      animation: rainbowBorder 2.4s linear infinite;
    }
    [data-aura="celestial"] {
      --aura-c1: rgba(199, 125, 255, 0.95);
      --aura-c2: rgba(0, 245, 212, 0.65);
      border-color: #e0aaff !important;
      animation: auraPulse 1.8s infinite;
    }
    [data-aura="emperor"] {
      --aura-c1: rgba(255, 224, 102, 1);
      --aura-c2: rgba(255, 255, 255, 0.85);
      border-color: #fff3b0 !important;
      animation: auraPulse 1.2s infinite;
    }
  `;
  document.head.appendChild(styleEl);

  /* -----------------------------------------------------------------------
     2. 360 CURATED KANJI COMPOUNDS (JUKUGO) ACROSS 18 LEVELS (20 PER LEVEL)
        Prioritizing Pokémon NOT used in the 720 base Kanjis!
     ----------------------------------------------------------------------- */
  const COMPOUND_RAW = {
    // NIVEL 1 — Gen 1 Kanto (JLPT N5 Básico)
    1: [
      "11|Metapod|日本|にほん,にっぽん|japon",
      "15|Beedrill|先生|せんせい|profesor,maestro,doctor",
      "19|Rattata|学生|がくせい|estudiante,alumno",
      "23|Ekans|学校|がっこう|escuela,colegio",
      "29|Nidoran♀|今日|きょう|hoy",
      "32|Nidoran♂|明日|あした,みょうにち|manana",
      "43|Oddish|昨日|きのう|ayer",
      "48|Venonat|毎日|まいにち|todos los dias,cada dia",
      "50|Diglett|時間|じかん|tiempo,hora",
      "56|Mankey|友達|ともだち|amigo,amiga",
      "60|Poliwag|家族|かぞく|familia",
      "69|Bellsprout|天気|てんき|clima,tiempo",
      "72|Tentacool|元気|げんき|animado,saludable,energia,bien",
      "77|Ponyta|電車|でんしゃ|tren,tren electrico",
      "81|Magnemite|電話|でんわ|telefono",
      "83|Farfetch'd|名前|なまえ|nombre",
      "86|Seel|今年|ことし|este ano",
      "88|Grimer|来年|らいねん|el ano que viene,proximo ano",
      "90|Shellder|去年|きょねん|el ano pasado,ano pasado",
      "96|Drowzee|大人|おとな|adulto"
    ],
    // NIVEL 2 — Gen 2 Johto (JLPT N5 Completo)
    2: [
      "153|Bayleef|子供|こども|nino,ninos,hijo",
      "156|Quilava|外国|がいこく|extranjero,pais extranjero",
      "159|Croconaw|言葉|ことば|palabra,idioma,lenguaje",
      "165|Ledyba|日本語|にほんご|japones,idioma japones",
      "167|Spinarak|英語|えいご|ingles",
      "170|Chinchou|大学|だいがく|universidad",
      "177|Natu|会社|かいしゃ|empresa,compania",
      "187|Hoppip|仕事|しごと|trabajo,empleo",
      "191|Sunkern|病院|びょういん|hospital",
      "193|Yanma|銀行|ぎんこう|banco",
      "203|Girafarig|映画|えいが|pelicula,cine",
      "204|Pineco|音楽|おんがく|musica",
      "206|Dunsparce|写真|しゃしん|foto,fotografia",
      "207|Gligar|料理|りょうり|cocina,comida,plato",
      "209|Snubbull|食べ物|たべもの|comida,alimento",
      "211|Qwilfish|飲み物|のみもの|bebida",
      "213|Shuckle|買い物|かいもの|compras,ir de compras",
      "218|Slugma|勉強|べんきょう|estudio,estudiar",
      "222|Corsola|旅行|りょこう|viaje,viajar",
      "223|Remoraid|季節|きせつ|estacion,estacion del ano"
    ],
    // NIVEL 3 — Gen 3 Hoenn (JLPT N4 Inicial)
    3: [
      "265|Wurmple|図書館|としょかん|biblioteca",
      "273|Seedot|美術館|びじゅつかん|museo de arte,museo",
      "278|Wingull|体育館|たいいくかん|gimnasio",
      "283|Surskit|郵便局|ゆうびんきょく|oficina de correos,correos",
      "290|Nincada|警察|けいさつ|policia",
      "293|Whismur|空港|くうこう|aeropuerto",
      "296|Makuhita|飛行機|ひこうき|avion",
      "299|Nosepass|自転車|じてんしゃ|bicicleta,bici",
      "307|Meditite|地下鉄|ちかてつ|metro,subterraneo",
      "313|Volbeat|新幹線|しんかんせん|tren bala,shinkansen",
      "316|Gulpin|地図|ちず|mapa",
      "318|Carvanha|切符|きっぷ|billete,boleto,ticket",
      "320|Wailmer|荷物|にもつ|equipaje,paquete,carga",
      "322|Numel|財布|さいふ|cartera,billetera",
      "324|Torkoal|時計|とけい|reloj",
      "325|Spoink|眼鏡|めがね|gafas,lentes,anteojos",
      "327|Spinda|帽子|ぼうし|sombrero,gorra",
      "331|Cacnea|洋服|ようふく|ropa,ropa occidental",
      "335|Zangoose|教室|きょうしつ|aula,salon de clases",
      "336|Seviper|宿題|しゅくだい|deberes,tarea"
    ],
    // NIVEL 4 — Gen 4 Sinnoh (JLPT N4 Medio)
    4: [
      "401|Kricketot|試験|しけん|examen,prueba",
      "408|Cranidos|質問|しつもん|pregunta",
      "410|Shieldon|問題|もんだい|problema,pregunta",
      "412|Burmy|意味|いみ|significado,sentido",
      "415|Combee|説明|せつめい|explicacion",
      "424|Ambipom|約束|やくそく|promesa,cita",
      "431|Glameow|予定|よてい|plan,horario,agenda",
      "433|Chingling|準備|じゅんび|preparacion,preparar",
      "434|Stunky|練習|れんしゅう|practica,practicar,entrenar",
      "436|Bronzor|運動|うんどう|ejercicio,deporte,movimiento",
      "438|Bonsly|試合|しあい|partido,combate,competencia",
      "439|Mime Jr.|世界|せかい|mundo",
      "440|Happiny|社会|しゃかい|sociedad",
      "441|Chatot|文化|ぶんか|cultura",
      "442|Spiritomb|歴史|れきし|historia",
      "449|Hippopotas|自然|しぜん|naturaleza,natural",
      "451|Skorupi|動物|どうぶつ|animal",
      "455|Carnivine|植物|しょくぶつ|planta,vegetal",
      "456|Finneon|科学|かがく|ciencia",
      "458|Mantyke|数学|すうがく|matematicas"
    ],
    // NIVEL 5 — Gen 5 Teselia (JLPT N4 Completo)
    5: [
      "504|Patrat|医学|いがく|medicina",
      "511|Pansage|経済|けいざい|economia",
      "513|Pansear|政治|せいじ|politica",
      "515|Panpour|法律|ほうりつ|ley,derecho",
      "519|Pidove|新聞|しんぶん|periodico,diario",
      "522|Blitzle|雑誌|ざっし|revista",
      "532|Timburr|小説|しょうせつ|novela",
      "535|Tympole|漫画|まんが|manga,comic",
      "538|Throh|日記|にっき|diario",
      "539|Sawk|手紙|てがみ|carta",
      "550|Basculin|会話|かいわ|conversacion",
      "556|Maractus|挨拶|あいさつ|saludo",
      "557|Dwebble|紹介|しょうかい|presentacion,presentar",
      "561|Sigilyph|相談|そうだん|consulta,consejo",
      "562|Yamask|意見|いけん|opinion",
      "564|Tirtouga|理由|りゆう|razon,motivo",
      "566|Archen|原因|げんいん|causa",
      "568|Trubbish|結果|けっか|resultado",
      "574|Gothita|経験|けいけん|experiencia",
      "580|Ducklett|失敗|しっぱい|fracaso,fallo,error"
    ],
    // NIVEL 6 — Gen 6 Kalos (JLPT N3 Inicial)
    6: [
      "651|Quilladin|成功|せいこう|exito",
      "654|Braixen|努力|どりょく|esfuerzo",
      "657|Frogadier|希望|きぼう|esperanza,deseo",
      "659|Bunnelby|自由|じゆう|libertad,libre",
      "660|Diggersby|平和|へいわ|paz",
      "664|Scatterbug|安全|あんぜん|seguridad,seguro",
      "665|Spewpa|危険|きけん|peligro,peligroso",
      "668|Pyroar|注意|ちゅうい|atencion,cuidado,advertencia",
      "670|Floette|必要|ひつよう|necesario,necesidad",
      "671|Florges|大切|たいせつ|importante,valioso",
      "673|Gogoat|簡単|かんたん|facil,sencillo,simple",
      "675|Pangoro|複雑|ふくざつ|complejo,complicado",
      "676|Furfrou|特別|とくべつ|especial",
      "680|Doublade|普通|ふつう|normal,comun,ordinario",
      "682|Spritzee|有名|ゆうめい|famoso",
      "683|Aromatisse|人気|にんき|popular,popularidad",
      "685|Slurpuff|親切|しんせつ|amable,gentil",
      "687|Malamar|丁寧|ていねい|educado,cortes,cuidadoso",
      "688|Binacle|真面目|まじめ|serio,formal,diligente",
      "689|Barbaracle|正直|しょうじき|honesto,sincero"
    ],
    // NIVEL 7 — Gen 7 Alola (JLPT N3 Medio)
    7: [
      "723|Dartrix|感情|かんじょう|emocion,sentimiento",
      "726|Torracat|気持ち|きもち|sentimiento,sensacion,animo",
      "729|Brionne|記憶|きおく|memoria,recuerdo",
      "733|Toucannon|想像|そうぞう|imaginacion",
      "734|Yungoos|性格|せいかく|personalidad,caracter",
      "739|Crabrawler|習慣|しゅうかん|habito,costumbre",
      "741|Oricorio|関係|かんけい|relacion",
      "748|Toxapex|連絡|れんらく|contacto,comunicacion",
      "750|Mudsdale|協力|きょうりょく|cooperacion,colaboracion",
      "751|Dewpider|応援|おうえん|apoyo,animar",
      "754|Lurantis|感謝|かんしゃ|gratitud,agradecimiento",
      "756|Shiinotic|感動|かんどう|emocion,conmoverse",
      "758|Salazzle|心配|しんぱい|preocupacion",
      "760|Bewear|安心|あんしん|alivio,tranquilidad",
      "765|Oranguru|自信|じしん|confianza,seguridad en uno mismo",
      "766|Passimian|興味|きょうみ|interes",
      "770|Palossand|趣味|しゅみ|aficion,pasatiempo,hobby",
      "772|Type: Null|目的|もくてき|proposito,objetivo,meta",
      "773|Silvally|目標|もくひょう|meta,objetivo",
      "774|Minior|将来|しょうらい|futuro"
    ],
    // NIVEL 8 — Gen 8 Galar (JLPT N3 Completo)
    8: [
      "811|Thwackey|現在|げんざい|presente,actualidad,actual",
      "814|Raboot|過去|かこ|pasado",
      "817|Drizzile|未来|みらい|futuro",
      "819|Skwovet|情報|じょうほう|informacion",
      "824|Blipbug|技術|ぎじゅつ|tecnologia,tecnica",
      "826|Orbeetle|研究|けんきゅう|investigacion",
      "828|Thievul|発見|はっけん|descubrimiento",
      "829|Gossifleur|発明|はつめい|invencion,invento",
      "833|Chewtle|開発|かいはつ|desarrollo",
      "834|Drednaw|環境|かんきょう|medio ambiente,entorno",
      "837|Rolycoly|資源|しげん|recursos",
      "839|Coalossal|温度|おんど|temperatura",
      "841|Flapple|地震|じしん|terremoto,sismo",
      "842|Appletun|台風|たいふう|tifon",
      "843|Silicobra|災害|さいがい|desastre,catastrofe",
      "845|Cramorant|事故|じこ|accidente",
      "846|Arrokuda|事件|じけん|incidente,caso,suceso",
      "851|Centiskorch|解決|かいけつ|solucion,resolver",
      "852|Clobbopus|変化|へんか|cambio,transformacion",
      "853|Grapploct|成長|せいちょう|crecimiento,crecer"
    ],
    // NIVEL 9 — Gen 9 Paldea (JLPT N2 Inicial)
    9: [
      "907|Floragato|影響|えいきょう|influencia,impacto",
      "910|Crocalor|効果|こうか|efecto,eficacia",
      "913|Quaxwell|評価|ひょうか|evaluacion,valoracion",
      "917|Tarountula|判断|はんだん|juicio,decision",
      "919|Nymble|選択|せんたく|eleccion,seleccion",
      "920|Lokix|決定|けってい|decision,determinacion",
      "923|Pawmot|実行|じっこう|ejecucion,poner en practica",
      "925|Maushold|達成|たっせい|logro,alcanzar",
      "927|Dachsbun|責任|せきにん|responsabilidad",
      "930|Arboliva|義務|ぎむ|deber,obligacion",
      "931|Squawkabilly|権利|けんり|derecho",
      "934|Garganacl|規則|きそく|regla,norma",
      "939|Bellibolt|制度|せいど|sistema,institucion",
      "941|Kilowattrel|組織|そしき|organizacion,estructura",
      "942|Maschiff|活動|かつどう|actividad",
      "944|Shroodle|計画|けいかく|plan,proyecto",
      "945|Grafaiai|管理|かんり|gestion,administracion,control",
      "948|Toedscool|生産|せいさん|produccion",
      "950|Klawf|消費|しょうひ|consumo",
      "951|Capsakid|貿易|ぼうえき|comercio exterior,comercio"
    ],
    // NIVEL 10 — Gen 1 Shiny ★ Kanto (JLPT N2 Medio)
    10: [
      "100|Voltorb|電気|でんき|electricidad,luz",
      "109|Koffing|空気|くうき|aire,atmosfera",
      "111|Rhyhorn|地面|じめん|suelo,tierra,superficie",
      "113|Chansey|健康|けんこう|salud,saludable",
      "116|Horsea|海底|かいてい|fondo del mar,fondo marino",
      "120|Staryu|星空|ほしぞら|cielo estrellado",
      "123|Scyther|勝負|しょうぶ|duelo,combate,victoria o derrota",
      "132|Ditto|変身|へんしん|transformacion,transformarse",
      "137|Porygon|人工|じんこう|artificial",
      "138|Omanyte|化石|かせき|fosil",
      "144|Articuno|氷河|ひょうが|glaciar",
      "145|Zapdos|落雷|らくらい|rayo,caida de rayo",
      "146|Moltres|火炎|かえん|llamas,fuego",
      "150|Mewtwo|超能力|ちょうのうりょく|poder psiquico,telequinesis",
      "151|Mew|遺伝子|いでんし|gen,genetica",
      "11|Metapod|進化|しんか|evolucion",
      "15|Beedrill|毒針|どくばり|aguijon venenoso",
      "43|Oddish|太陽|たいよう|sol",
      "77|Ponyta|速度|そくど|velocidad",
      "81|Magnemite|磁力|じりょく|magnetismo,fuerza magnetica"
    ],
    // NIVEL 11 — Gen 2 Shiny ★ Johto (JLPT N2 Medio)
    11: [
      "226|Mantine|大洋|たいよう|oceano",
      "231|Phanpy|草原|そうげん|pradera,llanura",
      "234|Stantler|森林|しんりん|bosque,selva",
      "235|Smeargle|芸術|げいじゅつ|arte,bellas artes",
      "238|Smoochum|吹雪|ふぶき|ventisca,tormenta de nieve",
      "239|Elekid|発電|はつでん|generacion de electricidad",
      "240|Magby|火山|かざん|volcan",
      "241|Miltank|牧場|ぼくじょう|granja,rancho",
      "243|Raikou|稲妻|いなずま|relampago,rayo",
      "244|Entei|噴火|ふんか|erupcion",
      "245|Suicune|北風|きたかぜ|viento del norte",
      "153|Bayleef|芳香|ほうこう|aroma,fragancia",
      "156|Quilava|炎上|えんじょう|en llamas,incendio",
      "159|Croconaw|激流|げきりゅう|torrente,corriente fuerte",
      "177|Natu|予言|よげん|profecia,prediccion",
      "193|Yanma|視界|しかい|campo de vision,visibilidad",
      "203|Girafarig|双子|ふたご|gemelos",
      "207|Gligar|滑空|かっくう|planear,vuelo planeado",
      "213|Shuckle|防御|ぼうぎょ|defensa",
      "222|Corsola|珊瑚|さんご|coral"
    ],
    // NIVEL 12 — Gen 3 Shiny ★ Hoenn (JLPT N2 Completo)
    12: [
      "337|Lunatone|満月|まんげつ|luna llena",
      "338|Solrock|日食|にっしょく|eclipse solar",
      "339|Barboach|泥水|どろみず|agua lodosa,barro",
      "341|Corphish|海岸|かいがん|costa,litoral",
      "343|Baltoy|遺跡|いせき|ruinas",
      "345|Lileep|古代|こだい|antiguedad,antiguo",
      "347|Anorith|甲冑|かっちゅう|armadura",
      "351|Castform|気象|きしょう|meteorologia,clima",
      "352|Kecleon|透明|とうめい|transparente,invisible",
      "357|Tropius|熱帯|ねったい|tropico,tropical",
      "358|Chimecho|風鈴|ふうりん|campanilla de viento",
      "361|Snorunt|雪山|ゆきやま|montana nevada",
      "366|Clamperl|真珠|しんじゅ|perla",
      "369|Relicanth|深海|しんかい|mar profundo,abismo marino",
      "370|Luvdisc|愛情|あいじょう|amor,afecto,carino",
      "377|Regirock|岩石|がんせき|roca,piedra",
      "378|Regice|絶対零度|ぜったいれいど|cero absoluto",
      "379|Registeel|鋼鉄|こうてつ|acero",
      "380|Latias|音速|おんそく|velocidad del sonido",
      "385|Jirachi|流星|りゅうせい|estrella fugaz,meteoro"
    ],
    // NIVEL 13 — Gen 4 Shiny ★ Sinnoh (JLPT N1 Inicial)
    13: [
      "459|Snover|樹氷|じゅひょう|escarcha,hielo en arboles",
      "462|Magnezone|電磁波|でんじは|onda electromagnetica",
      "464|Rhyperior|破壊|はかい|destruccion",
      "466|Electivire|高圧|こうあつ|alto voltaje,alta presion",
      "467|Magmortar|溶岩|ようがん|lava,magma",
      "469|Yanmega|衝撃|しょうげき|impacto,choque",
      "472|Gliscor|暗闇|くらやみ|oscuridad,tinieblas",
      "473|Mamoswine|氷河期|ひょうがき|edad de hielo,era glacial",
      "474|Porygon-Z|異常|いじょう|anomalia,anormal",
      "476|Probopass|方位|ほうい|direccion,orientacion,rumbo",
      "477|Dusknoir|霊界|れいかい|mundo espiritual,mas alla",
      "480|Uxie|知識|ちしき|conocimiento,sabiduria",
      "481|Mesprit|喜怒哀楽|きどあいらく|emociones humanas,alegria y tristeza",
      "482|Azelf|意志|いし|voluntad,determinacion",
      "485|Heatran|地殻|ちかく|corteza terrestre",
      "486|Regigigas|大陸|たいりく|continente",
      "488|Cresselia|三日月|みかづき|luna creciente",
      "489|Phione|海流|かいりゅう|corriente marina",
      "490|Manaphy|奇跡|きせき|milagro",
      "442|Spiritomb|封印|ふういん|sello,sellado"
    ],
    // NIVEL 14 — Gen 5 Shiny ★ Teselia (JLPT N1 Medio)
    14: [
      "582|Vanillite|結晶|けっしょう|cristal,cristalizacion",
      "588|Karrablast|騎士|きし|caballero",
      "590|Foongus|擬態|ぎたい|camuflaje,mimetismo",
      "592|Frillish|幽霊|ゆうれい|fantasma,espectro",
      "594|Alomomola|治癒|ちゆ|curacion,sanacion",
      "597|Ferroseed|鉄壁|てっぺき|muralla de hierro,invulnerable",
      "599|Klink|歯車|はぐるま|engranaje",
      "602|Tynamo|電流|でんりゅう|corriente electrica",
      "605|Elgyem|宇宙|うちゅう|universo,espacio",
      "615|Cryogonal|零下|れいか|bajo cero",
      "616|Shelmet|脱皮|だっぴ|muda de piel,despojarse",
      "618|Stunfisk|罠師|わなし|trampero",
      "619|Mienfoo|武道|ぶどう|artes marciales",
      "621|Druddigon|洞窟|どうくつ|cueva,caverna",
      "622|Golett|巨人|きょじん|gigante,coloso",
      "626|Bouffalant|突進|とっしん|embestida,carga",
      "627|Rufflet|勇敢|ゆうかん|valiente,coraje",
      "638|Cobalion|正義|せいぎ|justicia",
      "644|Zekrom|理想|りそう|ideal",
      "648|Meloetta|旋律|せんりつ|melodia"
    ],
    // NIVEL 15 — Gen 6 Shiny ★ Kalos (JLPT N1 Medio)
    15: [
      "690|Skrelp|海藻|かいそう|alga,algas marinas",
      "691|Dragalge|猛毒|もうどく|veneno mortal",
      "692|Clauncher|水圧|すいあつ|presion de agua",
      "693|Clawitzer|波動|はどう|onda,aura,pulsacion",
      "695|Heliolisk|日光|にっこう|luz solar,luz del sol",
      "697|Tyrantrum|暴君|ぼうくん|tirano",
      "699|Aurorus|極光|きょっこう|aurora polar,aurora",
      "705|Sliggoo|粘液|ねんえき|mucosidad,baba",
      "709|Trevenant|呪縛|じゅばく|maldicion,hechizo",
      "711|Gourgeist|収穫|しゅうかく|cosecha",
      "713|Avalugg|氷山|ひょうざん|iceberg",
      "668|Pyroar|威厳|いげん|dignidad,majestuosidad",
      "671|Florges|花園|はなぞの|jardin de flores",
      "675|Pangoro|義理|ぎり|deber,honor,lealtad",
      "680|Doublade|二刀流|にとうりゅう|doble espada",
      "687|Malamar|催眠|さいみん|hipnosis",
      "689|Barbaracle|団結|だんけつ|unidad,solidaridad",
      "654|Braixen|魔法|まほう|magia",
      "657|Frogadier|忍術|にんじゅつ|ninjutsu,arte ninja",
      "665|Spewpa|繭玉|まゆだま|capullo"
    ],
    // NIVEL 16 — Gen 7 Shiny ★ Alola (JLPT N1 Avanzado)
    16: [
      "776|Turtonator|爆発|ばくはつ|explosion",
      "779|Bruxish|念力|ねんりき|telequinesis,poder mental",
      "780|Drampa|長老|ちょうろう|anciano,sabio",
      "781|Dhelmise|幽霊船|ゆうれいせん|barco fantasma",
      "786|Tapu Lele|守護|しゅご|proteccion,guardian",
      "787|Tapu Bulu|豊穣|ほうじょう|fertilidad,abundancia",
      "788|Tapu Fini|浄化|じょうか|purificacion",
      "793|Nihilego|寄生|きせい|parasito,parasitismo",
      "794|Buzzwole|筋肉|きんにく|musculo,musculos",
      "795|Pheromosa|閃光|せんこう|destello,relampago",
      "796|Xurkitree|送電|そうでん|transmision electrica",
      "797|Celesteela|衛星|えいせい|satelite",
      "798|Kartana|居合|いあい|desenvaine rapido,iaido",
      "799|Guzzlord|暴食|ぼうしょく|gula,voracidad",
      "801|Magearna|魂魄|こんぱく|alma,espiritu",
      "803|Poipole|異次元|いじげん|otra dimension",
      "804|Naganadel|神経|しんけい|nervio,sistema nervioso",
      "805|Stakataka|要塞|ようさい|fortaleza,bunker",
      "806|Blacephalon|花火|はなび|fuegos artificiales",
      "809|Melmetal|錬金術|れんきんじゅつ|alquimia"
    ],
    // NIVEL 17 — Gen 8 Shiny ★ Galar (JLPT N1 Avanzado)
    17: [
      "855|Polteageist|骨董品|こっとうひん|antiguedad,reliquia",
      "862|Obstagoon|挑発|ちょうはつ|provocacion",
      "863|Perrserker|野蛮|やばん|barbaro,salvaje",
      "864|Cursola|怨念|おんねん|rencor,maldicion",
      "866|Mr. Rime|喜劇|きげき|comedia",
      "867|Runerigus|壁画|へきが|mural,pintura rupestre",
      "871|Pincurchin|放電|ほうでん|descarga electrica",
      "874|Stonjourner|巨石|きょせき|megalito,gran roca",
      "876|Indeedee|奉仕|ほうし|servicio,devocion",
      "878|Cufant|鉱石|こうせき|mineral",
      "879|Copperajah|重機|じゅうき|maquinaria pesada",
      "880|Dracozolt|合成|ごうせい|sintesis,combinacion",
      "881|Arctozolt|凍傷|とうしょう|congelacion",
      "882|Dracovish|絶滅|ぜつめつ|extincion",
      "883|Arctovish|氷点下|ひょうてんか|bajo cero",
      "892|Urshifu|奥義|おうぎ|tecnica secreta,arte suprema",
      "893|Zarude|密林|みつりん|jungla,selva densa",
      "895|Regidrago|龍脈|りゅうみゃく|linea de dragon,energia",
      "896|Glastrier|白馬|はくば|caballo blanco",
      "898|Calyrex|豊作|ほうさく|buena cosecha,abundancia"
    ],
    // NIVEL 18 — Gen 9 Shiny ★ Paldea (Maestro N1 & Yojijukugo!)
    18: [
      "952|Scovillain|激辛|げきから|muy picante,extremo picante",
      "953|Rellor|試行錯誤|しこうさくご|ensayo y error",
      "955|Flittle|電光石火|でんこうせっか|velocidad del rayo,en un abrir y cerrar de ojos",
      "956|Espathra|一期一会|いちごいちえ|encuentro unico en la vida",
      "960|Wiglett|弱肉強食|じゃくにくきょうしょく|ley del mas fuerte",
      "962|Bombirdier|危機一髪|ききいっぱつ|por los pelos,peligro inminente",
      "968|Orthworm|起死回生|きしかいせい|revivir,remontada milagrosa",
      "970|Glimmora|森羅万象|しんらばんしょう|todo en el universo,toda la creacion",
      "972|Houndstone|以心伝心|いしんでんしん|telepatia,entendimiento mutuo",
      "973|Flamigo|一心同体|いっしんどうたい|un cuerpo y una mente",
      "975|Cetitan|天変地異|てんぺんちい|cataclismo,desastre natural",
      "976|Veluza|一刀両断|いっとうりょうだん|cortar de un tajo,decision firme",
      "978|Tatsugiri|臨機応変|りんきおうへん|adaptarse a las circunstancias,improvisar",
      "981|Farigiraf|温故知新|おんこちしん|aprender del pasado",
      "982|Dudunsparce|大器晩成|たいきばんせい|el gran talento madura tarde",
      "984|Great Tusk|古今東西|ここんとうざい|en todo tiempo y lugar",
      "987|Flutter Mane|花鳥風月|かちょうふうげつ|belleza de la naturaleza",
      "1002|Chien-Pao|百戦錬磨|ひゃくせんれんま|veterano de cien batallas",
      "1005|Roaring Moon|破天荒|はてんこう|sin precedentes,audaz",
      "1025|Pecharunt|因果応報|いんがおうほう|karma,causa y efecto"
    ]
  };

  let COMPOUND_DB = [];
  let COMPOUND_LEVEL_MAP = {};
  for (let lv = 1; lv <= 18; lv++) {
    COMPOUND_LEVEL_MAP[lv] = [];
    const meta = LEVEL_META[lv - 1];
    (COMPOUND_RAW[lv] || []).forEach(str => {
      const [dexStr, poke, word, rStr, esStr] = str.split("|");
      const entry = {
        uid: `W${lv}_${dexStr}_${word}`,
        isCompound: true,
        level: lv,
        shiny: meta.shiny,
        dex: parseInt(dexStr, 10),
        poke: poke.trim(),
        kanji: word.trim(),
        readings: rStr.split(",").map(s => s.trim()).filter(Boolean),
        meanings: esStr.split(",").map(s => s.trim()).filter(Boolean),
        extraMeanings: []
      };
      COMPOUND_DB.push(entry);
      COMPOUND_LEVEL_MAP[lv].push(entry);
    });
  }

  /* -----------------------------------------------------------------------
     3. ENSURE NEW v3 SAVE FIELDS (100% BACKWARD COMPATIBLE!)
     ----------------------------------------------------------------------- */
  function ensureV3Save() {
    if (!SAVE.gameMode) SAVE.gameMode = "kanji"; // "kanji" | "compound"
    if (!SAVE.currentCompoundLevel) SAVE.currentCompoundLevel = 1;
    if (!SAVE.stats) SAVE.stats = {};
    if (typeof SAVE.stats.compoundHits !== "number") SAVE.stats.compoundHits = 0;
    if (typeof SAVE.stats.totalCoinsEarned !== "number") SAVE.stats.totalCoinsEarned = SAVE.coins || 0;
    if (!SAVE.owned) SAVE.owned = { balls: ["poke"], themes: ["explorer"], particles: ["stars"] };
    if (!Array.isArray(SAVE.owned.auras)) SAVE.owned.auras = ["none"];
    if (!SAVE.owned.auras.includes("none")) SAVE.owned.auras.unshift("none");
    if (!SAVE.equipped) SAVE.equipped = {};
    if (!SAVE.equipped.aura) SAVE.equipped.aura = "none";
  }
  ensureV3Save();

  const _origLoadSave = loadSave;
  loadSave = function () {
    const s = _origLoadSave();
    SAVE = s;
    ensureV3Save();
    return SAVE;
  };
  const _origDefaultSave = defaultSave;
  defaultSave = function () {
    const s = _origDefaultSave();
    s.gameMode = "kanji";
    s.currentCompoundLevel = 1;
    s.stats.compoundHits = 0;
    s.stats.totalCoinsEarned = 0;
    s.owned.auras = ["none"];
    s.equipped.aura = "none";
    return s;
  };

  /* -----------------------------------------------------------------------
     4. EXPANDED COSMETICS SHOP (EXPENSIVE ENDGAME ITEMS + 5TH TAB: AURAS)
     ----------------------------------------------------------------------- */
  COSMETICS.balls.push(
    { id: "beast",   name: "Ente Ball",        price: 2500,  cls: "ball-beast",   desc: "Ultraente dimensional azul y oro." },
    { id: "cherish", name: "Gloria Ball",      price: 4500,  cls: "ball-cherish", desc: "Rojo carmesí de evento mítico." },
    { id: "gs",      name: "GS Ball Dorada",   price: 8000,  cls: "ball-gs",      desc: "Misteriosa reliquia dorada de Johto." },
    { id: "astral",  name: "Ball Astral Arceus",price: 15000, cls: "ball-astral",  desc: "Forjada con luz prismática divina." }
  );

  COSMETICS.themes.push(
    { id: "distortion", name: "Mundo Distorsión",   price: 2500,  colors: ["#100817","#2c1438","#ff4d6d","#ffba08"], desc: "Dimensión inversa de Giratina." },
    { id: "terastal",   name: "Área Cero Cristal",  price: 5000,  colors: ["#071929","#10375c","#72efdd","#ff70a6"], desc: "Cristales teracristal de Paldea." },
    { id: "champion",   name: "Oro Puro Campeón",   price: 10000, colors: ["#1c1506","#473610","#ffd166","#fff3b0"], desc: "Lujo imperial de Alto Mando." },
    { id: "eternatus",  name: "Cosmos Eternatus",   price: 20000, colors: ["#090612","#290d36","#ff006e","#00f5d4"], desc: "Energía Dinamax infinita." }
  );

  COSMETICS.particles.push(
    { id: "teraburst", name: "Estallido Cristal", price: 2500,  icon: "💎", desc: "Fragmentos teracristal brillantes." },
    { id: "supernova", name: "Supernova Cósmica", price: 6000,  icon: "🌌", desc: "Explosión estelar galáctica." },
    { id: "goldrain",  name: "Lluvia de Oro",     price: 12000, icon: "🪙", desc: "Cascada de monedas y coronas." }
  );

  COSMETICS.auras = [
    { id: "none",        name: "Sin Aura",             price: 0,     icon: "⬜", desc: "Marco clásico limpio." },
    { id: "electric",    name: "Aura Eléctrica",       price: 1500,  icon: "⚡", desc: "Borde chispeante amarillo y cian." },
    { id: "sacredfire",  name: "Fuego Sagrado Ho-Oh",  price: 3500,  icon: "🔥", desc: "Resplandor ardiente legendario." },
    { id: "teracrystal", name: "Prisma Teracristal",   price: 7000,  icon: "💎", desc: "Marco arcoíris cristalino animado." },
    { id: "celestial",   name: "Halo Shiny Celestial", price: 14000, icon: "✨", desc: "Aura cósmica púrpura y turquesa." },
    { id: "emperor",     name: "Corona Emperador Jōyō",price: 25000, icon: "👑", desc: "El aura dorada más prestigiosa." }
  ];

  /* -----------------------------------------------------------------------
     5. 14 NEW HARDCORE & COMPOUND ACHIEVEMENTS (TOTAL: 32 ACHIEVEMENTS!)
     ----------------------------------------------------------------------- */
  function countCompoundCaptured(shinyOnly = false) {
    return COMPOUND_DB.filter(e => (!shinyOnly || e.shiny) && isCaptured(e.uid)).length;
  }
  function hasAnyCompletedLevel() {
    for (let lv = 1; lv <= 18; lv++) {
      const kList = LEVEL_MAP[lv] || [];
      if (kList.length > 0 && kList.every(e => isCaptured(e.uid))) return true;
      const cList = COMPOUND_LEVEL_MAP[lv] || [];
      if (cList.length > 0 && cList.every(e => isCaptured(e.uid))) return true;
    }
    return false;
  }

  countExtraCosmetics = function () {
    return (SAVE.owned.balls.length - 1) +
           (SAVE.owned.themes.length - 1) +
           (SAVE.owned.particles.length - 1) +
           ((SAVE.owned.auras ? SAVE.owned.auras.length : 1) - 1);
  };

  ACHIEVEMENTS.push(
    { id: "comp_1",      icon: "🈯", name: "Primera Palabra",     desc: "Acierta tu primer Conjunto de Kanji (Jukugo).",      coins: 100,  reward: null, check: s => (s.stats.compoundHits || 0) >= 1 },
    { id: "comp_cap_10", icon: "📘", name: "Lector de Jukugo",    desc: "Captura 10 Conjuntos de Kanji (5/5).",               coins: 250,  reward: null, check: () => countCompoundCaptured() >= 10 },
    { id: "comp_cap_50", icon: "📚", name: "Erudito del Léxico",  desc: "Captura 50 Conjuntos de Kanji (5/5).",               coins: 600,  reward: { cat: "auras", id: "electric", label: "Aura Eléctrica" }, check: () => countCompoundCaptured() >= 50 },
    { id: "comp_cap_150",icon: "🎓", name: "Sabio del Vocabulario",desc:"Captura 150 Conjuntos de Kanji (5/5).",              coins: 1500, reward: null, check: () => countCompoundCaptured() >= 150 },
    { id: "comp_cap_300",icon: "🏯", name: "Emperador Jukugo",    desc: "Captura 300 Conjuntos de Kanji (5/5).",              coins: 4000, reward: { cat: "balls", id: "gs", label: "GS Ball Dorada" }, check: () => countCompoundCaptured() >= 300 },
    { id: "streak_50",   icon: "☄️", name: "Tormenta de 50",      desc: "Alcanza una racha de 50 aciertos seguidos.",         coins: 1000, reward: null, check: s => s.bestStreak >= 50 },
    { id: "streak_100",  icon: "🔱", name: "Dios del Combo",      desc: "Alcanza una racha de 100 aciertos sin fallar.",      coins: 3000, reward: { cat: "auras", id: "sacredfire", label: "Aura Fuego Sagrado" }, check: s => s.bestStreak >= 100 },
    { id: "crit_100",    icon: "⚡", name: "Velocidad Sónica",    desc: "Consigue 100 Golpes Críticos (<3.5s).",              coins: 800,  reward: null, check: s => s.stats.crits >= 100 },
    { id: "crit_500",    icon: "🌩️", name: "Relámpago Divino",    desc: "Consigue 500 Golpes Críticos (<3.5s).",              coins: 3500, reward: { cat: "particles", id: "supernova", label: "Supernova Cósmica" }, check: s => s.stats.crits >= 500 },
    { id: "no_furi_30",  icon: "👁️", name: "Lectura Pura",        desc: "Acierta 30 seguidos con Furigana OFF.",              coins: 1200, reward: null, check: s => s.stats.bestNoFuriStreak >= 30 },
    { id: "jp_mode_100", icon: "🗾", name: "Nativo Digital",      desc: "Acierta 100 veces en Modo Japonés (日本語).",        coins: 1200, reward: null, check: s => s.stats.jpHits >= 100 },
    { id: "shiny_100",   icon: "💫", name: "Constelación Shiny",  desc: "Captura 100 Pokémon Shiny (Kanjis o Conjuntos).",    coins: 3500, reward: { cat: "themes", id: "terastal", label: "Tema Área Cero" }, check: () => (countCaptured(true) + countCompoundCaptured(true)) >= 100 },
    { id: "coins_10000", icon: "💰", name: "Millonario Poké",     desc: "Acumula 10.000 Poké-Monedas ganadas en total.",      coins: 1500, reward: null, check: s => (s.stats.totalCoinsEarned || 0) >= 10000 },
    { id: "level_100",   icon: "🏆", name: "Campeón de Región",   desc: "Completa al 100% cualquier Nivel (Kanjis o Conjuntos).", coins: 2000, reward: { cat: "balls", id: "cherish", label: "Gloria Ball" }, check: () => hasAnyCompletedLevel() }
  );

  // Update Top Bar Achievements Button to show /32
  const achBtn = document.querySelector("button[onclick='openAchievementsModal()']");
  if (achBtn) achBtn.innerHTML = `🏆 <span id="statAchCount">${Object.keys(SAVE.achievements).length}</span>/${ACHIEVEMENTS.length}`;

  /* -----------------------------------------------------------------------
     6. INJECT MODE SWITCHER BAR & 5TH SHOP TAB INTO DOM
     ----------------------------------------------------------------------- */
  const levelStrip = document.getElementById("levelStrip");
  if (levelStrip && !document.getElementById("modeSwitcherBar")) {
    const bar = document.createElement("section");
    bar.id = "modeSwitcherBar";
    bar.className = "pmd-box mode-switcher";
    bar.innerHTML = `
      <button class="mode-btn" id="btnModeKanji" onclick="switchGameMode('kanji')">🈳 KANJIS INDIVIDUALES</button>
      <button class="mode-btn" id="btnModeCompound" onclick="switchGameMode('compound')">🈯 CONJUNTOS DE KANJI (360)</button>
    `;
    levelStrip.parentNode.insertBefore(bar, levelStrip);
  }

  // Inject 5th Shop Tab: Auras
  const shopTabs = document.querySelector("#shopModal .levels-tabs");
  if (shopTabs && !document.getElementById("shopTabAuras")) {
    const b = document.createElement("button");
    b.className = "btn btn-primary";
    b.id = "shopTabAuras";
    b.textContent = `👑 AURAS (${COSMETICS.auras.length})`;
    b.onclick = () => renderShopTab("auras");
    shopTabs.appendChild(b);

    // Update counts on existing shop tab buttons
    const tb = document.getElementById("shopTabBalls");
    const tt = document.getElementById("shopTabThemes");
    const tp = document.getElementById("shopTabParticles");
    if (tb) tb.textContent = `🔴 BALLS (${COSMETICS.balls.length})`;
    if (tt) tt.textContent = `🖼️ TEMAS (${COSMETICS.themes.length})`;
    if (tp) tp.textContent = `✨ PARTÍCULAS (${COSMETICS.particles.length})`;
  }

  /* -----------------------------------------------------------------------
     7. HELPER: KANJI-BY-KANJI BREAKDOWN FOR COMPOUNDS
     ----------------------------------------------------------------------- */
  function getCompoundBreakdown(word) {
    const chars = Array.from(word);
    if (chars.length <= 1) return "";
    const parts = chars.map(ch => {
      const found = KANJI_DB.find(e => e.kanji === ch);
      return found ? `<strong>${ch}</strong> (${found.meanings[0]})` : `<strong>${ch}</strong>`;
    });
    return `🧩 Desglose: ${parts.join(" + ")}`;
  }

  function activeLevelId() {
    return SAVE.gameMode === "compound" ? SAVE.currentCompoundLevel : SAVE.currentLevel;
  }

  function setActiveLevelId(lv) {
    if (SAVE.gameMode === "compound") SAVE.currentCompoundLevel = lv;
    else SAVE.currentLevel = lv;
  }

  function activeDB() {
    return SAVE.gameMode === "compound" ? COMPOUND_DB : KANJI_DB;
  }

  function activeLevelMap() {
    return SAVE.gameMode === "compound" ? COMPOUND_LEVEL_MAP : LEVEL_MAP;
  }

  window.switchGameMode = function (mode) {
    if (SAVE.gameMode === mode) return;
    SAVE.gameMode = mode;
    persistSave();
    SFX.discover();
    // Sync SAVE.currentLevel briefly for background biome if needed, keeping both stored
    startEncounter();
  };

  /* -----------------------------------------------------------------------
     8. ENHANCE CORE GAME FUNCTIONS FOR COMPOUND MODE + AURAS + NEW PARTICLES
     ----------------------------------------------------------------------- */
  // Make background draw use active mode's level biome!
  const _origDrawBackground = drawBackground;
  drawBackground = function (time) {
    const savedLv = SAVE.currentLevel;
    SAVE.currentLevel = activeLevelId();
    _origDrawBackground(time);
    SAVE.currentLevel = savedLv;
  };

  getLevelPoolInfo = function (levelId) {
    const entries = activeLevelMap()[levelId] || [];
    const seen = entries.filter(e => getProg(e.uid).seen);
    const captured = entries.filter(e => isCaptured(e.uid));
    const activeUncaptured = seen.filter(e => !isCaptured(e.uid));
    const unseen = entries.filter(e => !getProg(e.uid).seen);
    return { entries, seen, captured, activeUncaptured, unseen };
  };

  pickNextEntry = function (forceDiscover = false) {
    const info = getLevelPoolInfo(activeLevelId());
    if (!info.entries.length) return null;

    // 1. Mantener un lote activo de 4 a 7 Kanjis/Conjuntos nuevos
    if (info.unseen.length > 0) {
      if (forceDiscover || info.seen.length === 0 || info.activeUncaptured.length < 4) {
        return info.unseen[0];
      }
      if (info.activeUncaptured.length < 7 && Math.random() < 0.25) {
        return info.unseen[0];
      }
    }

    const pickWeighted = (items, weightFn) => {
      const scored = items.map((e, idx) => ({ e, w: Math.max(1, weightFn(e, idx, items.length)) }));
      const total = scored.reduce((s, x) => s + x.w, 0);
      let r = Math.random() * total;
      for (const x of scored) {
        r -= x.w;
        if (r <= 0) return x.e;
      }
      return scored[scored.length - 1].e;
    };

    const active = info.activeUncaptured.filter(e => e.uid !== lastEntryUid);
    const captured = info.captured.filter(e => e.uid !== lastEntryUid);

    // 2. Balance 50% nuevos / 50% viejos (sube suave en los primeros 5 capturados)
    const reviewChance = Math.min(0.50, captured.length * 0.10);
    const doReview = captured.length > 0 && (active.length === 0 || Math.random() < reviewChance);

    // 50% Kanjis/Conjuntos en progreso (priorizando suavemente los últimos aprendidos)
    if (!doReview && active.length > 0) {
      return pickWeighted(active, (e, idx, len) => {
        const p = getProg(e.uid);
        const recency = idx >= len - 4 ? 4 : 2;
        return recency + (7 - p.count);
      });
    }

    // 50% Kanjis/Conjuntos viejos capturados (mezcla recientes + aleatorios del nivel)
    if (captured.length > 0) {
      if (Math.random() < 0.5) {
        const recentCap = captured.slice(-15);
        return recentCap[Math.floor(Math.random() * recentCap.length)];
      }
      return captured[Math.floor(Math.random() * captured.length)];
    }

    return info.activeUncaptured[0] || info.seen[0];
  };

  const _origStartEncounter = startEncounter;
  startEncounter = function (specificEntry = null, forceDiscover = false) {
    const savedLv = SAVE.currentLevel;
    SAVE.currentLevel = activeLevelId();
    _origStartEncounter(specificEntry, forceDiscover);
    SAVE.currentLevel = savedLv;

    // Dynamic responsive font size for 1..4+ kanji compounds
    if (currentEntry) {
      const len = Array.from(currentEntry.kanji).length;
      const charEl = document.getElementById("kanjiChar");
      charEl.style.fontSize = len <= 1 ? "72px" : len === 2 ? "56px" : len === 3 ? "44px" : "34px";
    }
    updateTopHUD();
  };

  const _origOpenDiscovery = openDiscoveryModal;
  openDiscoveryModal = function (entry) {
    _origOpenDiscovery(entry);
    const len = Array.from(entry.kanji).length;
    const dk = document.getElementById("discKanji");
    dk.style.fontSize = len <= 1 ? "86px" : len === 2 ? "62px" : len === 3 ? "48px" : "36px";
    document.getElementById("discTitle").textContent = entry.isCompound
      ? "🈯 ¡NUEVO CONJUNTO DE KANJI!"
      : "✨ ¡NUEVO KANJI DESCUBIERTO!";

    // Add or update kanji breakdown inside discovery modal
    let bd = document.getElementById("discBreakdown");
    const syn = document.getElementById("discSynonyms");
    if (!bd && syn) {
      bd = document.createElement("div");
      bd.id = "discBreakdown";
      bd.className = "kanji-breakdown";
      syn.parentNode.insertBefore(bd, syn.nextSibling);
    }
    if (bd) {
      const html = entry.isCompound ? getCompoundBreakdown(entry.kanji) : "";
      bd.innerHTML = html;
      bd.style.display = html ? "block" : "none";
    }
  };

  const _origForceNew = forceNewKanji;
  forceNewKanji = function () {
    const savedLv = SAVE.currentLevel;
    SAVE.currentLevel = activeLevelId();
    _origForceNew();
    SAVE.currentLevel = savedLv;
  };

  // Track compound hits & total coins earned!
  const _origHandleCorrect = handleCorrectCapture;
  handleCorrectCapture = function () {
    const prevCoins = SAVE.coins;
    if (currentEntry && currentEntry.isCompound) {
      SAVE.stats.compoundHits = (SAVE.stats.compoundHits || 0) + 1;
    }
    _origHandleCorrect();
    const diff = Math.max(0, SAVE.coins - prevCoins);
    SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + diff;
    persistSave();
    checkAchievements();
  };

  // Track achievement coin rewards in totalCoinsEarned too
  const _origCheckAch = checkAchievements;
  checkAchievements = function (silent = false) {
    const prev = SAVE.coins;
    _origCheckAch(silent);
    if (SAVE.coins > prev) {
      SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + (SAVE.coins - prev);
      persistSave();
    }
  };

  // Apply Prestige Auras along with Theme/Font/Ball/Buddy
  const _origApplyCosmetics = applyCosmetics;
  applyCosmetics = function () {
    ensureV3Save();
    _origApplyCosmetics();
    const aura = SAVE.equipped.aura || "none";
    const arena = document.getElementById("arenaWrapper");
    const card = document.getElementById("kanjiCard");
    [arena, card].forEach(el => {
      if (!el) return;
      if (aura === "none") el.removeAttribute("data-aura");
      else el.setAttribute("data-aura", aura);
    });
  };

  // Support 3 new expensive particle styles!
  const _origSpawnParticles = spawnEquippedParticles;
  spawnEquippedParticles = function (count) {
    const st = SAVE.equipped.particle || "stars";
    if (!["teraburst", "supernova", "goldrain"].includes(st)) {
      return _origSpawnParticles(count);
    }
    const arena = document.getElementById("arenaWrapper");
    const palettes = {
      teraburst: { glyphs: ["💎","✦","◆"], colors: ["#72efdd","#ff70a6","#48bfe3","#ffffff"] },
      supernova: { glyphs: ["🌌","✨","★","☄️"], colors: ["#c77dff","#00f5d4","#ff006e","#ffd166"] },
      goldrain:  { glyphs: ["🪙","👑","★"], colors: ["#ffd166","#fff3b0","#ffbe0b","#ffffff"] }
    };
    const cfg = palettes[st];
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "fx-particle";
      p.style.left = "50%";
      p.style.bottom = "92px";
      const col = cfg.colors[i % cfg.colors.length];
      p.textContent = cfg.glyphs[i % cfg.glyphs.length];
      p.style.color = col;
      p.style.textShadow = `0 0 10px ${col}`;
      arena.appendChild(p);
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 55 + Math.random() * 105;
      const tx = Math.cos(ang) * dist;
      const ty = st === "goldrain" ? -(45 + Math.random() * 115) : (-Math.sin(ang) * dist - 20);
      p.animate([
        { transform: "translate(0,0) scale(1.25) rotate(0deg)", opacity: 1 },
        { transform: `translate(${tx}px, ${ty}px) scale(0.35) rotate(${(Math.random()-0.5)*420}deg)`, opacity: 0 }
      ], { duration: 780 + Math.random() * 350, easing: "ease-out" });
      setTimeout(() => p.remove(), 1180);
    }
  };

  // Update Top HUD for active mode (Kanjis vs Conjuntos)
  const _origUpdateTopHUD = updateTopHUD;
  updateTopHUD = function () {
    const savedLv = SAVE.currentLevel;
    SAVE.currentLevel = activeLevelId();
    _origUpdateTopHUD();
    SAVE.currentLevel = savedLv;

    const isComp = SAVE.gameMode === "compound";
    const db = activeDB();
    const capCount = db.filter(e => isCaptured(e.uid)).length;
    document.getElementById("statCaptured").textContent = capCount;
    document.getElementById("statTotal").textContent = db.length;

    const bK = document.getElementById("btnModeKanji");
    const bC = document.getElementById("btnModeCompound");
    if (bK && bC) {
      bK.className = "mode-btn" + (!isComp ? " active" : "");
      bC.className = "mode-btn" + (isComp ? " active-compound" : "");
      bK.textContent = `🈳 KANJIS (${countCaptured()}/${KANJI_DB.length})`;
      bC.textContent = `🈯 CONJUNTOS (${countCompoundCaptured()}/${COMPOUND_DB.length})`;
    }

    const meta = LEVEL_META[activeLevelId() - 1];
    const info = getLevelPoolInfo(activeLevelId());
    document.getElementById("levelName").textContent =
      `${isComp ? "🈯 CONJUNTOS · " : ""}GEN ${meta.gen}: ${meta.region.toUpperCase()}`;
    document.getElementById("levelSub").textContent =
      `${meta.jlpt} — ${isComp ? "Palabras compuestas (Jukugo)" : meta.desc} (${info.captured.length}/${info.entries.length} capturados)`;
  };

  /* -----------------------------------------------------------------------
     9. LEVELS MODAL, KANJI-DEX (WITH MODE SUPPORT) & 5-TAB SHOP
     ----------------------------------------------------------------------- */
  openLevelsModal = function () {
    isPaused = true;
    SFX.click();
    renderLevelsGrid(activeLevelId() > 9 ? "shiny" : "normal");
    document.getElementById("levelsModal").classList.add("open");
  };

  renderLevelsGrid = function (tab) {
    const grid = document.getElementById("levelsGrid");
    grid.innerHTML = "";
    const curLv = activeLevelId();
    const isComp = SAVE.gameMode === "compound";
    LEVEL_META.filter(m => (tab === "shiny" ? m.shiny : !m.shiny)).forEach(m => {
      const info = getLevelPoolInfo(m.id);
      const pct = info.entries.length ? Math.round((info.captured.length / info.entries.length) * 100) : 0;
      const card = document.createElement("div");
      card.className = "level-card" + (m.shiny ? " shiny-card" : "") + (curLv === m.id ? " active" : "");
      card.innerHTML = `
        <div class="level-card-top">
          <span style="color:${m.shiny ? "#ffd166" : "#4cc9f0"}">${isComp ? "🈯 " : ""}NIVEL ${m.id}${m.shiny ? " ★" : ""}</span>
          <span style="color:${pct === 100 ? "#06d6a0" : "#a9b4d0"}">${info.captured.length}/${info.entries.length}</span>
        </div>
        <div class="level-card-title">GEN ${m.gen}: ${m.region}</div>
        <div class="level-card-meta">${m.jlpt}<br>${isComp ? "Conjuntos de Kanji (Jukugo)" : m.desc}</div>
        <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
      `;
      card.onclick = () => {
        setActiveLevelId(m.id);
        persistSave();
        SFX.discover();
        document.getElementById("levelsModal").classList.remove("open");
        startEncounter();
      };
      grid.appendChild(card);
    });
  };

  openDexModal = function () {
    isPaused = true;
    SFX.click();
    const isComp = SAVE.gameMode === "compound";
    const db = activeDB();
    const lmap = activeLevelMap();
    const sel = document.getElementById("dexLevelFilter");
    sel.innerHTML = `<option value="all">Todos los niveles (${db.length} ${isComp ? "Conjuntos" : "Kanjis"})</option>`;
    LEVEL_META.forEach(m => {
      const o = document.createElement("option");
      o.value = String(m.id);
      o.textContent = `Nv.${m.id} — Gen ${m.gen} ${m.region} (${(lmap[m.id] || []).length})`;
      sel.appendChild(o);
    });
    sel.value = String(activeLevelId());
    const capTotal = db.filter(e => isCaptured(e.uid)).length;
    document.getElementById("dexModalTitle").textContent =
      `📖 ${isComp ? "DEX DE CONJUNTOS" : "KANJI-DEX"} (${capTotal}/${db.length} CAPTURADOS)`;
    document.getElementById("dexDetailBox").classList.remove("open");
    renderDex();
    document.getElementById("dexModal").classList.add("open");
  };

  renderDex = function () {
    const lvFilter = document.getElementById("dexLevelFilter").value;
    const stFilter = document.getElementById("dexStatusFilter").value;
    const q = normalizeSpanish(document.getElementById("dexSearch").value);
    const grid = document.getElementById("dexGrid");
    grid.innerHTML = "";

    const filtered = activeDB().filter(e => {
      if (lvFilter !== "all" && String(e.level) !== lvFilter) return false;
      const p = getProg(e.uid);
      if (stFilter === "captured" && p.count < 5) return false;
      if (stFilter === "progress" && !(p.seen && p.count >= 1 && p.count < 5)) return false;
      if (stFilter === "seen" && !(p.seen && p.count === 0)) return false;
      if (stFilter === "unseen" && p.seen) return false;
      if (q) {
        const hay = normalizeSpanish(`${e.kanji} ${e.poke} ${e.meanings.join(" ")} ${e.readings.join(" ")} ${e.readings.map(hiraganaToRomaji).join(" ")}`);
        if (!hay.includes(q) && !e.kanji.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-muted);">No hay entradas que coincidan con este filtro.</div>`;
      return;
    }

    filtered.slice(0, 250).forEach(e => {
      const p = getProg(e.uid);
      const cap = p.count >= 5;
      const len = Array.from(e.kanji).length;
      const fSize = len <= 1 ? "32px" : len === 2 ? "24px" : len === 3 ? "19px" : "16px";
      const cell = document.createElement("div");
      cell.className = "dex-cell" + (cap ? " captured" : "") + (e.shiny ? " shiny" : "") + (!p.seen ? " unseen" : "");
      const pipsHtml = Array.from({ length: 5 }, (_, i) =>
        `<span class="dex-pip ${cap ? "done" : i < p.count ? "on" : ""}"></span>`
      ).join("");

      if (!p.seen) {
        cell.innerHTML = `
          <div class="dex-cell-num"><span>#${pad4(e.dex)}</span><span>Nv.${e.level}${e.shiny ? "★" : ""}</span></div>
          <div style="height:54px;display:flex;align-items:center;justify-content:center;font-family:var(--font-pixel);font-size:18px;color:#4a587d;">?</div>
          <div class="dex-cell-kanji" style="color:#4a587d;">？</div>
          <div class="dex-cell-es" style="color:#58678f;">Sin descubrir</div>
          <div class="dex-pips">${pipsHtml}</div>
        `;
      } else {
        cell.innerHTML = `
          <div class="dex-cell-num"><span>#${pad4(e.dex)}</span><span>Nv.${e.level}${e.shiny ? "★" : ""}</span></div>
          <img class="dex-cell-img pixel-art ${(!cap && SAVE.silhouetteUntil5) ? (e.shiny ? "silhouette-shiny" : "silhouette") : ""}" alt="${e.poke}">
          <div class="dex-cell-kanji" style="font-size:${fSize}">${e.kanji}</div>
          <div class="dex-cell-es">${e.meanings[0]}</div>
          <div class="dex-pips">${pipsHtml}</div>
        `;
        setPortraitWithFallback(cell.querySelector("img"), e.dex, e.shiny, cap ? "Happy" : "Normal");
        cell.onclick = () => showDexDetail(e);
      }
      grid.appendChild(cell);
    });
  };

  showDexDetail = function (entry) {
    SFX.click();
    const p = getProg(entry.uid);
    const cap = p.count >= 5;
    const box = document.getElementById("dexDetailBox");
    const bdHtml = entry.isCompound ? `<div style="font-size:18px;color:var(--accent-blue);margin-top:4px;">${getCompoundBreakdown(entry.kanji)}</div>` : "";
    box.classList.add("open");
    box.innerHTML = `
      <div class="pmd-portrait-frame ${entry.shiny ? "shiny" : ""}" style="width:86px;height:86px;flex-shrink:0;">
        <img id="dexDetImg" class="pixel-art ${(!cap && SAVE.silhouetteUntil5) ? (entry.shiny ? "silhouette-shiny" : "silhouette") : ""}" alt="${entry.poke}">
      </div>
      <div style="flex:1;min-width:200px;">
        <div style="font-family:var(--font-pixel);font-size:11px;color:${entry.shiny ? "#ffd166" : "#4cc9f0"};">
          #${pad4(entry.dex)} ${cap || !SAVE.silhouetteUntil5 ? entry.poke.toUpperCase() : "???"} ${entry.shiny ? "★ SHINY" : ""} · NV.${entry.level}
        </div>
        <div style="display:flex;align-items:baseline;gap:14px;margin:4px 0;flex-wrap:wrap;">
          <span style="font-family:var(--font-kanji);font-weight:700;font-size:40px;line-height:1;">${entry.kanji}</span>
          <span style="font-family:var(--font-kanji);font-size:22px;color:var(--accent-yellow);">${entry.readings.join(" · ")}</span>
          <span style="font-size:18px;color:var(--accent-blue);">(${entry.readings.map(hiraganaToRomaji).join(", ")})</span>
        </div>
        <div style="font-size:21px;color:var(--accent-green);">Significados: <strong>${entry.meanings.join(", ")}</strong></div>
        ${bdHtml}
        <div style="font-size:18px;color:var(--text-muted);">Progreso: <strong>${p.count}/5</strong> ${cap ? "✅ ¡CAPTURADO!" : ""}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <button class="btn btn-green" id="btnPracticeThis">🎯 PRACTICAR</button>
        ${cap ? `<button class="btn btn-primary" id="btnSetBuddyThis">🐾 HACER COMPAÑERO</button>` : ""}
      </div>
    `;
    setPortraitWithFallback(document.getElementById("dexDetImg"), entry.dex, entry.shiny, cap ? "Joyous" : "Normal");
    document.getElementById("btnPracticeThis").onclick = () => {
      setActiveLevelId(entry.level);
      persistSave();
      document.getElementById("dexModal").classList.remove("open");
      startEncounter(entry);
    };
    if (cap) {
      document.getElementById("btnSetBuddyThis").onclick = () => {
        SAVE.equipped.buddy = { dex: entry.dex, poke: entry.poke, shiny: entry.shiny };
        persistSave(); SFX.buy(); applyCosmetics();
        renderBuddy("Joyous", `¡${entry.poke} listo! 🐾`);
      };
    }
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  // Enhance Shop to support 5th Tab (Auras) + include Captured Compound Pokémon in Buddy list!
  const _origRenderShopTab = renderShopTab;
  renderShopTab = function (tab) {
    if (tab === "auras") {
      currentShopTab = "auras";
      document.getElementById("shopCoinsLabel").textContent = SAVE.coins;
      const grid = document.getElementById("shopGrid");
      const hint = document.getElementById("shopTabHint");
      grid.innerHTML = "";
      hint.textContent = "Marcos y auras de prestigio que iluminan la tarjeta de Kanji y el estadio de combate.";
      COSMETICS.auras.forEach(item => {
        const owned = SAVE.owned.auras.includes(item.id);
        const eq = SAVE.equipped.aura === item.id;
        const card = document.createElement("div");
        card.className = "shop-card" + (owned ? " owned" : "") + (eq ? " equipped" : "");
        card.innerHTML = `
          <div class="shop-preview" ${item.id !== "none" ? `data-aura="${item.id}" style="border:3px solid #fff;border-radius:8px;"` : ""}>${item.icon}</div>
          <div class="shop-name">${item.name}</div>
          <div class="shop-desc">${item.desc}</div>
          ${shopActionBtn("auras", "aura", item, owned, eq)}
        `;
        grid.appendChild(card);
      });
      return;
    }

    _origRenderShopTab(tab);

    // If Buddy tab, also append any Pokémon captured from Conjuntos mode!
    if (tab === "buddy") {
      const grid = document.getElementById("shopGrid");
      const already = new Set();
      already.add("25_0"); already.add("133_0");
      KANJI_DB.forEach(e => { if (isCaptured(e.uid)) already.add(`${e.dex}_${e.shiny ? 1 : 0}`); });
      const cur = SAVE.equipped.buddy || { dex: 25, shiny: false };

      COMPOUND_DB.forEach(e => {
        if (!isCaptured(e.uid)) return;
        const k = `${e.dex}_${e.shiny ? 1 : 0}`;
        if (already.has(k)) return;
        already.add(k);
        const eq = cur.dex === e.dex && Boolean(cur.shiny) === Boolean(e.shiny);
        const card = document.createElement("div");
        card.className = "shop-card owned" + (eq ? " equipped" : "");
        card.innerHTML = `
          <div class="pmd-portrait-frame ${e.shiny ? "shiny" : ""}" style="width:64px;height:64px;">
            <img class="pixel-art" alt="${e.poke}">
          </div>
          <div class="shop-name">${e.shiny ? "★ " : ""}${e.poke}</div>
          <div class="shop-desc">#${pad4(e.dex)} · Conjunto ${e.shiny ? "★" : ""}</div>
          <button class="btn ${eq ? "btn-green" : "btn-blue"}">${eq ? "✅ ACTIVO" : "🐾 ELEGIR"}</button>
        `;
        setPortraitWithFallback(card.querySelector("img"), e.dex, e.shiny, "Happy");
        card.querySelector("button").onclick = () => selectBuddy(e.dex, e.poke, e.shiny);
        grid.appendChild(card);
      });
    }
  };

  /* -----------------------------------------------------------------------
     10. BOOT EXPANSION CLEANLY
     ----------------------------------------------------------------------- */
  applyCosmetics();
  checkAchievements(true);
  updateTopHUD();
  if (SAVE.gameMode === "compound") {
    startEncounter();
  }
  window.COMPOUND_DB = COMPOUND_DB;
  window.COMPOUND_LEVEL_MAP = COMPOUND_LEVEL_MAP;
  window.getCompoundBreakdown = getCompoundBreakdown;
})();