(() => {
  "use strict";
  const root = document.getElementById("shopping-mods");
  const picker = root.querySelector("#mod-picker");
  const rate = root.querySelector("#mod-rate");
  const shared = document.getElementById("buy-fx");
  const cards = Array.from(root.querySelectorAll(".mod-card"));
  const choices = root.querySelectorAll(".mod-list button");
  const money = n => Number.isFinite(n) ? "¥" + n.toFixed(2) : "待补充";
  const number = input => input.validity.valid ? input.valueAsNumber : NaN;

  function compare(card) {
    const [price, fee, usd, extra] = Array.from(card.querySelectorAll("input"), number);
    const china = price + fee, abroad = (usd + extra) * number(rate);
    const diff = Math.round((abroad - china) * 100) / 100;
    const values = card.querySelectorAll(".mod-figures b");
    values[0].textContent = money(china);
    values[1].textContent = money(abroad);
    values[2].textContent = money(Math.abs(diff));
    card.querySelector(".mod-figures span").textContent =
      !Number.isFinite(diff) ? "参考差额" : diff === 0 ? "两地相同" : diff > 0 ? "国内低" : "国内高";
    values[2].classList.toggle("buy-higher", diff < 0);
  }

  function select(index) {
    picker.selectedIndex = index;
    cards.forEach((card, i) => {
      card.hidden = index !== i;
      choices[i].setAttribute("aria-pressed", String(index === i));
    });
    compare(cards[index]);
  }
  cards.forEach((card, i) => {
    choices[i].onclick = () => select(i);
    card.oninput = () => compare(card);
    card.querySelector("button").onclick = () => {
      for (const input of card.querySelectorAll("input")) input.value = input.defaultValue;
      compare(card);
    };
  });
  picker.onchange = () => select(picker.selectedIndex);
  rate.oninput = () => {
    shared.value = rate.value;
    shared.dispatchEvent(new Event("input"));
  };
  shared.addEventListener("input", () => {
    if (shared.value !== rate.value) rate.value = shared.value;
    compare(cards[picker.selectedIndex]);
  });
  rate.value = shared.value;
  select(0);

  const freight = root.querySelector("#mod-freight");
  const fields = Array.from(freight.querySelectorAll("input"));
  const result = freight.querySelector("output");
  function weigh() {
    const values = fields.map(number);
    const [l, w, h, mass, divisor] = values, volume = l * w * h;
    const bulk = volume / divisor;
    result.textContent = values.every(n => n > 0) && Number.isFinite(bulk) ?
      "体积 " + (volume / 1e6).toFixed(4) + " m³　体积重 " + bulk.toFixed(2) +
      " kg　计费参考 " + Math.max(bulk, mass).toFixed(2) + " kg" : "请填入完整的正数。";
  }
  freight.oninput = weigh;
  freight.querySelector("button").onclick = () => {
    fields.forEach((input, i) => input.value = [185, 60, 45, 10, 5000][i]);
    weigh();
  };
})();
