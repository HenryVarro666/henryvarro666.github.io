// Spaces delimit morae. A leading + marks the extra beat in the second word.
function word(id, beats, written, zh, en) {
  const parts = beats.split(" ");
  const accent = parts.findIndex(b => b.startsWith("+"));
  const morae = parts.map(b => b.replace("+", ""));
  const kana = morae.join("");
  return {id, clip: "words/" + id, kana, written, morae, accent, zh, en};
}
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
  ]
};
export const groupLabels = {
  long: ["长音", "Long vowels"],
  sokuon: ["促音", "Small っ"],
  nasal: ["拨音", "Nasal ん"],
  words: ["三类混合", "Mixed words"]
};
