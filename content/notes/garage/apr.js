(() => {
  "use strict";
  const root = document.getElementById("apr");
  const cards = [...root.querySelectorAll("fieldset")];
  const usd = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
  const format = cents => usd.format(cents / 100);
  function calculate(card) {
    const fields = [...card.querySelectorAll("input")];
    const valid = fields.every(field => field.validity.valid);
    const cents = name => Math.round(card.elements.namedItem(name).valueAsNumber * 100);
    const subtotal = cents("sw") + cents("labor");
    const rate = Math.round(card.elements.namedItem("rate").valueAsNumber * 1000);
    const tax = Math.round(subtotal * rate / 100000);
    const total = subtotal + tax + cents("extra");
    card.querySelector(".apr-tax").textContent = valid ? format(tax) : "—";
    card.querySelector(".apr-total strong").textContent = valid ? format(total) : "—";
    return valid ? total : null;
  }
  function compare() {
    const [a, b] = cards.map(calculate);
    document.getElementById("apr-result").textContent =
      a === null || b === null ? "请填完整的非负金额，最多两位小数。税率范围 0–100%。" :
      a === b ? "两家含税总价相同。" :
      "门店 " + (a < b ? "A" : "B") + " 少收 " + format(Math.abs(a - b)) + "。";
  }
  for (const card of cards) {
    card.addEventListener("input", compare);
    card.querySelector(".apr-sale").addEventListener("click", () => {
      card.elements.namedItem("sw").value = "1359.95";
      compare();
    });
  }
  document.getElementById("apr-reset").addEventListener("click", () => {
    for (const input of root.querySelectorAll("input")) input.value = input.defaultValue;
    compare();
  });
  document.getElementById("apr-copy").addEventListener("click", async () => {
    const letter = document.getElementById("apr-letter");
    const status = document.getElementById("apr-copied");
    try {
      await navigator.clipboard.writeText(letter.textContent);
      status.textContent = "已复制英文询价稿。";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(letter);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "已选中英文询价稿，请用系统复制。";
    }
  });
  compare();
})();
