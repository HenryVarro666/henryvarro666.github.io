import { pairs, groupLabels } from "./word-data.js?v=2";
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

export function wordCredits(target) {
  target.replaceChildren(t("单词录音 ", "Words recorded by "),
    link(new URL("audio/words/sources.html", import.meta.url), "Fukujinzuke · Lingua Libre"),
    " / Wikimedia Commons · ", link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0"),
    t("。已剪去首尾空白、调整音量并转为 MP3。", ". Trimmed, level-adjusted and converted to MP3."));
}

export function patternLabel(pattern) {
  return pattern === "HL" ? t("高 → 低", "High → Low") : t("低 → 高", "Low → High");
}

// A schematic, one point per mora. The speaker's natural pitch varies within each beat.
export function diagram(pattern) {
  const graph = element("span", "pitch-diagram");
  graph.setAttribute("aria-hidden", "true");
  const [a, b] = pattern === "HL" ? [5, 19] : [19, 5];
  graph.innerHTML = `<svg viewBox="0 0 64 24" fill="currentColor">
    <path d="M16 ${a} L48 ${b}" stroke="currentColor" stroke-width="2.3"/>
    <circle cx="16" cy="${a}" r="4.1"/><circle cx="48" cy="${b}" r="4.1"/>
  </svg>`;
  return graph;
}
export function accentLabel(item) {
  return ["⓪", "①", "②"][item.nucleus] + " " + patternLabel(item.pattern);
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
    btn.append(diagram(item.pattern), reading, caption, element("span", "pitch-caption", accentLabel(item)));
  } else btn.append(reading, caption);
  buttons.set(item, btn);
  btn.onclick = () => pronounce([item], null, buttons, status);
  return btn;
}

// Used both for the comparison chart and for feedback after a listening answer.
export function comparison(pair, status) {
  const row = element("div", "word-row");
  const buttons = new Map();
  const both = element("button", "compare");
  both.type = "button";
  both.setAttribute("aria-pressed", "false");
  both.setAttribute("aria-label", t("连听或停止 ", "Play both or stop ") + pair.map(w => w.pattern ? w.written : w.kana).join(" / "));
  both.innerHTML = icon;
  both.onclick = () => pronounce(pair, both, buttons, status);
  row.append(both, ...pair.map(item => wordButton(item, buttons, status)));
  return row;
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
for (const key of Object.keys(pairs)) {
  const button = element("button", "");
  button.type = "button";
  button.dataset.wordGroup = key;
  button.onclick = () => {
    setWordGroup(key);
    board.dispatchEvent(new CustomEvent("wordgroupchange", {detail: key}));
  };
  tabs.append(button);
}
function practice(group, title, cls) {
  const url = new URL("kana.html", import.meta.url);
  url.searchParams.set("mode", "listen");
  url.searchParams.set("group", group);
  if (english) url.searchParams.set("lang", "en");
  const a = link(url, title, cls);
  a.dataset.practice = group;
  return a;
}
export function setWordGroup(key, en = english) {
  stop();
  current = Object.hasOwn(pairs, key) ? key : "long";
  english = en;
  status.textContent = "";
  tabs.setAttribute("aria-label", t("单词对比类别", "Word contrast"));
  for (const button of tabs.children) {
    const k = button.dataset.wordGroup;
    button.textContent = t(...groupLabels[k]);
    button.setAttribute("aria-pressed", current === k);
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
    rows.append(explainer);
  }
  wordCredits(credits);
}
setWordGroup(location.hash === "#pitch" ? "pitch" : current);
if (board.closest("figure")) {
  window.addEventListener("hashchange", () => {
    if (location.hash === "#pitch") setWordGroup("pitch");
  });
}
