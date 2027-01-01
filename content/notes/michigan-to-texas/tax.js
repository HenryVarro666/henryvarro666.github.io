(() => {
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  function cents(input) {
    const text = input.value.trim().replace(/^\$\s*/, '');
    const valid = /^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?|\.\d{1,2})$/.test(text);
    const value = valid ? Math.round(Number(text.replaceAll(',', '')) * 100) : 0;
    const ok = value > 0 && Number.isSafeInteger(value * 10);
    input.setAttribute('aria-invalid', String(!ok));
    return ok ? value : 0;
  }

  class VehicleTax extends HTMLElement {
    connectedCallback() {
      if (!this.inputs) {
        this.inputs = [...this.querySelectorAll('input')];
        this.addEventListener('input', () => this.update());
        this.querySelector('button').addEventListener('click', () => {
          this.inputs.forEach(input => { input.value = input.defaultValue; });
          this.update();
        });
      }
      // The bilingual reader moves the original and inserts its translation beside it.
      const original = this.closest('.both-row')?.querySelector('.both-own mi-tx-tax');
      this.render(original?.inputs || this.inputs);
    }

    update() {
      const pair = this.closest('.both-row')?.querySelectorAll('mi-tx-tax');
      for (const view of pair || [this]) view.render(this.inputs);
    }

    render(source) {
      if (source !== this.inputs) {
        this.inputs.forEach((input, i) => { input.value = source[i].value; });
      }
      const zh = this.lang === 'zh-CN';
      const result = this.querySelector('output');
      const [price, spv] = this.inputs.map(cents);
      if (!price || !spv) {
        result.textContent = zh ? '请填两个大于零的美元金额，最多两位小数。'
          : 'Enter two positive dollar amounts with up to two decimal places.';
        return;
      }
      const threshold = Math.round(spv * 0.8);
      const base = Math.max(price, threshold);
      const tax = Math.round(base * 0.0625);
      function row(label, amount) {
        const line = document.createElement('span');
        const figure = document.createElement('b');
        figure.textContent = usd.format(amount / 100);
        line.append(label, figure);
        return line;
      }
      result.replaceChildren(
        row(zh ? 'SPV 的 80%' : '80% of SPV', threshold),
        row(zh ? '计税价格（取较高者）' : 'Tax base (higher amount)', base),
        row(zh ? '德州使用税（6.25%）' : 'Texas use tax (6.25%)', tax),
        row(zh ? '实际车款加税' : 'Purchase price plus tax', price + tax)
      );
    }
  }
  if (!customElements.get('mi-tx-tax')) customElements.define('mi-tx-tax', VehicleTax);
})();
