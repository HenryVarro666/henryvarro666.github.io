(() => {
  const dialog = document.querySelector('.arch-dialog');
  if (!dialog || !dialog.showModal) return;
  // A single viewer serves both translations, including dynamically added rows.
  document.body.append(dialog);
  const links = new Map();
  for (const a of document.querySelectorAll('.arch-link')) {
    if (!links.has(a.dataset.plate)) links.set(a.dataset.plate, a);
  }
  const plates = Array.from(links.values());
  const stage = dialog.querySelector('.arch-stage');
  const map = dialog.querySelector('.arch-map');
  const marker = map.querySelector('span');
  const image = stage.querySelector('img');
  const original = dialog.querySelector('.arch-original');
  const source = dialog.querySelector('.arch-source');
  const hint = dialog.querySelector('#arch-hint');
  const count = dialog.querySelector('.arch-count');
  const plus = dialog.querySelector('[data-action="in"]');
  const minus = dialog.querySelector('[data-action="out"]');
  let current = 0, scale = 1, drag = null, moved = false;
  let request = 0;

  function markDetail() {
    if (!map.offsetWidth || !image.clientWidth) return;
    marker.style.width = Math.min(100, 100 * stage.clientWidth / image.clientWidth) + '%';
    marker.style.height = Math.min(100, 100 * stage.clientHeight / image.clientHeight) + '%';
    marker.style.left = (100 * stage.scrollLeft / image.clientWidth) + '%';
    marker.style.top = (100 * stage.scrollTop / image.clientHeight) + '%';
  }
  stage.addEventListener('scroll', markDetail, {passive:true});

  function centerOn(x, y) {
    stage.scrollLeft = x * image.clientWidth - stage.clientWidth / 2;
    stage.scrollTop = y * image.clientHeight - stage.clientHeight / 2;
    markDetail();
  }
  map.addEventListener('click', event => {
    const box = map.getBoundingClientRect();
    if (scale === 1) zoom(2);
    if (!event.detail) centerOn(stage.scrollLeft > 0 ? 0 : 1, .5);
    else centerOn((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  });

  function zoom(factor, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
    if (!dialog.open || !image.naturalWidth) return;
    const width = stage.clientWidth, height = stage.clientHeight;
    const ratio = image.naturalWidth / image.naturalHeight;
    const fit = Math.min(width, height * ratio);
    const bounds = image.getBoundingClientRect();
    const frame = stage.getBoundingClientRect();
    const u = (x + frame.left - bounds.left) / bounds.width;
    const v = (y + frame.top - bounds.top) / bounds.height;
    scale = Math.min(8, Math.max(1, factor));
    image.style.width = (fit * scale) + 'px';
    stage.scrollLeft = scale === 1 ? 0 : u * image.clientWidth - x;
    stage.scrollTop = scale === 1 ? 0 : v * image.clientHeight - y;
    stage.classList.toggle('is-large', scale > 1);
    minus.disabled = scale === 1;
    plus.disabled = scale === 8;
    markDetail();
  }

  function show(index, focus) {
    current = (index + plates.length) % plates.length;
    const link = plates[current];
    const data = link.dataset;
    const token = ++request;
    dialog.querySelector('#arch-name').textContent = data.title;
    hint.textContent = data.hint;
    count.textContent = (current + 1) + ' / ' + plates.length;
    original.href = link.href;
    source.href = 'https://magazine.sebastianraschka.com/p/' +
      (data.plate.startsWith('fig-spring-') ? 'a-dream-of-spring-for-open-weight' : 'the-big-llm-architecture-comparison');
    image.alt = data.title;
    scale = 1;
    if (!dialog.open) dialog.showModal();
    // Start locally. A slow or unavailable publisher CDN leaves a readable copy.
    map.querySelector('img').src = data.preview;
    let first = true;
    image.onload = () => {
      if (first && map.offsetWidth) {
        // On a narrow screen start on the model named in the selected row.
        const side = focus || data.focus;
        zoom(image.naturalWidth > 1.3 * image.naturalHeight ? 2 : 1.4);
        centerOn(side === 'left' ? 0 : side === 'right' ? 1 : .5, .5);
      } else zoom(scale);
      first = false;
    };
    image.src = data.preview;
    const large = new Image();
    large.referrerPolicy = 'no-referrer';
    large.onload = () => {
      if (token === request && large.naturalWidth > image.naturalWidth) image.src = large.src;
    };
    large.src = original.href;
  }

  const actions = {
    back: () => show(current - 1),
    next: () => show(current + 1),
    in: () => zoom(scale * 1.5),
    out: () => zoom(scale / 1.5),
    fit: () => zoom(1),
    close: () => dialog.close(),
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('.arch-link');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const plate = links.get(link.dataset.plate);
    if (!plate) return;
    event.preventDefault();
    show(plates.indexOf(plate), link.dataset.focus);
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (button) actions[button.dataset.action]();
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Leave the arrow keys to the scrollable image while it has focus.
    if (event.target === stage && stage.scrollWidth > stage.clientWidth) {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') return;
    }
    const key = {ArrowLeft:'back', ArrowRight:'next', '+':'in', '=':'in', '-':'out', '0':'fit'}[event.key];
    if (key) { event.preventDefault(); actions[key](); }
  });
  // Native scrolling handles fingers and trackpads. Support dragging with a mouse as well.
  stage.addEventListener('pointerdown', event => {
    moved = false;
    if (event.pointerType !== 'mouse' || event.button || scale === 1) return;
    drag = {x:event.clientX, y:event.clientY, left:stage.scrollLeft, top:stage.scrollTop};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = drag.x - event.clientX, dy = drag.y - event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (moved) stage.scrollTo(drag.left + dx, drag.top + dy);
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  stage.addEventListener('click', event => {
    if (moved) return;
    const box = stage.getBoundingClientRect();
    zoom(scale > 1 ? 1 : 2.5, event.clientX - box.left, event.clientY - box.top);
  });
  new ResizeObserver(() => zoom(scale)).observe(stage);
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    request++;
    image.removeAttribute('src');
  });

  // The printed handout links each row directly to its first diagram.
  function openFromHandout() {
    if (!/^#model-\d+$/.test(location.hash)) return;
    const link = document.querySelector(location.hash + ' .arch-link');
    if (!link) return;
    link.closest('tr,figure').scrollIntoView({block:'center'});
    link.focus({preventScroll:true});
    show(plates.indexOf(links.get(link.dataset.plate)), link.dataset.focus);
  }
  window.addEventListener('hashchange', openFromHandout);
  openFromHandout();
})();
