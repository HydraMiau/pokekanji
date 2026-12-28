/* =========================================================================
   POKÉKANJI EXPANSIÓN: SECCIÓN 📚 VOCABULARIO TEMÁTICO (32 CATEGORÍAS · 644 PALABRAS)
   - Escritura japonesa real: <ruby>Kanji<rt>furigana</rt></ruby> + okurigana / hiragana / katakana
   - Bidireccional real: en modo ESPAÑOL ves japonés -> escribes español;
     en modo 日本語 ves español (ej. "manzana") -> escribes japonés ("ringo" / "りんご")!
   - 100% compatible con pokekanji_save_v1, Cross-Save, Offline y Platino
   ========================================================================= */
(function () {
  if (window.__POKEKANJI_VOCAB_LOADED__) return;
  window.__POKEKANJI_VOCAB_LOADED__ = true;

  /* -----------------------------------------------------------------------
     1. CSS PARA RUBY FURIGANA NATURAL, MODO VOCABULARIO Y CATEGORÍAS
     ----------------------------------------------------------------------- */
  const css = document.createElement("style");
  css.textContent = `
    .mode-btn.active-vocab {
      background: linear-gradient(135deg, #00b4d8, #48cae4, #06d6a0);
      color: #041d24;
      box-shadow: 0 4px 0 #111, 0 0 14px rgba(0, 180, 216, 0.55);
    }
    .vocab-ruby {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: center;
      line-height: 1.35;
    }
    .vocab-ruby ruby { ruby-position: over; ruby-align: center; }
    .vocab-ruby rt {
      font-family: var(--font-kanji);
      font-size: 0.36em;
      font-weight: 500;
      color: var(--accent-yellow);
      text-shadow: 1px 1px 0 #000;
      letter-spacing: 0.5px;
      transition: opacity 0.2s;
    }
    .vocab-ruby.hide-furi rt { opacity: 0; }
    .vocab-es-prompt {
      font-family: var(--font-kanji);
      font-weight: 700;
      color: #ffffff;
      text-shadow: 3px 3px 0 #0b0f1c;
      line-height: 1.15;
      padding: 4px 6px;
    }
    .vocab-cat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 10px;
    }
    .vocab-cat-card {
      background: var(--panel-inner);
      border: 3px solid #485882;
      border-radius: 6px;
      padding: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: transform 0.1s, border-color 0.15s;
    }
    .vocab-cat-card:hover { transform: translateY(-2px); border-color: var(--accent-blue); }
    .vocab-cat-card.active { border-color: var(--accent-green); background: #162b38; }
    .vocab-cat-card.done { border-color: var(--border-gold); }
    .vocab-cat-head { display: flex; justify-content: space-between; align-items: center; font-family: var(--font-pixel); font-size: 9px; color: var(--accent-blue); }
    .vocab-cat-name { font-family: var(--font-pixel); font-size: 9.5px; color: #fff; line-height: 1.35; }
  `;
  document.head.appendChild(css);

  /* -----------------------------------------------------------------------
     2. PARSER DE RUBY NATURAL: "食[た]べる" -> <ruby>食<rt>た</rt></ruby>べる
     ----------------------------------------------------------------------- */
  function parseRubySpec(spec) {
    let html = "", plain = "", reading = "", last = 0, m;
    const regex = /([^[\]]+?)\[([^\]]+)\]/g;
    while ((m = regex.exec(spec)) !== null) {
      if (m.index > last) {
        const seg = spec.slice(last, m.index);
        html += seg; plain += seg; reading += seg;
      }
      const rawBase = m[1], furi = m[2];
      const km = rawBase.match(/^(.*?)([\u4e00-\u9faf々ヶ〆]+.*)$/);
      if (km && km[1]) {
        html += km[1] + `<ruby>${km[2]}<rt>${furi}</rt></ruby>`;
        plain += km[1] + km[2];
        reading += km[1] + furi;
      } else {
        html += `<ruby>${rawBase}<rt>${furi}</rt></ruby>`;
        plain += rawBase;
        reading += furi;
      }
      last = regex.lastIndex;
    }
    if (last < spec.length) {
      const tail = spec.slice(last);
      html += tail; plain += tail; reading += tail;
    }
    return { html, plain, reading: katakanaToHiragana(reading), displayReading: reading };
  }

  function cleanKanaForCompare(str) {
    let s = katakanaToHiragana((str || "").toLowerCase().trim());
    if (/^[a-z0-9'\-\s]+$/i.test(s)) s = romajiToHiragana(s.replace(/-/g, ""));
    return s.replace(/ー/g, "")
      .replace(/ぁ/g,"あ").replace(/ぃ/g,"い").replace(/ぅ/g,"う").replace(/ぇ/g,"え").replace(/ぉ/g,"お")
      .replace(/[・\s]/g, "");
  }
  function kanaToRomajiFlex(str) {
    return hiraganaToRomaji(katakanaToHiragana(str || "").replace(/ー/g, ""));
  }

  /* -----------------------------------------------------------------------
     3. 32 CATEGORÍAS TEMÁTICAS DE VOCABULARIO (644 PALABRAS IMPRESCINDIBLES)
     ----------------------------------------------------------------------- */
  const VOCAB_CATEGORIES = [
    { id:"frutas",      icon:"🍎", name:"Frutas",                lv:1 },
    { id:"verduras",    icon:"🥕", name:"Verduras",              lv:2 },
    { id:"comidas",     icon:"🍣", name:"Comidas y Platos",      lv:3 },
    { id:"bebidas",     icon:"🍵", name:"Bebidas y Postres",     lv:6 },
    { id:"animales",    icon:"🐾", name:"Animales",              lv:1 },
    { id:"tiendas",     icon:"🏪", name:"Establecimientos",      lv:5 },
    { id:"casa",        icon:"🏠", name:"Casa y Muebles",        lv:2 },
    { id:"ropa",        icon:"👕", name:"Ropa y Accesorios",     lv:6 },
    { id:"cuerpo",      icon:"🫀", name:"Cuerpo Humano",         lv:4 },
    { id:"familia",     icon:"👨‍👩‍👧", name:"Familia y Personas",    lv:7 },
    { id:"calendario",  icon:"📅", name:"Días, Meses y Estac.",  lv:4 },
    { id:"numeros",     icon:"🔢", name:"Números y Contadores",  lv:1 },
    { id:"direcciones", icon:"🧭", name:"Direcciones y Lugar",   lv:2 },
    { id:"verbos1",     icon:"🏃", name:"Verbos Esenciales I",   lv:3 },
    { id:"verbos2",     icon:"⚡", name:"Verbos Esenciales II",  lv:8 },
    { id:"adjetivos1",  icon:"📏", name:"Adjetivos I",           lv:4 },
    { id:"adjetivos2",  icon:"✨", name:"Adjetivos II",          lv:9 },
    { id:"transporte",  icon:"🚆", name:"Transporte y Ciudad",   lv:5 },
    { id:"naturaleza",  icon:"🌸", name:"Naturaleza y Clima",    lv:3 },
    { id:"colores",     icon:"🎨", name:"Colores y Formas",      lv:7 },
    { id:"tiempo",      icon:"⏰", name:"Tiempo y Rutina",       lv:4 },
    { id:"escuela",     icon:"🏫", name:"Escuela y Estudio",     lv:6 },
    { id:"trabajo",     icon:"💼", name:"Trabajo y Profesiones", lv:8 },
    { id:"salud",       icon:"🏥", name:"Salud y Medicina",      lv:5 },
    { id:"compras",     icon:"🛍️", name:"Compras y Dinero",      lv:2 },
    { id:"viajes",      icon:"✈️", name:"Viajes y Turismo",      lv:7 },
    { id:"tecnologia",  icon:"💻", name:"Tecnología y Objetos",  lv:8 },
    { id:"emociones",   icon:"🎭", name:"Emociones",             lv:6 },
    { id:"preguntas",   icon:"❓", name:"Preguntas y Conectores",lv:9 },
    { id:"ocio",        icon:"⚽", name:"Deportes y Ocio",       lv:3 },
    { id:"mundo",       icon:"🌍", name:"Países y Cultura JP",   lv:9 },
    { id:"expresiones", icon:"🗣️", name:"Saludos y Expresiones", lv:1 }
  ];

  const VOCAB_RAW = {
    frutas: [
      "840|Applin|りんご|manzana","357|Tropius|バナナ|platano,banana","869|Alcremie|いちご|fresa","761|Bounsweet|ぶどう|uva,uvas",
      "175|Togepi|みかん|mandarina","101|Electrode|すいか|sandia","300|Skitty|もも|melocoton,durazno","270|Lotad|メロン|melon",
      "272|Ludicolo|パイナップル|pina","25|Pikachu|レモン|limon","420|Cherubi|さくらんぼ|cereza,cerezas","152|Chikorita|なし|pera",
      "909|Fuecoco|かき|caqui","494|Victini|マンゴー|mango","84|Doduo|キウイ|kiwi","58|Growlithe|オレンジ|naranja",
      "650|Chespin|くり|castana","1025|Pecharunt|ブルーベリー|arandano","39|Jigglypuff|グレープフルーツ|pomelo,toronja","492|Shaymin|果物[くだもの]|fruta,frutas"
    ],
    verduras: [
      "52|Meowth|トマト|tomate","427|Buneary|にんじん|zanahoria","50|Diglett|じゃがいも|patata,papa","251|Celebi|たまねぎ|cebolla",
      "252|Treecko|きゅうり|pepino","1|Bulbasaur|キャベツ|repollo,col","43|Oddish|レタス|lechuga","540|Sewaddle|ほうれん草[そう]|espinaca,espinacas",
      "45|Vileplume|だいこん|rabano,rabano blanco","200|Misdreavus|なす|berenjena","951|Capsakid|ピーマン|pimiento,pimiento verde","511|Pansage|ブロッコリー|brocoli",
      "191|Sunkern|とうもろこし|maiz","707|Klefki|にんにく|ajo","216|Teddiursa|しょうが|jengibre","710|Pumpkaboo|かぼちゃ|calabaza",
      "285|Shroomish|きのこ|seta,hongo,champinon","69|Bellsprout|もやし|brotes de soja","83|Farfetch'd|ねぎ|cebolleta,puerro","928|Smoliv|野菜[やさい]|verdura,verduras,vegetales"
    ],
    comidas: [
      "143|Snorlax|ご飯[はん]|arroz,comida","926|Fidough|パン|pan","114|Tangela|ラーメン|ramen","978|Tatsugiri|お寿司[すし]|sushi",
      "498|Tepig|カレー|curry","79|Slowpoke|うどん|udon","287|Slakoth|そば|soba","113|Chansey|卵[たまご]|huevo",
      "128|Tauros|肉[にく]|carne","129|Magikarp|魚[さかな]|pescado,pez","1000|Gholdengo|チーズ|queso","2|Ivysaur|サラダ|ensalada",
      "213|Shuckle|スープ|sopa","341|Corphish|天[てん]ぷら|tempura","446|Munchlax|おにぎり|onigiri,bola de arroz","363|Spheal|餃子[ぎょうざ]|gyoza,empanadilla",
      "241|Miltank|ステーキ|filete,bistec","4|Charmander|焼肉[やきにく]|carne a la parrilla,yakiniku","513|Pansear|味噌汁[みそしる]|sopa de miso","674|Pancham|お弁当[べんとう]|bento,fiambrera"
    ],
    bebidas: [
      "7|Squirtle|水[みず]|agua","854|Sinistea|お茶[ちゃ]|te,te verde","607|Litwick|コーヒー|cafe","855|Polteageist|紅茶[こうちゃ]|te negro",
      "241|Miltank|牛乳[ぎゅうにゅう]|leche","183|Marill|ジュース|zumo,jugo","327|Spinda|ビール|cerveza","199|Slowking|お酒[さけ]|sake,alcohol",
      "704|Goomy|ワイン|vino","869|Alcremie|ケーキ|tarta,pastel","582|Vanillite|アイスクリーム|helado","216|Teddiursa|チョコレート|chocolate",
      "927|Dachsbun|クッキー|galleta,galletas","868|Milcery|プリン|flan,pudin","684|Swirlix|ドーナツ|donut,rosquilla","685|Slurpuff|飴[あめ]|caramelo",
      "1013|Sinistcha|抹茶[まっちゃ]|matcha,te matcha","515|Panpour|コーラ|cola,coca cola","175|Togepi|ヨーグルト|yogur","415|Combee|はちみつ|miel"
    ],
    animales: [
      "58|Growlithe|犬[いぬ]|perro","52|Meowth|猫[ねこ]|gato","16|Pidgey|鳥[とり]|pajaro,ave","427|Buneary|うさぎ|conejo",
      "77|Ponyta|馬[うま]|caballo","128|Tauros|牛[うし]|vaca,toro","915|Lechonk|豚[ぶた]|cerdo","179|Mareep|羊[ひつじ]|oveja",
      "190|Aipom|さる|mono","217|Ursaring|くま|oso","674|Pancham|パンダ|panda","231|Phanpy|ぞう|elefante",
      "667|Litleo|ライオン|leon","59|Arcanine|とら|tigre","37|Vulpix|きつね|zorro","745|Lycanroc|おおかみ|lobo",
      "393|Piplup|ペンギン|pinguino","963|Finizen|イルカ|delfin","7|Squirtle|かめ|tortuga","12|Butterfree|ちょう|mariposa"
    ],
    tiendas: [
      "25|Pikachu|コンビニ|tienda de conveniencia,konbini","52|Meowth|スーパー|supermercado","999|Gimmighoul|銀行[ぎんこう]|banco","149|Dragonite|郵便局[ゆうびんきょく]|oficina de correos,correos",
      "113|Chansey|病院[びょういん]|hospital","531|Audino|薬局[やっきょく]|farmacia","65|Alakazam|図書館[としょかん]|biblioteca","143|Snorlax|レストラン|restaurante",
      "854|Sinistea|カフェ|cafeteria,cafe","926|Fidough|パン屋[や]|panaderia","282|Gardevoir|本屋[ほんや]|libreria","3|Venusaur|花屋[はなや]|floristeria",
      "176|Togetic|ホテル|hotel","35|Clefairy|映画館[えいがかん]|cine","235|Smeargle|美術館[びじゅつかん]|museo de arte,museo","374|Beldum|駅[えき]|estacion",
      "373|Salamence|空港[くうこう]|aeropuerto","133|Eevee|公園[こうえん]|parque","38|Ninetales|神社[じんじゃ]|santuario,santuario sintoista","69|Bellsprout|お寺[てら]|templo,templo budista"
    ],
    casa: [
      "650|Chespin|家[いえ]|casa,hogar","133|Eevee|部屋[へや]|habitacion,cuarto","909|Fuecoco|台所[だいどころ]|cocina","324|Torkoal|お風呂[ふろ]|bano,banera",
      "7|Squirtle|トイレ|bano,aseo,inodoro","652|Chesnaught|玄関[げんかん]|entrada,recibidor","152|Chikorita|庭[にわ]|jardin","669|Flabebe|窓[まど]|ventana",
      "702|Dedenne|ドア|puerta","707|Klefki|鍵[かぎ]|llave","199|Slowking|机[つくえ]|escritorio","202|Wobbuffet|いす|silla",
      "517|Munna|ベッド|cama","143|Snorlax|布団[ふとん]|futon","174|Igglybuff|ソファ|sofa","389|Torterra|テーブル|mesa",
      "479|Rotom|冷蔵庫[れいぞうこ]|nevera,frigorifico,refrigerador","479|Rotom|洗濯機[せんたくき]|lavadora","471|Glaceon|エアコン|aire acondicionado","280|Ralts|本棚[ほんだな]|estanteria,librero"
    ],
    ropa: [
      "540|Sewaddle|服[ふく]|ropa","281|Kirlia|シャツ|camisa","106|Hitmonlee|ズボン|pantalon,pantalones","282|Gardevoir|スカート|falda",
      "549|Lilligant|ワンピース|vestido","478|Froslass|コート|abrigo","559|Scraggy|ジャケット|chaqueta","831|Wooloo|セーター|jersey,sueter",
      "107|Hitmonchan|靴[くつ]|zapato,zapatos","172|Pichu|靴下[くつした]|calcetines,medias","430|Honchkrow|帽子[ぼうし]|sombrero,gorra","7|Squirtle|めがね|gafas,lentes,anteojos",
      "225|Delibird|かばん|bolso,mochila,bolsa","52|Meowth|財布[さいふ]|cartera,billetera","163|Hoothoot|時計[とけい]|reloj","270|Lotad|傘[かさ]|paraguas",
      "658|Greninja|マフラー|bufanda","921|Pawmi|手袋[てぶくろ]|guantes","478|Froslass|着物[きもの]|kimono","700|Sylveon|ネクタイ|corbata"
    ],
    cuerpo: [
      "408|Cranidos|頭[あたま]|cabeza","35|Clefairy|顔[かお]|cara,rostro","63|Abra|目[め]|ojo,ojos","133|Eevee|耳[みみ]|oreja,oido",
      "299|Nosepass|鼻[はな]|nariz","39|Jigglypuff|口[くち]|boca","158|Totodile|歯[は]|diente,dientes","203|Girafarig|首[くび]|cuello",
      "68|Machamp|肩[かた]|hombro","66|Machop|腕[うで]|brazo","190|Aipom|手[て]|mano","25|Pikachu|指[ゆび]|dedo",
      "448|Lucario|胸[むね]|pecho","143|Snorlax|お腹[なか]|barriga,estomago,panza","2|Ivysaur|背中[せなか]|espalda","106|Hitmonlee|足[あし]|pie,pierna",
      "257|Blaziken|膝[ひざ]|rodilla","572|Minccino|髪[かみ]|pelo,cabello","700|Sylveon|肌[はだ]|piel","370|Luvdisc|心臓[しんぞう]|corazon"
    ],
    familia: [
      "925|Maushold|家族[かぞく]|familia","214|Heracross|お父[とう]さん|padre,papa","115|Kangaskhan|お母[かあ]さん|madre,mama","212|Scizor|お兄[にい]さん|hermano mayor",
      "248|Tyranitar|お姉[ねえ]さん|hermana mayor","172|Pichu|弟[おとうと]|hermano menor","173|Cleffa|妹[いもうと]|hermana menor","780|Drampa|おじいさん|abuelo",
      "429|Mismagius|おばあさん|abuela","175|Togepi|赤[あか]ちゃん|bebe","104|Cubone|子供[こども]|nino,hijo","68|Machamp|大人[おとな]|adulto",
      "251|Celebi|友達[ともだち]|amigo,amiga","700|Sylveon|恋人[こいびと]|pareja,novio,novia","199|Slowking|先生[せんせい]|profesor,maestro","447|Riolu|生徒[せいと]|alumno,estudiante",
      "113|Chansey|医者[いしゃ]|medico,doctor","59|Arcanine|警察官[けいさつかん]|policia","531|Audino|店員[てんいん]|dependiente,vendedor","25|Pikachu|人[ひと]|persona,gente"
    ],
    calendario: [
      "35|Clefairy|月曜日[げつようび]|lunes","4|Charmander|火曜日[かようび]|martes","7|Squirtle|水曜日[すいようび]|miercoles","1|Bulbasaur|木曜日[もくようび]|jueves",
      "52|Meowth|金曜日[きんようび]|viernes","27|Sandshrew|土曜日[どようび]|sabado","196|Espeon|日曜日[にちようび]|domingo","471|Glaceon|一月[いちがつ]|enero",
      "173|Cleffa|二月[にがつ]|febrero","421|Cherrim|三月[さんがつ]|marzo","152|Chikorita|四月[しがつ]|abril","492|Shaymin|五月[ごがつ]|mayo",
      "270|Lotad|六月[ろくがつ]|junio","385|Jirachi|七月[しちがつ]|julio","791|Solgaleo|八月[はちがつ]|agosto","197|Umbreon|九月[くがつ]|septiembre",
      "710|Pumpkaboo|十月[じゅうがつ]|octubre","585|Deerling|十一月[じゅういちがつ]|noviembre","225|Delibird|十二月[じゅうにがつ]|diciembre","586|Sawsbuck|四季[しき]|cuatro estaciones","175|Togepi|誕生日[たんじょうび]|cumpleanos","250|Ho-Oh|祝日[しゅくじつ]|dia festivo,festivo"
    ],
    numeros: [
      "100|Voltorb|ゼロ|cero,0","10|Caterpie|一[いち]|uno,1","12|Butterfree|二[に]|dos,2","16|Pidgey|三[さん]|tres,3",
      "54|Psyduck|四[よん]|cuatro,4","58|Growlithe|五[ご]|cinco,5","37|Vulpix|六[ろく]|seis,6","92|Gastly|七[なな]|siete,7",
      "94|Gengar|八[はち]|ocho,8","38|Ninetales|九[きゅう]|nueve,9","26|Raichu|十[じゅう]|diez,10","59|Arcanine|百[ひゃく]|cien,100",
      "65|Alakazam|千[せん]|mil,1000","95|Onix|万[まん]|diez mil,10000","175|Togepi|一[ひと]つ|uno,una cosa","84|Doduo|二[ふた]つ|dos,dos cosas",
      "85|Dodrio|三[みっ]つ|tres,tres cosas","25|Pikachu|一人[ひとり]|una persona,solo","311|Plusle|二人[ふたり]|dos personas","133|Eevee|一回[いっかい]|una vez","220|Swinub|半分[はんぶん]|mitad","151|Mew|全部[ぜんぶ]|todo,todos"
    ],
    direcciones: [
      "160|Feraligatr|上[うえ]|arriba,encima","158|Totodile|下[した]|abajo,debajo","183|Marill|左[ひだり]|izquierda","185|Sudowoodo|右[みぎ]|derecha",
      "161|Sentret|前[まえ]|delante,frente","202|Wobbuffet|後[うし]ろ|detras,atras","186|Politoed|中[なか]|dentro,centro","190|Aipom|外[そと]|fuera,afuera",
      "311|Plusle|隣[となり]|al lado,junto a","731|Pikipek|近[ちか]く|cerca","724|Decidueye|遠[とお]く|lejos","215|Sneasel|北[きた]|norte",
      "229|Houndoom|南[みなみ]|sur","196|Espeon|東[ひがし]|este","198|Murkrow|西[にし]|oeste","967|Cyclizar|まっすぐ|recto,todo recto",
      "95|Onix|角[かど]|esquina","98|Krabby|横[よこ]|lado,al lado","384|Rayquaza|間[あいだ]|entre,en medio","249|Lugia|向[む]こう|al otro lado,alla"
    ],
    verbos1: [
      "143|Snorlax|食[た]べる|comer","260|Swampert|飲[の]む|beber,tomar","252|Treecko|行[い]く|ir","255|Torchic|来[く]る|venir",
      "330|Flygon|帰[かえ]る|volver,regresar","302|Sableye|見[み]る|ver,mirar","280|Ralts|聞[き]く|escuchar,oir,preguntar","282|Gardevoir|話[はな]す|hablar",
      "359|Absol|読[よ]む|leer","350|Milotic|書[か]く|escribir","311|Plusle|買[か]う|comprar","517|Munna|寝[ね]る|dormir,acostarse",
      "163|Hoothoot|起[お]きる|despertarse,levantarse","530|Excadrill|作[つく]る|hacer,crear","503|Samurott|使[つか]う|usar,utilizar","546|Cottonee|遊[あそ]ぶ|jugar,divertirse",
      "501|Oshawott|泳[およ]ぐ|nadar","498|Tepig|走[はし]る|correr","506|Lillipup|歩[ある]く|caminar,andar","529|Drilbur|働[はたら]く|trabajar"
    ],
    verbos2: [
      "65|Alakazam|思[おも]う|pensar,creer","570|Zorua|知[し]る|saber,conocer","199|Slowking|分[わ]かる|entender,comprender","577|Solosis|覚[おぼ]える|recordar,memorizar",
      "607|Litwick|忘[わす]れる|olvidar","610|Axew|教[おし]える|ensenar,decir","585|Deerling|習[なら]う|aprender","531|Audino|待[ま]つ|esperar",
      "551|Sandile|持[も]つ|tener,llevar","509|Purrloin|開[あ]ける|abrir","609|Chandelure|閉[し]める|cerrar","495|Snivy|始[はじ]める|empezar,comenzar",
      "497|Serperior|終[お]わる|terminar,acabar","494|Victini|笑[わら]う|reir,sonreir","613|Cubchoo|泣[な]く|llorar","553|Krookodile|怒[おこ]る|enfadarse,enojarse",
      "399|Bidoof|助[たす]ける|ayudar,salvar","744|Rockruff|探[さが]す|buscar","722|Rowlet|選[えら]ぶ|elegir,escoger","132|Ditto|変[か]える|cambiar"
    ],
    adjetivos1: [
      "157|Typhlosion|大[おお]きい|grande","172|Pichu|小[ちい]さい|pequeno","175|Togepi|新[あたら]しい|nuevo","200|Misdreavus|古[ふる]い|viejo,antiguo",
      "181|Ampharos|高[たか]い|alto,caro","225|Delibird|安[やす]い|barato","208|Steelix|長[なが]い|largo","161|Sentret|短[みじか]い|corto",
      "738|Vikavolt|早[はや]い|rapido,temprano","79|Slowpoke|遅[おそ]い|lento,tarde","392|Infernape|暑[あつ]い|caluroso,caliente","461|Weavile|寒[さむ]い|frio",
      "420|Cherubi|暖[あたた]かい|calido,tibio","418|Buizel|涼[すず]しい|fresco","500|Emboar|強[つよ]い|fuerte","595|Joltik|弱[よわ]い|debil",
      "143|Snorlax|重[おも]い|pesado","742|Cutiefly|軽[かる]い|ligero","785|Tapu Koko|広[ひろ]い|amplio,ancho","771|Pyukumuku|狭[せま]い|estrecho,angosto"
    ],
    adjetivos2: [
      "869|Alcremie|おいしい|delicioso,rico","88|Grimer|まずい|malo de sabor,asqueroso","761|Bounsweet|甘[あま]い|dulce","952|Scovillain|辛[から]い|picante",
      "728|Popplio|楽[たの]しい|divertido,alegre","202|Wobbuffet|面白[おもしろ]い|interesante,gracioso","287|Slakoth|つまらない|aburrido","753|Fomantis|優[やさ]しい|amable,gentil,facil",
      "884|Duraludon|難[むずか]しい|dificil","980|Clodsire|簡単[かんたん]|facil,sencillo","350|Milotic|きれい|bonito,limpio,hermoso","678|Meowstic|静[しず]か|tranquilo,silencioso",
      "494|Victini|にぎやか|animado,concurrido","479|Rotom|便利[べんり]|conveniente,util,practico","700|Sylveon|大切[たいせつ]|importante,valioso","727|Incineroar|危険[きけん]|peligroso",
      "94|Gengar|怖[こわ]い|aterrador,que da miedo","769|Sandygast|悲[かな]しい|triste","25|Pikachu|うれしい|feliz,contento","813|Scorbunny|忙[いそが]しい|ocupado"
    ],
    transporte: [
      "309|Electrike|電車[でんしゃ]|tren,tren electrico","529|Drilbur|地下鉄[ちかてつ]|metro,subterraneo","384|Rayquaza|新幹線[しんかんせん]|tren bala,shinkansen","321|Wailord|バス|autobus,bus",
      "52|Meowth|タクシー|taxi","965|Varoom|車[くるま]|coche,auto","967|Cyclizar|自転車[じてんしゃ]|bicicleta,bici","373|Salamence|飛行機[ひこうき]|avion",
      "131|Lapras|船[ふね]|barco,buque","225|Delibird|切符[きっぷ]|billete,boleto,ticket","181|Ampharos|信号[しんごう]|semaforo,senal","263|Zigzagoon|道[みち]|camino,calle",
      "658|Greninja|橋[はし]|puente","476|Probopass|地図[ちず]|mapa","652|Chesnaught|入口[いりぐち]|entrada","254|Sceptile|出口[でぐち]|salida",
      "376|Metagross|交差点[こうさてん]|cruce,interseccion","707|Klefki|改札[かいさつ]|torno de estacion,barrera de billetes","304|Aron|駐車場[ちゅうしゃじょう]|aparcamiento,parking","436|Bronzor|エレベーター|ascensor,elevador"
    ],
    naturaleza: [
      "351|Castform|天気[てんき]|clima,tiempo","468|Togekiss|晴[は]れ|soleado,despejado","333|Swablu|曇[くも]り|nublado","9|Blastoise|雨[あめ]|lluvia",
      "471|Glaceon|雪[ゆき]|nieve","398|Staraptor|風[かぜ]|viento","25|Pikachu|雷[かみなり]|trueno,rayo","641|Tornadus|台風[たいふう]|tifon",
      "250|Ho-Oh|虹[にじ]|arcoiris","791|Solgaleo|太陽[たいよう]|sol","792|Lunala|月[つき]|luna","484|Palkia|星[ほし]|estrella",
      "6|Charizard|空[そら]|cielo","334|Altaria|雲[くも]|nube","382|Kyogre|海[うみ]|mar,oceano","383|Groudon|山[やま]|montana",
      "8|Wartortle|川[かわ]|rio","149|Dragonite|森[もり]|bosque","421|Cherrim|桜[さくら]|cerezo,flor de cerezo","585|Deerling|季節[きせつ]|estacion del ano,estacion"
    ],
    colores: [
      "390|Chimchar|赤[あか]|rojo","393|Piplup|青[あお]|azul","25|Pikachu|黄色[きいろ]|amarillo","1|Bulbasaur|緑[みどり]|verde",
      "176|Togetic|白[しろ]|blanco","197|Umbreon|黒[くろ]|negro","4|Charmander|オレンジ色[いろ]|naranja","35|Clefairy|ピンク|rosa,rosado",
      "94|Gengar|紫[むらさき]|morado,purpura,violeta","133|Eevee|茶色[ちゃいろ]|marron,cafe","74|Geodude|灰色[はいいろ]|gris","1000|Gholdengo|金色[きんいろ]|dorado,oro",
      "208|Steelix|銀色[ぎんいろ]|plateado,plata","7|Squirtle|水色[みずいろ]|azul claro,celeste","100|Voltorb|丸[まる]|circulo,redondo","932|Nacli|四角[しかく]|cuadrado",
      "361|Snorunt|三角[さんかく]|triangulo","137|Porygon|形[かたち]|forma","201|Unown|線[せん]|linea","132|Ditto|色[いろ]|color"
    ],
    tiempo: [
      "249|Lugia|今[いま]|ahora","5|Charmeleon|今日[きょう]|hoy","250|Ho-Oh|明日[あした]|manana","251|Celebi|昨日[きのう]|ayer",
      "373|Salamence|朝[あさ]|manana,amanecer","383|Groudon|昼[ひる]|mediodia,tarde","197|Umbreon|夜[よる]|noche","808|Meltan|毎日[まいにち]|todos los dias,cada dia",
      "163|Hoothoot|毎週[まいしゅう]|todas las semanas,cada semana","35|Clefairy|毎月[まいつき]|todos los meses,cada mes","483|Dialga|毎年[まいとし]|todos los anos,cada ano","143|Snorlax|週末[しゅうまつ]|fin de semana",
      "529|Drilbur|平日[へいじつ]|dia laborable,entre semana","387|Turtwig|春[はる]|primavera","406|Budew|夏[なつ]|verano","427|Buneary|秋[あき]|otono",
      "478|Froslass|冬[ふゆ]|invierno","483|Dialga|時間[じかん]|tiempo,hora","431|Glameow|予定[よてい]|plan,horario","287|Slakoth|休[やす]み|descanso,vacaciones,festivo"
    ],
    escuela: [
      "246|Larvitar|学校[がっこう]|escuela,colegio","172|Pichu|小学校[しょうがっこう]|escuela primaria,primaria","25|Pikachu|中学校[ちゅうがっこう]|secundaria,instituto","26|Raichu|高校[こうこう]|bachillerato,preparatoria",
      "65|Alakazam|大学[だいがく]|universidad","677|Espurr|教室[きょうしつ]|aula,salon de clases","199|Slowking|授業[じゅぎょう]|clase,leccion","540|Sewaddle|宿題[しゅくだい]|deberes,tarea",
      "813|Scorbunny|試験[しけん]|examen","376|Metagross|テスト|test,examen,prueba","371|Bagon|教科書[きょうかしょ]|libro de texto","201|Unown|辞書[じしょ]|diccionario",
      "448|Lucario|漢字[かんじ]|kanji","810|Grookey|質問[しつもん]|pregunta","812|Rillaboom|答[こた]え|respuesta","447|Riolu|勉強[べんきょう]|estudio,estudiar",
      "257|Blaziken|練習[れんしゅう]|practica,entrenamiento","468|Togekiss|卒業[そつぎょう]|graduacion","912|Quaxly|成績[せいせき]|notas,calificaciones","302|Sableye|黒板[こくばん]|pizarra"
    ],
    trabajo: [
      "912|Quaxly|仕事[しごと]|trabajo,empleo","376|Metagross|会社[かいしゃ]|empresa,compania","924|Tandemaus|会社員[かいしゃいん]|oficinista,empleado","983|Kingambit|社長[しゃちょう]|presidente,jefe de empresa",
      "382|Kyogre|会議[かいぎ]|reunion","938|Tadbulb|給料[きゅうりょう]|salario,sueldo","52|Meowth|アルバイト|trabajo a tiempo parcial","113|Chansey|看護師[かんごし]|enfermero,enfermera",
      "448|Lucario|弁護士[べんごし]|abogado","926|Fidough|料理人[りょうりにん]|cocinero,chef","39|Jigglypuff|歌手[かしゅ]|cantante","648|Meloetta|俳優[はいゆう]|actor,actriz",
      "235|Smeargle|作家[さっか]|escritor,autor","479|Rotom|エンジニア|ingeniero","700|Sylveon|デザイナー|disenador","9|Blastoise|消防士[しょうぼうし]|bombero",
      "965|Varoom|運転手[うんてんしゅ]|conductor,chofer","387|Turtwig|農家[のうか]|agricultor,granjero","676|Furfrou|美容師[びようし]|peluquero,estilista","755|Morelull|夢[ゆめ]|sueno"
    ],
    salud: [
      "113|Chansey|健康[けんこう]|salud,saludable","487|Giratina|病気[びょうき]|enfermedad","613|Cubchoo|風邪[かぜ]|resfriado,catarro","390|Chimchar|熱[ねつ]|fiebre,calor",
      "109|Koffing|せき|tos","54|Psyduck|頭痛[ずつう]|dolor de cabeza","143|Snorlax|腹痛[ふくつう]|dolor de barriga,dolor de estomago","453|Croagunk|薬[くすり]|medicina,medicamento",
      "15|Beedrill|注射[ちゅうしゃ]|inyeccion,vacuna","104|Cubone|けが|herida,lesion","747|Mareanie|痛[いた]い|doloroso,duele","287|Slakoth|疲[つか]れる|cansarse",
      "79|Slowpoke|眠[ねむ]い|tener sueno,somnoliento","494|Victini|元気[げんき]|animado,bien,saludable","531|Audino|救急車[きゅうきゅうしゃ]|ambulancia","158|Totodile|歯医者[はいしゃ]|dentista",
      "45|Vileplume|アレルギー|alergia","562|Yamask|マスク|mascarilla","517|Munna|休[やす]む|descansar","492|Shaymin|治[なお]る|curarse,sanar"
    ],
    compras: [
      "52|Meowth|お金[かね]|dinero","999|Gimmighoul|円[えん]|yen","932|Nacli|値段[ねだん]|precio","479|Rotom|レジ|caja registradora,caja",
      "684|Swirlix|レシート|recibo,ticket de compra","1000|Gholdengo|現金[げんきん]|efectivo,dinero en efectivo","137|Porygon|カード|tarjeta","53|Persian|おつり|cambio,vuelta",
      "311|Plusle|割引[わりびき]|descuento","312|Minun|セール|rebajas,oferta","175|Togepi|無料[むりょう]|gratis,gratuito","181|Ampharos|有料[ゆうりょう]|de pago",
      "225|Delibird|袋[ふくろ]|bolsa","132|Ditto|サイズ|talla,tamano","282|Gardevoir|試着[しちゃく]|probarse ropa","143|Snorlax|注文[ちゅうもん]|pedido,pedir",
      "924|Tandemaus|会計[かいけい]|cuenta,pago","225|Delibird|プレゼント|regalo","25|Pikachu|お土産[みやげ]|recuerdo,souvenir","300|Skitty|買[か]い物[もの]|compras,ir de compras"
    ],
    viajes: [
      "276|Taillow|パスポート|pasaporte","320|Wailmer|荷物[にもつ]|equipaje,maleta","225|Delibird|スーツケース|maleta","176|Togetic|予約[よやく]|reserva,reservar",
      "531|Audino|受付[うけつけ]|recepcion","25|Pikachu|観光[かんこう]|turismo","324|Torkoal|温泉[おんせん]|aguas termales,onsen","38|Ninetales|旅館[りょかん]|posada japonesa,ryokan",
      "681|Aegislash|お城[しろ]|castillo","138|Omanyte|博物館[はくぶつかん]|museo","133|Eevee|動物園[どうぶつえん]|zoologico,zoo","131|Lapras|水族館[すいぞくかん]|acuario",
      "494|Victini|遊園地[ゆうえんち]|parque de atracciones","250|Ho-Oh|景色[けしき]|paisaje,vista","163|Hoothoot|案内[あんない]|guia,informacion","441|Chatot|ガイド|guia turistico,guia",
      "384|Rayquaza|出発[しゅっぱつ]|salida,partida","149|Dragonite|到着[とうちゃく]|llegada","708|Phantump|思[おも]い出[で]|recuerdo,recuerdos","131|Lapras|島[しま]|isla"
    ],
    tecnologia: [
      "479|Rotom|スマホ|movil,celular,smartphone","137|Porygon|パソコン|ordenador,computadora,pc","479|Rotom|テレビ|television,tele","686|Inkay|カメラ|camara",
      "25|Pikachu|ゲーム|juego,videojuego","474|Porygon-Z|インターネット|internet","149|Dragonite|メール|correo,email,mensaje","1008|Miraidon|アプリ|app,aplicacion",
      "376|Metagross|画面[がめん]|pantalla","894|Regieleki|充電[じゅうでん]|carga,cargar bateria","737|Charjabug|電池[でんち]|bateria,pila","235|Smeargle|写真[しゃしん]|foto,fotografia",
      "694|Helioptile|動画[どうが]|video","547|Whimsicott|音楽[おんがく]|musica","371|Bagon|本[ほん]|libro","684|Swirlix|ノート|cuaderno,libreta",
      "190|Aipom|ペン|boligrafo,pluma","201|Unown|鉛筆[えんぴつ]|lapiz","212|Scizor|はさみ|tijeras","798|Kartana|紙[かみ]|papel"
    ],
    emociones: [
      "370|Luvdisc|愛[あい]|amor","763|Tsareena|恋[こい]|romance,amor romantico","743|Ribombee|幸[しあわ]せ|felicidad,feliz","728|Popplio|楽[たの]しみ|ilusion,diversion",
      "531|Audino|安心[あんしん]|alivio,tranquilidad","54|Psyduck|心配[しんぱい]|preocupacion","778|Mimikyu|不安[ふあん]|ansiedad,inquietud","816|Sobble|緊張[きんちょう]|nervios,tension",
      "777|Togedemaru|驚[おどろ]く|sorprenderse","35|Clefairy|恥[は]ずかしい|avergonzado,verguenza","104|Cubone|寂[さび]しい|solitario,triste,soledad","553|Krookodile|悔[くや]しい|frustrante,rabia",
      "509|Purrloin|羨[うらや]ましい|envidiable,envidia","492|Shaymin|感謝[かんしゃ]|gratitud,agradecimiento","468|Togekiss|感動[かんどう]|emocion,conmoverse","789|Cosmog|希望[きぼう]|esperanza",
      "448|Lucario|自信[じしん]|confianza,seguridad","56|Mankey|ストレス|estres","280|Ralts|気持[きも]ち|sentimiento,sensacion","429|Mismagius|心[こころ]|corazon,alma,mente"
    ],
    preguntas: [
      "355|Duskull|何[なに]|que","132|Ditto|だれ|quien","299|Nosepass|どこ|donde","483|Dialga|いつ|cuando",
      "54|Psyduck|なぜ|por que","199|Slowking|どうして|por que","65|Alakazam|どう|como","52|Meowth|いくら|cuanto cuesta,cuanto",
      "175|Togepi|いくつ|cuantos,que edad","201|Unown|どれ|cual","311|Plusle|そして|y,entonces,luego","202|Wobbuffet|でも|pero,sin embargo",
      "359|Absol|しかし|sin embargo,no obstante","448|Lucario|だから|por eso,por lo tanto","251|Celebi|それから|despues,y luego","235|Smeargle|たとえば|por ejemplo",
      "151|Mew|もし|si,en caso de","79|Slowpoke|たぶん|quiza,tal vez,probablemente","808|Meltan|いつも|siempre","607|Litwick|ぜんぜん|en absoluto,nada"
    ],
    ocio: [
      "815|Cinderace|サッカー|futbol","125|Electabuzz|野球[やきゅう]|beisbol","68|Machamp|バスケットボール|baloncesto,basquet","25|Pikachu|テニス|tenis",
      "131|Lapras|水泳[すいえい]|natacion","539|Sawk|空手[からて]|karate","538|Throh|柔道[じゅうどう]|judo","679|Honedge|剣道[けんどう]|kendo",
      "77|Ponyta|ランニング|correr,running","74|Geodude|登山[とざん]|senderismo,montanismo","4|Charmander|キャンプ|camping,acampar","129|Magikarp|釣[つ]り|pesca,pescar",
      "39|Jigglypuff|カラオケ|karaoke","133|Eevee|アニメ|anime","235|Smeargle|漫画[まんが]|manga,comic","849|Toxtricity|ギター|guitarra",
      "648|Meloetta|ピアノ|piano","235|Smeargle|絵[え]|dibujo,pintura","741|Oricorio|ダンス|baile,danza","506|Lillipup|散歩[さんぽ]|paseo,caminata"
    ],
    mundo: [
      "25|Pikachu|日本[にほん]|japon","906|Sprigatito|スペイン|espana","650|Chespin|フランス|francia","628|Braviary|アメリカ|estados unidos,eeuu",
      "810|Grookey|イギリス|reino unido,inglaterra","445|Garchomp|ドイツ|alemania","926|Fidough|イタリア|italia","674|Pancham|中国[ちゅうごく]|china",
      "38|Ninetales|韓国[かんこく]|corea,corea del sur","149|Dragonite|外国[がいこく]|extranjero,pais extranjero","716|Xerneas|世界[せかい]|mundo","389|Torterra|地球[ちきゅう]|tierra,planeta tierra",
      "789|Cosmog|宇宙[うちゅう]|universo,espacio","133|Eevee|日本語[にほんご]|japones,idioma japones","835|Yamper|英語[えいご]|ingles","909|Fuecoco|スペイン語[ご]|espanol",
      "701|Hawlucha|祭[まつ]り|festival","806|Blacephalon|花火[はなび]|fuegos artificiales","503|Samurott|侍[さむらい]|samurai","658|Greninja|忍者[にんじゃ]|ninja"
    ],
    expresiones: [
      "196|Espeon|おはよう|buenos dias","25|Pikachu|こんにちは|hola,buenas tardes","197|Umbreon|こんばんは|buenas noches","39|Jigglypuff|おやすみ|buenas noches,que descanses",
      "492|Shaymin|ありがとう|gracias","54|Psyduck|ごめんなさい|lo siento,perdon","831|Wooloo|すみません|disculpa,perdon,por favor","175|Togepi|お願[ねが]いします|por favor",
      "143|Snorlax|いただきます|buen provecho,gracias por la comida","446|Munchlax|ごちそうさま|estaba delicioso,gracias por la comida","531|Audino|大丈夫[だいじょうぶ]|esta bien,no pasa nada","384|Rayquaza|すごい|increible,genial,asombroso",
      "133|Eevee|かわいい|lindo,mono,bonito","448|Lucario|かっこいい|genial,guay,atractivo","494|Victini|頑張[がんば]って|animo,esfuerzate","235|Smeargle|趣味[しゅみ]|hobby,aficion,pasatiempo",
      "492|Shaymin|旅行[りょこう]|viaje,viajar","869|Alcremie|料理[りょうり]|cocina,cocinar","35|Clefairy|映画[えいが]|pelicula,cine","815|Cinderace|スポーツ|deporte,deportes"
    ]
  };

  /* -----------------------------------------------------------------------
     4. CONSTRUIR BASE DE DATOS DE VOCABULARIO (EXPUESTA EN WINDOW)
     ----------------------------------------------------------------------- */
  const VOCAB_DB = [];
  const VOCAB_CAT_MAP = {};

  VOCAB_CATEGORIES.forEach(cat => {
    VOCAB_CAT_MAP[cat.id] = [];
    (VOCAB_RAW[cat.id] || []).forEach(line => {
      const [dexStr, poke, rubySpec, esStr] = line.split("|");
      const parsed = parseRubySpec(rubySpec.trim());
      const entry = {
        uid: `V_${cat.id}_${dexStr}_${parsed.plain}`,
        isVocab: true,
        catId: cat.id,
        catName: cat.name,
        catIcon: cat.icon,
        level: cat.lv,
        shiny: false,
        dex: parseInt(dexStr, 10),
        poke: poke.trim(),
        kanji: parsed.plain,
        rubyHtml: parsed.html,
        readings: [parsed.reading],
        displayReading: parsed.displayReading,
        meanings: esStr.split(",").map(s => s.trim()).filter(Boolean),
        extraMeanings: []
      };
      VOCAB_DB.push(entry);
      VOCAB_CAT_MAP[cat.id].push(entry);
    });
  });

  window.VOCAB_DB = VOCAB_DB;
  window.VOCAB_CAT_MAP = VOCAB_CAT_MAP;
  window.VOCAB_CATEGORIES = VOCAB_CATEGORIES;

  /* -----------------------------------------------------------------------
     5. SAVE COMPATIBLE + 5 LOGROS DE VOCABULARIO (ANTES DEL PLATINO!)
     ----------------------------------------------------------------------- */
  function ensureVocabSave() {
    if (!SAVE.currentVocabCat || !VOCAB_CAT_MAP[SAVE.currentVocabCat]) SAVE.currentVocabCat = "frutas";
    if (!SAVE.completedVocabCats || typeof SAVE.completedVocabCats !== "object") SAVE.completedVocabCats = {};
  }
  ensureVocabSave();

  const _prevLoadV = loadSave;
  loadSave = function () { const s = _prevLoadV(); SAVE = s; ensureVocabSave(); return SAVE; };
  const _prevDefV = defaultSave;
  defaultSave = function () { const s = _prevDefV(); s.currentVocabCat = "frutas"; s.completedVocabCats = {}; return s; };

  function countVocabCaptured() { return VOCAB_DB.filter(e => isCaptured(e.uid)).length; }
  function countCompletedVocabCats() {
    return VOCAB_CATEGORIES.filter(c => {
      const list = VOCAB_CAT_MAP[c.id] || [];
      return list.length > 0 && list.every(e => isCaptured(e.uid));
    }).length;
  }

  const vocabAchs = [
    { id:"voc_10",    icon:"🍎", name:"Primeras Palabras",    desc:"Captura 10 palabras en Vocabulario (5/5).",             coins:200,  reward:null, check:()=>countVocabCaptured()>=10 },
    { id:"voc_50",    icon:"🏪", name:"Paseo por Shibuya",    desc:"Captura 50 palabras en Vocabulario (5/5).",             coins:800,  reward:null, check:()=>countVocabCaptured()>=50 },
    { id:"voc_150",   icon:"🗣️", name:"Conversador Fluido",   desc:"Captura 150 palabras en Vocabulario (5/5).",            coins:3000, reward:null, check:()=>countVocabCaptured()>=150 },
    { id:"voc_400",   icon:"🎌", name:"Maestro Cotidiano",    desc:"Captura 400 palabras en Vocabulario (5/5).",            coins:10000,reward:null, check:()=>countVocabCaptured()>=400 },
    { id:"voc_cat_1", icon:"🏅", name:"Experto Temático",     desc:"Completa al 100% cualquier categoría de Vocabulario.",  coins:1500, reward:null, check:()=>countCompletedVocabCats()>=1 }
  ];
  const platPos = ACHIEVEMENTS.findIndex(a => a.id === "platinum_master");
  if (platPos >= 0) ACHIEVEMENTS.splice(platPos, 0, ...vocabAchs);
  else ACHIEVEMENTS.push(...vocabAchs);

  /* -----------------------------------------------------------------------
     6. BOTÓN 📚 VOCABULARIO Y MODAL DE 32 CATEGORÍAS
     ----------------------------------------------------------------------- */
  const modeBar = document.getElementById("modeSwitcherBar");
  if (modeBar && !document.getElementById("btnModeVocab")) {
    const vBtn = document.createElement("button");
    vBtn.id = "btnModeVocab";
    vBtn.className = "mode-btn";
    vBtn.title = "32 categorías temáticas de vocabulario japonés real";
    vBtn.onclick = () => switchGameMode("vocab");
    const compBtn = document.getElementById("btnModeCompound");
    if (compBtn && compBtn.nextSibling) modeBar.insertBefore(vBtn, compBtn.nextSibling);
    else modeBar.appendChild(vBtn);
  }

  document.body.insertAdjacentHTML("beforeend", `
    <div class="modal-backdrop" id="vocabCatsModal">
      <div class="pmd-box modal-card">
        <div class="modal-header">
          <div class="modal-title">📚 CATEGORÍAS DE VOCABULARIO (32 TEMAS · ${VOCAB_DB.length} PALABRAS)</div>
          <button class="btn btn-red" onclick="closeModal('vocabCatsModal')">✖ CERRAR</button>
        </div>
        <div class="modal-body"><div class="vocab-cat-grid" id="vocabCatGrid"></div></div>
      </div>
    </div>
  `);

  window.openVocabCatsModal = function () {
    isPaused = true; SFX.click();
    const grid = document.getElementById("vocabCatGrid"); grid.innerHTML = "";
    VOCAB_CATEGORIES.forEach(cat => {
      const list = VOCAB_CAT_MAP[cat.id] || [];
      const cap = list.filter(e => isCaptured(e.uid)).length;
      const pct = list.length ? Math.round((cap / list.length) * 100) : 0;
      const card = document.createElement("div");
      card.className = "vocab-cat-card" + (SAVE.currentVocabCat === cat.id ? " active" : "") + (pct === 100 ? " done" : "");
      card.innerHTML = `
        <div class="vocab-cat-head"><span>${cat.icon} TEMA</span><span style="color:${pct===100?"#ffd166":"#a9b4d0"}">${cap}/${list.length}</span></div>
        <div class="vocab-cat-name">${cat.name}</div>
        <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
      `;
      card.onclick = () => {
        SAVE.currentVocabCat = cat.id; SAVE.gameMode = "vocab"; persistSave(); SFX.discover();
        document.getElementById("vocabCatsModal").classList.remove("open");
        startEncounter();
      };
      grid.appendChild(card);
    });
    document.getElementById("vocabCatsModal").classList.add("open");
  };

  /* -----------------------------------------------------------------------
     7. MOTOR BIDIRECCIONAL (ESPAÑOL <-> 日本語), 50/50 Y VOCAB-DEX
     ----------------------------------------------------------------------- */
  function isVocabMode() { return SAVE.gameMode === "vocab"; }
  function getCurVocabCat() { return VOCAB_CATEGORIES.find(c => c.id === SAVE.currentVocabCat) || VOCAB_CATEGORIES[0]; }

  function getVocabPoolInfo(catId) {
    const entries = VOCAB_CAT_MAP[catId] || [];
    const seen = entries.filter(e => getProg(e.uid).seen);
    const captured = entries.filter(e => isCaptured(e.uid));
    const activeUncaptured = seen.filter(e => !isCaptured(e.uid));
    const unseen = entries.filter(e => !getProg(e.uid).seen);
    return { entries, seen, captured, activeUncaptured, unseen };
  }

  const _prevSwitchV = window.switchGameMode;
  window.switchGameMode = function (mode) {
    if (mode === "vocab") { SAVE.gameMode = "vocab"; persistSave(); SFX.discover(); startEncounter(); return; }
    _prevSwitchV(mode);
  };

  const _prevPickV = pickNextEntry;
  pickNextEntry = function (forceDiscover = false) {
    if (!isVocabMode()) return _prevPickV(forceDiscover);
    const info = getVocabPoolInfo(SAVE.currentVocabCat);
    if (!info.entries.length) return null;
    if (info.unseen.length > 0) {
      if (forceDiscover || info.seen.length === 0 || info.activeUncaptured.length < 4) return info.unseen[0];
      if (info.activeUncaptured.length < 7 && Math.random() < 0.25) return info.unseen[0];
    }
    const active = info.activeUncaptured.filter(e => e.uid !== lastEntryUid);
    const captured = info.captured.filter(e => e.uid !== lastEntryUid);
    const reviewChance = Math.min(0.50, captured.length * 0.10);
    const doReview = captured.length > 0 && (active.length === 0 || Math.random() < reviewChance);
    if (!doReview && active.length > 0) {
      const scored = active.map((e, i) => ({ e, w: (i >= active.length - 4 ? 4 : 2) + (7 - getProg(e.uid).count) }));
      let r = Math.random() * scored.reduce((s, x) => s + x.w, 0);
      for (const x of scored) { r -= x.w; if (r <= 0) return x.e; }
      return scored[scored.length - 1].e;
    }
    if (captured.length > 0) {
      const pool = Math.random() < 0.5 ? captured.slice(-12) : captured;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return info.activeUncaptured[0] || info.seen[0];
  };

  const _prevDrawBgV = drawBackground;
  drawBackground = function (time) {
    if (isVocabMode()) {
      const cat = getCurVocabCat(), savedLv = SAVE.currentLevel;
      SAVE.currentLevel = cat.lv; _prevDrawBgV(time); SAVE.currentLevel = savedLv;
      return;
    }
    _prevDrawBgV(time);
  };

  // RENDER BIDIRECCIONAL:
  // - Modo ESPAÑOL (inputMode === "es"): muestra JAPONÉS con <ruby> -> escribes ESPAÑOL
  // - Modo 日本語   (inputMode === "jp"): muestra ESPAÑOL (ej. "manzana") -> escribes JAPONÉS ("ringo" / "りんご")!
  function renderVocabCardDisplay(entry) {
    const chEl = document.getElementById("kanjiChar");
    const furiEl = document.getElementById("kanjiFurigana");
    const romEl = document.getElementById("kanjiRomajiHint");
    const ttsBtn = document.getElementById("btnKanjiTTS");

    if (entry && entry.isVocab) {
      const isMob = document.body.classList.contains("mobile-typing");

      if (SAVE.inputMode === "jp") {
        // MODO ESPAÑOL -> JAPONÉS: aparece "manzana" y tú escribes "ringo" / "りんご"!
        furiEl.style.display = "block";
        furiEl.style.minHeight = "18px";
        furiEl.classList.remove("hidden");
        furiEl.textContent = `${entry.catIcon} ${entry.catName}`;

        const esText = entry.meanings[0];
        const len = esText.length;
        const size = isMob
          ? (len <= 9 ? "28px" : len <= 16 ? "22px" : "18px")
          : (len <= 9 ? "38px" : len <= 16 ? "30px" : "24px");
        chEl.style.fontSize = size;
        chEl.innerHTML = `<span class="vocab-es-prompt">${esText}</span>`;
        romEl.textContent = "🇯🇵 Escribe en japonés (Romaji o Kana)";
        if (ttsBtn) ttsBtn.style.display = "none"; // No chivar el audio antes de responder
      } else {
        // MODO JAPONÉS -> ESPAÑOL: aparece la palabra en japonés con <ruby> natural!
        furiEl.textContent = "";
        furiEl.style.minHeight = "0px";
        furiEl.style.display = "none";

        const len = Array.from(entry.kanji).length;
        const size = isMob
          ? (len <= 3 ? "36px" : len <= 5 ? "28px" : len <= 7 ? "22px" : "18px")
          : (len <= 3 ? "52px" : len <= 5 ? "40px" : len <= 7 ? "32px" : "26px");
        chEl.style.fontSize = size;
        chEl.innerHTML = `<span class="vocab-ruby ${SAVE.furigana ? "" : "hide-furi"}">${entry.rubyHtml}</span>`;
        romEl.textContent = (SAVE.furigana && SAVE.romajiHint) ? kanaToRomajiFlex(entry.readings[0]) : "";
        if (ttsBtn) ttsBtn.style.display = "";
      }
    } else {
      furiEl.style.display = "";
      furiEl.style.minHeight = "24px";
      if (ttsBtn) ttsBtn.style.display = "";
    }
  }

  const _prevStartV = startEncounter;
  startEncounter = function (specificEntry = null, forceDiscover = false) {
    _prevStartV(specificEntry, forceDiscover);
    renderVocabCardDisplay(currentEntry);
    // Si estamos en modo JP (ES -> JP), cancelar auto-speak inicial para no chivar la respuesta
    if (currentEntry && currentEntry.isVocab && SAVE.inputMode === "jp" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    updateTopHUD();
  };

  // Al cambiar entre modo ESPAÑOL y modo 日本語, voltear la tarjeta al instante!
  const _prevToggleInputV = toggleInputMode;
  toggleInputMode = function () {
    _prevToggleInputV();
    if (currentEntry && currentEntry.isVocab) {
      renderVocabCardDisplay(currentEntry);
      setDialogue(
        SAVE.inputMode === "jp"
          ? `🇯🇵 Escribe "${currentEntry.meanings[0]}" en japonés (Romaji, Hiragana, Katakana o Kanji).`
          : `🇪🇸 Escribe el significado en español de esta palabra japonesa.`,
        ""
      );
    }
  };

  const _prevUpdateFuriV = updateFuriganaUI;
  updateFuriganaUI = function () {
    _prevUpdateFuriV();
    if (currentEntry && currentEntry.isVocab) renderVocabCardDisplay(currentEntry);
  };

  const _prevForceNewV = forceNewKanji;
  forceNewKanji = function () {
    if (!isVocabMode()) return _prevForceNewV();
    if (isAnimating) return;
    if (!getVocabPoolInfo(SAVE.currentVocabCat).unseen.length) {
      setDialogue("🌟 ¡Ya descubriste todas las palabras de esta categoría! Elige otra en 🗺️ NIVELES.", "gold");
      return;
    }
    startEncounter(null, true);
  };

  const _prevCheckAnsV = checkAnswerMatch;
  checkAnswerMatch = function (rawInput, entry) {
    if (entry && entry.isVocab && SAVE.inputMode === "jp") {
      const raw = rawInput.trim();
      if (!raw) return false;
      if (raw === entry.kanji || raw === entry.displayReading) return true;
      const uClean = cleanKanaForCompare(raw);
      const tClean = cleanKanaForCompare(entry.readings[0]);
      const tRom = kanaToRomajiFlex(entry.readings[0]);
      return uClean === tClean || raw.toLowerCase().trim() === tRom;
    }
    return _prevCheckAnsV(rawInput, entry);
  };

  const _prevOpenDiscV = openDiscoveryModal;
  openDiscoveryModal = function (entry) {
    _prevOpenDiscV(entry);
    if (entry && entry.isVocab) {
      document.getElementById("discTitle").textContent = `${entry.catIcon} ¡NUEVA PALABRA DE VOCABULARIO!`;
      document.getElementById("discLevelBadge").textContent = `${entry.catIcon} ${entry.catName.toUpperCase()}`;
      const dk = document.getElementById("discKanji");
      const len = Array.from(entry.kanji).length;
      dk.style.fontSize = len <= 3 ? "56px" : len <= 5 ? "42px" : "30px";
      dk.innerHTML = `<span class="vocab-ruby">${entry.rubyHtml}</span>`;
      document.getElementById("discReading").textContent = entry.displayReading;
      document.getElementById("discRomaji").textContent = kanaToRomajiFlex(entry.readings[0]);
      if (SAVE.autoSpeak && window.speakJapanese) window.speakJapanese(entry.readings[0]);
    }
  };

  const _prevCorrectV = handleCorrectCapture;
  handleCorrectCapture = function () {
    const e = currentEntry, prev = e ? getProg(e.uid).count : 5;
    _prevCorrectV();
    // En modo JP (ES -> JP), pronunciar en japonés al acertar para reforzar el oído!
    if (e && e.isVocab && SAVE.inputMode === "jp" && SAVE.autoSpeak && window.speakJapanese) {
      window.speakJapanese(e.readings[0]);
    }
    if (e && e.isVocab && prev < 5 && getProg(e.uid).count >= 5) {
      const list = VOCAB_CAT_MAP[e.catId] || [];
      if (list.length && !SAVE.completedVocabCats[e.catId] && list.every(x => isCaptured(x.uid))) {
        SAVE.completedVocabCats[e.catId] = Date.now();
        SAVE.coins += 1000;
        SAVE.stats.totalCoinsEarned = (SAVE.stats.totalCoinsEarned || 0) + 1000;
        persistSave();
        setTimeout(() => { SFX.capture(); spawnFloatMsg(`🏅 ¡${e.catName.toUpperCase()} AL 100%! +1.000🪙`, "#ffd166"); }, 1200);
      }
      checkAchievements();
    }
  };

  const _prevHudV = updateTopHUD;
  updateTopHUD = function () {
    _prevHudV();
    const bv = document.getElementById("btnModeVocab");
    if (bv) {
      bv.className = "mode-btn" + (isVocabMode() ? " active-vocab" : "");
      bv.textContent = `📚 VOCAB (${countVocabCaptured()}/${VOCAB_DB.length})`;
    }
    if (isVocabMode()) {
      ["btnModeKanji","btnModeCompound","btnModeSupreme","btnModeMistakes","btnModeTryhardK","btnModeTryhardC"].forEach(id => {
        const el = document.getElementById(id); if (el) el.className = "mode-btn";
      });
      const cat = getCurVocabCat(), info = getVocabPoolInfo(cat.id);
      document.getElementById("statCaptured").textContent = countVocabCaptured();
      document.getElementById("statTotal").textContent = VOCAB_DB.length;
      const b = document.getElementById("levelBadge");
      b.textContent = `${cat.icon} VOCAB`; b.className = "level-badge";
      document.getElementById("levelName").textContent = `📚 ${cat.name.toUpperCase()}`;
      document.getElementById("levelSub").textContent =
        `${info.captured.length}/${info.entries.length} capturadas · ${SAVE.inputMode==="jp"?"🇪🇸→🇯🇵 Escribe en japonés":"🇯🇵→🇪🇸 Escribe en español"}`;
      document.getElementById("poolStatus").textContent =
        `En práctica: ${info.activeUncaptured.length} | Descubiertas: ${info.seen.length}/${info.entries.length}`;
    }
  };

  const _prevOpenLvV = openLevelsModal;
  openLevelsModal = function () { if (isVocabMode()) { openVocabCatsModal(); return; } _prevOpenLvV(); };

  const _prevOpenDexV = openDexModal;
  openDexModal = function () {
    if (!isVocabMode()) return _prevOpenDexV();
    isPaused = true; SFX.click();
    const sel = document.getElementById("dexLevelFilter");
    sel.innerHTML = `<option value="all">Todas las categorías (${VOCAB_DB.length})</option>` +
      VOCAB_CATEGORIES.map(c => `<option value="${c.id}">${c.icon} ${c.name} (${(VOCAB_CAT_MAP[c.id]||[]).length})</option>`).join("");
    sel.value = SAVE.currentVocabCat;
    document.getElementById("dexModalTitle").textContent = `📖 VOCAB-DEX (${countVocabCaptured()}/${VOCAB_DB.length})`;
    document.getElementById("dexDetailBox").classList.remove("open");
    renderDex(); document.getElementById("dexModal").classList.add("open");
  };

  const _prevRenderDexV = renderDex;
  renderDex = function () {
    if (!isVocabMode()) return _prevRenderDexV();
    const catF = document.getElementById("dexLevelFilter").value, stF = document.getElementById("dexStatusFilter").value;
    const q = normalizeSpanish(document.getElementById("dexSearch").value), grid = document.getElementById("dexGrid");
    grid.innerHTML = "";
    const filtered = VOCAB_DB.filter(e => {
      if (catF !== "all" && e.catId !== catF) return false;
      const p = getProg(e.uid);
      if (stF === "captured" && p.count < 5) return false;
      if (stF === "progress" && !(p.seen && p.count >= 1 && p.count < 5)) return false;
      if (stF === "seen" && !(p.seen && p.count === 0)) return false;
      if (stF === "unseen" && p.seen) return false;
      if (q) {
        const hay = normalizeSpanish(`${e.kanji} ${e.readings[0]} ${kanaToRomajiFlex(e.readings[0])} ${e.meanings.join(" ")} ${e.poke}`);
        if (!hay.includes(q) && !e.kanji.includes(q)) return false;
      }
      return true;
    });
    if (!filtered.length) { grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-muted);">Sin resultados.</div>`; return; }

    filtered.slice(0, 250).forEach(e => {
      const p = getProg(e.uid), cap = p.count >= 5, len = Array.from(e.kanji).length;
      const fs = len <= 3 ? "22px" : len <= 5 ? "17px" : "14px";
      const cell = document.createElement("div");
      cell.className = "dex-cell" + (cap ? " captured" : "") + (!p.seen ? " unseen" : "");
      const pips = Array.from({ length: 5 }, (_, i) => `<span class="dex-pip ${cap?"done":i<p.count?"on":""}"></span>`).join("");
      if (!p.seen) {
        cell.innerHTML = `<div class="dex-cell-num"><span>${e.catIcon}</span><span>#${pad4(e.dex)}</span></div><div style="height:54px;display:flex;align-items:center;justify-content:center;font-family:var(--font-pixel);color:#4a587d;">?</div><div class="dex-cell-kanji" style="color:#4a587d;font-size:22px;">？？？</div><div class="dex-cell-es" style="color:#58678f;">Sin descubrir</div><div class="dex-pips">${pips}</div>`;
      } else {
        cell.innerHTML = `<div class="dex-cell-num"><span>${e.catIcon}</span><span>#${pad4(e.dex)}</span></div><img class="dex-cell-img pixel-art ${(!cap&&SAVE.silhouetteUntil5)?"silhouette":""}" alt="${e.poke}"><div class="dex-cell-kanji" style="font-size:${fs};"><span class="vocab-ruby">${e.rubyHtml}</span></div><div class="dex-cell-es">${e.meanings[0]}</div><div class="dex-pips">${pips}</div>`;
        setPortraitWithFallback(cell.querySelector("img"), e.dex, false, cap ? "Happy" : "Normal");
        cell.onclick = () => showVocabDexDetail(e);
      }
      grid.appendChild(cell);
    });
  };

  function showVocabDexDetail(e) {
    SFX.click(); const p = getProg(e.uid), cap = p.count >= 5, box = document.getElementById("dexDetailBox");
    box.classList.add("open");
    box.innerHTML = `
      <div class="pmd-portrait-frame" style="width:84px;height:84px;flex-shrink:0;"><img id="vDetImg" class="pixel-art ${(!cap&&SAVE.silhouetteUntil5)?"silhouette":""}" alt="${e.poke}"></div>
      <div style="flex:1;min-width:190px;">
        <div style="font-family:var(--font-pixel);font-size:10px;color:#4cc9f0;">${e.catIcon} ${e.catName.toUpperCase()} · #${pad4(e.dex)} ${cap||!SAVE.silhouetteUntil5?e.poke.toUpperCase():"???"}</div>
        <div style="margin:6px 0;font-family:var(--font-kanji);font-weight:700;font-size:34px;"><span class="vocab-ruby">${e.rubyHtml}</span> <button class="btn btn-blue" style="padding:4px 7px;" onclick="window.speakJapanese && window.speakJapanese('${e.readings[0]}')">🗣️</button></div>
        <div style="font-size:19px;color:var(--accent-yellow);">${e.displayReading} (${kanaToRomajiFlex(e.readings[0])})</div>
        <div style="font-size:21px;color:var(--accent-green);"><strong>${e.meanings.join(", ")}</strong></div>
        <div style="font-size:17px;color:var(--text-muted);">Progreso: ${p.count}/5 ${cap?"✅ ¡CAPTURADO!":""}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <button class="btn btn-green" id="btnVPrac">🎯 PRACTICAR</button>
        ${cap ? `<button class="btn btn-primary" id="btnVBud">🐾 COMPAÑERO</button>` : ""}
      </div>`;
    setPortraitWithFallback(document.getElementById("vDetImg"), e.dex, false, cap ? "Joyous" : "Normal");
    document.getElementById("btnVPrac").onclick = () => { SAVE.currentVocabCat = e.catId; SAVE.gameMode = "vocab"; persistSave(); document.getElementById("dexModal").classList.remove("open"); startEncounter(e); };
    if (cap) document.getElementById("btnVBud").onclick = () => { SAVE.equipped.buddy = { dex:e.dex, poke:e.poke, shiny:false }; persistSave(); SFX.buy(); applyCosmetics(); };
    box.scrollIntoView({ behavior:"smooth", block:"nearest" });
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.getElementById("vocabCatsModal").classList.contains("open")) closeModal("vocabCatsModal");
  });

  checkAchievements(true);
  updateTopHUD();
  if (isVocabMode()) startEncounter();
})();
