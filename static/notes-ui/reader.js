/* The build supplies only the public page, its translated anchors and its neighbours. */
(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const byId = id => document.getElementById(id);
  const source = byId('notes-reader-data');
  if (!source) return;
  const data = JSON.parse(source.textContent);
  const {note} = data;
  const garage = note.id === 'garage';
  const spanish = note.id === 'spanish-56-days';
  const course = spanish || note.id === 'auto-english-plan';
  const parts = note.id === 'auto-parts';
  const boards = [...document.querySelectorAll('.prose figure:is(#kana-board,#word-board)')];
  const lang = /^zh/i.test(document.documentElement.lang) ? 1 : 0;
  const tr = (en, zh) => lang ? zh : en;
  const localized = values => values[lang] || values[0];
  const SAVED = 'cc.notes.saved.v1';
  const RECENT = 'cc.notes.recent.v1';
  const sections = new Map(note.sections.map(s => [localized(s.h), s]));
  const byCanonical = new Map(note.sections.map(s => [s.h[0], s]));
  const buttons = new Map();

  function element(tag, className, title) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (title) el.textContent = title;
    return el;
  }
  function link(url, text) {
    const a = element('a', '', text);
    a.href = url;
    return a;
  }
  function load(key) {
    try {
      const arr = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(arr)) return arr.filter(r => r && typeof r.id === 'string' && typeof r.h === 'string');
    } catch {}
    return [];
  }
  function put(key, entries) {
    try { localStorage.setItem(key, JSON.stringify(entries)); return true; }
    catch { return false; }
  }
  function returnUrl() {
    try {
      const last = sessionStorage.getItem('cc.notes.return.v1');
      if (last && /^\/notes\/(?:[?#]|$)/.test(last)) {
        const u = new URL(last, location.origin);
        if (u.origin === location.origin && u.pathname === '/notes/') {
          // Older lists put search terms in the query. Keep searches out of requests.
          if (u.searchParams.has('q')) {
            u.hash = new URLSearchParams({q:u.searchParams.get('q')}).toString();
            u.searchParams.delete('q');
          }
          return u.pathname + u.search + u.hash;
        }
      }
    } catch {}
    return '/notes/';
  }
  const back = returnUrl();
  const hasFooterLink = !!find('footer a[href="/notes/"]');
  document.querySelectorAll('.post-top a.back[href="/notes/"], .top a[href="/notes/"], footer a[href="/notes/"]').forEach(a => a.href = back);
  if (!garage) {
    try { localStorage.setItem('cc.notes.lang.v1', String(lang)); } catch {}
  }

  function entry(h) { return {id:note.id, h, lang, at:Date.now()}; }
  function refreshSaved() {
    const saved = new Set(load(SAVED).filter(r => r.id === note.id).map(r => r.h));
    for (const [h, b] of buttons) {
      const on = saved.has(h);
      const label = on ? tr('Remove bookmark', '取消收藏') : h ? tr('Save section', '收藏章节') : tr('Save note', '收藏本文');
      b.setAttribute('aria-pressed', String(on));
      b.title = h ? label + ' · ' + localized(byCanonical.get(h).t) : label;
      b.setAttribute('aria-label', b.title);
      if (!h) b.lastChild.textContent = on ? tr('Saved', '已收藏') : tr('Save', '收藏');
    }
  }
  function bookmark(h = '') {
    const b = element('button', 'nr-save ' + (h ? 'nr-section' : 'nr-article'));
    b.type = 'button';
    b.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d="M12 2.8 15 9l6.8.9-4.9 4.7 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.7L9 9Z"/></svg>';
    if (!h) b.append(element('span'));
    buttons.set(h, b);
    b.addEventListener('click', () => {
      const old = load(SAVED);
      const kept = old.filter(r => r.id !== note.id || r.h !== h);
      if (kept.length === old.length) kept.unshift(entry(h));
      if (put(SAVED, kept)) {
        refreshSaved();
        if (h) remember(h);
      } else if (!find('.nr-storage-error')) {
        const hint = element('span', 'nr-storage-error', tr('Storage unavailable in this browser.', '当前浏览器无法保存收藏。'));
        hint.setAttribute('role', 'status');
        b.after(hint);
      }
    });
    return b;
  }
  const actions = element('div', 'nr-actions');
  const top = find(spanish ? '#es56 .bar' : '.post-top');
  if (garage) {
    find('.cover p').after(actions);
  } else if (top) {
    const existing = top.querySelector('.back');
    if (existing && existing.getAttribute('href') === back) {
      top.prepend(actions);
      actions.append(existing);
      top.classList.add('nr-row');
    } else {
      // Course and glossary already offer a dedicated link to their parent guide.
      top.after(actions);
      actions.append(link(back, tr('← Notes', '← 全部笔记')));
    }
  }
  actions.append(bookmark());

  // Keep the original heading nodes intact. The site's bilingual view reparents
  // them and compares their text, so the section control contains only an SVG.
  function mountSection(hash, section) {
    const key = section.h[0];
    const el = byId(hash);
    if (garage) {
      const [page, sub] = hash.split('/');
      if (!sub) {
        const heading = el?.querySelector(page === 'phrases' ? 'h3' : '.title h2');
        if (heading) heading.append(bookmark(key));
      } else if (page === 'english') {
        // The practice widget replaces its heading text when the scene changes.
        const b = bookmark(key);
        b.hidden = sub !== '01';
        byId('scenario')?.after(b);
      } else if (page === 'videos') {
        const line = byId('video' + sub)?.querySelector('.eyeline');
        if (line) line.append(bookmark(key));
      } else if (page === 'tools') {
        const heading = byId('kit' + sub)?.querySelector('.kithead h3');
        if (heading) heading.append(bookmark(key));
      } else {
        const prefix = {service:'sv', faults:'fx'}[page] || page;
        const item = byId(prefix + '-' + sub);
        if (item?.matches('details')) {
          item.querySelector('summary')?.after(bookmark(key));
          let open = item.open;
          item.addEventListener('toggle', () => {
            if (!open && item.open && !item.closest('[hidden]')) remember(key);
            open = item.open;
          });
        } else if (item) {
          item.querySelector('h3')?.append(bookmark(key));
          // Remember the calculator's route, never its fields.
          item.addEventListener('focusin', () => remember(key));
        }
      }
    } else if (parts) {
      const row = el?.querySelector('.part-links');
      if (row) row.insertBefore(bookmark(key), row.lastElementChild);
    } else if (boards.includes(el)) {
      const caption = element('figcaption', 'nr-board', el.getAttribute('aria-label') || localized(section.t));
      caption.append(bookmark(key));
      el.prepend(caption);
      el.addEventListener('click', () => remember(key));
    } else {
      const heading = course ? el?.querySelector('h2') : el;
      if (heading?.matches('h2,h3')) heading.append(bookmark(key));
    }
  }
  for (const [hash, section] of sections) mountSection(hash, section);
  refreshSaved();
  window.addEventListener('storage', e => { if (e.key === SAVED || !e.key) refreshSaved(); });

  // Avoid the standalone garage's global nav and main > section selectors.
  const end = element('div', 'nr-end');
  end.setAttribute('role', 'navigation');
  end.setAttribute('aria-label', tr('Explore more notes', '延伸阅读'));
  function group(label, entries = []) {
    if (!entries.length) return;
    const row = element('div', 'nr-line');
    const entriesEl = element('div', 'nr-links');
    for (const other of entries) {
      const title = localized(other.name || other.short || other.title);
      const href = Array.isArray(other.url) ? localized(other.url) : other.url;
      entriesEl.append(link(href, title));
    }
    row.append(element('span', 'nr-label', label), entriesEl);
    end.append(row);
  }
  if (data.area) group(tr('Area', '所属领域'), [data.area]);
  group(tr('Collections', '所在专题'), data.collections);
  group(tr('Prerequisites', '先修知识'), data.before);
  group(tr('Up next', '下一步'), data.next);
  group(tr('Related reading', '相关阅读'), data.related);
  if (!hasFooterLink) {
    const a = link(back, tr('← Back to Notes', '← 返回全部笔记'));
    a.className = 'nr-back';
    end.append(a);
  }
  find(garage ? 'main' : 'main > article').append(end);

  let previous;
  const otherLanguage = find('.lang-switch a');
  function remember(h) {
    if (h === previous) return;
    previous = h;
    const recent = load(RECENT).filter(r => r.id !== note.id);
    recent.unshift(entry(h));
    put(RECENT, recent.slice(0, 20));
    if (otherLanguage && !course) {
      otherLanguage.hash = byCanonical.get(h)?.h[1 - lang] || '';
    }
  }
  function fragment(hash) {
    try { return decodeURIComponent(hash.slice(1)); } catch { return ''; }
  }
  // For grids keep the chosen card while two or more share the same row.
  function readingCard(selector, line, toHash) {
    const cards = [...document.querySelectorAll(selector)].filter(el => !el.closest('[hidden]'));
    if (!cards.length) return '';
    line = Math.max(line, (parseFloat(getComputedStyle(cards[0]).scrollMarginTop) || 0) + 4);
    const visible = cards.filter(el => el.getBoundingClientRect().bottom > line);
    const row = visible.filter(el => el.getBoundingClientRect().top <= line);
    const last = byCanonical.get(previous)?.h[lang];
    if (last === fragment(location.hash) && innerHeight + scrollY >= document.documentElement.scrollHeight - 2 &&
        visible.some(el => toHash(el) === last && el.getBoundingClientRect().top < innerHeight)) return last;
    const card = row.find(el => toHash(el) === last) || row[0] || (visible.length ? null : cards.at(-1));
    return card ? toHash(card) : '';
  }
  function current(explicit = false) {
    let hash = fragment(location.hash);
    if (spanish && hash === 'books') {
      // The active lesson remains mounted while the separate bookshelf is open.
      remember('books');
      return;
    } else if (course) {
      hash = find(':is(#lessons,#es-lessons) .lesson:not([hidden])')?.id || hash;
    } else if (garage) {
      if (!sections.has(hash)) hash = find('main > section:not([hidden])')?.id || '';
      if (!explicit && hash.split('/')[0] === 'videos') {
        hash = readingCard('#videos .lesson', 115, el => 'videos/' + el.id.slice(5)) || 'videos';
      } else if (hash === 'english' || hash === 'phrases' || hash.startsWith('english/')) {
        const activeScene = hash.includes('/') ? hash : 'english/' + String(Number(byId('scene')?.value || 0) + 1).padStart(2, '0');
        for (const [key, button] of buttons) {
          if (key.startsWith('english/')) button.hidden = key !== activeScene;
        }
      }
    } else if (parts && !explicit) {
      const line = (find('header.banner')?.getBoundingClientRect().bottom || 0) + 55;
      hash = scrollY < 40 ? '' : readingCard('.part', line, el => el.id);
    } else if (!explicit || !sections.has(hash)) {
      const active = find('.toc a[aria-current="location"]');
      if (active) hash = fragment(active.hash);
      else if (find('.toc')) hash = '';
      // Practice figures sit between headings and are not in the article's TOC.
      for (const board of boards) {
        const rect = board.getBoundingClientRect();
        const line = (parseFloat(getComputedStyle(board).scrollMarginTop) || 0) + 4;
        if (rect.top <= line && rect.bottom > line) hash = board.id;
      }
    }
    // Going back up to the language and return links is not a new chapter.
    // Keep the last actual heading when the table of contents has no selection.
    const chapter = sections.get(hash)?.h[0];
    if (chapter || explicit || previous === undefined) remember(chapter || '');
  }
  let timer = 0;
  function onScroll() {
    if (garage && byId('videos').hidden) return;
    clearTimeout(timer);
    timer = setTimeout(() => { timer = 0; current(); }, 180);
  }
  function onRoute() {
    clearTimeout(timer);
    timer = 0;
    current(true);
  }
  current(true);
  window.addEventListener('hashchange', onRoute);
  window.addEventListener('popstate', onRoute);
  window.addEventListener('pageshow', e => {
    refreshSaved();
    if (e.persisted) { previous = undefined; current(); }
  });
  if (garage || course) {
    // The existing lessons use pushState, which does not emit hashchange.
    document.addEventListener('click', e => {
      if (e.target.closest('a[href^="#"], #resume, [data-q="apply"]')) queueMicrotask(onRoute);
    });
  }
  if (spanish) byId('es56').addEventListener('es:lesson', onRoute);
  if (garage || parts) {
    document.addEventListener('click', e => {
      const card = e.target.closest(garage ? '#videos .lesson' : '.part');
      if (!card) return;
      const hash = garage ? 'videos/' + card.id.slice(5) : card.id;
      if (sections.has(hash)) remember(sections.get(hash).h[0]);
    });
  }
  if (!course) {
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); timer = 0; current(); } });
  }
})();
