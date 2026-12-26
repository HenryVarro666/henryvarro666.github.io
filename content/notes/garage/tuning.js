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
})();
