// 2026 single filer. Only the brackets reached by the four Texas salaries
// and the $110k–$230k California search interval are needed here.
(() => {
  function takeHome(base, maxOut, california) {
    const wages = base - 2400;
    const income = wages - (maxOut ? 24500 : 0.06 * base);
    const taxable = income - 16100;
    const federal = 5800 + 0.22 * (taxable - 50400) + 0.02 * Math.max(0, taxable - 105700);
    const payroll = 0.062 * Math.min(184500, wages) + 0.0145 * wages
      + 0.009 * Math.max(0, wages - 200000);
    const state = california
      ? 3310.88 + 0.093 * (income - 5900 - 75197) - 158 + 0.013 * wages
      : 0;
    return income - federal - payroll - state;
  }

  function equivalent(base, difference, maxOut) {
    const target = takeHome(base, maxOut, false) + difference;
    let low = 110000;
    let high = 230000;
    if (target < takeHome(low, maxOut, true)) return '< $110,000';
    if (target > takeHome(high, maxOut, true)) return '> $230,000';
    while (high - low > 0.001) {
      const mid = (low + high) / 2;
      if (takeHome(mid, maxOut, true) < target) low = mid;
      else high = mid;
    }
    return usd.format(Math.round(high / 100) * 100);
  }

  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  });

  class SalaryComparison extends HTMLElement {
    connectedCallback() {
      if (this.ready) return;
      this.ready = true;
      const zh = this.lang.startsWith('zh');
      const field = name => this.querySelector('[name="' + name + '"]');
      const city = field('city');
      const output = this.querySelector('output');
      const inputs = [...this.querySelectorAll('input')];
      function result(label, value) {
        const row = document.createElement('div');
        const figure = document.createElement('strong');
        figure.textContent = value;
        row.append(label, figure);
        return row;
      }
      function update() {
        if (!inputs.every(input => input.name === 'offer' || input.validity.valid)) {
          output.textContent = zh ? '请填写完整金额，租金不能为负。' : 'Enter all amounts and use nonnegative rents.';
          return;
        }
        const base = Number(field('base').value);
        const difference = Number(city.selectedOptions[0].dataset.cost) - 21571
          + 12 * (field('ca').valueAsNumber - field('tx').valueAsNumber + field('extra').valueAsNumber);
        if (!Number.isFinite(difference)) {
          output.textContent = zh ? '请检查金额。' : 'Check the amounts.';
          return;
        }
        output.replaceChildren(
          result(zh ? '加州每月开支差额' : 'Monthly cost difference in California', usd.format(difference / 12)),
          result(zh ? '存满时所需底薪' : 'California base if maxing out', equivalent(base, difference, true)),
          result(zh ? '存 6% 时所需底薪' : 'California base if saving 6%', equivalent(base, difference, false))
        );
        const offer = field('offer');
        if (!offer.validity.valid) {
          output.append(zh ? '加州底薪请输入 110,000 至 230,000 美元。' : 'Use an offer between $110,000 and $230,000.');
        } else if (offer.value !== '') {
          const change = maxOut => {
            const cash = takeHome(offer.valueAsNumber, maxOut, true) - takeHome(base, maxOut, false);
            const monthly = Math.round((cash - difference) / 12);
            return (monthly > 0 ? '+' : '') + usd.format(monthly || 0);
          };
          output.append(
            result(zh ? '按此报价，存满时每月结余变化' : 'Monthly change at offer, maxing out', change(true)),
            result(zh ? '按此报价，存 6% 时每月结余变化' : 'Monthly change at offer, saving 6%', change(false))
          );
        }
      }
      this.addEventListener('input', event => {
        if (event.target === city) field('ca').value = city.value;
        update();
      });
      this.querySelector('button').addEventListener('click', () => {
        field('base').value = '130000';
        city.selectedIndex = 0;
        inputs.forEach(input => { input.value = input.defaultValue; });
        update();
      });
      update();
    }
  }
  if (!customElements.get('tx-ca-salary')) customElements.define('tx-ca-salary', SalaryComparison);
})();
