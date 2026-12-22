// 2026 single filer. Only the brackets reached by the four Texas salaries
// and the $110k–$230k destination search interval are needed here.
(() => {
  // IT-201, single filer. State worksheet 7 gradually recaptures the
  // benefit of lower brackets as adjusted gross income rises. Both NYC
  // school tax credits apply throughout the supported range.
  function newYorkCity(income) {
    const taxable = income - 8000;
    const ordinary = taxable <= 80650
      ? 586 + 0.054 * (taxable - 13900)
      : 4191 + 0.059 * (taxable - 80650);
    const fraction = Math.min(1, Math.max(0, Math.round((income - 107650) / 5) / 10000));
    const state = ordinary + fraction * (0.059 * taxable - ordinary);
    const city = 1813 + 0.03876 * (taxable - 50000);
    const credits = 63 + 21 + 0.00228 * (taxable - 12000);
    // Paid Family Leave and optional employee disability premiums, both capped here.
    return state + city - credits + 411.91 + 52 * 0.60;
  }

  function localDeductions(region, base, wages, income) {
    switch (region) {
      case 'tx': return 0;
      case 'ca': return 3310.88 + 0.093 * (income - 5900 - 75197) - 158 + 0.013 * wages;
      case 'nyc': return newYorkCity(income);
      case 'wa':
      case 'wa-exempt':
        return 0.0113 * 0.7143 * Math.min(base, 184500) + (region === 'wa' ? 0.0058 * base : 0);
      default: throw new Error('Unsupported payroll region');
    }
  }

  function takeHome(base, maxOut, region) {
    const wages = base - 2400;
    const income = wages - (maxOut ? 24500 : 0.06 * base);
    const taxable = income - 16100;
    const federal = 5800 + 0.22 * (taxable - 50400) + 0.02 * Math.max(0, taxable - 105700);
    const payroll = 0.062 * Math.min(184500, wages) + 0.0145 * wages
      + 0.009 * Math.max(0, wages - 200000);
    return income - federal - payroll - localDeductions(region, base, wages, income);
  }

  function equivalent(base, difference, maxOut, region) {
    const target = takeHome(base, maxOut, 'tx') + difference;
    let low = 110000;
    let high = 230000;
    if (target < takeHome(low, maxOut, region)) return '< $110,000';
    if (target > takeHome(high, maxOut, region)) return '> $230,000';
    while (high - low > 0.001) {
      const mid = (low + high) / 2;
      if (takeHome(mid, maxOut, region) < target) low = mid;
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
      const scenario = field('scenario');
      const rent = field('rent');
      const cares = field('cares');
      const examples = {
        wa: [
          [1909, '西雅图一居室中位数', 'Seattle median'],
          [2700, '租客冬季开支', 'Winter renter example']
        ],
        nyc: [
          [3600, '全市挂牌中位数', 'Citywide asking median'],
          [2700, '皇后区', 'Queens'],
          [3300, '布鲁克林', 'Brooklyn'],
          [4795, '曼哈顿', 'Manhattan'],
          [4000, '默里山租客', 'Murray Hill renter']
        ]
      };
      function loadCity() {
        const { region, rent: benchmark } = city.selectedOptions[0].dataset;
        cares.closest('label').hidden = region !== 'wa';
        const options = [[Number(benchmark), 'HUD 一居室', 'HUD one-bedroom'], ...(examples[region] || [])];
        scenario.replaceChildren(...options.map(([value, cn, en]) =>
          new Option((zh ? cn : en) + ' · ' + usd.format(value), String(value))));
        scenario.add(new Option(zh ? '自填月租' : 'Custom rent', 'custom'));
        rent.value = benchmark;
      }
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
        const area = city.selectedOptions[0].dataset;
        const region = area.region === 'wa' && cares.value === 'exempt' ? 'wa-exempt' : area.region;
        const housing = rent.valueAsNumber - field('tx').valueAsNumber;
        const other = Number(area.delta) + 12 * field('extra').valueAsNumber;
        const difference = 12 * housing + other;
        if (!Number.isFinite(difference)) {
          output.textContent = zh ? '请检查金额。' : 'Check the amounts.';
          return;
        }
        const costs = result(zh ? '每月开支差额' : 'Monthly cost difference vs. Texas', usd.format(difference / 12));
        const breakdown = document.createElement('small');
        breakdown.textContent = zh
          ? '住房 ' + usd.format(housing) + ' · 其他开支 ' + usd.format(other / 12)
          : 'Housing ' + usd.format(housing) + ' · Other costs ' + usd.format(other / 12);
        costs.append(breakdown);
        output.replaceChildren(
          costs,
          result(zh ? '存满时所需底薪' : 'Required base if maxing out', equivalent(base, difference, true, region)),
          result(zh ? '存 6% 时所需底薪' : 'Required base if saving 6%', equivalent(base, difference, false, region))
        );
        const offer = field('offer');
        if (!offer.validity.valid) {
          output.append(zh ? '新底薪请输入 110,000 至 230,000 美元。' : 'Use an offer between $110,000 and $230,000.');
        } else if (offer.value !== '') {
          const change = maxOut => {
            const cash = takeHome(offer.valueAsNumber, maxOut, region) - takeHome(base, maxOut, 'tx');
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
        if (event.target === city) loadCity();
        if (event.target === rent) scenario.value = 'custom';
        if (event.target === scenario) {
          if (scenario.value === 'custom') rent.select();
          else rent.value = scenario.value;
        }
        update();
      });
      this.querySelector('button').addEventListener('click', () => {
        field('base').value = '130000';
        city.selectedIndex = 0;
        cares.selectedIndex = 0;
        loadCity();
        inputs.forEach(input => { input.value = input.defaultValue; });
        update();
      });
      loadCity();
      update();
    }
  }
  if (!customElements.get('tx-ca-salary')) customElements.define('tx-ca-salary', SalaryComparison);
})();
