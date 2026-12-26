(() => {
  "use strict";
  const root = document.getElementById("tu-apr");
  const usd = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
  const cents = n => Math.round(n * 100);
  const amount = n => usd.format(n / 100);

  // Stage 1 comparison. Both routes with UltraLink include the same equipment costs.
  const diy = name => document.getElementById("diy-" + name);
  const inputs = ["home", "shop", "device", "fee", "extra", "tax"].map(diy);
  const presets = {standard: [1699.95, 1699.95, 129.95], sale: [1359.95, 1359.95, 116.95]};
  const choices = root.querySelectorAll("[data-apr-price]");
  function compare() {
    for (const choice of choices) {
      const match = presets[choice.dataset.aprPrice].every((n, i) => inputs[i].valueAsNumber === n);
      choice.setAttribute("aria-pressed", match);
    }
    if (inputs.some(el => !el.validity.valid)) {
      for (const name of ["a", "b", "c"]) diy(name).textContent = "—";
      diy("answer").textContent = "请填完整且有效的非负数，税率最高 100%。";
      return;
    }
    const [home, shop, device, fee, extra] = inputs.map(el => cents(el.valueAsNumber));
    const rate = Math.round(diy("tax").valueAsNumber * 1000);
    const taxed = n => n + Math.round(n * rate / 100000);
    const a = taxed(home + device + extra);
    const b = taxed(shop + fee);
    const c = taxed(shop + fee + device + extra);
    diy("a").textContent = amount(a);
    diy("b").textContent = amount(b);
    diy("c").textContent = amount(c);
    const diff = n => n === a ? "同价" : "自刷" + (n > a ? "省 " : "多花 ") + amount(Math.abs(n - a));
    diy("answer").textContent = "只刷一次，" + diff(b) + "。两边都买设备，" + diff(c) + "。";
  }
  inputs.forEach(el => el.addEventListener("input", compare));
  choices.forEach(choice => choice.addEventListener("click", () => {
    presets[choice.dataset.aprPrice].forEach((n, i) => inputs[i].value = n);
    compare();
  }));
  diy("reset").addEventListener("click", () => {
    inputs.forEach(el => el.value = el.defaultValue);
    compare();
  });
  root.querySelector(".ap-quote").hidden = false;
  diy("print").hidden = false;
  root.querySelector(".ap-copy").hidden = false;
  diy("copy").addEventListener("click", async () => {
    const body = diy("message");
    try {
      await navigator.clipboard.writeText(body.textContent.trim());
      diy("status").textContent = "已复制";
    } catch {
      const selection = window.getSelection();
      selection?.selectAllChildren(body);
      diy("status").textContent = "请手动复制上方英文";
    }
  });
  diy("print").addEventListener("click", () => window.print());
  compare();
})();
