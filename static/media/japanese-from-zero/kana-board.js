// Shared by the study note and the standalone practice page.
import {groups, chartRows} from "./kana-data.js";

const board = document.getElementById("kana-board");
const player = document.createElement("audio");
player.id = "player";
player.preload = "none";
document.body.append(player);
let serial = 0, activeLine, activeCell, delay;
let english = document.documentElement.lang.startsWith("en");
const t = (zh, en) => english ? en : zh;
export const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
board.insertAdjacentHTML("beforeend",
  '<div class="kana-groups" role="group"></div>' +
  '<div class="kana-tools"><select id="chartScript"><option value="2"></option><option value="0"></option><option value="1"></option></select>' +
  '<label><input type="checkbox" id="romaji" checked><span></span></label></div>' +
  '<div class="kana-instructions"><span id="chartStatus" role="status"></span><a class="kana-practice"></a></div>' +
  '<table id="chart"><tbody></tbody></table>' +
  '<label class="kana-rare" hidden><input type="checkbox" id="rare"><span></span></label>' +
  '<div class="kana-note"></div><div class="kana-credit"></div>');
const chart = board.querySelector("tbody");
const shape = board.querySelector("#chartScript");
const roman = board.querySelector("#romaji");
const status = board.querySelector("#chartStatus");
const buttons = new Map();
const groupBar = board.querySelector(".kana-groups");
const rare = board.querySelector("#rare");
const practice = board.querySelector(".kana-practice");
let current = "basic";
const activeTab = () => current === "yoon-plus" ? "yoon" : current;
const groupNames = () => t(["基本音", "浊音", "半浊音", "拗音"], ["Basic", "Dakuon", "Handakuon", "Yōon"]);

