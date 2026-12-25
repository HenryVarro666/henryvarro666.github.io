// Spaces delimit morae. A leading + marks the extra beat in the second word.
function word(id, beats, written, zh, en) {
  const parts = beats.split(" ");
  const accent = parts.findIndex(b => b.startsWith("+"));
  const morae = parts.map(b => b.replace("+", ""));
  const kana = morae.join("");
  return {id, clip: "words/" + id, kana, written, morae, accent, zh, en};
}
// The nucleus is the last high mora before a drop, or zero for heiban.
// 0 and a final nucleus have the same contour until a particle follows.
function pitch(id, kana, written, zh, en, nucleus) {
  const beats = [...kana].reduce((parts, c) => {
    if (/[ゃゅょャュョ]/.test(c)) parts[parts.length - 1] += c;
    else parts.push(c);
    return parts;
  }, []);
  const pattern = beats.map((_, i) => {
    if (nucleus === 1) return i === 0 ? "H" : "L";
    return i === 0 || (nucleus && i >= nucleus) ? "L" : "H";
  }).join("");
  return {...word(id, beats.join(" "), written, zh, en), nucleus, pattern};
}
export const rhythmGroups = ["long", "sokuon", "nasal"];
const costume = word("ishou", "い しょ う", "衣装", "戏服", "costume");
export const pairs = {
  long: [
    [word("obasan", "お ば さ ん", "", "阿姨", "aunt"), word("obaasan", "お ば +あ さ ん", "", "奶奶", "grandmother")],
    [word("ojisan", "お じ さ ん", "", "叔叔", "uncle"), word("ojiisan", "お じ +い さ ん", "", "爷爷", "grandfather")],
    [word("biru", "ビ ル", "", "大楼", "building"), word("biiru", "ビ +ー ル", "", "啤酒", "beer")],
    [word("yuki", "ゆ き", "雪", "雪", "snow"), word("yuuki", "ゆ +う き", "勇気", "勇气", "courage")],
    [word("tori", "と り", "鳥", "鸟", "bird"), word("toori", "と +お り", "通り", "街道", "street")],
    [word("kare", "か れ", "彼", "他", "he"), word("karee", "カ レ +ー", "", "咖喱", "curry")],
    [word("okashi", "お か し", "お菓子", "点心", "sweets"), word("okashii", "お か し +い", "", "奇怪的", "strange")],
    [word("sakka", "さ っ か", "作家", "作家", "author"), word("sakkaa", "サ ッ カ +ー", "", "足球", "soccer")]
  ],
  sokuon: [
    [word("oto", "お と", "音", "声音", "sound"), word("otto", "お +っ と", "夫", "丈夫", "husband")],
    [word("machi", "ま ち", "町", "城镇", "town"), word("matchi", "マ +ッ チ", "", "火柴", "matchstick")],
    [word("aka", "あ か", "赤", "红色", "red"), word("akka", "あ +っ か", "悪化", "恶化", "worsening")],
    [word("ika", "い か", "烏賊", "鱿鱼", "squid"), word("ikka", "い +っ か", "一家", "一家人", "family")],
    [word("saki", "さ き", "先", "前方", "ahead"), word("sakki", "さ +っ き", "", "刚才", "just now")],
    [word("gaka", "が か", "画家", "画家", "painter"), word("gakka", "が +っ か", "学科", "学科", "department")],
    [word("jiken", "じ け ん", "事件", "事件", "incident"), word("jikken", "じ +っ け ん", "実験", "实验", "experiment")],
    [costume, word("isshou", "い +っ しょ う", "一生", "一辈子", "lifetime")]
  ],
  nasal: [
    [word("kaji", "か じ", "火事", "火灾", "fire"), word("kanji", "か +ん じ", "漢字", "汉字", "kanji")],
    [word("eki", "え き", "駅", "车站", "station"), word("enki", "え +ん き", "延期", "延期", "postponement")],
    [word("aki", "あ き", "秋", "秋天", "autumn"), word("anki", "あ +ん き", "暗記", "背诵", "memorization")],
    [word("ike", "い け", "池", "池塘", "pond"), word("iken", "い け +ん", "意見", "意见", "opinion")],
    [word("kaba", "カ バ", "", "河马", "hippo"), word("kaban", "か ば +ん", "鞄", "包", "bag")],
    [word("teki", "て き", "敵", "敌人", "enemy"), word("tenki", "て +ん き", "天気", "天气", "weather")],
    [word("kiri", "き り", "霧", "雾", "fog"), word("kirin", "キ リ +ン", "", "长颈鹿", "giraffe")],
    [costume, word("inshou", "い +ん しょ う", "印象", "印象", "impression")]
  ],
  pitch: [
    [pitch("rain", "あめ", "雨", "雨水", "rain", 1), pitch("candy", "あめ", "飴", "糖果", "candy", 0)],
    [pitch("chopsticks", "はし", "箸", "筷子", "chopsticks", 1), pitch("bridge", "はし", "橋", "桥", "bridge", 2)],
    [pitch("now", "いま", "今", "现在", "now", 1), pitch("living-room", "いま", "居間", "客厅", "living room", 2)],
    [pitch("morning", "あさ", "朝", "早晨", "morning", 1), pitch("hemp", "あさ", "麻", "麻纤维", "hemp", 2)],
    [pitch("doctor", "いし", "医師", "医生", "doctor", 1), pitch("stone", "いし", "石", "石头", "stone", 2)],
    [pitch("white", "しろ", "白", "白色", "white", 1), pitch("castle", "しろ", "城", "城堡", "castle", 0)],
    [pitch("autumn", "あき", "秋", "秋天", "autumn", 1), pitch("vacant", "あき", "空き", "空位", "vacancy", 0)],
    [pitch("cut", "きる", "切る", "切开", "cut", 1), pitch("wear", "きる", "着る", "穿上", "put on", 0)]
  ]
};
export const groupLabels = {
  long: ["长音", "Long vowels"],
  sokuon: ["促音", "Small っ"],
  nasal: ["拨音", "Nasal ん"],
  words: ["节拍混合", "Mixed rhythm"],
  pitch: ["高低音调", "Pitch"],
  contour: ["判断高低", "Pitch pattern"],
  bare: ["单读选词", "Noun alone"],
  ga: ["加「が」", "With が"],
  "ga-contour": ["加が判高低", "Pitch with が"],
  mora3: ["三拍词", "3 morae"],
  mora4: ["四拍词", "4 morae"]
};

