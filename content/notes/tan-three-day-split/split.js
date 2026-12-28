(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const guide = document.querySelector('.tan-split');
  const buttons = [...guide.querySelectorAll('[data-split]')];
  const panels = [...guide.querySelectorAll('[data-workout]')];
  const alternate = document.querySelector('.lang-switch a');
  function select(key) {
    if (!panels.some(panel => panel.dataset.workout === key)) key = 'a';
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.split === key)));
    panels.forEach(panel => { panel.hidden = panel.dataset.workout !== key; });
    if (alternate) {
      const url = new URL(alternate.href);
      if (key === 'a') url.searchParams.delete('session');
      else url.searchParams.set('session', key);
      alternate.href = url.href;
    }
  }
  function readLocation() {
    select(new URL(location.href).searchParams.get('session'));
  }
  buttons.forEach(btn => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    const key = btn.dataset.split;
    const url = new URL(location.href);
    if (key === 'a') url.searchParams.delete('session');
    else url.searchParams.set('session', key);
    url.hash = 'split';
    history.pushState(history.state, '', url);
    select(key);
  }));
  // Keep the selected session when Hugo has expanded an in-page link to a full URL.
  function localLinks() {
    document.querySelectorAll('.prose a[href*="#"], .toc a').forEach(a => {
      const sameNote = a.pathname === location.pathname || a.pathname === alternate?.pathname;
      if (a.origin === location.origin && sameNote && a.hash) a.setAttribute('href', a.hash);
    });
  }
  new MutationObserver(localLinks).observe(document.querySelector('.prose'), {childList:true});
  localLinks();
  readLocation();
  window.addEventListener('popstate',readLocation);
  guide.querySelector('.sp-select').hidden = false;
  document.querySelectorAll('.sp-session').forEach(panel => {
    const boxes = [...panel.querySelectorAll('input[type="checkbox"]')];
    const meter = panel.querySelector('.sp-meter');
    const reset = meter.querySelector('button');
    const render = () => {
      const count = boxes.filter(box => box.checked).length;
      meter.querySelector('progress').value = count;
      meter.querySelector('[role="status"]').textContent = count + ' / ' + boxes.length + (zh ? ' 个动作' : ' exercises');
      reset.disabled = count === 0;
    };
    panel.addEventListener('change',render);
    reset.addEventListener('click', () => {
      boxes.forEach(box => { box.checked = false; });
      render();
    });
    window.addEventListener('pageshow',render);
    render();
    meter.hidden = false;
  });
})();

(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const cues = document.querySelector('.sp-cues');
  const field = cues.querySelector('input');
  const buttons = [...cues.querySelectorAll('[data-part]')];
  const expand = cues.querySelector('.sp-expand');
  const status = cues.querySelector('[role="status"]');
  const entries = [...cues.querySelectorAll('.sp-cue')].map(node => ({
    node, words: (node.textContent + ' ' + node.dataset.keywords).toLowerCase()
  }));
  let region = 'all';
  const matches = () => entries.filter(({node}) => !node.hidden);
  function updateLabel() {
    const open = matches().every(({node}) => node.open);
    expand.textContent = open ? (zh ? '收起结果' : 'Collapse matches') : (zh ? '展开结果' : 'Expand matches');
  }
  function filter() {
    const terms = field.value.trim().toLowerCase().split(/\s+/);
    for (const {node, words} of entries) {
      node.hidden = (region !== 'all' && node.dataset.region !== region) || !terms.every(t => words.includes(t));
    }
    const visible = matches();
    const n = visible.length;
    if (n === 1) visible[0].node.open = true;
    status.textContent = n ? n + (zh ? ' 条纠错' : n === 1 ? ' result' : ' results') :
      (zh ? '没有匹配项，换个词或选「全部」。' : 'No match. Try a different term or select All.');
    expand.hidden = n === 0;
    updateLabel();
  }
  buttons.forEach(btn => btn.addEventListener('click', () => {
    region = btn.dataset.part;
    if (region === 'all') field.value = '';
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    filter();
  }));
  expand.addEventListener('click', () => {
    const visible = matches();
    const next = visible.some(({node}) => !node.open);
    visible.forEach(({node}) => { node.open = next; });
    updateLabel();
  });
  entries.forEach(({node}) => node.addEventListener('toggle', updateLabel));
  field.addEventListener('input', filter);
  filter();
  cues.querySelector('.sp-search').hidden = false;
})();

(() => {
  'use strict';
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('.sp-art img').forEach(img => { img.loading = 'eager'; });
  });
  const viewer = document.querySelector('.sp-viewer');
  if (!viewer?.showModal) return;
  // Keep an open dialog mounted when the bilingual layout moves the checklist.
  document.body.append(viewer);
  const frames = viewer.querySelector('.sp-frames');
  document.querySelectorAll('.sp-zoom').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      viewer.querySelector('strong').textContent = link.dataset.name;
      const image = link.querySelector('img');
      frames.replaceChildren();
      link.nextElementSibling.querySelectorAll('span').forEach((caption, i) => {
        const copy = image.cloneNode(false);
        copy.loading = 'eager';
        if (i) copy.alt = ''; // The first image already describes both positions.
        frames.append(copy, caption.cloneNode(true));
      });
      viewer.showModal();
      viewer.scrollTop = 0;
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (!viewer.open) frames.replaceChildren();
  });
})();
