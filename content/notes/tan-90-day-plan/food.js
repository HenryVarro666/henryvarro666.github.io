(() => {
  'use strict';
  const root = document.querySelector('.tan-food');
  const find = selector => root.querySelector(selector);
  const zh = document.documentElement.lang.startsWith('zh');
  const tr = (en, cn) => zh ? cn : en;
  const {foods, sources} = JSON.parse(find('script').textContent);
  const guide = createTanGuide(root, sources, tr);
  const byId = new Map(foods.map(f => [f.id, f]));
  const categories = {
    staple: tr('Grains and starches', '主食与薯类'),
    protein: tr('Meat, seafood, eggs and beans', '肉蛋鱼虾与豆类'),
    drink: tr('Dairy and drinks', '奶类与饮品'),
    fruit: tr('Fruit', '水果'),
    veg: tr('Vegetables', '蔬菜'),
    extra: tr('Oils, condiments and snacks', '油脂、调料与零食')
  };
  const nameOf = food => zh ? food.zh : food.en;
  const unitOf = f => {
    if (f.unit === 'piece') return tr('pcs', f.id === 'banana' ? '根' : '个');
    if (f.unit === 'serving') return tr('servings', '份');
    return f.unit === 'ml' ? 'mL' : 'g';
  };
  const mealButtons = [...root.querySelectorAll('.tf-meals button')];
  const meals = mealButtons.map(() => []);
  let active = 0, estimate, lastRemoved;
  const items = find('.tf-items');
  const undo = find('.tf-undo');
  const form = find('.tf-pick');
  const {searchFood, food: menu, amount} = form.elements;
  const convert = find('.tf-convert');
  let selected;
  const manual = find('.tf-package form');
  const presets = {
    oats: ['oats', 'milk', 'banana'],
    rice: ['rice', 'chicken', 'broccoli', 'oil']
  };
  const precision = key => key === 'carb' ? 10 : 1;
  const round = (n, key) => Math.round((n + 1e-9) * precision(key)) / precision(key);
  const summary = totals => tr('Carbs ', '碳水 ') + round(totals.carb, 'carb') + ' g · ' + round(totals.kcal, 'kcal') + ' kcal';
  const totals = rows => rows.reduce((sum, {food, qty}) => {
    sum.carb += food.carb * qty / food.qty;
    sum.kcal += food.kcal * qty / food.qty;
    return sum;
  }, {carb: 0, kcal: 0});

  function updateDay() {
    const day = totals(meals.flat());
    const hasEntries = meals.some(meal => meal.length);
    mealButtons.forEach((btn, i) => {
      btn.querySelector('span').textContent = meals[i].length ? round(totals(meals[i]).kcal, 'kcal') + ' kcal' : '—';
    });
    const meal = mealButtons[active].querySelector('b').textContent;
    find('.tf-subtotal').textContent = meal + ' · ' + (meals[active].length
      ? summary(totals(meals[active])) : tr('No items yet', '还没有添加食物'));
    root.querySelectorAll('[data-metric]').forEach(cell => {
      const key = cell.dataset.metric;
      const unit = key === 'carb' ? ' g' : ' kcal';
      const value = round(day[key], key);
      cell.querySelector('strong').textContent = value;
      const track = cell.querySelector('.tf-track');
      const ref = cell.querySelector('.tf-ref');
      const gap = cell.querySelector('.tf-diff');
      track.hidden = !estimate;
      gap.textContent = '';
      if (!estimate) {
        ref.textContent = tr('Estimate hidden', '暂不显示参考量');
        return;
      }
      const [low, high] = estimate[key].map(n => round(n, key));
      ref.textContent = tr('Reference ', '参考 ') + (low === high ? low : low + '–' + high) + unit;
      track.firstElementChild.style.width = Math.min(100, value / high * 100) + '%';
      if (!hasEntries) return;
      if (value >= low && value <= high) {
        gap.textContent = tr('Within estimate', '在参考范围内');
      } else {
        const below = value < low;
        const diff = round(below ? low - value : value - high, key) + unit;
        const end = low === high ? tr('estimate', '参考量') : below ? tr('low end', '下限') : tr('high end', '上限');
        gap.textContent = tr(diff + (below ? ' below ' : ' above ') + end, (below ? '低于' : '高于') + end + ' ' + diff);
      }
    });
  }
  root.addEventListener('estimate', event => {
    estimate = event.detail;
    updateDay();
  });

  function preview() {
    const f = selected;
    const source = find('.tf-preview a');
    const swap = find('.tf-swap');
    const valid = f && amount.validity.valid;
    find('.tf-preview span').textContent = '';
    form.querySelector('.tf-add').disabled = !valid;
    guide.show(f, valid ? amount.valueAsNumber : null);
    source.hidden = !f;
    if (f) source.href = sources[f.src];
    swap.hidden = !valid || f.cat !== 'staple';
    if (!f) {
      find('.tf-preview span').textContent = tr('Try a different name.', '换个关键词再试。');
    } else if (valid) {
      const part = totals([{food: f, qty: amount.valueAsNumber}]);
      find('.tf-preview span').textContent = summary(part);
      if (!swap.hidden) {
        const target = byId.get(f.id === 'rice' ? 'oats' : 'rice');
        const alt = part.carb * target.qty / target.carb;
        swap.textContent = tr('Same carbs as about ', '同等碳水约合 ') + round(alt, 'carb') +
          ' g ' + nameOf(target) + ' · ' + Math.round(alt * target.kcal / target.qty) + ' kcal';
      }
    }
  }
  function selectFood(useGrams = false) {
    const f = byId.get(menu.value);
    selected = useGrams && f ? guide.inGrams(f) : f;
    convert.hidden = !f || f.unit === 'g';
    if (!convert.hidden) convert.textContent = tr('Use ', '换成') + (useGrams ? unitOf(f) : 'g');
    find('.tf-unit').textContent = tr('Portion', '份量') + (f ? ' (' + unitOf(selected) + ')' : '');
    amount.disabled = !f;
    amount.value = selected ? selected.qty : '';
    preview();
  }
  function filterFoods() {
    const terms = searchFood.value.trim().toLowerCase().split(/\s+/);
    menu.replaceChildren();
    for (const [cat, title] of Object.entries(categories)) {
      const group = document.createElement('optgroup');
      group.label = title;
      for (const f of foods) {
        if (f.cat !== cat) continue;
        const text = [f.zh, f.en, f.id].join(' ').toLowerCase();
        if (terms.every(term => text.includes(term)) || title.toLowerCase() === terms.join(' ')) group.append(new Option(nameOf(f), f.id));
      }
      if (group.children.length) menu.append(group);
    }
    menu.disabled = !menu.options.length;
    if (menu.disabled) menu.add(new Option(tr('No match', '没有匹配项'), ''));
    selectFood();
  }
  searchFood.addEventListener('input', filterFoods);
  menu.addEventListener('change', () => selectFood());
  convert.addEventListener('click', () => {
    const portions = amount.validity.valid ? amount.valueAsNumber / selected.qty : 1;
    selectFood(selected.unit !== 'g');
    amount.value = Number((portions * selected.qty).toFixed(4));
    preview();
  });
  amount.addEventListener('input', preview);

  // Each meal keeps its own rows. Editing a portion updates totals without replacing the focused input.
  function renderMeal() {
    mealButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === active)));
    const meal = mealButtons[active].querySelector('b').textContent;
    root.querySelectorAll('.tf-add').forEach(btn => {
      btn.textContent = tr('Add to ' + meal.toLowerCase(), '加入' + meal);
    });
    items.replaceChildren();
    meals[active].forEach((row, i) => {
      const line = document.createElement('div');
      line.className = 'tf-line';
      const label = document.createElement('label');
      const name = document.createElement('span');
      name.textContent = nameOf(row.food);
      const detail = document.createElement('small');
      const comparison = document.createElement('small');
      comparison.className = 'tf-row-est';
      const input = document.createElement('input');
      input.type = 'number';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.min = '0.01';
      input.step = 'any';
      input.required = true;
      input.value = row.qty;
      const unit = unitOf(row.food);
      input.setAttribute('aria-label', name.textContent + ' (' + unit + ')');
      const measure = document.createElement('span');
      measure.className = 'tf-measure';
      measure.append(input, unit);
      name.append(detail, comparison);
      label.append(name, measure);
      function applyQuantity() {
        if (input.validity.valid) {
          row.qty = input.valueAsNumber;
          detail.textContent = summary(totals([row]));
          comparison.textContent = guide.brief(row.food, row.qty);
        } else {
          detail.textContent = tr('Last valid portion kept', '暂按上次有效份量合计');
        }
      }
      applyQuantity();
      input.addEventListener('input', () => { applyQuantity(); updateDay(); });
      input.addEventListener('blur', () => {
        if (!input.validity.valid) {
          input.value = row.qty;
          applyQuantity();
        }
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', tr('Remove ', '移除') + nameOf(row.food));
      remove.addEventListener('click', () => {
        lastRemoved = {meal:active, i, row};
        meals[active].splice(i, 1);
        undo.hidden = false;
        renderMeal();
        (items.children[i]?.querySelector('button') || undo).focus({preventScroll:true});
      });
      line.append(label, remove);
      items.append(line);
    });
    updateDay();
  }
  undo.addEventListener('click', () => {
    if (!lastRemoved) return;
    active = lastRemoved.meal;
    meals[active].splice(lastRemoved.i, 0, lastRemoved.row);
    lastRemoved = null;
    undo.hidden = true;
    renderMeal();
  });
  mealButtons.forEach((btn, i) => btn.addEventListener('click', () => { active = i; renderMeal(); }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const f = selected;
    if (!f || !amount.validity.valid) return;
    meals[active].push({food:f, qty:amount.valueAsNumber});
    renderMeal();
  });
  root.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      for (const id of presets[btn.dataset.preset]) {
        const food = byId.get(id);
        meals[active].push({food, qty:food.qty});
      }
      renderMeal();
    });
  });
  manual.addEventListener('submit', event => {
    event.preventDefault();
    const {product, servings, carbs, calories} = manual.elements;
    const name = product.value.trim();
    const food = {zh:name, en:name, unit:'serving', qty:1, carb:carbs.valueAsNumber, kcal:calories.valueAsNumber};
    meals[active].push({food, qty:servings.valueAsNumber});
    manual.reset();
    manual.closest('details').open = false;
    renderMeal();
  });
  root.addEventListener('measurechange', () => {
    find('.tf-items').querySelectorAll('.tf-row-est').forEach((note, i) => {
      const row = meals[active][i];
      note.textContent = guide.brief(row.food, row.qty);
    });
  });
  filterFoods();
  renderMeal();
  find('.tf-app').hidden = false;
})();
