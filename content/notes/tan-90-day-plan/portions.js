// Bare weights are insufficient for volume. Use the food's actual preparation and
// household measure. A whole-cut palm and a bowl of chopped meat are alternatives.
function createTanGuide(root, sources, tr) {
  'use strict';
  const at = selector => root.querySelector(selector);
  const measures = JSON.parse(at('.tf-measures').textContent);
  const bowl = at('[name=bowl]');
  const palm = at('[name=palm]');
  const gallery = at('.tf-pictures');
  const note = at('.tf-guide-note');
  const volume = at('.tf-volume');
  const source = at('.tf-source');
  const spoons = new Set(['oil','sugar','honey','soy-sauce','peanut-butter','ketchup','light-mayo']);
  const cups = new Set(['milk','skim-milk','whole-milk','soy-milk','orange-juice','yogurt','fat-free-yogurt']);
  const nuts = new Set(['peanuts','almonds','walnuts']);
  const handSource = 'https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html';
  const unit = (n, one, many) => n === 1 ? one : many;
  const fmt = n => {
    if (n < .01) return '<0.01';
    if (n < 1) return String(Math.round(n * 100) / 100);
    const quarters = Math.round(4 * n) / 4;
    return String(Math.abs(n - quarters) < .015 ? quarters : Math.round(n * 10) / 10);
  };
  const mlLabel = n => (n < 10 ? fmt(n) : Math.round(n)) + ' mL';
  const inGrams = f => f.unit === 'g' ? f : {...f, unit:'g', qty:measures[f.id].g};

  // Both directions use grams per unit, before the drawing rounds any fractions.
  function units(f) {
    const m = measures[f.id];
    const result = {g: {label:tr('Grams','克'), grams:1}};
    if (!m.ml) {
      const word = m.zh.startsWith('小束') ? '小束' : m.zh[0];
      result.piece = {label:tr(m.en,word), word, grams:m.g};
      return result;
    }
    const volume = (key,label,ml) => { result[key] = {label, grams:ml*m.g/m.ml}; };
    if (f.unit === 'ml') volume('ml', 'mL', 1);
    if (spoons.has(f.id)) {
      volume('teaspoon',tr('Teaspoons','茶匙'),5);
      volume('tablespoon',tr('Tablespoons','汤匙'),15);
    } else {
      if (m.palm) result.palm = {label:tr('Palms','手掌'), grams:basis(palm)};
      if (cups.has(f.id) || nuts.has(f.id) || f.id === 'oats')
        volume('cup',tr('Cups','量杯'),240);
      if (nuts.has(f.id)) volume('tablespoon',tr('Tablespoons','汤匙'),15);
      else volume('bowl',m.palm ? tr('Bowls (pieces)','碗（切散）') : tr('Bowls','碗'),basis(bowl));
      if (!m.palm && !cups.has(f.id) && !nuts.has(f.id))
        volume('fist',tr('Fists','拳头'),240);
    }
    return result;
  }
  const basis = (el) => el.validity.valid ? el.valueAsNumber : Number(el.defaultValue);

  // Silhouette, interior strokes, and bounds of the part shaded as one portion.
  const shapes = {
    bowl: ['M5 23 C5 15 67 15 67 23 C66 40 55 52 45 54 L45 58 H27 V54 C17 52 6 40 5 23Z',
      'M5 23 C7 31 65 31 67 23 M27 54 Q36 56 45 54 M14 33 Q17 41 24 45', 19, 55],
    cup: ['M15 9 H57 L52 60 Q36 64 20 60Z', 'M17 18 H55 M47 27 H55 M49 35 H54 M46 43 H53 M48 51 H53', 10,60],
    fist: ['M12 43 L8 32 Q6 26 11 23 L17 21 L19 13 Q21 6 28 9 L31 11 Q35 4 42 9 L45 12 Q52 8 57 15 L58 19 Q66 19 65 28 L62 43 Q59 49 55 54 L54 60 H23 L22 55 Q15 50 12 43Z',
      'M17 21 L30 17 Q38 15 40 22 Q41 27 36 29 L21 35 M31 11 L30 17 M45 12 L43 30 Q41 38 34 36 L30 32 M58 19 L55 33 Q51 41 43 35 M55 34 Q59 40 63 36 M21 35 Q31 37 29 45 M26 22 L33 20', 8,65],
    palm: ['M26 62 Q25 55 17 48 L7 34 Q5 28 11 28 Q16 29 22 36 L18 13 C17 6 24 5 26 12 L30 29 L29 7 C29 1 37 1 37 7 L38 28 L41 10 C42 3 49 4 49 11 L47 30 L52 18 C55 12 61 15 59 22 L56 41 Q54 51 49 56 L48 62Z',
      'M22 36 Q32 40 32 51 M31 33 Q43 30 51 35 M37 41 Q44 41 48 44', 21,54],
    spoon: ['M5 47 C5 38 17 28 29 31 Q32 32 34 34 L58 12 C66 6 71 15 64 20 L38 39 C42 51 22 63 11 57 Q5 54 5 47Z',
      'M11 47 Q14 39 23 37', 6,38],
    slice: ['M12 27 Q3 18 15 12 Q36 3 57 12 Q69 18 60 27 L60 56 Q60 60 56 60 H16 Q12 60 12 56Z',
      'M18 52 V26 Q9 20 21 16 M32 33 h1 M46 45 h1 M41 23 h1',12,60],
    egg: ['M36 5 C56 5 71 63 36 63 C1 63 16 5 36 5Z','M26 28 Q27 23 30 20',15,57],
    banana: ['M9 49 Q44 55 51 14 L51 7 L58 6 L60 15 C74 47 35 74 9 55Z','M14 53 Q54 58 56 19 M51 14 L60 15',9,62],
    piece: ['M12 35 A24 24 0 1 0 60 35 A24 24 0 1 0 12 35Z','M21 29 Q24 22 31 20',12,60]
  };
  // Only internal drawing constants and bounded numeric values enter SVG markup.
  function sketch(type, portion) {
    const [outline, strokes, start, end] = shapes[type];
    const vertical = type === 'bowl' || type === 'cup';
    const area = type === 'palm' ? 'M21 34 Q35 28 54 33 Q56 55 37 56 Q22 56 21 34Z' : outline;
    const fraction = Math.max(0, Math.min(1, portion));
    const cut = vertical
      ? ((end - (end-start) * fraction) / 68 * 100) + '% 0 0 0'
      : '0 ' + ((72 - start - (end-start) * fraction) / 72 * 100) + '% 0 0';
    return '<svg aria-hidden="true" viewBox="0 0 72 68" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="'+outline+'" fill="var(--paper)"/>' +
      '<path d="'+area+'" fill="var(--tf-shade)" style="clip-path:inset('+cut+')"/>' +
      '<path d="'+outline+'" stroke="currentColor" stroke-width="2.2"/>' +
      '<path d="'+strokes+'" stroke="currentColor" stroke-width="1.65"/>' +
      (type === 'palm' ? '<path d="'+area+'" stroke="currentColor" stroke-dasharray="2 3" stroke-width="1.3"/>' : '') +
      '</svg>';
  }
  function describe(food, qty) {
    const m = measures[food.id];
    const g = food.unit === 'g' ? qty : qty * m.g / (m.ml || 1);
    const ml = m.ml ? g * m.ml / m.g : 0;
    const factors = units(food);
    const countOf = key => g / factors[key].grams;
    const capacity = basis(bowl), palmGrams = basis(palm);
    const prep = tr(m.prepEn, m.prepZh);
    const views = [];
    function add(type, ratio, en, cn, hint) {
      const count = fmt(ratio);
      views.push({type, count, label:count+' '+tr(en,cn), hint});
    }
    let help = tr('Loosely filled. Water content and packing affect the result.', '按松装估算，含水量和压实程度会影响结果。');
    if (!ml) {
      const icon = food.id.endsWith('-bread') ? 'slice' : ['egg','banana'].includes(food.id) ? food.id : 'piece';
      const count = countOf('piece');
      const en = fmt(count)==='1' ? m.en.replace(/oes$/, 'o').replace(/ies$/, 'y').replace(/s$/, '') : m.en;
      add(icon, count, en, m.zh, tr(m.g+' g per unit', '每份可食部分约 '+m.g+' g'));
      help = tr('Sizes vary. Use the package weight per piece if available.', '大小因品种和品牌而异，包装标了单重时按包装算。');
    } else if (spoons.has(food.id)) {
      add('spoon', countOf('teaspoon'), 'tsp', '茶匙', '5 mL');
      add('spoon', countOf('tablespoon'), 'tbsp', '汤匙', '15 mL');
      help = tr('Use level measuring spoons.', '按标准量勺平勺估算。');
    } else if (cups.has(food.id) || nuts.has(food.id)) {
      add('cup',countOf('cup'),unit(Number(fmt(countOf('cup'))),'cup','cups'),'杯','240 mL');
      if (nuts.has(food.id)) add('spoon',countOf('tablespoon'),'tbsp','汤匙','15 mL');
      else add('bowl',countOf('bowl'),unit(Number(fmt(countOf('bowl'))),'bowl','bowls'),'碗',capacity+' mL');
      help = tr('Cup refers to a US label cup.', '按美式营养标签量杯估算。');
    } else {
      if (m.palm) {
        const p = countOf('palm');
        add('palm',p,unit(Number(fmt(p)),'palm','palms'),'掌',tr('Whole cut · '+palmGrams+' g/palm','整块 · 每掌 '+palmGrams+' g'));
        help = tr('Compare with your palm without fingers. Thickness varies. The bowl shows pieces.', '整块看掌心，不含手指，厚薄会影响估算。碗数按切碎或拨散后计算。');
      }
      const b = countOf('bowl');
      add('bowl', b, unit(Number(fmt(b)),'bowl','bowls'), '碗',
        (m.palm ? tr('In pieces · ','切散 · ') : '') + capacity + ' mL');
      if (!m.palm) add('fist',countOf('fist'),unit(Number(fmt(countOf('fist'))),'fist','fists'),'拳',tr('Closed fist · 240 mL','握拳约 240 mL'));
    }
    return {views, help, m, context: [prep, ml ? '≈ '+mlLabel(ml) : '≈ '+fmt(g)+' g'].filter(Boolean).join(' · ')};
  }
  function show(food, qty) {
    gallery.replaceChildren();
    note.replaceChildren();
    source.hidden = !food || !qty;
    if (source.hidden) {
      volume.textContent = tr('Select a food and enter a positive portion.', '请选择食物并输入有效份量。');
      return;
    }
    const {views, help, m, context} = describe(food, qty);
    source.href = sources[m.src] || m.src;
    volume.textContent = context;
    for (const {type, count, label, hint} of views) {
      const card = document.createElement('div');
      card.dataset.visual = type;
      const icons = document.createElement('span');
      icons.className = 'tf-icons';
      const number = Number(count) || .005;
      const copies = number > 3 ? 1 : Math.ceil(number);
      for(let i=0;i<copies;i++) icons.insertAdjacentHTML('beforeend',sketch(type,number-i));
      const value = document.createElement('strong');
      value.textContent = (number > 3 ? '× ' : '') + label;
      const caption = document.createElement('span');
      caption.textContent = hint;
      card.append(icons, value, caption);
      gallery.append(card);
    }
    note.textContent = help;
    if (views.some(v=>['palm','fist'].includes(v.type))) {
      const link = document.createElement('a');
      link.href = handSource;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = tr('Hand guide','手势参考') + ' ↗';
      note.append(' ',link);
    }
  }
  function adjust() {
    root.dispatchEvent(new Event('measurechange'));
  }
  for (const input of [bowl,palm]) {
    input.addEventListener('input',adjust);
    input.addEventListener('change',()=>{
      if (!input.validity.valid) input.value = input.defaultValue;
      adjust();
    });
  }
  at('.tf-calibrate button').addEventListener('click',()=>{
    for (const el of [bowl,palm]) el.value = el.defaultValue;
    adjust();
  });
  function brief(f, q) {
    if (!f.id) return '';
    const {views, m} = describe(f,q);
    if (m.palm) return '≈ ' + views[0].label + tr(' whole · ', '（整块） · ') + views[1].label + tr(' chopped', '（切散）');
    return '≈ ' + views.map(v=>v.label).join(' · ');
  }
  return {show, brief, inGrams, units};
}
