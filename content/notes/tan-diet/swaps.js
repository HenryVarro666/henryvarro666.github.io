(() => {
  const chart = document.querySelector('.tan-swaps');
  if (!chart) return;

  const slider = chart.querySelector('input');
  const presets = chart.querySelectorAll('button');
  const rows = Array.from(chart.querySelectorAll('.sw-row'), row => {
    const { qty, carb, kcal } = row.dataset;
    return {
      amount: +qty / +carb,
      energy: +kcal / +carb,
      weight: row.querySelector('b'),
      calories: row.querySelector('span'),
      bar: row.querySelector('.sw-track div')
    };
  });

  function render() {
    const target = slider.valueAsNumber;
    const largest = Math.max(...rows.map(r => r.amount * target));
    const max = Math.ceil(largest / 100) * 100;
    chart.querySelector('figcaption strong').textContent = target + ' g';
    chart.querySelector('.sw-max').textContent = max;
    presets.forEach(button => button.setAttribute('aria-pressed', button.value === slider.value));
    for (const row of rows) {
      row.weight.textContent = Math.round(row.amount * target) + ' g';
      row.calories.textContent = Math.round(row.energy * target) + ' kcal';
      row.bar.style.width = (100 * row.amount * target / max) + '%';
    }
  }

  for (const button of presets) {
    button.addEventListener('click', () => {
      slider.value = button.value;
      render();
    });
  }
  slider.addEventListener('input', render);
  render();
  chart.querySelector('.sw-controls').hidden = false;
})();
