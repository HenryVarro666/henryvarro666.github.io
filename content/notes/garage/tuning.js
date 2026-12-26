(() => {
  "use strict";
  const root = document.getElementById("tuning");
  const get = name => document.getElementById("tu-" + name);
  const fields = ["sw", "parts", "hours", "rate", "supplies", "tax", "saving"];
  const defaults = {}, quotes = {};
  const usd = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
  const cents = n => Math.round(n * 100);
  const amount = n => usd.format(n / 100);
  const buttons = root.querySelectorAll("[data-pick]");
  let selected = "2";
  for (const row of root.querySelectorAll("[data-plan]")) {
    const {plan, sw, parts, hours, supplies, sale} = row.dataset;
    defaults[plan] = {sw, parts, hours, supplies, rate: "160", tax: "8.25", saving: "0", sale};
    quotes[plan] = {...defaults[plan]};
  }
  function calculate() {
    const q = quotes[selected];
    const labor = cents(q.hours * q.rate);
    const subtotal = cents(q.sw) + cents(q.parts) + labor + cents(q.supplies) - cents(q.saving);
    const sales = Math.round(subtotal * q.tax / 100);
    const msg = fields.some(name => !get(name).validity.valid) ? "请填完整且有效的非负数。"
      : subtotal < 0 ? "优惠不能超过税前金额。" : "";
    get("error").textContent = msg;
    for (const [name, value] of Object.entries({labor, before:subtotal, sales, total:subtotal + sales})) {
      get(name).textContent = msg ? "—" : amount(value);
    }
  }
  function select(plan) {
    selected = plan;
    buttons.forEach(b => b.setAttribute("aria-pressed", b.dataset.pick === plan));
    for (const name of fields) get(name).value = quotes[plan][name];
    get("sale").textContent = "填入查价时的 ECU 优惠 $" + defaults[plan].sale;
    calculate();
  }
  buttons.forEach(b => b.addEventListener("click", () => select(b.dataset.pick)));
  for (const name of fields) get(name).addEventListener("input", e => {
    quotes[selected][name] = e.target.value;
    calculate();
  });
  get("reset").addEventListener("click", () => {
    quotes[selected] = {...defaults[selected]};
    select(selected);
  });
  get("sale").addEventListener("click", () => {
    get("saving").value = quotes[selected].saving = defaults[selected].sale;
    calculate();
  });
  get("print").addEventListener("click", () => window.print());
  select(selected);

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
  diy("print").addEventListener("click", () => window.print());
  compare();
})();
