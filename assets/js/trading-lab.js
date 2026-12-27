// All monetary inputs are in dollars, rounded to integer cents for arithmetic.
(() => {
  if (customElements.get("trade-example")) return;
  const usd = new Intl.NumberFormat("en-US", { style:"currency", currency:"USD" });
  const money = cents => usd.format(cents / 100);
  class TradeExample extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true;
      this.zh = this.closest("[lang]").lang.startsWith("zh");
      this.output = this.querySelector("output");
      this.chart = this.querySelector("svg");
      this.fields = [...this.querySelectorAll("input, select")];
      this.addEventListener("input", () => this.render());
      this.querySelector("button").addEventListener("click", () => {
        this.fields.forEach(el => {
          if (el.tagName === "SELECT") el.selectedIndex = 0;
          else el.value = el.defaultValue;
        });
        this.render();
      });
      this.render();
    }
    label(en, zh) { return this.zh ? zh : en; }
    render() {
      const t = this.label.bind(this);
      const values = {};
      this.output.replaceChildren();
      if (this.chart) this.chart.setAttribute("hidden", "");
      for (const el of this.fields) {
        if (!el.validity.valid) {
          this.output.textContent = this.chart ? t("Enter a positive whole contract count and prices to the nearest cent.", "张数填正整数，金额按美分填写，请检查输入范围。") : t("Enter cash and prices to the nearest cent. Only the exit may be zero.", "金额按美分填写，只有卖出价可以为零。");
          return;
        }
        values[el.name] = el.name === "type" ? el.value : el.name === "count" ? +el.value : Math.round(+el.value * 100);
      }
      const add = (en, zh, value) => {
        const row = document.createElement("div");
        const result = document.createElement("strong");
        result.textContent = value;
        row.append(t(en, zh), result);
        this.output.append(row);
      };
      const {cash, budget, entry, stop, exit, count, type, spot, strike, premium} = values;
      if (this.dataset.mode === "risk") {
        if (stop >= entry) {
          this.output.textContent = t("For a long position, set the initial stop below entry.", "做多示例的初始止损价应低于买入价。");
          return;
        }
        const width = entry - stop;
        const qty = Math.floor(Math.min(cash / entry, budget / width));
        if (!qty) {
          this.output.textContent = t("Cash or risk budget is too small for one share.", "可用资金或风险预算不足一股。");
          return;
        }
        add("Risk per share", "每股计划风险", money(width));
        add("Whole shares · cash used", "整股数 · 占用现金", qty.toLocaleString("en-US") + " · " + money(qty * entry));
        add("Initial risk (1R)", "初始风险（1R）", money(width * qty));
        add("Price at +5R", "达到 +5R 的股价", money(entry + 5 * width));
        add("Exit P/L before costs", "卖出盈亏（费用前）", money((exit - entry) * qty) + " · " + ((exit - entry) / width).toFixed(2) + "R");
        return;
      }
      const sign = type === "Call" ? 1 : -1;
      const shares = count * 100;
      const even = strike + sign * premium;
      const payoff = s => (Math.max(0, (s - strike) * sign) - premium) * shares;
      add("Premium paid", "权利金总支出", money(premium * shares));
      add("If sold now", "按假设平仓价卖出盈亏", money((exit - premium) * shares));
      add("If held to expiry", "持有至到期盈亏", money(payoff(spot)));
      add("Expiry break-even", "到期盈亏平衡股价", even >= 0 ? money(even) : t("No nonnegative price", "股价非负时无法回本"));
      this.draw(spot, strike, premium, payoff, t);
    }
    draw(spot, strike, premium, payoff, t) {
      const svg = this.chart;
      svg.removeAttribute("hidden");
      svg.replaceChildren();
      const width = Math.max(premium * 2, Math.abs(spot - strike) * 1.25, strike * 0.03);
      const low = Math.max(0, Math.round(strike - width)), high = Math.round(strike + width);
      const max = Math.max(payoff(low), payoff(high), 0), min = payoff(strike);
      const x = s => 43 + (s - low) / (high - low) * 452;
      const y = val => 158 - (val - min) / (max - min) * 112;
      const shape = (tag, attrs, content) => {
        const item = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const [k,v] of Object.entries(attrs)) item.setAttribute(k, v);
        if (content) item.textContent = content;
        svg.append(item);
      };
      const label = (pos, top, value, anchor = "start") => shape("text", {x:pos, y:top, class:"f-t", "font-size":16, "text-anchor":anchor}, value);
      label(12, 22, t("Expiry P/L · dot = selected stock price", "到期盈亏 · 圆点代表输入的股价"));
      shape("path", {d:"M43 " + y(0) + " H495", class:"f-ln", "stroke-dasharray":"5 4"});
      label(34, y(0) + 5, "$0", "end");
      shape("polyline", {points:[low, strike, high].map(s => x(s) + "," + y(payoff(s))).join(" "), class:"f-lnhl", "stroke-width":3});
      shape("circle", {cx:x(spot), cy:y(payoff(spot)), r:6, class:"f-alt f-ring", "stroke-width":1.5});
      label(9, 198, money(low));
      label(270, 198, t("Stock at expiry", "到期股价"), "middle");
      label(531, 198, money(high), "end");
    }
  }
  customElements.define("trade-example", TradeExample);
})();
