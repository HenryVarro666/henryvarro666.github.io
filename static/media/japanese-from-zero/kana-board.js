// Shared by the study note and the standalone practice page.
export const kana = [
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん",
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン"
];
export const sounds = (
  "a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no " +
  "ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n"
).split(" ");
const lines = [
  [0,1,2,3,4], [5,6,7,8,9], [10,11,12,13,14], [15,16,17,18,19], [20,21,22,23,24],
  [25,26,27,28,29], [30,31,32,33,34], [35,null,36,null,37], [38,39,40,41,42],
  [43,null,null,null,44], [45,null,null,null,null]
];
const board = document.getElementById("kana-board");
const player = document.createElement("audio");
player.id = "player";
player.preload = "none";
document.body.append(player);
let serial = 0, activeLine, activeCell, delay;
let english = document.documentElement.lang.startsWith("en");
const t = (zh, en) => english ? en : zh;
const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
board.insertAdjacentHTML("beforeend",
  '<div class="kana-tools"><select id="chartScript"><option value="2"></option><option value="0"></option><option value="1"></option></select>' +
  '<label><input type="checkbox" id="romaji" checked><span></span></label></div>' +
  '<div class="kana-instructions" id="chartStatus" role="status"></div>' +
  '<table id="chart"><tbody></tbody></table>' +
  '<div class="kana-note"></div><div class="kana-credit"></div>');
const chart = board.querySelector("tbody");
const shape = board.querySelector("#chartScript");
const roman = board.querySelector("#romaji");
const status = board.querySelector("#chartStatus");
const buttons = [];
const updateStatus = () => {
  status.textContent = t("点假名听单音，点左侧喇叭听一行。", "Tap a kana to listen, or a speaker to hear the row.");
};
export function stop() {
  serial++;
  clearTimeout(delay);
  player.onplaying = player.onended = player.onerror = null;
  player.pause();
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
function pronounce(items, rowButton) {
  const halt = rowButton && activeLine === rowButton;
  stop();
  updateStatus();
  if (halt) return;
  if (rowButton) {
    activeLine = rowButton;
    activeLine.setAttribute("aria-pressed", "true");
  }
  function next(i) {
    const index = items[i];
    const button = buttons[index];
    activeCell = button;
    button.classList.add("sounding");
    play(sounds[index], {
      onEnd() {
        button.classList.remove("sounding");
        if (i + 1 < items.length) delay = setTimeout(() => next(i + 1), 320);
        else stop();
      },
      onError() {
        status.textContent = t("这段发音暂时无法播放，请再点一次。", "Couldn’t play this clip. Tap again to retry.");
      }
    });
  }
  next(0);
}
function drawChart() {
  chart.replaceChildren();
  const mode = Number(shape.value);
  for (const line of lines) {
    const indices = line.filter(i => i !== null);
    const tr = chart.insertRow();
    const head = document.createElement("th");
    head.scope = "row";
    const listen = document.createElement("button");
    listen.type = "button";
    const name = indices.map(i => kana[mode === 1 ? 1 : 0][i]).join(" ");
    listen.setAttribute("aria-label", t("播放或停止本行 ", "Play or stop row ") + name);
    listen.setAttribute("aria-pressed", "false");
    listen.innerHTML = icon;
    listen.onclick = () => pronounce(indices, listen);
    head.append(listen);
    tr.append(head);
    for (const index of line) {
      const cell = tr.insertCell();
      if (index === null) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.sound = sounds[index];
      for (const set of mode === 2 ? [0,1] : [mode]) {
        const letter = document.createElement("span");
        letter.lang = "ja";
        letter.textContent = kana[set][index];
        btn.append(letter);
      }
      const reading = document.createElement("small");
      reading.textContent = sounds[index];
      btn.append(reading);
      btn.onclick = () => pronounce([index]);
      cell.append(btn);
      buttons[index] = btn;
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
  board.querySelector(".kana-note").textContent = t(
    "两套假名各有 46 个基本字。を（ヲ）用 wo 标记，作助词时通常读 o。ん（ン）单独占一拍。",
    "Each script has 46 basic kana. を (ヲ) is labeled wo but usually sounds like o as a particle. ん (ン) takes one beat."
  );
  const credit = board.querySelector(".kana-credit");
  const source = document.createElement("a");
  source.href = "https://ja.wikipedia.org/wiki/利用者:Hakatanoshio117117/ファイル-日本語発音サンプル";
  source.textContent = "Hakatanoshio117117";
  credit.replaceChildren(t("录音 ", "Voice by "), source,
    t(" · Wikimedia Commons 公有领域录音，已截取单音并调整音量。", " · Public domain via Wikimedia Commons. Trimmed and level-adjusted."));
  drawChart();
}
shape.onchange = () => { stop(); updateStatus(); drawChart(); };
roman.onchange = () => board.classList.toggle("kana-hide", !roman.checked);
window.addEventListener("pagehide", stop);
setBoardLanguage(english);
