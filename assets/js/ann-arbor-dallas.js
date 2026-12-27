(() => {
  'use strict';
  const root = document.getElementById('trip');
  const one = s => root.querySelector(s);
  const all = s => [...root.querySelectorAll(s)];
  const zh = document.documentElement.lang.startsWith('zh');
  const tr = (en, cn) => zh ? cn : en;
  const picker = one('#start-day');
  const routes = all('[data-route]');
  const days = b => b.dataset.days.split(' ');
  const row = id => one('[data-row="' + id + '"]');
  const formatted = day => new Date(Date.UTC(2027, 0, day)).toLocaleDateString(zh ? 'zh-CN' : 'en-US', {
    month: zh ? 'numeric' : 'short', day: 'numeric', weekday: 'short', timeZone: 'UTC'
  });
  let active = routes[0];
  let miles = 0;
  let flexibleStart = '';
  const photoDays = new Map();
  const dayOfWeek = d => new Date(Date.UTC(2027, 0, d)).getUTCDay();
  for (const entry of picker.options) {
    if (entry.value) entry.text = formatted(+entry.value);
  }
  const cityClosed = d => [11,12,13,19,20,25,26,27].includes(d);
  const spaMaintenance = d => d >= 4 && d <= 14;
  const elvisEvent = d => d >= 7 && d <= 10;
  function notices(id, d) {
    const w = dayOfWeek(d);
    const messages = [];
    if (d === 1 || d === 18) messages.push(tr('Holiday hours may vary. Verify the venue calendar.', '节假日可能调整时间，先核实当天场次。'));
    if (id === 'alton') messages.push(tr('Alton Eagle Ice Festival runs 10:00–16:00 CT. Leave at 12:45 for the Arch.', 'Alton 海雕冰雕节 10:00–16:00 CT，建议 12:45 离开，下午去拱门。'));
    if (id === 'citymuseum') messages.push(tr('City Museum opens 10:00–17:00 today and closes January 11–13.', 'City Museum 当天 10:00–17:00 开放，1 月 11–13 日闭馆。'));
    if (id === 'arch' && d === 9) messages.push(tr('Eagle Ice Festival in Alton, 10:00–16:00. Swap it for Casey and use the alternate directions under Events.', 'Alton 海雕冰雕节 10:00–16:00。可用它替换 Casey，另走「一月活动」里的绕行导航。'));
    if (id === 'arch' && cityClosed(d)) messages.push(tr('City Museum is closed. Keep the Arch and its free museum.', 'City Museum 当天闭馆，保留拱门和免费地下展厅。'));
    if (id === 'arch' && w === 1) messages.push(tr('The art museum is closed. The Arch museum is the indoor pick.', '美术馆周一休，室内备选留给拱门博物馆。'));
    if (id === 'tulsa' && w === 1) messages.push(tr('Both Mother Road Market and Philbrook close on Mondays. Have lunch downtown and try Gathering Place if paths are dry.', '周一美食市场和 Philbrook 都休息。午餐改在市区吃，路干再去河滨公园。'));
    if (id === 'texas' && w === 2) messages.push(tr('Philbrook is still closed Tuesday. Continue to Calera.', '周二 Philbrook 仍闭馆，直接南下去 Calera。'));
    if (id === 'tulsa' && w === 2) messages.push(tr('Philbrook is closed on Tuesdays. Try Gathering Place or visit the museum tomorrow morning.', 'Philbrook 周二休。可去河滨公园，或改到明早进馆。'));
    if ((id === 'direct' || id === 'texas') && w <= 1) messages.push(tr('The Choctaw center is closed Sunday and Monday. Plan lunch in Durant.', '乔克托文化中心周日、周一休。直接在 Durant 午餐。'));
    if (id === 'memphis' && elvisEvent(d)) messages.push(tr('Graceland birthday events today. Check the time before replacing Sun Studio.', '今天有 Graceland 猫王生日活动。核实场次后可替换录音棚。'));
    if (id === 'bath' || id === 'springs') {
      if (spaMaintenance(d)) messages.push(tr('Quapaw is closed for maintenance. Reserve at The Arlington or stick to the historic baths walk.', 'Quapaw 整馆检修。改约 The Arlington，或只逛历史浴场街。'));
      else if (w === 2) messages.push(tr('Quapaw closes on Tuesdays. Check The Arlington instead.', 'Quapaw 周二休，改查 The Arlington。'));
      else if (d === 15) messages.push(tr('Quapaw plans to reopen today. Confirm before going.', 'Quapaw 预计今天复业，先确认再去。'));
    }
    return messages.join(' ');
  }

  // The fixed itinerary quotes four separate nights. Keep its total independent
  // from the editable nightly rate on the flexible routes.
  const roomField = one('#room');
  const roomLabel = roomField.previousElementSibling;
  const nightlyLabel = roomLabel.textContent;
  let nightlyRate = roomField.value;
  let stayTotal = one('.stay-budget [data-room-total]').dataset.roomTotal;
  function roomMode(fixed) {
    if (fixed === roomField.hasAttribute('data-total')) return;
    if (fixed) nightlyRate = roomField.value;
    else stayTotal = roomField.value;
    roomField.toggleAttribute('data-total', fixed);
    roomLabel.textContent = fixed ? tr('Rooms + parking · $', '四晚含税及停车 · 美元') : nightlyLabel;
    roomField.value = fixed ? stayTotal : nightlyRate;
  }
  for (const useRate of all('[data-room-total]')) {
    useRate.addEventListener('click', () => {
      roomField.value = useRate.dataset.roomTotal;
      calculate();
    });
  }

  function calculate() {
    const fields = all('.inputs input');
    const amount = one('#sum');
    const line = one('#breakdown');
    amount.textContent = '';
    if (!fields.every(el => el.validity.valid)) {
      line.textContent = tr('Enter at least 1 mpg and nonnegative costs.', '油耗至少填 1，费用请填 0 或正数。');
      return;
    }
    const [mpg, gas, room, food, other] = fields.map(el => el.valueAsNumber);
    const n = days(active).length;
    const lodging = roomField.hasAttribute('data-total') ? room : room * (n - 1);
    const values = [miles / mpg * gas, lodging, food * n, other].map(v => Math.round(v * 100) / 100);
    const cost = values.reduce((a,b) => a+b, 0);
    if (!Number.isFinite(cost)) {
      line.textContent = tr('Check amounts.', '请检查输入金额。');
      return;
    }
    const currency = x => x.toLocaleString('en-US', {style:'currency', currency:'USD', minimumFractionDigits:0, maximumFractionDigits:2});
    const labels = zh ? ['油费','住宿','餐饮','门票等'] : ['Fuel','Rooms','Food','Fees'];
    line.textContent = values.map((v,i) => labels[i] + ' ' + currency(v)).join('  +  ');
    amount.textContent = '≈ ' + currency(cost);
  }

  function render(button) {
    active = button;
    const keys = days(active);
    if (!picker.disabled) flexibleStart = picker.value;
    picker.disabled = Boolean(button.dataset.start);
    picker.value = button.dataset.start || flexibleStart;
    const start = Number(picker.value);
    const route = button.dataset.route;
    roomMode(route === 'five');
    for (const b of routes) b.setAttribute('aria-pressed', b === active);
    all('[data-blurb]').forEach(p => p.hidden = p.dataset.blurb !== route);
    all('[data-row], [data-day]').forEach(el => el.hidden = !keys.includes(el.dataset.day || el.dataset.row));
    all('[data-leg]').forEach(el => el.style.display = keys.includes(el.dataset.leg) ? '' : 'none');
    const layers = new Set([route]);
    if (route !== 'five') layers.add('standard');
    if (['slow', 'quick'].includes(route)) layers.add('west');
    all('[data-for]').forEach(el => el.style.display = layers.has(el.dataset.for) ? '' : 'none');
    photoDays.clear();
    for (const shot of all('.drive:not([hidden]) .shot')) {
      photoDays.set(shot.dataset.photo, shot.closest('[data-day]').dataset.day);
    }
    const finish = one('.finish');
    finish.dataset.target = keys.at(-1);
    finish.setAttribute('href', '#' + keys.at(-1));
    miles = 0;
    let time = 0;
    const alerts = one('#alerts');
    alerts.replaceChildren();
    keys.forEach((id,i) => {
      const r = row(id);
      const day = one('[data-day="' + id + '"]');
      const date = start ? formatted(start+i) : '';
      const num = tr('Day ' + (i+1),'第 ' + (i+1) + ' 天');
      r.querySelector('.when').textContent = date || num;
      day.querySelector('.date').textContent = [num, date].filter(Boolean).join(' · ');
      const message = start ? notices(id, start + i) : '';
      day.querySelector('.note').textContent = message;
      const sameClosure = id === 'springs' && start + i >= 4 && start + i < 14;
      if (message && !sameClosure) {
        const a = document.createElement('a');
        a.href = '#' + id;
        a.textContent = date + ' · ' + message;
        alerts.append(a);
      }
      miles += +r.dataset.miles;
      time += +r.dataset.min;
    });
    if (!start) {
      const a = document.createElement('a');
      a.href = route === 'south' ? '#calendar' : '#jan8';
      a.textContent = route === 'south'
        ? tr('Try January 5–8 for Elvis events. Quapaw is closed January 4–14. See alternatives →','1 月 5–8 日出发可赶上猫王生日庆典。Quapaw 1 月 4–14 日检修，查看泡汤备选 →')
        : tr('See all five top stops, including the Alton Eagle Ice Festival, on the January 8 route →','想看海雕又不想错过 City Museum？打开 1 月 8 日出发的五星线 →');
      alerts.append(a);
    }
    one('#miles').textContent = '≈ ' + miles.toLocaleString('en-US') + tr(' mi',' 英里');
    one('#duration').textContent = tr('Driving ','纯驾驶 ') + Math.floor(time/60) + 'h ' + time%60 + 'm';
    one('#nights').textContent = tr((keys.length-1) + ' nights',keys.length + ' 天 ' + (keys.length-1) + ' 晚');
    calculate();
    updateScores();
    chooseView(filters.find(b => b.getAttribute('aria-pressed') === 'true').dataset.view);
  }

  const ranking = one('#ratings');
  const rows = all('.rank-entry');
  const grade = one('#grade');
  const onlyActive = one('#chosen-only');
  const dayFor = item => photoDays.get(item.dataset.targetPhoto) || item.dataset.legDay;
  function filterRanks() {
    const current = days(active);
    let count = 0;
    for (const item of rows) {
      const score = Number(item.dataset.stars);
      const showGrade = grade.value === 'all' || (grade.value === 'low' ? score <= 3 : score >= Number(grade.value));
      const onRoute = current.includes(dayFor(item));
      item.hidden = !showGrade || (onlyActive.checked && !onRoute);
      if (!item.hidden) count++;
    }
    one('.rank-count').textContent = tr(count + ' stops & activities', '共 ' + count + ' 项');
  }
  grade.addEventListener('change', filterRanks);
  onlyActive.addEventListener('change', filterRanks);

  // Keep an open-day recommendation distinct from a closure on the planned date.
  function exception(key, d) {
    const w = dayOfWeek(d);
    const closed = tr('Closed','闭馆');
    if (['cityslide','citymaze'].includes(key) && cityClosed(d)) return closed;
    if (key === 'artwide' && w === 1) return closed;
    if (key === 'market' && w === 1) return tr('Closed','休市');
    if (['gallery','garden'].includes(key) && (w === 1 || w === 2)) return closed;
    if (['choctaw','cafe'].includes(key) && w <= 1) return closed;
    if (key === 'quapaw') {
      if (spaMaintenance(d)) return tr('Maintenance','检修停业');
      if (w === 2) return tr('Closed','休息');
      if (d === 15) return tr('Confirm reopening','需确认复业');
    }
    if (key === 'eagle') return d === 9 ? tr('Festival day','正逢观鹰节') : tr('No festival','无节庆活动');
    if (key === 'birthday') return elvisEvent(d) ? tr('Birthday program','庆典期间') : tr('Outside event dates','不在庆典期间');
    return '';
  }
  function updateScores() {
    filterRanks();
    const start = Number(picker.value);
    const statuses = new Map();
    for (const item of rows) {
      const key = item.querySelector('.score').dataset.rating;
      const day = dayFor(item);
      const route = days(active).includes(day) ? active : routes.find(b => days(b).includes(day));
      const date = start + days(route).indexOf(day);
      const event = start && exception(key, date);
      statuses.set(key, event ? tr('Jan ', '1 月 ') + date + tr(' · ', ' 日 · ') + event : '');
    }
    for (const badge of all('.score')) {
      const status = badge.querySelector('.availability');
      status.textContent = statuses.get(badge.dataset.rating);
      status.hidden = !status.textContent;
    }
  }
  for (const jump of all('[data-jump]')) jump.hash = 'visit-' + jump.dataset.jump;

  const filters = all('[data-view]');
  const album = one('.album');
  const picks = one('.recommendations');
  const pickCards = all('.pick');
  const viewer = one('#viewer');
  const photos = new Map();
  for (const shot of all('.journal .shot')) {
    if (!photos.has(shot.dataset.photo)) photos.set(shot.dataset.photo, shot);
  }
  const matching = view => [...photos.values()].filter(el => {
    const season = el.dataset.season;
    return view === 'all' || (view === 'winter' && season !== 'other') || season === view;
  });
  function chooseView(view) {
    for (const btn of filters) btn.setAttribute('aria-pressed', btn.dataset.view === view);
    const reading = view === 'picks' || view === 'rednote';
    picks.hidden = !reading;
    one('.basis').hidden = !reading;
    ranking.hidden = view !== 'ratings';
    album.hidden = reading || !ranking.hidden;
    const five = active.dataset.route === 'five';
    const cardPhoto = item => item.querySelector('.shot').dataset.photo;
    const order = [...photoDays.keys()];
    const cards = five && view === 'picks'
      ? [...pickCards].sort((a,b) => order.indexOf(cardPhoto(a)) - order.indexOf(cardPhoto(b)))
      : pickCards;
    for (const item of cards) {
      const target = five && photoDays.get(cardPhoto(item));
      item.hidden = view === 'picks' && five ? !target : !item.hasAttribute(view === 'picks' ? 'data-priority' : 'data-reviewed');
      const jump = item.querySelector('.pick-day');
      jump.hash = target || jump.dataset.dayLink;
      jump.textContent = (target ? row(target).querySelector('.when').textContent : jump.dataset.time) + ' ↘';
      picks.append(item);
    }
    album.replaceChildren();
    if (!album.hidden) {
      for (const shot of matching(view)) {
        const copy = shot.cloneNode(true);
        const link = document.createElement('a');
        const day = photoDays.get(shot.dataset.photo) || shot.closest('[data-day]').dataset.day;
        link.className = 'to-day';
        link.href = '#' + day;
        link.textContent = tr('See day', '看行程') + ' ↘';
        copy.querySelector('figcaption').append(link);
        album.append(copy);
      }
    }
  }
  const viewHash = {picks:'photos', ratings:'ratings', rednote:'rednote', jan:'january', winter:'winter-photos', all:'all-photos'};
  function openGalleryLink() {
    const request = Object.keys(viewHash).find(k => viewHash[k] === location.hash.slice(1));
    if (!request) return;
    chooseView(request);
    one('#photos').scrollIntoView();
  }
  for (const btn of filters) {
    const key = btn.dataset.view;
    if (key === 'ratings') btn.textContent += ' · ' + rows.length;
    else if (!['picks','rednote'].includes(key)) btn.textContent += ' · ' + matching(key).length;
    btn.addEventListener('click', () => {
      chooseView(key);
      history.replaceState(null, '', '#' + viewHash[key]);
    });
  }
  window.addEventListener('hashchange', openGalleryLink);
  one('.trip-title a[href="#photos"]').addEventListener('click', () => chooseView('picks'));

  // Follow the active photo filter or the visible itinerary, including alternate stops.
  let slides = [], position = 0;
  function displaySlide(index) {
    position = (index + slides.length) % slides.length;
    const link = slides[position];
    const shot = link.closest('.shot');
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    const box = one('.lightbox-image');
    box.replaceChildren(image);
    image.onerror = () => {
      if (image.src !== link.querySelector('img').src) image.src = link.querySelector('img').src;
      else box.textContent = tr('Photo unavailable. See the source below.', '暂时无法加载图片，请看下方原图链接。');
    };
    one('.view-nav span').textContent = (position + 1) + ' / ' + slides.length;
    one('#scene-name').textContent = image.alt + ' · ' + link.querySelector('span').textContent;
    const summary = shot.querySelector('.photo-scores').cloneNode(true);
    for (const item of summary.querySelectorAll('.score')) {
      const why = document.createElement('span');
      why.className = 'explanation';
      why.textContent = item.title;
      item.append(why);
    }
    one('.view-score').replaceChildren(summary);
    viewer.scrollTop = 0;
    one('.credit').replaceChildren(shot.querySelector('small').cloneNode(true));
  }
  root.addEventListener('click', e => {
    const link = e.target.closest('a.enlarge');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    const group = link.closest('.recommendations, .album, .journal');
    slides = [...group.querySelectorAll('.enlarge')].filter(a => !a.closest('[hidden]'));
    displaySlide(slides.indexOf(link));
    viewer.showModal();
  });
  for (const btn of all('[data-move]')) {
    btn.addEventListener('click', () => displaySlide(position + Number(btn.dataset.move)));
  }
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      displaySlide(position + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let touch;
  const box = one('.lightbox-image');
  box.addEventListener('touchstart', e => touch = e.touches.length === 1 ? e.touches[0] : null, { passive:true });
  box.addEventListener('touchend', e => {
    if (!touch || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(60, 2 * Math.abs(dy))) displaySlide(position + (dx < 0 ? 1 : -1));
    touch = null;
  });
  one('#dismiss').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => box.replaceChildren());

  function showLinkedDay() {
    const key = location.hash.slice(1);
    if (key === 'jan8' || key === 'hotels' || key === 'parking' || key === 'save-title' || key.startsWith('stay-')) {
      const target = key === 'jan8' ? one('#choose') : document.getElementById(key);
      if (!target) return;
      if (active.dataset.route !== 'five') render(one('#jan8'));
      target.scrollIntoView();
      return;
    }
    if (key.startsWith('visit-')) {
      const target = key.slice(6);
      const photo = all('.journal .shot').find(el => el.dataset.photo === target && !el.closest('[hidden]')) || photos.get(target);
      if (!photo) return;
      const day = photo.closest('[data-day]').dataset.day;
      if (!days(active).includes(day)) render(routes.find(b => days(b).includes(day)));
      const block = photo.closest('li') || photo.closest('.shots').previousElementSibling;
      if (photo.getBoundingClientRect().top - block.getBoundingClientRect().top > window.innerHeight / 2) {
        photo.scrollIntoView({block: 'center'});
      } else block.scrollIntoView();
      return;
    }
    if (!key || days(active).includes(key)) return;
    const match = routes.find(b => days(b).includes(key));
    if (!match) return;
    render(match);
    document.getElementById(key).scrollIntoView();
  }
  routes.forEach(b => b.addEventListener('click', () => {
    history.replaceState(null, '', location.pathname + location.search + (b.id ? '#' + b.id : ''));
    render(b);
  }));
  picker.addEventListener('change', () => render(active));
  one('.inputs').addEventListener('input', calculate);
  one('#print-guide').addEventListener('click', () => window.print());
  window.addEventListener('hashchange', showLinkedDay);
  // Keep the chosen route and date in this tab across language changes only.
  const storageKey = 'ann-arbor-dallas:language';
  try {
    const incoming = JSON.parse(sessionStorage.getItem(storageKey));
    sessionStorage.removeItem(storageKey);
    if (incoming && incoming.to === location.pathname && Date.now() - incoming.at < 30000) {
      active = routes.find(b => b.dataset.route === incoming.route) || active;
      picker.value = incoming.start;
    }
  } catch {}
  one('.lang-switch a')?.addEventListener('click', e => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        at: Date.now(), to: e.currentTarget.pathname, route: active.dataset.route, start: flexibleStart
      }));
    } catch {}
  });
  const highlight = key => {
    for (const path of all('[data-leg]')) path.classList.toggle('hot', path.dataset.leg === key);
    for (const r of all('[data-row]')) r.classList.toggle('hot', r.dataset.row === key);
  };
  for (const el of all('[data-row], [data-target]')) {
    ['mouseenter', 'focus'].forEach(ev => el.addEventListener(ev, () => highlight(el.dataset.row || el.dataset.target)));
    ['mouseleave', 'blur'].forEach(ev => el.addEventListener(ev, () => highlight('')));
  }
  render(active);
  root.classList.add('ready');
  showLinkedDay();
  openGalleryLink();
})();
