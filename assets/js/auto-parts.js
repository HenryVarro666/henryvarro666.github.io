(() => {
  const el = id => document.getElementById(id);
  const book = el('parts-top');
  const zh = book.dataset.lang === 'zh';
  const tools = el('parts-tools'), query = el('parts-query'), system = el('parts-system');
  const play = el('parts-play'), slow = el('parts-slow'), quiz = el('parts-quiz');
  const reset = el('parts-reset'), count = el('parts-count'), message = el('part-message');
  const groups = [...book.querySelectorAll('.parts-group')];
  const up = book.querySelector('.parts-up');
  const cards = [...book.querySelectorAll('.part')];
  const player = new Audio();
  const pressed = b => b.getAttribute('aria-pressed') === 'true';
  const toggle = (b, value = !pressed(b)) => b.setAttribute('aria-pressed', String(value));
  const norm = s => s.toLowerCase().normalize('NFKC').replace(/[\s.\-_/·]/g, '');
  const terms = cards.map(card => norm([card.id, card.querySelector('h3').textContent,
    card.querySelector('.part-terms').textContent].join(' ')));
  let results = cards, current, timer, generation = 0;
  const playText = play.textContent;
  function stop() {
    generation++;
    clearTimeout(timer);
    player.onended = null;
    player.pause();
    if (current) current.classList.remove('playing');
    current = null;
    play.textContent = playText;
    toggle(play, false);
    up.textContent = zh ? '↑ 回到检索' : '↑ Search';
  }
  function speak(queue, i, sequence) {
    const turn = ++generation;
    const card = current = queue[i];
    card.classList.add('playing');
    if (sequence) {
      play.textContent = (zh ? '停止 ' : 'Stop ') + (i+1) + '/' + queue.length;
      up.textContent = play.textContent;
      const rect = card.getBoundingClientRect();
      if (rect.top < 130 || rect.top + 280 > innerHeight) card.scrollIntoView({block:'start'});
    }
    player.src = card.querySelector('.part-speak').href;
    player.playbackRate = pressed(slow) ? .8 : 1;
    player.onended = () => {
      if (generation !== turn) return;
      card.classList.remove('playing');
      if (i+1 < queue.length) timer = setTimeout(() => speak(queue, i+1, true), 650);
      else stop();
    };
    player.play().catch(() => {
      if (generation !== turn) return;
      stop();
      message.hidden = false;
      message.textContent = zh ? '录音未能播放，请检查网络或直接打开 ' : 'Playback failed. Check your connection or open ';
      const link = document.createElement('a');
      link.href = player.src;
      link.textContent = card.querySelector('.part-speak').textContent + ' (MP3)';
      message.append(link);
      card.querySelector('h3').after(message);
    });
  }
  function cover(card, hide) {
    card.querySelector('.part-info').hidden = hide;
    card.querySelector('.part-reveal').hidden = !hide;
    const photo = card.querySelector('.part-photo'), img = photo.querySelector('img');
    const clue = zh ? '这是什么零件？' : 'What part is this?';
    photo.dataset.caption = img.alt = hide ? clue : img.dataset.full;
    photo.setAttribute('aria-label', (zh ? '放大照片 · ' : 'Enlarge photo · ') + img.alt);
  }
  function filter() {
    stop();
    message.hidden = true;
    const q = norm(query.value);
    results = cards.filter((card,i) => {
      const groupOK = !system.value || card.closest('section').id === 'group-' + system.value;
      card.hidden = !(groupOK && (terms[i].includes(q) || (q.endsWith('s') && q.length > 3 && terms[i].includes(q.slice(0,-1)))));
      return !card.hidden;
    });
    groups.forEach(g => { g.hidden = !g.querySelector('.part:not([hidden])'); });
    count.textContent = results.length + ' / ' + cards.length;
    el('parts-empty').hidden = results.length !== 0;
    play.disabled = !results.length;
    reset.hidden = !q && !system.value;
  }
  function clearFilters() {
    query.value = system.value = '';
    filter();
  }
  cards.forEach(card => {
    const img = card.querySelector('img');
    img.dataset.full = img.alt;
    const speakLink = card.querySelector('.part-speak');
    speakLink.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      stop();
      message.hidden = true;
      speak([card], 0, false);
    });
    card.querySelector('.part-reveal').addEventListener('click', () => {
      cover(card, false);
      speakLink.focus({preventScroll:true});
    });
  });
  query.addEventListener('input', filter);
  system.addEventListener('change', filter);
  reset.onclick = () => { clearFilters(); query.focus(); };
  play.onclick = () => {
    const active = pressed(play);
    stop();
    if (!active && results.length) {
      message.hidden = true;
      toggle(play, true);
      speak(results, 0, true);
    }
  };
  slow.onclick = () => { toggle(slow); player.playbackRate = pressed(slow) ? .8 : 1; };
  quiz.onclick = () => {
    stop();
    toggle(quiz);
    quiz.textContent = pressed(quiz) ? (zh ? '退出自测' : 'End quiz') : (zh ? '看图自测' : 'Photo quiz');
    cards.forEach(card => cover(card, pressed(quiz)));
  };
  up.addEventListener('click', e => {
    if (pressed(play)) { e.preventDefault(); stop(); }
  });
  function showUp() { up.hidden = tools.getBoundingClientRect().bottom > 110; }
  function followHash() {
    const dest = el(location.hash.slice(1));
    if (!dest || !dest.matches('.part')) return;
    if (dest.hidden) clearFilters();
    cover(dest,false);
    dest.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', followHash);
  window.addEventListener('scroll', showUp, {passive:true});
  window.addEventListener('pagehide', stop);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  tools.hidden = false;
  filter();
  showUp();
  followHash();
})();
