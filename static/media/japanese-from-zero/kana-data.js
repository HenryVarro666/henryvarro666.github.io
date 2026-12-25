// A cell can be one kana or a two-character yōon. Keep spellings, printed
// rōmaji and clip IDs separate so homophones can use distinct recordings.
function line(hiragana, clips) {
  const ids = clips.split(" ");
  return hiragana.split(" ").map((h, i) => {
    if (h === "-") return null;
    const k = [...h].map(c => String.fromCodePoint(c.codePointAt(0) + 0x60)).join("");
    const clip = ids[i];
    const reading = {di:"ji", du:"zu", dya:"ja", dyu:"ju", dyo:"jo"}[clip] || clip;
    return {glyphs: [h, k], clip, reading, pronunciation: reading === "wo" ? "o" : reading};
  });
}

const rows = {
  basic: [
    line("あ い う え お", "a i u e o"),
    line("か き く け こ", "ka ki ku ke ko"),
    line("さ し す せ そ", "sa shi su se so"),
    line("た ち つ て と", "ta chi tsu te to"),
    line("な に ぬ ね の", "na ni nu ne no"),
    line("は ひ ふ へ ほ", "ha hi fu he ho"),
    line("ま み む め も", "ma mi mu me mo"),
    line("や - ゆ - よ", "ya - yu - yo"),
    line("ら り る れ ろ", "ra ri ru re ro"),
    line("わ - - - を", "wa - - - wo"),
    line("ん - - - -", "n - - - -")
  ],
  voiced: [
    line("が ぎ ぐ げ ご", "ga gi gu ge go"),
    line("ざ じ ず ぜ ぞ", "za ji zu ze zo"),
    line("だ ぢ づ で ど", "da di du de do"),
    line("ば び ぶ べ ぼ", "ba bi bu be bo")
  ],
  semi: [line("ぱ ぴ ぷ ぺ ぽ", "pa pi pu pe po")],
  yoon: [
    line("きゃ きゅ きょ", "kya kyu kyo"),
    line("しゃ しゅ しょ", "sha shu sho"),
    line("ちゃ ちゅ ちょ", "cha chu cho"),
    line("にゃ にゅ にょ", "nya nyu nyo"),
    line("ひゃ ひゅ ひょ", "hya hyu hyo"),
    line("みゃ みゅ みょ", "mya myu myo"),
    line("りゃ りゅ りょ", "rya ryu ryo"),
    line("ぎゃ ぎゅ ぎょ", "gya gyu gyo"),
    line("じゃ じゅ じょ", "ja ju jo"),
    line("びゃ びゅ びょ", "bya byu byo"),
    line("ぴゃ ぴゅ ぴょ", "pya pyu pyo")
  ]
};
export const groups = Object.keys(rows);
rows["yoon-plus"] = [...rows.yoon, line("ぢゃ ぢゅ ぢょ", "dya dyu dyo")];
export const chartRows = rows;
export const ranges = Object.fromEntries(Object.entries(rows).map(([key, lines]) =>
  [key, lines.flat().filter(Boolean)]));
ranges.all = groups.flatMap(group => ranges[group]);
for (const size of [5, 10, 20, 30, 46]) ranges[size] = ranges.basic.slice(0, size);
ranges.contrast = [...rows.basic[5], ...rows.voiced[3], ...ranges.semi];