// A particle exposes a final drop that is inaudible in a two-mora noun alone.
// Only nouns take this が. Keep the verb pair 切る / 着る in the isolated chart.
const nouns = new Map(pairs.pitch.map(pair => [pair[0].kana, pair]));
export const nounSets = [
  [...nouns.get("はし"), pitch("edge", "はし", "端", "边缘", "edge", 0)],
  [pitch("flower", "はな", "花", "花朵", "flower", 2), pitch("nose", "はな", "鼻", "鼻子", "nose", 0)],
  ...["あめ", "いま", "あさ", "いし", "しろ", "あき"].map(kana => nouns.get(kana))
];
export function withGa(noun) {
  return {
    ...noun, id: noun.id + "-ga", clip: noun.clip + "-ga",
    kana: noun.kana + "が", written: noun.written + "が", morae: [...noun.morae, "が"],
    pattern: noun.pattern + (noun.nucleus === 0 ? "H" : "L")
  };
}

// The written length excludes が. Each inner list shares a drop position.
export const moraSets = {
  mora3: [
    [
      pitch("fish", "さかな", "魚", "鱼", "fish", 0),
      pitch("child", "こども", "子供", "孩子", "child", 0),
      pitch("money", "おかね", "お金", "钱", "money", 0)
    ],
    [
      pitch("camera", "カメラ", "カメラ", "相机", "camera", 1),
      pitch("pillow", "まくら", "枕", "枕头", "pillow", 1),
      pitch("tomato", "トマト", "トマト", "番茄", "tomato", 1)
    ],
    [
      pitch("egg", "たまご", "卵", "鸡蛋", "egg", 2),
      pitch("kitten", "こねこ", "子猫", "小猫", "kitten", 2),
      pitch("shutter", "あまど", "雨戸", "防雨窗板", "storm shutter", 2)
    ],
    [
      pitch("language", "ことば", "言葉", "词语", "word", 3),
      pitch("man", "おとこ", "男", "男人", "man", 3),
      pitch("mirror", "かがみ", "鏡", "镜子", "mirror", 3)
    ]
  ],
  mora4: [
    [
      pitch("friend-kana", "ともだち", "友達", "朋友", "friend", 0),
      pitch("souvenir", "おみやげ", "お土産", "伴手礼", "souvenir", 0),
      pitch("shopping", "かいもの", "買い物", "购物", "shopping", 0)
    ],
    [
      pitch("god", "かみさま", "神様", "神明", "deity", 1),
      pitch("daily", "まいにち", "毎日", "每天", "every day", 1)
    ],
    [
      pitch("gloves", "てぶくろ", "手袋", "手套", "gloves", 2),
      pitch("arrangement", "いけばな", "生け花", "插花", "flower arrangement", 2),
      pitch("morning-glory", "あさがお", "朝顔", "牵牛花", "morning glory", 2)
    ],
    [
      pitch("blue-sky", "あおぞら", "青空", "蓝天", "blue sky", 3),
      pitch("thunder", "かみなり", "雷", "雷声", "thunder", 3)
    ],
    [
      pitch("brother", "おとうと", "弟", "弟弟", "younger brother", 4),
      pitch("sister", "いもうと", "妹", "妹妹", "younger sister", 4)
    ]
  ]
};
export const wordTabs = [...Object.keys(pairs), "ga", ...Object.keys(moraSets)];
