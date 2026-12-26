(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const tr = (en, cn) => zh ? cn : en;
  const switcher = document.querySelector('.tan-options');
  const language = document.querySelector('.lang-switch a');
  let duration;
  let editedWeight = false;
  const calc = document.querySelector('.tan-calc');
  const weight = calc.querySelector('input');
  const sex = calc.querySelector('[name="sex"]');
  const hours = calc.querySelector('[name="hours"]');
  const dayType = calc.querySelector('[name="dayType"]');
  const stats = calc.querySelector('.tan-stats');
  const energy = calc.querySelector('.tan-energy');
  const log = document.querySelector('.tan-food');
  const compare = log.querySelector('[name="compare"]');
  const modes = document.querySelector('.tp-modes');
  const panel = document.getElementById('tp-panel');
  const personal = createPersonalPlan(log, tr);
  function updateLog(estimate) {
    if (!panel.hidden) return;
    compare.options[0].textContent = tr('90 days · ', '90 天 · ') + hours.selectedOptions[0].text
      + tr('/week', '/周');
    compare.selectedIndex = duration === 90 ? 0 : dayType.selectedIndex + 1;
    const profile = log.querySelector('.tf-profile');
    const example = !editedWeight ? tr('Example · ', '示例 · ') : '';
    profile.textContent = estimate
      ? example + weight.value + ' kg · ' + sex.selectedOptions[0].text
      : tr('Check your inputs', '检查输入');
    log.dispatchEvent(new CustomEvent('estimate', {detail: estimate}));
  }
  const grams = new Intl.NumberFormat(zh ? 'zh-CN' : 'en-US', {maximumFractionDigits: 1});

  function calculate() {
    const kg = weight.valueAsNumber;
    calc.querySelectorAll('.factor, .selected').forEach(el => el.classList.remove('factor', 'selected'));
    const type = duration === 40 ? dayType : hours;
    const row = calc.querySelector('[data-version="' + duration + '"] tbody').rows[type.selectedIndex];
    row.classList.add('selected');
    const [carbs, protein, fat] = Array.from(row.querySelectorAll('td'), cell => {
      const value = cell.children[sex.selectedIndex] || cell.firstElementChild;
      value.classList.add('factor');
      const ends = value.textContent.split('–').map(n => Number(n) * kg);
      return [ends[0], ends.at(-1)];
    });
    stats.hidden = true;
    if (!Number.isFinite(kg) || kg <= 0 || kg >= 1000) {
      energy.textContent = tr('Check the weight in kilograms.', '请核对体重，单位为公斤。');
      updateLog(null);
      return;
    }
    const kcal = [0, 1].map(i => Math.round(4 * (carbs[i] + protein[i]) + 9 * fat[i]));
    if (kcal[0] <= 1200) {
      energy.textContent = tr(
        'The low end of this estimate is at or below 1,200 kcal a day. The example is hidden because this is a restrictive intake. Consult a clinician or dietitian before changing your diet.',
        '按这组系数折算，每日能量估算的下限不超过 1,200 千卡。这个结果偏低，页面不显示克数。调整饮食前请先咨询医生或注册营养师。'
      );
      updateLog(null);
      return;
    }
    const range = ([low, high]) => low === high
      ? grams.format(low)
      : grams.format(low) + '–' + grams.format(high);
    stats.querySelectorAll('strong').forEach((el, i) => {
      el.textContent = range([carbs, protein, fat][i]) + ' g';
    });
    stats.hidden = false;
    energy.textContent = tr('About ' + range(kcal) + ' kcal/day from these amounts.',
      '以上三项合计约 ' + range(kcal) + ' 千卡／天。');
    updateLog({carb: carbs, kcal});
  }
  function sampleWeight() {
    return duration === 40 ? '80' : weight.defaultValue;
  }
  weight.addEventListener('input', () => { editedWeight = true; });
  calc.addEventListener('input', calculate);
  calc.querySelector('button').addEventListener('click', () => {
    editedWeight = false;
    weight.value = sampleWeight();
    sex.selectedIndex = 0;
    (duration === 40 ? dayType : hours).selectedIndex = 0;
    calculate();
  });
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
  const sprintColumns = tr(
    'Day,Date,Day type,Weight (kg),Waist (cm),Carbs (g),Protein (g),Fat (g),Strength training,Cardio,Hunger and recovery,Notes',
    '天数,日期,饮食安排,体重（kg）,腰围（cm）,碳水（克）,蛋白质（克）,脂肪（克）,力量训练,有氧运动,饥饿感和恢复,备注'
  );
  const display = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', {
    month: 'short', day: 'numeric', timeZone: 'UTC'
  });
  function updateDates() {
    dates.replaceChildren();
    download.hidden = !start.validity.valid;
    if (download.hidden) {
      download.removeAttribute('href');
      return;
    }
    const sprint = duration === 40;
    const lines = [sprint ? sprintColumns : columns];
    for (let day = 1; day <= duration; day++) {
      const review = day % 10 === 0;
      if (!sprint && !review) continue;
      const date = start.valueAsDate;
      date.setUTCDate(date.getUTCDate() + day - 1);
      const iso = date.toISOString().slice(0, 10);
      const fields = Array(sprint ? 12 : 8).fill('');
      fields[0] = day;
      fields[1] = iso;
      if (sprint) fields[2] = review ? tr('High carb', '高碳日') : tr('Regular', '普通日');
      lines.push(fields.join(','));
      if (!review) continue;
      const cell = document.createElement('div');
      const time = document.createElement('time');
      time.dateTime = iso;
      time.textContent = display.format(date);
      cell.append(tr('Day ' + day, '第 ' + day + ' 天'), time);
      dates.append(cell);
    }
    download.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + lines.join('\r\n') + '\r\n');
  }
  start.addEventListener('input', updateDates);
  calendar.querySelector('.tan-panel').hidden = false;

  // Hugo expands fragments to full paths. A fragment-only link keeps the query
  // and stays on this page, including links inserted by the bilingual reader.
  function keepFragments() {
    document.querySelectorAll('.prose a[href*="#"], .toc a').forEach(a => {
      if (a.origin === location.origin && [location.pathname, language.pathname].includes(a.pathname)) {
        a.setAttribute('href', a.hash);
      }
    });
  }
  new MutationObserver(keepFragments).observe(document.querySelector('.prose'), {childList: true});
  keepFragments();

  function switchPlan() {
    const url = new URL(location.href);
    // The notes library links directly to #personal. Keep this view on later jumps.
    if ((url.hash === '#personal' || url.hash.startsWith('#tp-')) && !url.searchParams.has('mode')) {
      url.searchParams.set('mode', 'personal');
      history.replaceState(history.state, '', url);
    }
    const isPersonal = url.searchParams.get('mode') === 'personal';
    panel.hidden = !isPersonal;
    document.documentElement.dataset.tanMode = isPersonal ? 'personal' : 'guide';
    modes.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String((button.dataset.mode === 'personal') === isPersonal));
    });
    duration = url.searchParams.get('plan') === '40' ? 40 : 90;
    const days = String(duration);
    if (!editedWeight) weight.value = sampleWeight();
    document.documentElement.dataset.tanPlan = days;
    switcher.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.days === days));
    });
    const alternate = new URL(language.href);
    if (duration === 40) alternate.searchParams.set('plan', days);
    else alternate.searchParams.delete('plan');
    if (isPersonal) alternate.searchParams.set('mode', 'personal');
    else alternate.searchParams.delete('mode');
    language.href = alternate.href;
    download.download = days + '-day-review-' + (zh ? 'zh' : 'en') + '.csv';
    calculate();
    updateDates();
    if (isPersonal) personal.setPlan(duration);
  }
  modes.addEventListener('click', event => {
    const button = event.target.closest('[data-mode]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const url = new URL(location.href);
    const mine = button.dataset.mode === 'personal';
    if (mine) url.searchParams.set('mode', 'personal');
    else url.searchParams.delete('mode');
    url.hash = mine ? 'personal' : '';
    history.pushState(null, '', url);
    switchPlan();
  });
  function choosePlan(days, hash) {
    const target = new URL(location.href);
    target.hash = hash;
    if (days === 40) target.searchParams.set('plan', '40');
    else target.searchParams.delete('plan');
    if (days !== duration) history.pushState(null, '', target);
    switchPlan();
  }
  switcher.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button && Number(button.dataset.days) !== duration) choosePlan(Number(button.dataset.days), '');
  });
  // The training shortcut switches the whole plan without losing the meal log.
  // Delegate here because the bilingual reader can replace translated blocks.
  document.querySelector('.prose').addEventListener('click', event => {
    const button = event.target.closest('[data-train-plan]');
    if (!button) return;
    choosePlan(Number(button.dataset.trainPlan), 'training');
    const section = document.getElementById('training');
    section.scrollIntoView();
    section.tabIndex = -1;
    section.focus({preventScroll:true});
  });
  compare.addEventListener('change', () => {
    const before = log.getBoundingClientRect().top;
    const choice = compare.selectedIndex;
    if (choice) dayType.selectedIndex = choice - 1;
    choosePlan(choice ? 40 : 90, 'food');
    window.scrollBy(0, log.getBoundingClientRect().top - before);
  });
  function openLinkedSection() {
    if (location.hash === '#earlier' && duration === 40) document.getElementById('earlier').open = true;
    if (location.hash === '#tp-review' && !panel.hidden) document.getElementById('tp-review').open = true;
  }
  window.addEventListener('hashchange', openLinkedSection);
  window.addEventListener('popstate', switchPlan);
  switchPlan();
  openLinkedSection();
  modes.hidden = false;
  switcher.hidden = false;
})();
