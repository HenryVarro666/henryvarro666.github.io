(() => {
  const el = id => document.getElementById(id);
  const book = el('parts-top');
  const zh = book.dataset.lang === 'zh';
  const tools = el('parts-tools'), query = el('parts-query'), system = el('parts-system');
  const names = el('parts-play'), examples = el('parts-examples');
  const slow = el('parts-slow'), quiz = el('parts-quiz');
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
  let playlist, practice;
  const speed = () => practice || pressed(slow) ? .8 : 1;
  function activate(button) {
    button.dataset.label = button.textContent;
    toggle(button, true);
  }
  function stop() {
    generation++;
    clearTimeout(timer);
    player.onended = null;
    player.pause();
    if (current) {
      current.closest('.part').classList.remove('playing');
      current.classList.remove('sounding');
    }
    if (practice) practice.nextElementSibling.textContent = '';
    for (const button of [playlist, practice]) {
      if (button) {
        button.textContent = button.dataset.label;
        toggle(button, false);
      }
    }
    playlist = practice = current = null;
    up.textContent = zh ? '↑ 回到检索' : '↑ Search';
  }
  function speak(queue, i = 0) {
    const turn = ++generation;
    const link = current = queue[i];
    const card = link.closest('.part');
    const example = link.matches('.part-example');
    message.hidden = true;
    link.classList.add('sounding');
    card.classList.add('playing');
    if (practice) {
      practice.textContent = zh ? '停止跟读' : 'Stop practice';
      practice.nextElementSibling.textContent = i
        ? (zh ? '再听一遍' : 'Listen again')
        : (zh ? '先听一遍' : 'Listen first');
    }
    if (playlist) {
      playlist.textContent = (zh ? '停止 ' : 'Stop ') + (i+1) + '/' + queue.length;
      up.textContent = playlist.textContent;
      const target = link.offsetHeight ? (example ? link.closest('.part-ask') : link) : card;
      const rect = target.getBoundingClientRect();
      if (rect.top < 135 || rect.bottom > innerHeight - 40) target.scrollIntoView({block:'center'});
      showUp();
    }
    player.src = link.href;
    player.preservesPitch = true;
    player.defaultPlaybackRate = player.playbackRate = speed();
    player.onended = () => {
      if (turn !== generation) return;
      link.classList.remove('sounding');
      if (i+1 >= queue.length) return stop();
      // Leave enough room to repeat this entire line at the selected practice speed.
      let gap = example ? 1200 : 650;
      if (practice) {
        gap = Math.ceil(player.duration / speed() * 1000) + 500;
        practice.nextElementSibling.textContent = zh ? '轮到你说' : 'Your turn';
      } else {
        card.classList.remove('playing');
      }
      timer = setTimeout(() => { if (turn === generation) speak(queue, i+1); }, gap);
    };
    player.play().catch(() => {
      if (generation !== turn) return;
      stop();
      message.hidden = false;
      message.textContent = zh ? '录音未能播放，请检查网络或直接打开 ' : 'Playback failed. Check your connection or open ';
      const fallback = document.createElement('a');
      fallback.href = link.href;
      fallback.textContent = (example ? (zh ? '例句' : 'Example') : link.textContent) + ' (MP3)';
      message.append(fallback);
      card.append(message);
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
    names.disabled = examples.disabled = !results.length;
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
    const example = card.querySelector('.part-example');
    for (const link of [speakLink, example]) {
      link.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        stop();
        speak([link]);
      });
    }
    const button = card.querySelector('.part-practice');
    button.parentElement.hidden = false;
    button.onclick = () => {
      const active = practice === button;
      stop();
      if (active) return;
      practice = button;
      activate(practice);
      speak([example, example]);
    };
    card.querySelector('.part-reveal').addEventListener('click', () => {
      cover(card, false);
      speakLink.focus({preventScroll:true});
    });
  });
  query.addEventListener('input', filter);
  system.addEventListener('change', filter);
  reset.onclick = () => { clearFilters(); query.focus(); };
  for (const button of [names, examples]) {
    button.onclick = () => {
      const active = playlist === button;
      stop();
      if (active || !results.length) return;
      playlist = button;
      activate(playlist);
      const selector = button === examples ? '.part-example' : '.part-speak';
      speak(results.map(card => card.querySelector(selector)));
    };
  }
  slow.onclick = () => {
    toggle(slow);
    player.defaultPlaybackRate = player.playbackRate = speed();
  };
  quiz.onclick = () => {
    stop();
    toggle(quiz);
    quiz.textContent = pressed(quiz) ? (zh ? '退出自测' : 'End quiz') : (zh ? '看图自测' : 'Photo quiz');
    cards.forEach(card => cover(card, pressed(quiz)));
  };
  up.addEventListener('click', e => {
    if (playlist) { e.preventDefault(); stop(); }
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
