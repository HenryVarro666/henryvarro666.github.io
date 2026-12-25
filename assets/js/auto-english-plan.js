(() => {
  "use strict";
  const root = document.getElementById("course");
  const store = window.repairProgress;
  if (!root || !store) return;
  const pick = (s, base = root) => base.querySelector(s);
  const list = (s, base = root) => Array.from(base.querySelectorAll(s));
  const zh = root.lang.startsWith("zh");
  const t = (cn, en) => zh ? cn : en;
  const dayName = n => t("第 " + n + " 天", "Day " + n);
  const lessons = list(".lesson");
  const nav = list("[data-day]");
  const weeks = list(".week");
  const toggle = pick("#route-toggle");
  const record = pick("#record");
  const historyList = pick("#history");
  const resume = pick("#resume");
  const player = pick("#now-playing");
  const tasks = ["read", "listen", "speak"];
  let current = 0, nextDay = 1, slow = false;

  // Reuse the word, example and dialogue recordings. Only one may play at a time.
  let active = null, clip = null, timer;
  function stop() {
    clearTimeout(timer);
    if (clip) {
      clip.onended = clip.onerror = null;
      clip.pause();
      clip.removeAttribute("src");
      clip.load();
      clip = null;
    }
    if (active) {
      active.classList.remove("playing");
      if (active.matches(".slow")) active.setAttribute("aria-pressed","false");
      active = null;
    }
    player.hidden = true;
  }
  function message(text) {
    player.hidden = false;
    pick("span",player).textContent = text;
  }
  function play(button) {
    const playing = active === button;
    stop();
    if (playing) return;
    const repeat = button.matches(".slow");
    const link = repeat ? pick(".sentence",button.parentElement) : button;
    const pair = button.closest(".exchange");
    active = button;
    active.classList.add("playing");
    if (repeat) active.setAttribute("aria-pressed","true");
    const a = clip = new Audio(link.href);
    let second = false;
    const fail = () => {
      if (a !== clip) return;
      stop();
      message(t("音频加载失败，请检查网络后重试。","Audio unavailable. Check your connection and retry."));
    };
    a.onerror = fail;
    function start() {
      a.playbackRate = repeat || (pair && slow) ? 0.8 : 1;
      const title = link.closest(".photo-item") ? pick(".word",link.closest(".photo-item")).textContent.trim().replace("▶","") : link.classList.contains("owner") ? t("车主示范","Sample reply") : t("顾问提问","Advisor");
      message(title + (repeat ? (second ? t(" · 再听一次"," · Replay") : t(" · 慢速示范"," · Listen slowly")) : ""));
      a.play().catch(fail);
    }
    a.onended = () => {
      if (a !== clip) return;
      if (!repeat || second) return stop();
      second = true;
      message(t("轮到你了 · 跟读后自动重播","Your turn · Replay follows"));
      const pause = Math.max(3000, a.duration * 1250 + 700);
      timer = setTimeout(() => {
        if (a !== clip) return;
        a.currentTime = 0;
        start();
      }, pause);
    };
    start();
  }
  pick("button",player).onclick = stop;
  window.addEventListener("pagehide", stop);
  root.addEventListener("toggle", e => {
    if (!e.target.open && active && e.target.contains(active)) stop();
  },true);

  // The shared store uses local completion dates. Partial days count as tasks.
  const historyLinks = lessons.map((el, i) => {
    const li = document.createElement("li"), link = document.createElement("a");
    link.href = "#day-" + (i + 1);
    li.append(link);
    historyList.append(li);
    return link;
  });
  function refresh() {
    let done = 0, count = 0;
    nextDay = 0;
    const weekly = weeks.map(() => 0);
    lessons.forEach((el, i) => {
      const day = i+1, data = store.get(day);
      const score = tasks.filter(k => data[k]).length;
      count += score;
      if (data.done) { done++; weekly[Math.floor(i/7)]++; }
      else if (!nextDay) nextDay = day;
      const status = data.done ? t("已打卡 · ","Done · ") + data.done : t("已完成 ","Tasks ") + score + " / 3";
      list("[data-task]",el).forEach(box => { box.checked = data[box.dataset.task]; });
      list(".status",el).forEach(tag => { tag.textContent = status; });
      el.classList.toggle("complete", !!data.done);
      const row = nav[i];
      pick("small",row).textContent = data.done ? "✓" : (score ? score+"/3" : "");
      row.classList.toggle("logged",!!data.done);
      const caption = dayName(day) + " · " + pick("h2",el).textContent + " · " + status;
      row.setAttribute("aria-label",caption);
      historyLinks[i].textContent = dayName(day) + " · " + (data.done || score + "/3");
      historyLinks[i].setAttribute("aria-label",caption);
      historyLinks[i].classList.toggle("logged",!!data.done);
    });
    weeks.forEach((week,i) => { pick("summary small",week).textContent = weekly[i] + "/7"; });
    pick("#days-done").textContent = done+" / 28";
    pick("#overall").value = count;
    pick("#work-done").textContent = count + t(" / 84 项"," / 84 tasks");
    resume.textContent = nextDay ? (count ? t("继续","Resume · ") : t("开始","Start · ")) + dayName(nextDay) + " →" : t("全部完成 · 查看记录","All done · History");
    pick("#volatile").hidden = store.isPersistent();
  }
  function closeNav() {
    toggle.setAttribute("aria-expanded","false");
    pick("#calendar").classList.remove("expanded");
  }
  function show(day, focus) {
    stop();
    current = day;
    const lesson = lessons[day-1];
    lessons.forEach(el => { el.hidden = el !== lesson; });
    nav.forEach((el,i) => {
      if (i+1 === day) el.setAttribute("aria-current","step");
      else el.removeAttribute("aria-current");
    });
    weeks.forEach((w,i) => { w.open = i === Math.floor((day-1)/7); });
    pick("b",toggle).textContent = dayName(day) + " / 28";
    closeNav();
    list(".lang-switch a").forEach(a => a.hash = "day-"+day);
    if (focus) {
      pick("h2",lesson).focus({preventScroll:true});
      pick(".study-grid").scrollIntoView({block:"start"});
    }
  }
  function fromURL(focus) {
    const match = /^#day-([1-9]|1[0-9]|2[0-8])$/.exec(location.hash);
    show(match ? Number(match[1]) : (nextDay || 28), focus);
  }
  function go(day) {
    if (location.hash !== "#day-" + day) history.pushState(null,"","#day-"+day);
    show(day,true);
  }
  toggle.onclick = () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded",String(open));
    pick("#calendar").classList.toggle("expanded",open);
  };
  function historyView() {
    record.open = true;
    pick("summary",record).focus({preventScroll:true});
    record.scrollIntoView({block:"start"});
  }
  pick("#backup-link").onclick = historyView;
  pick(".review-progress").onclick = historyView;
  resume.onclick = () => nextDay ? go(nextDay) : historyView();
  root.addEventListener("change",event => {
    const box = event.target;
    if (!box.matches("[data-task]")) return;
    const day = Number(box.closest(".lesson").id.slice(4));
    store.set(day,box.dataset.task,box.checked);
  });
  function hideCard(card,hidden) {
    pick(".card-body",card).hidden = hidden;
    pick(".reveal span",card).hidden = !hidden;
    pick(".reveal",card).setAttribute("aria-expanded", String(!hidden));
  }
  function quiz(el,on) {
    const btn = pick(".test-switch",el);
    btn.setAttribute("aria-pressed",String(on));
    btn.textContent = on ? t("显示全部答案","Reveal all") : t("看图自测","Photo quiz");
    list(".photo-item",el).forEach(card => hideCard(card,on));
  }
  root.addEventListener("click",event => {
    const button = event.target.closest("a,button");
    if (!button || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (button.matches('a[href^="#day-"]')) {
      event.preventDefault();
      go(Number(button.hash.slice(5)));
    } else if (button.matches("[data-sound],.slow")) {
      event.preventDefault();
      play(button);
    } else if (button.matches(".skip-cards")) {
      stop();
      const calls = pick(".calls",lessons[current-1]);
      calls.focus({preventScroll:true});
      calls.scrollIntoView({block:"start"});
    } else if (button.matches(".complete-day")) {
      tasks.forEach(k => store.set(current,k,true));
    } else if (button.matches(".speed")) {
      slow = !slow;
      list(".speed").forEach(b => b.setAttribute("aria-pressed",String(slow)));
      if (clip && active.closest(".exchange")) clip.playbackRate = slow ? 0.8 : 1;
    } else if (button.matches(".test-switch")) {
      stop();
      quiz(lessons[current-1],button.getAttribute("aria-pressed") !== "true");
    } else if (button.matches(".reveal")) {
      stop();
      hideCard(button.closest(".photo-item"),button.getAttribute("aria-expanded")==="true");
    }
  });
  pick("#export").onclick = () => {
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([store.exportJSON()],{type:"application/json"}));
    link.href = url;
    link.download = "repair-english-progress.json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),30000);
  };
  const input = pick("#backup");
  pick("#import").onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    const status = pick("#import-status");
    try {
      if (file.size > 65536) throw new TypeError();
      store.importJSON(await file.text());
      status.textContent = t("已合并打卡记录，原进度已保留。","Progress merged. Existing tasks were kept.");
    } catch {
      status.textContent = t("无法读取，请选择本课程导出的 JSON 文件。","Select a valid JSON backup from this course.");
    }
    input.value = "";
  };
  store.subscribe(refresh);
  refresh();
  lessons.forEach(el => { if (el.querySelectorAll(".photo-item").length > 3) quiz(el,true); });
  root.classList.add("ready");
  fromURL(false);
  window.addEventListener("hashchange",() => fromURL(true));
})();