export function setBoardGroup(key) {
  stop();
  current = Object.hasOwn(chartRows, key) ? key : "basic";
  rare.checked = current === "yoon-plus";
  updateStatus();
  drawChart();
}
function chooseGroup(key) {
  setBoardGroup(key);
  board.dispatchEvent(new CustomEvent("groupchange", {detail: current}));
}
for (const key of groups) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.dataset.group = key;
  btn.onclick = () => chooseGroup(key === "yoon" && rare.checked ? "yoon-plus" : key);
  groupBar.append(btn);
}
rare.onchange = () => chooseGroup(rare.checked ? "yoon-plus" : "yoon");
const updateStatus = () => {
  status.textContent = t("点假名听单音，点左侧喇叭听一行。", "Tap a kana to listen, or a speaker to hear the row.");
};
export function stop() {
  serial++;
  clearTimeout(delay);
  player.onplaying = player.onended = player.onerror = null;
  player.pause();
  document.querySelectorAll("#play[data-playing], .replay[data-playing]").forEach(el => el.removeAttribute("data-playing"));
  if (activeCell) activeCell.classList.remove("sounding");
  if (activeLine) activeLine.setAttribute("aria-pressed", "false");
  activeLine = activeCell = null;
}
export function play(sound, {onStart, onEnd, onError} = {}) {
  // Keep a single media element unlocked on mobile. Ignore late events after a new tap.
  const current = ++serial;
  const source = new URL("audio/" + sound + ".mp3", import.meta.url).href;
  const fail = () => {
    if (current !== serial) return;
    stop();
    if (onError) onError();
  };
  player.pause();
  player.onplaying = () => {
    if (current === serial && !player.paused && player.currentSrc === source && onStart) onStart();
  };
  player.onended = () => {
    if (current === serial && player.ended && onEnd) onEnd();
  };
  player.onerror = fail;
  player.src = source;
  player.play().catch(fail);
}
export function pronounce(items, rowButton, cells = buttons, message = status) {
  const halt = rowButton && activeLine === rowButton;
  stop();
  if (message === status) updateStatus();
  else message.textContent = "";
  if (halt) return;
  if (rowButton) {
    activeLine = rowButton;
    activeLine.setAttribute("aria-pressed", "true");
  }
  function next(i) {
    const item = items[i];
    const button = cells.get(item);
    activeCell = button;
    button.classList.add("sounding");
    play(item.clip, {
      onEnd() {
        button.classList.remove("sounding");
        if (i + 1 < items.length) delay = setTimeout(() => next(i + 1), 320);
        else stop();
      },
      onError() {
        message.textContent = t("这段发音暂时无法播放，请再点一次。", "Couldn’t play this clip. Tap again to retry.");
      }
    });
  }
  next(0);
}
function drawChart() {
  const tab = activeTab();
  groupBar.setAttribute("aria-label", t("发音类别", "Sound group"));
  for (const [i, button] of [...groupBar.children].entries()) {
    button.textContent = groupNames()[i];
    button.setAttribute("aria-pressed", button.dataset.group === tab);
  }
  const url = new URL("kana.html", import.meta.url);
  url.searchParams.set("mode", "listen");
  url.searchParams.set("group", current === "basic" ? "46" : current);
  if (english) url.searchParams.set("lang", "en");
  url.searchParams.set("script", shape.value);
  practice.href = url.href;
  practice.textContent = t("练本组听力 →", "Quiz this set →");
  rare.parentElement.hidden = tab !== "yoon";
  rare.nextElementSibling.textContent = t("加入少见写法「ぢゃ・ぢゅ・ぢょ」", "Include rare ぢゃ, ぢゅ, ぢょ");
  board.querySelector("table").classList.toggle("contracted", tab === "yoon");
  board.querySelector(".kana-note").textContent = {
    basic: t("を（ヲ）标作 wo，作助词时通常读 o。ん（ン）单独占一拍。",
             "を (ヲ) is labeled wo but usually sounds like o as a particle. ん (ン) takes one beat."),
    voiced: t("右上角的两点是浊点。试着对比「か → が」「は → ば」。标准日语中，「じ／ぢ」都读 ji，「ず／づ」都读 zu。",
              "Two small strokes mark a voiced sound. Compare か → が and は → ば. In standard Japanese, じ and ぢ sound like ji, ず and づ like zu."),
    semi: t("「は」行右上角加一个小圆圈，就得到半浊音。听「ぱ」时，试着先合紧双唇，再轻轻放开。",
            "A little circle turns the は row into p sounds. Close your lips, then release them as you say ぱ."),
    yoon: t("小写的「ゃ、ゅ、ょ」跟前面的假名合读一拍。对比「きゃ」一拍和「き・や」两拍。",
            "Small ゃ, ゅ and ょ share one beat with the preceding kana. Compare きゃ (one beat) with き・や (two).")
  }[tab];
  if (rare.checked) board.querySelector(".kana-note").textContent += t(
    "「ぢゃ・ぢゅ・ぢょ」分别与「じゃ・じゅ・じょ」同音。",
    " The rare forms ぢゃ, ぢゅ and ぢょ sound like じゃ, じゅ and じょ.");
  addCredits(board.querySelector(".kana-credit"), current);
  buttons.clear();
  chart.replaceChildren();
  const mode = Number(shape.value);
  for (const line of chartRows[current]) {
    const items = line.filter(Boolean);
    const tr = chart.insertRow();
    const head = document.createElement("th");
    head.scope = "row";
    const listen = document.createElement("button");
    listen.type = "button";
    const name = items.map(item => item.glyphs[mode === 1 ? 1 : 0]).join(" ");
    listen.setAttribute("aria-label", t("播放或停止本行 ", "Play or stop row ") + name);
    listen.setAttribute("aria-pressed", "false");
    listen.innerHTML = icon;
    listen.onclick = () => pronounce(items, listen);
    head.append(listen);
    tr.append(head);
    for (const item of line) {
      const cell = tr.insertCell();
      if (item === null) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.sound = item.clip;
      for (const set of mode === 2 ? [0,1] : [mode]) {
        const letter = document.createElement("span");
        letter.lang = "ja";
        letter.textContent = item.glyphs[set];
        btn.append(letter);
      }
      const reading = document.createElement("small");
      reading.textContent = item.reading;
      btn.append(reading);
      btn.onclick = () => pronounce([item]);
      cell.append(btn);
      buttons.set(item, btn);
    }
  }
}
export function setBoardLanguage(en) {
  english = en;
  updateStatus();
  const labels = t(["平假名", "片假名", "平假名 + 片假名"], ["Hiragana", "Katakana", "Both scripts"]);
  for (const opt of shape.options) opt.textContent = labels[opt.value];
  shape.setAttribute("aria-label", t("假名表字形", "Chart script"));
  board.querySelector("label span").textContent = t("罗马字", "Rōmaji");
  board.querySelector("table").setAttribute("aria-label", t("五十音点读表", "Kana sound chart"));
  drawChart();
}
function link(href, label) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = label;
  return a;
}
export function addCredits(target, group) {
  target.replaceChildren();
  if (group === "all" || group === "contrast" || group === "basic" || Number(group)) {
    target.append(t("基本音录音 ", "Basic kana by "),
      link("https://ja.wikipedia.org/wiki/利用者:Hakatanoshio117117/ファイル-日本語発音サンプル", "Hakatanoshio117117"),
      t("（公有领域）。", " (public domain). "));
  }
  if (group !== "basic" && !Number(group)) {
    target.append(t("扩展录音节选自 ", "Additional clips adapted from "),
      link("https://monash.studium.pub/japanese/chapter/2-2/", "Japanese Introductory 1 §2.2"),
      " © 2024 Iori Hamada · ", link("https://creativecommons.org/licenses/by-nc/4.0/", "CC BY-NC 4.0"),
      t("，已切分、降噪、调音量并转为 MP3。", ". Split, denoised, level-adjusted and converted to MP3."));
  }
}
shape.onchange = () => { stop(); updateStatus(); drawChart(); };
roman.onchange = () => board.classList.toggle("kana-hide", !roman.checked);
window.addEventListener("pagehide", stop);
setBoardLanguage(english);
