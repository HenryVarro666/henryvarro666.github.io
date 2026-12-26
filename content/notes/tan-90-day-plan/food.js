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
  const buttons = find('.tf-unit-options');
  const batchList = find('.tf-batch');
  const notice = find('.tf-added');
  let selected, measure, query, batch, pending;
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

  // Use the same food-specific factors as the illustrations. A meal row stores
  // the resolved quantity so later bowl/palm calibrations cannot change totals.
  function resolve(food, key, count) {
    if (!food || !key || !(count >= .01 && count <= 100000)) return null;
    if ((key === 'bowl' || key === 'palm') && !find('[name='+key+']').validity.valid) return null;
    if (key === food.unit) return {food, qty:count};
    const grams = count * guide.units(food)[key].grams;
    if (grams < .01) return null;
    return {food:guide.inGrams(food), qty:Number(grams.toFixed(2))};
  }
  function weight(row) {
    const grams = row.qty * guide.units(row.food)[row.food.unit].grams;
    return '≈ ' + (grams < .1 ? '<0.1' : round(grams,'carb')) + ' g';
  }

  const quantities = {半:.5,一:1,两:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,
    half:.5,a:1,one:1,two:2,three:3,four:4};
  const aliases = {
    g:['克','g','gram','grams'], ml:['毫升','ml'],
    bowl:['碗','平碗','bowl','bowls'], fist:['拳头','拳','fist','fists'],
    palm:['手掌','掌心','掌','palm','palms'], cup:['量杯','杯','cup','cups'],
    tablespoon:['汤匙','大勺','tbsp','tablespoon','tablespoons'],
    teaspoon:['茶匙','小勺','tsp','teaspoon','teaspoons'],
    piece:['个','根','片','颗','粒','张','小束','份','条','piece','pieces','slice','slices']
  };
  const unitKeys = new Map(Object.entries(aliases).flatMap(([key,words]) => words.map(w=>[w,key])));
  const foodAliases = new Map([
    ['饭','米饭'], ['白饭','白米饭'], ['熟米饭','熟白米饭'], ['熟鸡胸','鸡胸'], ['熟鸡胸肉','鸡胸肉']
  ]);
  const prefix = /^(\d*\.?\d+|[半一二两三四五六七八九十]|half|a|one|two|three|four)\s*(?:个\s*)?(平碗|碗|拳头?|手掌|掌心?|量杯|杯|茶匙|汤匙|大勺|小勺|毫升|克|小束|[个根片颗粒张份条]|[a-z]+)(半?)\s*(?:大小的?|的|of\s+)?\s*(.+)$/;
  function parse(raw) {
    const input = raw.trim().toLowerCase().normalize('NFKC').replace(/^1[\/⁄]2/, '0.5');
    const match = input.match(prefix);
    if (!match || !unitKeys.has(match[2])) return {text:foodAliases.get(input) || input};
    const [,number,word,half,food] = match;
    const count = (quantities[number] ?? Number(number)) + (half ? .5 : 0);
    return {text:foodAliases.get(food) || food, key:unitKeys.get(word), word, count};
  }
  function matches(query) {
    const terms = query.text.split(/\s+/);
    return foods.filter(f => {
      const text = [f.zh, f.en, f.id].join(' ').toLowerCase();
      if (!terms.every(term => text.includes(term)) && categories[f.cat].toLowerCase() !== query.text) return false;
      if (!query.key) return true;
      const unit = guide.units(f)[query.key];
      if (!unit || query.key !== 'piece') return !!unit;
      return query.word.startsWith('piece') || unit.word === (query.word.startsWith('slice') ? '片' : query.word);
    });
  }

  function previewBatch() {
    batchList.replaceChildren();
    const rows = [];
    for (const {raw, food, key, count} of batch) {
      const row = resolve(food,key,count);
      const line = document.createElement('div');
      const label = document.createElement('strong');
      const detail = document.createElement('span');
      if (row) {
        rows.push(row);
        label.textContent = nameOf(food) + ' ' + weight(row);
        detail.textContent = summary(totals([row]));
      } else {
        label.textContent = raw || tr('Missing item','缺少食物');
        detail.textContent = tr('Check the amount, unit and food.', '请核对数量、单位和食物名称。');
      }
      line.append(label,detail);
      batchList.append(line);
    }
    return rows.length === batch.length ? rows : [];
  }
  function preview() {
    notice.hidden = true;
    const source = find('.tf-preview a');
    const swap = find('.tf-swap');
    const row = !batch && amount.validity.valid && resolve(selected,measure,amount.valueAsNumber);
    pending = batch ? previewBatch() : row ? [row] : [];
    form.querySelector('.tf-add').disabled = !pending.length;
    source.hidden = !selected;
    if (selected) source.href = sources[selected.src];
    find('.tf-weight').textContent = batch ? tr('Total','合计') : row && measure !== 'g' ? weight(row) : '';
    const part = totals(pending);
    find('.tf-preview span').textContent = pending.length ? summary(part)
      : batch ? tr('Check the marked items first.', '请先修改未识别的食物。')
      : selected ? '' : tr('Try another food or unit.', '换个食物名称或单位试试。');
    for (const el of root.querySelectorAll('.tf-guide-head,.tf-pictures,.tf-guide-note')) el.hidden = !!batch;
    if (!batch) guide.show(row?.food, row?.qty);
    swap.hidden = !row || selected.cat !== 'staple';
    if (!swap.hidden) {
      const target = byId.get(selected.id === 'rice' ? 'oats' : 'rice');
      const alt = part.carb * target.qty / target.carb;
      swap.textContent = tr('Same carbs as about ', '同等碳水约合 ') + round(alt, 'carb') +
        ' g ' + nameOf(target) + ' · ' + Math.round(alt * target.kcal / target.qty) + ' kcal';
    }
  }
  function setMeasure(key, count) {
    measure = key;
    for (const button of buttons.children) button.setAttribute('aria-pressed', String(button.dataset.unit === key));
    const unit = selected && guide.units(selected)[key];
    find('.tf-unit').textContent = tr('Quantity', '份量') + (unit ? ' (' + unit.label + ')' : '');
    amount.disabled = !selected;
    amount.value = count ?? '';
    preview();
  }
  function selectFood() {
    selected = byId.get(menu.value);
    buttons.replaceChildren();
    if (selected) {
      for (const [key,unit] of Object.entries(guide.units(selected))) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.unit = key;
        button.textContent = unit.label;
        buttons.append(button);
      }
    }
    setMeasure(query?.key || selected?.unit, query?.count ?? selected?.qty);
  }
  function filterFoods() {
    const parts = searchFood.value.split(/[、,，;；+]/).map(s=>s.trim());
    const multi = parts.length > 1;
    batch = multi ? parts.map(raw => {
      const q = parse(raw);
      return {...q, raw, food:q.key && matches(q)[0]};
    }) : null;
    query = multi ? null : parse(parts[0]);
    form.classList.toggle('is-batch',multi);
    menu.closest('label').hidden = buttons.hidden = find('.tf-quantity').hidden = multi;
    batchList.hidden = !multi;
    menu.replaceChildren();
    const results = multi ? [] : matches(query);
    for (const [cat, title] of Object.entries(categories)) {
      const group = document.createElement('optgroup');
      group.label = title;
      for (const f of results) {
        if (f.cat === cat) group.append(new Option(nameOf(f), f.id));
      }
      if (group.children.length) menu.append(group);
    }
    menu.disabled = !menu.options.length;
    if (menu.disabled) menu.add(new Option(tr('No match', '没有匹配项'), ''));
    selectFood();
  }
  function clearPrefix() {
    if (!query?.key) return;
    searchFood.value = query.text;
    query = {text:query.text};
  }
  searchFood.addEventListener('input', filterFoods);
  menu.addEventListener('change', selectFood);
  buttons.addEventListener('click', event => {
    const key = event.target.dataset.unit;
    if (!key || key === measure) return;
    clearPrefix();
    const units = guide.units(selected);
    // A tap on a household measure starts at one. Switching back to weight
    // or liquid volume keeps the equivalent quantity for the scale.
    const count = amount.validity.valid && (key === 'g' || key === 'ml' || key === selected.unit)
      ? Number((amount.valueAsNumber * units[measure].grams / units[key].grams).toFixed(4)) : 1;
    setMeasure(key,count);
  });
  amount.addEventListener('input', () => { clearPrefix(); preview(); });

  // Each meal keeps its own rows. Editing a portion updates totals without replacing the focused input.
  function renderMeal() {
    notice.hidden = true;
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
      input.addEventListener('input', () => { notice.hidden = true; applyQuantity(); updateDay(); });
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
    if (!pending.length) return;
    meals[active].push(...pending.map(row=>({...row})));
    renderMeal();
    const meal = mealButtons[active].querySelector('b').textContent;
    notice.textContent = tr('Added to ' + meal.toLowerCase(), '已加入' + meal) + ' · ' +
      pending.map(row => nameOf(row.food) + ' ' + weight(row)).join(tr(', ', '、'));
    notice.hidden = false;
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
    preview();
    find('.tf-items').querySelectorAll('.tf-row-est').forEach((note, i) => {
      const row = meals[active][i];
      note.textContent = guide.brief(row.food, row.qty);
    });
  });
  let previous;
  function replaceMeals(lists, index) {
    lists.forEach((list, i) => { meals[i] = list; });
    active = index;
    lastRemoved = null;
    undo.hidden = notice.hidden = true;
    renderMeal();
  }
  root.addEventListener('sample', event => {
    const lists = event.detail.map(meal => meal.map(([id, qty]) => ({food: byId.get(id), qty})));
    previous = {lists: meals.slice(), active};
    replaceMeals(lists, 0);
  });
  root.addEventListener('restore', () => {
    if (!previous) return;
    replaceMeals(previous.lists, previous.active);
    previous = null;
  });
  filterFoods();
  renderMeal();
  find('.tf-app').hidden = false;
})();
