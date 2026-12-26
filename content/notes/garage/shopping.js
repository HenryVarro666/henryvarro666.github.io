(() => {
  "use strict";
  const get = id => document.getElementById("buy-" + id);
  const money = n => "¥" + (Math.round(n * 100) / 100).toFixed(2);
  const number = input => input.validity.valid ? input.valueAsNumber : NaN;
  const normalize = s => s.toLowerCase().replace(/[\s./×-]/g, "");
  const rows = Array.from(document.querySelectorAll("#shopping .buy-row"), el => {
    const [box, qty, price] = el.querySelectorAll("input");
    return {el, box, qty, price, us: Number(el.dataset.us),
      choice: el.dataset.choice, match: normalize(el.textContent),
      edit: el.querySelector(".buy-edit"), unit: el.querySelector(".buy-unit"),
      total: el.querySelector(".buy-total")};
  });

  function filterList() {
    const term = normalize(get("search").value), group = get("group").value;
    let hits = 0;
    for (const {el, box, match} of rows) {
      const fits = group === "已选" ? box.checked : !group || group === el.dataset.group;
      el.hidden = !fits || !match.includes(term);
      if (!el.hidden) hits++;
    }
    get("hits").textContent = hits + " 项";
    get("empty").hidden = hits > 0;
  }

  function compare() {
    const rate = number(get("fx")), fee = number(get("fee"));
    const validRate = Number.isFinite(rate);
    let count = 0, missing = 0, cn = 0, us = 0;
    for (const {box, qty, price, us: usd, edit, unit, total} of rows) {
      // Keep the unit comparison tied to the captured quote, even when the cart is edited.
      const delta = usd * rate - Number(price.defaultValue);
      unit.textContent = !validRate ? "待填汇率" : price.defaultValue === "" ?
        money(usd * rate) : (delta >= 0 ? "省 " : "贵 ") + money(Math.abs(delta));
      unit.classList.toggle("buy-higher", !!price.defaultValue && delta < 0);
      edit.hidden = !box.checked;
      if (!box.checked) continue;
      count++;
      const n = number(qty), cost = number(price) * n;
      if (!Number.isFinite(cost)) {
        missing++;
        total.textContent = !Number.isFinite(n) ? "请填正整数数量" : "待填同单位单价";
      } else {
        total.textContent = "小计 " + money(cost);
      }
      cn += cost;
      us += usd * rate * n;
    }
    get("clear").disabled = count === 0;
    get("count").textContent = "国内合计 · " + count + " 项";
    get("cn").textContent = !count ? "—" : Number.isFinite(cn + fee) ? money(cn + fee) : "待补充";
    get("us").textContent = !count ? "—" : Number.isFinite(us) ? money(us) : "待补充";
    const diff = us - cn - fee;
    get("label").textContent = diff < 0 ? "国内多花" : "预计节省";
    get("diff").classList.toggle("buy-higher", diff < 0);
    get("diff").textContent = !count ? "—" : Number.isFinite(diff) ? money(Math.abs(diff)) : "待补充";
    get("message").textContent = !validRate ? "请填写大于零的汇率。" :
      !Number.isFinite(fee) ? "请填额外费用，没有填 0。" :
      missing ? "所选商品中有 " + missing + " 项需补数量或核实后的单价。" :
      count ? "已计入全部已选商品及额外费用。勾选同类滤芯、雨刷或诊断设备会替换原选项。" :
      "勾选后可修改数量和单价。运费、税费和额外行李费只填一次。";
  }

  for (const row of rows) {
    row.box.addEventListener("change", () => {
      if (row.choice && row.box.checked) {
        for (const other of rows) {
          if (other !== row && other.choice === row.choice) other.box.checked = false;
        }
      }
      compare();
      filterList();
    });
    row.qty.addEventListener("input", compare);
    row.price.addEventListener("input", compare);
  }
  get("fx").addEventListener("input", compare);
  get("fee").addEventListener("input", compare);
  get("search").addEventListener("input", filterList);
  get("group").addEventListener("change", filterList);
  get("reset").onclick = () => {
    get("search").value = get("group").value = "";
    filterList();
  };
  get("first").onclick = () => {
    for (const {el, box} of rows) if (el.dataset.group === "优先带") box.checked = true;
    get("reset").click();
    compare();
  };
  get("clear").onclick = () => {
    for (const {box} of rows) box.checked = false;
    if (get("group").value === "已选") get("group").value = "";
    compare();
    filterList();
  };
  compare();
  filterList();
})();
