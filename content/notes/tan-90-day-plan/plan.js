(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const tr = (en, cn) => zh ? cn : en;
  const calc = document.querySelector('.tan-calc');
  const weight = calc.querySelector('input');
  const sex = calc.querySelector('[name="sex"]');
  const hours = calc.querySelector('[name="hours"]');
  const stats = calc.querySelector('.tan-stats');
  const energy = calc.querySelector('.tan-energy');
  const grams = new Intl.NumberFormat(zh ? 'zh-CN' : 'en-US', {maximumFractionDigits: 1});

  function calculate() {
    const kg = weight.valueAsNumber;
    calc.querySelectorAll('.factor, .selected').forEach(el => el.classList.remove('factor', 'selected'));
    const row = calc.querySelector('tbody').rows[hours.selectedIndex];
    row.classList.add('selected');
    const [carbs, protein, fat] = Array.from(row.querySelectorAll('td'), cell => {
      const value = cell.children[sex.selectedIndex] || cell.firstElementChild;
      value.classList.add('factor');
      return Number(value.textContent) * kg;
    });
    stats.hidden = true;
    if (!Number.isFinite(kg) || kg <= 0 || kg >= 1000) {
      energy.textContent = tr('Check the weight in kilograms.', '请核对体重，单位为公斤。');
      return;
    }
    const kcal = Math.round(4 * (carbs + protein) + 9 * fat);
    if (kcal <= 1200) {
      energy.textContent = tr(
        'This calculation falls at or below 1,200 kcal a day. The example is hidden because this is a restrictive intake. Consult a clinician or dietitian before changing your diet.',
        '按这组系数折算，每日能量不超过 1,200 千卡。这个结果偏低，页面不显示克数。调整饮食前请先咨询医生或注册营养师。'
      );
      return;
    }
    stats.querySelectorAll('strong').forEach((el, i) => {
      el.textContent = grams.format([carbs, protein, fat][i]) + ' g';
    });
    stats.hidden = false;
    energy.textContent = tr('About ' + grams.format(kcal) + ' kcal/day from these amounts.',
      '以上三项合计约 ' + grams.format(kcal) + ' 千卡／天。');
  }
  calc.addEventListener('input', calculate);
  calc.querySelector('button').addEventListener('click', () => {
    weight.value = weight.defaultValue;
    sex.selectedIndex = hours.selectedIndex = 0;
    calculate();
  });
  calculate();
  calc.querySelector('.tan-panel').hidden = false;

  const calendar = document.querySelector('.tan-calendar');
  const start = calendar.querySelector('input');
  const dates = calendar.querySelector('.tan-dates');
  const download = calendar.querySelector('a');
  const today = new Date();
  // Set the local calendar date, then do date-only arithmetic in UTC, including across DST.
  start.valueAsNumber = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const columns = tr(
    'Day,Review date,Average weight (kg),Waist (cm),Average daily carbs (g),Training,Hunger and sleep,Next step',
    '天数,复盘日期,平均体重（kg）,腰围（cm）,日均碳水（克）,训练表现,饥饿感和睡眠,下一步'
  );
  const display = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', {
    month: 'short', day: 'numeric', timeZone: 'UTC'
  });
  function updateDates() {
    dates.replaceChildren();
    download.hidden = !start.validity.valid;
    if (download.hidden) return;
    const lines = [columns];
    for (let day = 10; day <= 90; day += 10) {
      const date = start.valueAsDate;
      date.setUTCDate(date.getUTCDate() + day - 1);
      const iso = date.toISOString().slice(0, 10);
      const cell = document.createElement('div');
      const time = document.createElement('time');
      time.dateTime = iso;
      time.textContent = display.format(date);
      cell.append(tr('Day ' + day, '第 ' + day + ' 天'), time);
      dates.append(cell);
      lines.push([day, iso, '', '', '', '', '', ''].join(','));
    }
    download.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + lines.join('\r\n') + '\r\n');
  }
  start.addEventListener('input', updateDates);
  updateDates();
  calendar.querySelector('.tan-panel').hidden = false;
})();
