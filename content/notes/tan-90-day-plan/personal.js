// This is the author's example schedule. The food log and all edits live in this page only.
function createPersonalPlan(log, tr) {
  'use strict';
  const el = key => document.getElementById('tp-' + key);
  const db = new Map(JSON.parse(log.querySelector('script').textContent).foods.map(f => [f.id, f]));
  const start = el('start'), day = el('day'), kind = el('kind'), cycle = el('cycle'), week = el('weekPicker');
  const now = new Date();
  start.valueAsNumber = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + (8-now.getDay())%7);
  const valid = () => start.validity.valid && Number.isFinite(start.valueAsNumber);
  const dateAt = i => new Date(start.valueAsNumber + (i-1)*86400000);
  const date = i => dateAt(i).toISOString().slice(0,10);
  const weekday = i => tr(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dateAt(i).getUTCDay()],
    '周' + '日一二三四五六'[dateAt(i).getUTCDay()]);
  const num = n => n.toLocaleString('en-US');
  const dayName = i => tr('Day ' + i, '第 ' + i + ' 天');
  const weekName = w => tr('Week ' + (w+1), '第 ' + (w+1) + ' 周');
  const minutes = n => n + tr(' min', ' 分钟');
  const state = () => ({day:1, cycle:'walk', changes:new Map(), held:new Set()});
  const plans = {90:state(), 40:state()};
  // Each row gives minutes per strength session, flat walk, hill walk and long walk.
  const schedule = {
    90:[[25,20,15,35],[25,25,15,40],[30,25,20,45],[25,20,15,35],
      [30,30,20,50],[30,30,20,55],[30,30,25,60],[25,25,20,45],
      [30,35,25,65],[35,35,25,70],[35,35,25,80],[35,35,25,90],[25,20,15,0]],
    40:[[25,20,15,35],[25,25,15,40],[25,25,20,45],[25,25,15,40],[30,30,20,50],[25,20,15,0]]
  };
  let plan, current, menu;
  const weekOf = i => Math.floor((i-1)/7);
  const lastWeek = () => schedule[plan].length - 1;
  const regular = tr('Regular day','普通日');
  const labels = {
    a: tr('Strength A', '力量 A'), b: tr('Strength B', '力量 B'),
    flat: tr('Brisk walk', '户外快走'), long: tr('Long walk', '户外长走'),
    recovery: tr('Recovery', '恢复日'), off: tr('Rest', '休息日')
  };
  const notes = {
    a: tr('Chair squats, incline push-ups, dumbbell rows, glute bridges and standing calf raises.',
      '椅子深蹲、上斜俯卧撑、哑铃划船、臀桥和提踵。'),
    b: tr('Low step-ups, hip hinges, chest presses, pulldowns and supported step-downs. Start with five slow descents per side. Stop if a joint hurts.',
      '低台阶踏上、髋铰链、胸推、下拉和扶栏慢下台阶。下放动作每侧先试 5 次，关节疼痛就停。'),
    flat: tr('Use Outdoor Walk on a familiar, open, flat route. Note time, heart rate and how easily you can talk.',
      '用手表开启户外步行。尽量走同一条开阔平路，记录用时、心率和说话时的感受。'),
    rest: tr('An easy stroll is optional. Prioritize sleep and recovery if your legs feel heavy.',
      '没有硬性训练。愿意活动就轻松散步，腿沉时优先睡眠和恢复。')
  };

  function workout(i) {
    const w = weekOf(i), finish = w === lastWeek();
    const level = finish ? w : w - [...current.held].filter(k => k <= w).length;
    const [lift, flat, hill, long] = schedule[plan][level];
    const easy = finish || level === 3 || (plan === 90 && level === 7);
    const [tag, mins] = [['recovery',0],['a',lift],['flat',flat],['b',lift],
      ['hill',hill],['off',0],['long',long]][(i-1)%7];
    const strength = tag === 'a' || tag === 'b';
    const title = labels[tag] || (easy ? tr('Easy walk','轻松走') :
      level < 2 ? tr('Gentle slope','缓坡走') : tr('Incline walk','坡走'));
    let note = notes[tag] || notes.rest;
    if (tag === 'hill') {
      note = easy ? tr('Easy level walk. Skip stairs and check sleep and leg fatigue.', '平路轻松走，略过爬楼。留意睡眠和腿部疲劳。')
        : level < 2 ? tr('Start and finish on flat ground. Walk a gentle incline at talking pace. Skip the stair machine for the first two levels.',
          '先用平路热身，再走能交谈的缓坡，最后用平路放松。前两个训练周先不安排爬楼机。')
        : tr('After warming up, walk a gentle slope. If you can converse throughout and recover by the next day, easy stairs can replace 5–10 minutes. Switch to flat walking or easy cycling if tired.',
          '平路热身后走缓坡。能全程交谈且次日腿部正常时，可用低挡爬楼替换中间 5–10 分钟。腿累就改成平路或轻松骑车。');
    }
    if (tag === 'long') {
      note = level < 2 ? tr('Take a familiar flat or gently rolling route. Turn around halfway, split the walk if needed and keep the pack light.',
        '选择熟悉的平路或缓坡，半程折返。可以拆成两段，中间按需休息，先不增加背包重量。')
        : easy ? tr('Use a shorter, familiar path. Keep the climb and pack weight easy.', '缩短路线，选熟悉的缓坡。这周不增加负重或累计爬升。')
        : tr('Choose rolling terrain with easy turnarounds and short descents. Keep the previous duration when adding ascent. Carry essentials without extra weight.',
          '选可随时折返的起伏路线，练短缓下坡。先延长走路时间，若增加爬升就保留上次时长。背水和必要装备，不刻意负重。');
    }
    return {i, w, level, finish, easy, tag, title, mins, note, strength};
  }

  function buildDays() {
    const tasks = Array.from({length:plan}, (_, k) => workout(k+1));
    const extras = new Set();
    if (current.cycle === 'walk' && plan === 40) {
      // The first longest walk in each ten-day block gets the suggested extra portion.
      for (let k = 0; k < plan; k += 10) {
        const best = tasks.slice(k,k+10).filter(t => t.tag === 'long').sort((a,b) => b.mins-a.mins)[0];
        if (best) extras.add(best.i);
      }
    }
    for (const t of tasks) {
      const auto = current.cycle === 'yes' ? t.i%10 === 0 : current.cycle === 'walk' &&
        (plan === 90 ? t.tag === 'long' && t.mins >= 60 : extras.has(t.i));
      t.high = current.changes.get(t.i) ?? auto;
      t.type = t.high ? tr('Higher-carb day','较高碳日') : regular;
      t.carb = plan === 90 ? (t.high ? 250 : 225) : (t.high ? 265 : 215);
      t.kcal = 4*(t.carb+130) + 9*65;
    }
    return tasks;
  }

  function button(parent, selected, texts, pct) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-current', String(selected));
    for (const text of texts) {
      const span = document.createElement('span');
      span.textContent = text;
      b.append(span);
    }
    b.style.setProperty('--time', pct + '%');
    parent.append(b);
    return b;
  }
  function showWeek(tasks, t) {
    const weeks = el('weeks'), sessions = el('sessions'), hold = el('hold');
    weeks.replaceChildren();
    sessions.replaceChildren();
    week.value = t.w;
    for (let w = 0; w <= lastWeek(); w++) {
      const list = tasks.slice(7*w,7*w+7);
      const sum = strength => list.reduce((n,d) => n + (d.strength === strength ? d.mins : 0),0);
      const cardio = tr('Cardio ', '有氧 ') + sum(false);
      const lifts = tr('Strength ', '力量 ') + sum(true);
      const long = list.find(d => d.tag === 'long')?.mins;
      const walk = long ? tr('Long walk ', '长走 ') + long : tr('Retest', '复测');
      button(weeks, w === t.w, [weekName(w),cardio,lifts,walk], (long || 0)/90*100).dataset.week = w;
      if (w !== t.w) continue;
      el('weekTotal').textContent = minutes(cardio) + (long ? tr(' incl. ', '（含') + minutes(walk) + tr('', '）') : '') +
        ' · ' + minutes(lifts);
      for (const d of list) {
        const li = document.createElement('li');
        const name = valid() ? date(d.i).slice(5).replace('-','/') + ' ' + weekday(d.i) : dayName(d.i);
        const time = (d.mins ? minutes(d.mins) : tr('Rest','休息')) + (d.high ? tr(' · +carbs',' · 加碳') : '');
        const b = button(li, d.i === t.i, [name, d.title, time], d.mins/90*100);
        b.dataset.pick = d.i;
        b.dataset.type = d.strength ? 'lift' : d.tag;
        sessions.append(li);
      }
    }
    const repeating = current.held.has(t.w);
    const message = t.finish ? tr('Repeat the first flat route at the same effort. Compare time and comfort. Keep the final days for recovery.',
      '最后几天以恢复和复测为主。重走第一周的平路路线，比较同样用力程度下的用时和感受。')
      : repeating ? tr('Repeat last week’s volume. Later levels move back, with the same end date.', '本周维持上一次训练量，后续进度顺延，结束日期不变。')
      : t.easy ? tr('Recovery week. Keep to familiar paths and monitor leg fatigue and sleep.', '本周减量恢复。走熟悉的路线，留意腿部和睡眠。')
      : t.level < 2 ? tr('One flat walk, one gentle incline and one longer walk. Strength on two separate days.', '平路快走、缓坡走、长走各一次，力量分两天。')
      : tr('Build time on foot. Easy stairs can replace 5–10 minutes of incline walking.', '逐步延长走路时间。可用 5–10 分钟轻松爬楼替换部分坡走。');
    el('weekNotes').textContent = message + tr(' Count completed sessions toward this total.', ' 已经完成的运动计入当周总量。');
    hold.hidden = t.w === 0 || t.finish || (!repeating && t.easy);
    hold.setAttribute('aria-pressed', String(repeating));
    hold.textContent = repeating ? tr('Undo repeat','取消维持') : tr('Repeat last week’s volume','沿用上周训练量');
    el('active-session').textContent = (valid() ? date(t.i) + ' · ' : '') + t.title + (t.mins ? ' · ' + minutes(t.mins) : '');
    el('stage').textContent = t.note;
    el('specific').textContent = t.finish ? tr('Check waist, weekly weight and recovery. Skip a maximal test.', '对照首周均重、腰围、步行感受和恢复，不做冲刺测试。')
      : t.strength ? tr('Warm up, then start with one set, leaving 2–3 reps in reserve.', '热身后每个动作从一组开始，做完留两三次余力。')
      : t.tag === 'long' ? tr('Save energy for the return. Shorten the route if recovery was slow last time.', '给回程留体力，下坡放慢。若上次走完隔天腿沉，沿用上次距离或缩短路线。')
      : !t.mins ? tr('Daily activity is enough. No need to make up steps.', '保持日常活动即可，无需补足步数。')
      : tr('Walk easily for the first and last few minutes. Reduce the grade if legs tire.', '前后留几分钟慢走。大腿先累就降坡，仍吃力时改成平路。');
    el('intensity').textContent = t.high ? tr('Use the extra carbs around activity. No extra workout needed.', '额外碳水留给运动前后，无需为此追加训练。')
      : t.mins ? tr('Keep a conversational pace. Stop for unusual chest tightness, dizziness or breathlessness.', '保持能完整说话的强度。若异常胸闷、头晕或气短，立即停止。')
      : tr('Keep protein and regular meals on rest days.', '休息日照常吃三餐，保持蛋白质摄入。');
  }

  function calendar(tasks, t) {
    const link = el('export');
    link.hidden = !valid();
    if (!valid()) {
      link.removeAttribute('href');
      el('end').textContent = el('datesHelp').textContent = '';
      el('agenda').textContent = tr('Choose a valid start date to export.', '请用有效的开始日期生成记录表。');
      return;
    }
    const rows = [tr(
      'Day,Date,Day type,Energy (kcal),Carbs (g),Protein (g),Fat (g),Morning weight (kg),Waist (cm),Actual energy (kcal),Actual carbs (g),Actual protein (g),Actual fat (g),Steps,Actual cardio (min),Actual strength,Sleep (h),Hunger and energy,Review,Week,Weekday,Session,Cardio (min),Strength (min),Notes,Walked (km),Ascent (m),Mean heart rate (bpm),Able to converse,Legs next day',
      '天数,日期,饮食安排,参考热量(kcal),参考碳水(g),参考蛋白质(g),参考脂肪(g),晨重(kg),腰围(cm),实际热量(kcal),实际碳水(g),实际蛋白质(g),实际脂肪(g),步数,实际有氧(分钟),实际力量训练,睡眠(小时),饥饿和精力,复盘提示,训练周,星期,计划训练,计划有氧(分钟),计划力量(分钟),当日要点,实走公里,累计爬升(m),平均心率(次/分),能否完整交谈,次日腿部状态'
    ).split(',')];
    for (const d of tasks) {
      const review = d.i === plan ? tr('Review the plan','阶段复盘') : d.i === 7 ? tr('Record first weekly mean','记录首周均重')
        : d.i%7 === 0 ? tr('Compare weekly weight, waist and recovery','对比周均重、腰围和恢复') : '';
      rows.push([d.i,date(d.i),d.type,d.kcal,d.carb,130,65,...Array(11).fill(''),review,d.w+1,weekday(d.i),d.title,
        d.strength ? 0 : d.mins,d.strength ? d.mins : 0,d.note,...Array(5).fill('')]);
    }
    const quote = v => '"' + String(v).replaceAll('"','""') + '"';
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + rows.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n');
    link.download = plan + tr('-day-meals-training-', '天训练与饮食-') + start.value + '.csv';
    const mean = num(Math.round(tasks.reduce((n,d) => n+d.kcal,0)/plan));
    el('agenda').textContent = date(t.i) + ' ' + weekday(t.i) + tr(' · Mean ' + mean + ' kcal/day', ' · 全程日均约 ' + mean + ' 千卡');
    el('end').textContent = tr('Ends ', '结束于 ') + date(plan);
    const highs = tasks.filter(d => d.high).map(d => d.i);
    el('datesHelp').textContent = (highs.length ? tr('Extra carbs on days ' + highs.join(', ') + '.', '较高碳日为第 ' + highs.join('、') + ' 天。') :
      tr('All days are regular.', '目前全程按普通日安排。')) + tr(' Changing the default resets manual changes for this plan.', '更换默认加碳规则会清除这套计划的单日调整。');
  }

  function showMenu(t) {
    const rice = plan === 90 ? (t.high ? 245 : 200) : (t.high ? 270 : 180);
    const oil = plan === 90 && t.high ? 6 : 8;
    menu = [
      [['oats',60],['milk',250],['egg',2],['blueberry',77]],
      [['rice',rice],['chicken',120],['broccoli',150],['oil',10]],
      [['rice',rice],['salmon',130],['spinach',150],['oil',oil]],
      [['banana',1],['almonds',18]]
    ];
    const meals = log.querySelectorAll('.tf-meals b');
    const list = el('menu');
    el('menuDay').textContent = dayName(t.i) + ' · ' + t.type;
    list.replaceChildren();
    let kcal = 0, carbs = 0;
    menu.forEach((meal,i) => {
      const row = document.createElement('div');
      const title = document.createElement('b'), body = document.createElement('span');
      title.textContent = meals[i].textContent;
      body.textContent = meal.map(([id,qty]) => {
        const f = db.get(id);
        kcal += f.kcal*qty/f.qty;
        carbs += f.carb*qty/f.qty;
        const unit = f.unit === 'piece' ? tr(' pcs', id === 'banana' ? ' 根' : ' 个') : f.unit === 'ml' ? ' mL' : ' g';
        return tr(f.en, f.zh) + ' ' + qty + unit;
      }).join(tr(' · ', '、'));
      row.append(title,body);
      list.append(row);
    });
    el('sum').textContent = tr('Menu total ≈ ','示例合计约 ') + num(Math.round(kcal)) + ' kcal · ' + Math.round(carbs) +
      tr(' g carbs. Weigh rice and meat cooked, oats dry.', ' g 碳水。米饭和肉按熟重，燕麦按干重。');
  }
  function draw() {
    const tasks = buildDays(), t = tasks[current.day-1];
    kind.value = t.high ? '1' : '0';
    day.value = t.i;
    const period = plan + tr(' days · ', ' 天 · ') + dayName(t.i) + ' · ' + t.type;
    el('period').textContent = period;
    el('energy').textContent = num(t.kcal);
    el('carbs').textContent = t.carb;
    const base = plan === 90 ? tr('Regular days start at 2,005 kcal.', '90 天以耐力为主，普通日约 2,005 千卡。')
      : tr('This 40-day block starts at 1,965 kcal on regular days. There is no 7 kg deadline.', '40 天用于建立节奏，普通日约 1,965 千卡，不要求减满 7 kg。');
    const rule = current.cycle === 'no' ? tr(' Extra carbs are manual only.', ' 仅按单日选择加碳。')
      : current.cycle === 'yes' ? tr(' Add 50 g of carbs every tenth day.', ' 默认在第 10、20、30、40 天加 50 g 碳水。')
      : plan === 90 ? tr(' Add 25 g of carbs for long walks of at least 60 minutes.', ' 默认长走满 60 分钟时加 25 g 碳水。')
      : tr(' Add 50 g of carbs on the longest walk in each ten-day block.', ' 默认每 10 天选择一次最长的步行，加 50 g 碳水。');
    el('strategy').textContent = base + rule + (t.high ? tr(' Already included above. Revert to regular if plans change.', ' 加量已计入上方数值，行程取消可切回普通日。')
      : tr(' Keep meals steady for two weeks before adjusting.', ' 前两周先稳定吃饭，再根据趋势调整。'));
    showWeek(tasks,t);
    showMenu(t);
    calendar(tasks,t);
    log.querySelector('.tf-profile').textContent = tr('My plan · ', '个人版 · ') + period;
    log.dispatchEvent(new CustomEvent('estimate', {detail:{carb:[t.carb,t.carb], kcal:[t.kcal,t.kcal]}}));
  }
  function setPlan(n) {
    plan = n;
    current = plans[n];
    day.replaceChildren();
    for (let i = 1; i <= n; i++) day.add(new Option(dayName(i), i));
    week.replaceChildren();
    for (let w = 0; w <= lastWeek(); w++) {
      const range = (w*7+1) + '–' + Math.min(plan,w*7+7);
      week.add(new Option(weekName(w) + ' · ' + tr('days ' + range, '第 ' + range + ' 天'), w));
    }
    cycle.replaceChildren(new Option(n === 90 ? tr('Walk ≥ 60 min','长走满 60 分钟') : tr('Longest walk / 10 days','每 10 天最长走日'), 'walk'));
    if (plan === 40) cycle.add(new Option(tr('Every tenth day','每段第 10 天'), 'yes'));
    cycle.add(new Option(tr('Manual only','不预设加碳'), 'no'));
    cycle.value = current.cycle;
    kind.replaceChildren(new Option(regular,'0'), new Option('+' + (n === 90 ? 25 : 50) + tr(' g carbs',' g 碳水'), '1'));
    draw();
  }
  start.addEventListener('input', draw);
  day.addEventListener('change', () => { current.day = Number(day.value); draw(); });
  kind.addEventListener('change', () => { current.changes.set(current.day, kind.value === '1'); draw(); });
  cycle.addEventListener('change', () => { current.cycle = cycle.value; current.changes.clear(); draw(); });
  week.addEventListener('change', () => { current.day = Number(week.value)*7+1; draw(); });
  el('weeks').addEventListener('click', e => {
    const b = e.target.closest('[data-week]');
    if (!b) return;
    current.day = Number(b.dataset.week)*7+1;
    el('progress').open = false;
    draw();
    el('hiking').scrollIntoView();
    week.focus({preventScroll:true});
  });
  el('sessions').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    current.day = Number(b.dataset.pick);
    draw();
    el('sessions').querySelector('[aria-current=true]').focus({preventScroll:true});
  });
  el('hold').addEventListener('click', () => {
    const w = weekOf(current.day);
    if (w === 0 || w === lastWeek()) return;
    if (current.held.has(w)) current.held.delete(w);
    else current.held.add(w);
    draw();
  });
  el('load').addEventListener('click', () => {
    log.dispatchEvent(new CustomEvent('sample', {detail:menu}));
    el('restore').hidden = false;
    el('msg').textContent = tr('Loaded ', '已填入 ') + el('period').textContent + tr('. Edit meals below.', ' 的示例，可逐餐修改。');
    log.scrollIntoView();
    el('restore').focus({preventScroll:true});
  });
  el('restore').addEventListener('click', () => {
    log.dispatchEvent(new Event('restore'));
    el('restore').hidden = true;
    el('msg').textContent = tr('Previous meal log restored.', '已恢复上一次填入前的餐单。');
  });
  const initial = el('trend').textContent;
  function review() {
    const a = el('first').valueAsNumber, b = el('last').valueAsNumber;
    if (!(a > 0 && b > 0)) { el('trend').textContent = initial; return; }
    const delta = Math.round((a-b)*100)/100;
    const change = delta === 0 ? tr('No change', '周均重持平') :
      (delta > 0 ? tr('Down ', '周均重下降 ') : tr('Up ', '周均重上升 ')) + Math.abs(delta) + ' kg';
    const next = b <= 73 ? tr('At goal. Review maintenance intake.', '已达到目标，暂停减量，评估维持饮食。')
      : delta > .55 ? tr('Faster than planned. Check hydration, appetite and strength before any further cut.', '超过试行节奏，检查水分、食欲和力量变化，先不减量。')
      : delta >= .25 ? tr('On pace. Maintain portions if energy and training are stable.', '在试行节奏内。精力和训练稳定就维持当前份量。')
      : tr('Look at waist and the trend over 2–3 weeks before changing meals.', '先看腰围和两三周趋势，暂不调整餐量。');
    el('trend').textContent = change + tr('. ', '。') + next;
  }
  for (const id of ['first','last']) el(id).addEventListener('input', review);
  return {setPlan};
}
