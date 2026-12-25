import { pairs, groupLabels, nounSets, withGa, wordTabs, moraSets } from "./word-data.js?v=4";
import { icon, pronounce, stop } from "./kana-board.js?v=3";

const board = document.getElementById("word-board");
let english = document.documentElement.lang.startsWith("en");
let current = "long";
const t = (zh, en) => english ? en : zh;

function element(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function link(href, text, cls = "") {
  const a = element("a", cls, text);
  a.href = href;
  return a;
}

export function wordCredits(target, includeGa = false) {
  target.replaceChildren(t("单词录音 ", "Words recorded by "),
    link(new URL("audio/words/sources.html", import.meta.url), "Fukujinzuke · Lingua Libre"),
    " / Wikimedia Commons · ", link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0"),
    t("。已剪去首尾空白、调整音量并转为 MP3。", ". Trimmed, level-adjusted and converted to MP3."));
  if (includeGa) target.append(document.createElement("br"),
    t("带「が」的整词合成示范 ", "Synthesized examples with が by "),
    link(new URL("audio/words/sources.html#ga", import.meta.url), "VOICEVOX:四国めたん"));
}

export function patternLabel(pattern) {
  if (english && pattern.length > 3) return [...pattern].join("→");
  const arrow = pattern.length > 2 ? "→" : " → ";
  return [...pattern].map(level => level === "H" ? t("高", "High") : t("低", "Low")).join(arrow);
}

// One point per mora, aligned to the kana in the row below it.
export function diagram(pattern) {
  const graph = element("span", "pitch-diagram");
  graph.setAttribute("aria-hidden", "true");
  const points = [...pattern].map((level, i) => [16 + i * 32, level === "H" ? 5 : 19]);
  graph.style.setProperty("--points", points.length);
  if (points.length === 3) graph.classList.add("three");
  graph.innerHTML = '<svg viewBox="0 0 ' + points.length * 32 + ' 24" fill="currentColor">' +
    '<polyline points="' + points.join(" ") + '" fill="none" stroke="currentColor" stroke-width="2.3"/>' +
    points.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="4.1"/>').join("") + '</svg>';
  return graph;
}
const numbers = ["⓪", "①", "②", "③", "④"];
export function typeLabel(nucleus, length) {
  const type = nucleus === 0 ? t("平板型", "Heiban")
    : nucleus === 1 ? t("头高型", "Atamadaka")
    : nucleus === length ? t("尾高型", "Odaka") : t("中高型", "Nakadaka");
  return type + " " + numbers[nucleus];
}
export function dropHint(noun) {
  const n = noun.nucleus;
  if (n === 0) return t("没有固定降点，が 也高", "No drop, even on が");
  if (n === noun.morae.length) return t("最后一拍后降，が 读低", "Drops on が");
  return t("第 " + n + " 拍后降", "Drops after beat " + n);
}
export function accentLabel(item) {
  const number = numbers[item.nucleus];
  return (number ? number + " " : "") + patternLabel(item.pattern);
}

function wordButton(item, buttons, status) {
  const btn = element("button", "word-cell");
  btn.type = "button";
  btn.dataset.word = item.id;
  const reading = element("span", "word-kana");
  reading.lang = "ja";
  for (const [i, mora] of item.morae.entries()) {
    reading.append(element("span", i === item.accent ? "word-beat added" : "word-beat", mora));
  }
  const meaning = item[english ? "en" : "zh"];
  const caption = element("span", "word-meaning");
  if (item.written && item.written !== meaning) {
    const written = element("span", "", item.written);
    written.lang = "ja";
    caption.append(written, " · ");
  }
  caption.append(meaning);
  if (item.pattern) {
    btn.dataset.pattern = item.pattern;
    const tone = element("span", "pitch-caption", accentLabel(item));
    if (english && item.pattern.length === 3) {
      tone.setAttribute("aria-label", accentLabel(item));
      tone.dataset.compact = accentLabel(item).replaceAll("High", "H").replaceAll("Low", "L");
    }
    if (item.pattern.length >= 4) {
      tone.dataset.compact = accentLabel(item).replaceAll("→", "");
      tone.setAttribute("aria-label", accentLabel(item));
    }
    btn.append(diagram(item.pattern), reading, caption, tone);
  } else btn.append(reading, caption);
  buttons.set(item, btn);
  btn.onclick = () => pronounce([item], null, buttons, status);
  return btn;
}

// Used both for the comparison chart and for feedback after a listening answer.
export function comparison(pair, status, buttons = new Map()) {
  const row = element("div", "word-row");
  if (pair.length === 3) row.classList.add("triple");
  if (pair.some(item => item.pattern?.length >= 4)) row.classList.add("longer");
  const both = element("button", "compare");
  both.type = "button";
  both.setAttribute("aria-pressed", "false");
  both.setAttribute("aria-label", t("连听或停止 ", "Play both or stop ") + pair.map(w => w.pattern ? w.written : w.kana).join(" / "));
  both.innerHTML = icon;
  if (pair.length === 3) both.append(t("连听三个词", "Play all three"));
  both.onclick = () => pronounce(pair, both, buttons, status);
  row.append(both, ...pair.map(item => wordButton(item, buttons, status)));
  return row;
}

function particleBlock(nouns, byType = false) {
  const block = element("div", "particle-block");
  const header = element("div", "particle-head");
  const first = nouns[0];
  const title = element("strong", "", byType ? "" : first.kana);
  if (byType) {
    const heading = element("div", "type-heading");
    heading.append(element("strong", "", typeLabel(first.nucleus, first.morae.length)),
      element("span", "", dropHint(first)));
    block.append(heading);
    title.setAttribute("aria-hidden", "true");
  } else title.lang = "ja";
  const buttons = new Map();
  const phrases = nouns.map(withGa);
  function playColumn(items, text) {
    const b = element("button", "play-column");
    b.type = "button";
    b.innerHTML = icon;
    b.append(text);
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", text + " · " + items.map(item => item.written).join(" / "));
    b.onclick = () => pronounce(items, b, buttons, status);
    return b;
  }
  header.append(title, playColumn(nouns, t("连听单读", "Nouns")),
    playColumn(phrases, t("连听加が", "With が")));
  block.append(header, ...nouns.map((noun, i) => comparison([noun, phrases[i]], status, buttons)));
  return block;
}

const tabs = element("div", "word-groups");
tabs.setAttribute("role", "group");
const note = element("p", "word-note");
const actions = element("div", "word-actions");
const status = element("div", "word-error");
status.setAttribute("role", "status");
const rows = element("div", "word-list");
const credits = element("div", "word-credits");
board.append(tabs, note, actions, status, rows, credits);
for (const key of wordTabs) {
  const button = element("button", "");
  button.type = "button";
  button.dataset.wordGroup = key;
  button.onclick = () => {
    setWordGroup(key);
    board.dispatchEvent(new CustomEvent("wordgroupchange", {detail: key}));
  };
  tabs.append(button);
}
function practice(group, title, cls, form = "") {
  const url = new URL("kana.html", import.meta.url);
  url.searchParams.set("mode", "listen");
  url.searchParams.set("group", group);
  if (form) url.searchParams.set("form", form);
  if (english) url.searchParams.set("lang", "en");
  const a = link(url, title, cls);
  a.dataset.practice = group;
  if (form) a.dataset.form = form;
  return a;
}
export function setWordGroup(key, en = english) {
  stop();
  current = wordTabs.includes(key) ? key : "long";
  english = en;
  status.textContent = "";
  tabs.setAttribute("aria-label", t("单词对比类别", "Word contrast"));
  for (const button of tabs.children) {
    const k = button.dataset.wordGroup;
    button.textContent = t(...groupLabels[k]);
    button.setAttribute("aria-pressed", current === k);
  }
  const particle = current === "ga";
  actions.classList.toggle("particle-actions", particle);
  if (Object.hasOwn(moraSets, current)) {
    const four = current === "mora4";
    note.textContent = four
      ? t("四拍词有两种中高型。「手袋」在第二拍后降，「青空」在第三拍后降。「弟」里的「とう」要读满两拍。",
          "Listen for the drop after beat two in 手袋 or beat three in 青空. The long vowel in 弟 (おとうと) takes two beats.")
      : t("先听「魚」和「言葉」。两词单读都是低高高。接上「が」，魚が 的最后一拍仍高，言葉が 的最后一拍降下来。",
          "魚 and 言葉 both sound low–high–high alone. The pitch stays high on が in 魚が and falls in 言葉が.");
    actions.replaceChildren(
      practice(current, t("练单读", "Noun quiz"), "word-bare", "bare"),
      practice(current, t("练加「が」 →", "Quiz with が →"), "word-practice", "ga")
    );
    const guide = element("div", "word-guide", t(
      "左列是真人单读，右列为合成示范。点喇叭连听一行，点单词重听。每个点代表一拍。",
      "Recordings on the left, synthesized phrases on the right. Tap a speaker for both forms. Each dot is one beat. H means high, L means low."));
    rows.replaceChildren(guide, ...moraSets[current].map(group => particleBlock(group, true)));
    wordCredits(credits, true);
    return;
  }
  if (particle) {
    note.textContent = t("先连听「はし」，再连听「はしが」。单读时「橋」和「端」都是低高。加上「が」，「橋が」降下来，「端が」保持高音。",
      "Play the nouns, then the forms with が. 橋 and 端 both sound low–high alone. Pitch drops on が in 橋が and stays high in 端が.");
    actions.replaceChildren(
      practice("bare", t("单读选词", "Noun quiz"), "word-bare"),
      practice("ga", t("加が选词", "With が"), "word-practice"),
      practice("ga-contour", t("听三拍判高低", "Pitch quiz"), "word-contour")
    );
    rows.replaceChildren(element("div", "word-guide", t(
      "点卡片听一遍，点左侧喇叭听同一个词的两种读法。左列为真人单读，右列为合成示范。",
      "Tap a card or play both forms with the speaker on the left. The left column uses recordings, the right uses synthesized speech.")),
      ...nounSets.map(particleBlock));
    wordCredits(credits, true);
    return;
  }
  const tip = {
    pitch: t("先听「雨」，再听「飴」。两词都读「あめ」。雨的第一拍高，飴的第二拍高。跟着两点的高低读一遍。",
             "Listen to 雨 (rain), then 飴 (candy). Both are あめ. The first beat is higher in 雨, the second in 飴. Follow the two dots as you repeat each word."),
    long: t("长音把前面的元音延长一拍。听「おばあさん」时，把「ば」里的 a 保持两拍。",
            "Hold the vowel for one extra beat. In おばあさん, the a in ばあ lasts two beats."),
    sokuon: t("小「っ」占一拍。读「おっと」时，在 t 前停一拍。读「いっしょう」时，把 sh 的摩擦声拉长。",
              "Small っ takes one beat. Hold the closure before t in おっと. In いっしょう, sustain the sh sound."),
    nasal: t("「ん」单独占一拍。听「かんじ」中间的鼻音，再听「いけん」末尾的鼻音。",
             "Give ん a beat of its own. Listen for the nasal in the middle of かんじ and at the end of いけん.")
  };
  const isPitch = current === "pitch";
  note.textContent = isPitch && board.closest("figure")
    ? t("跟着两个点哼一遍。左边第一拍高，右边第二拍高。", "Hum along with the dots. The first beat is higher on the left, the second on the right.")
    : tip[current];
  if (isPitch) actions.replaceChildren(
    practice("contour", t("听音判高低", "Hear the pitch"), "word-contour"),
    practice("pitch", t("听音选词义 →", "Pick the word →"), "word-practice")
  );
  else actions.replaceChildren(
    practice(current, t("练" + groupLabels[current][0] + "听力 →", "Quiz this set →"), "word-practice"),
    practice("words", t("三类混合练习", "Mixed quiz"), "word-mixed")
  );
  const guide = element("div", "word-guide", t("点单词听发音，点喇叭连听一对。短线标出多的一拍。", "Tap a word or use the speaker to hear both. The dash marks the extra beat."));
  if (isPitch) guide.textContent = t(
    "点喇叭连听一对，点单词单独听。下方按东京式音调标注。",
    "Tap a speaker for both words or a card for one. Labels follow Tokyo pitch accent.");
  rows.replaceChildren(guide, ...pairs[current].map(pair => comparison(pair, status)));
  if (isPitch) {
    const explainer = element("div", "pitch-key");
    explainer.append(
      element("strong", "", t("⓪ 和 ② 都是低 → 高，怎么区分？", "Why do ⓪ and ② both sound low → high?")),
      element("p", "", t("数字标出哪一拍之后音高下降。① 在第一拍后降，② 在第二拍后降，⓪ 没有固定的下降点。单读两拍词时，⓪ 和 ② 都是低高。接上助词「が」就能看出差别。",
                           "The number marks the beat after which pitch drops. ① falls after beat one, ② after beat two, and ⓪ has no fixed drop. In these two-beat words, ⓪ and ② both sound low–high on their own. The difference appears on the particle が.")),
      element("div", "", t("飴が（あめが）⓪　低 · 高 · 高", "飴が (あめが) ⓪　Low · High · High")),
      element("div", "", t("橋が（はしが）②　低 · 高 · 低", "橋が (はしが) ②　Low · High · Low"))
    );
    const openGa = element("button", "open-ga", t("对比箸が、橋が、端が →", "Compare 箸が, 橋が and 端が →"));
    openGa.type = "button";
    openGa.onclick = () => {
      tabs.querySelector('[data-word-group="ga"]').click();
      board.scrollIntoView({block: "start"});
    };
    explainer.append(openGa);
    rows.append(explainer);
  }
  wordCredits(credits);
}
function followSection() {
  if (location.hash === "#pitch") setWordGroup("pitch");
  if (location.hash === "#ga") setWordGroup("ga");
  if (location.hash === "#mora3") setWordGroup("mora3");
  if (location.hash === "#mora4") setWordGroup("mora4");
}
if (board.closest("figure")) {
  setWordGroup(current);
  followSection();
  window.addEventListener("hashchange", followSection);
}
