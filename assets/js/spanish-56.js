(() => {
  'use strict'
  const root = document.getElementById('es56')
  const zh = document.documentElement.lang.startsWith('zh')
  const t = (cn, en) => zh ? cn : en
  const select = s => root.querySelector(s)
  const lessons = [...root.querySelectorAll('.lesson')]
  const links = [...root.querySelectorAll('.week a')]
  const names = links.map(a => a.title)
  const total = lessons.length
  const record = select('#es-record')
  const key = 'cc.spanish-56.v1'
  const empty = () => Array.from({length: total}, () => [0, ''])
  let rows = empty()
  let persistent = true
  let current = 0
  const pad = n => String(n).padStart(2, '0')
  const today = () => {
    const d = new Date()
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
  }
  const validDate = s => {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
    const d = new Date(s + 'T00:00:00Z')
    return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s
  }
  // A row is [task bits (1, 2, 4), local completion date]. Reject a bad backup as a whole.
  function decode(text) {
    const data = JSON.parse(text)
    if (data?.course !== key || !Array.isArray(data.days) || data.days.length !== total ||
        !data.days.every(row => Array.isArray(row) && row.length === 2 &&
          Number.isInteger(row[0]) && row[0] >= 0 && row[0] <= 7 &&
          (row[0] === 7 ? validDate(row[1]) : row[1] === ''))) throw Error('Invalid progress')
    return data.days
  }
  const encode = () => JSON.stringify({course: key, days: rows})
  function warn() {
    persistent = false
    const msg = select('#es-warning')
    msg.hidden = false
    msg.textContent = t('浏览器未能读写进度，本次记录暂存在页面中。离开前请导出备份。', 'Browser storage unavailable. Export this session before leaving.')
  }
  function read() {
    if (!persistent) return
    try {
      const text = localStorage.getItem(key)
      rows = text === null ? empty() : decode(text)
    } catch { warn() }
  }
  function save() {
    if (persistent) {
      try { localStorage.setItem(key, encode()) } catch { warn() }
    }
    render()
  }
  const remaining = () => rows.findIndex(r => r[0] !== 7)
  const count = mask => Number(Boolean(mask & 1)) + Number(Boolean(mask & 2)) + Number(Boolean(mask & 4))
  const resume = select('#es-resume')
  function render() {
    let completed = 0, tasks = 0, logged = false
    const log = document.createDocumentFragment()
    const now = today()
    rows.forEach(([mask, stamp], i) => {
      const a = links[i]
      const done = mask === 7
      const part = count(mask)
      if (done) completed++
      tasks += part
      logged ||= stamp === now
      a.dataset.state = done ? 'done' : mask ? 'partial' : ''
      a.title = names[i] + ' · ' + (stamp || part + '/3')
      a.setAttribute('aria-label', a.title)
      if (mask) {
        const item = document.createElement('a')
        item.href = '#day-' + (i+1)
        item.textContent = a.title
        log.append(item)
      }
    })
    const day = lessons[current]
    const [mask, stamp] = rows[current]
    day.querySelectorAll('[data-task]').forEach(box => {
      box.checked = Boolean(mask & Number(box.dataset.task))
    })
    day.querySelector('.stamp').textContent = stamp ? '✓ ' + t('已打卡 · ', 'Logged · ') + stamp :
      t('已完成 ', 'Tasks ') + count(mask) + ' / 3'
    day.querySelector('.done').textContent = stamp ? t('撤销打卡', 'Undo check-in') : t('三项都练完了，打卡', 'Mark all three done')
    day.classList.toggle('completed', Boolean(stamp))
    day.dispatchEvent(new CustomEvent('es:progress', {bubbles:true}))
    select('#es-count').textContent = completed + ' / ' + total
    select('#es-meter').value = tasks
    select('#es-today').textContent = completed === total ? t('全部完成！', 'Course complete!') :
      logged ? t('✓ 今天已打卡', '✓ Logged today') : t('今天待打卡', 'Not logged today')
    select('#es-summary').textContent = tasks + ' / ' + total*3 + t(' 项任务', ' tasks')
    const next = remaining()
    resume.textContent = next === -1 ? t('回顾全部记录','View all records') :
      t('继续第 ' + (next+1) + ' 天 →', 'Continue day ' + (next+1) + ' →')
    if (!tasks) log.append(t('完成任意一项后，这里会显示记录。', 'Your first check will appear here.'))
    select('#es-log').replaceChildren(log)
  }
  function setTask(bit, checked) {
    read()
    const [old, stamp] = rows[current]
    const mask = checked ? old | bit : old & ~bit
    rows[current] = [mask, mask === 7 ? stamp || today() : '']
    save()
  }
  function historyPanel() {
    record.open = true
    record.querySelector('summary').focus({preventScroll:true})
    record.scrollIntoView({block:'start'})
  }
  const toggle = select('#es-toggle')
  const schedule = select('#es-weeks')
  function expand(open) {
    toggle.setAttribute('aria-expanded', String(open))
    schedule.classList.toggle('expanded', open)
  }
  toggle.onclick = () => expand(!schedule.classList.contains('expanded'))
  select('#es-history').onclick = historyPanel
  select('.result').onclick = historyPanel
  const language = select('.lang-switch a')
  const backToDay = select('#back-to-day')
  function display(i, move) {
    if (i < 0 || i >= total) return
    stopSpeaking()
    current = i
    lessons.forEach((el,j) => {
      el.hidden = j !== i
      if (j === i) links[j].setAttribute('aria-current', 'step')
      else links[j].removeAttribute('aria-current')
    })
    language.hash = location.hash === '#books' ? 'books' : lessons[i].id
    backToDay.setAttribute('href', '#' + lessons[i].id)
    backToDay.textContent = t('回到第 ' + (i+1) + ' 天 ↑', 'Back to day ' + (i+1) + ' ↑')
    expand(false)
    render()
    root.dispatchEvent(new CustomEvent('es:lesson', {detail:lessons[i]}))
    if (move) {
      lessons[i].querySelector('h2').focus({preventScroll:true})
      lessons[i].scrollIntoView({block:'start'})
    }
  }
  function fromURL(move) {
    if (move && location.hash === '#books') {
      language.hash = 'books'
      return
    }
    const i = lessons.findIndex(el => '#' + el.id === location.hash)
    display(i !== -1 ? i : Math.max(remaining(),0), move)
  }
  function go(i) {
    const hash = '#day-' + (i+1)
    if (location.hash !== hash) history.pushState(null,'',hash)
    display(i,true)
  }
  resume.onclick = () => remaining() < 0 ? historyPanel() : go(remaining())
  window.addEventListener('popstate', () => fromURL(true))
  function refresh() { read(); render() }
  window.addEventListener('storage', e => { if (e.key === key || e.key === null) refresh() })
  window.addEventListener('pageshow',refresh)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })
  // Refresh the local day if a lesson stays open past midnight.
  let todayShown = today()
  setInterval(() => { if (todayShown !== today()) { todayShown = today(); render() } }, 60000)
  root.addEventListener('change', event => {
    const box = event.target
    if (box.matches('[data-task]')) setTask(Number(box.dataset.task),box.checked)
  })
  root.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#day-"]')
    if (a && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      go(Number(a.hash.slice(5))-1)
    }
    if (event.target.closest('.done')) setTask(7, rows[current][0] !== 7)
    if (event.target.closest('.hint')) {
      const quiz = event.target.closest('.quiz')
      quiz.querySelector('[role=status]').textContent = quiz.querySelector('b').textContent.replace('___',quiz.dataset.answer)
    }
    const button = event.target.closest('.speak')
    if (button) speak(button)
  })

  // Require correct spelling, but give a different hint when only the stress mark is missing.
  root.addEventListener('submit', event => {
    event.preventDefault()
    const quiz = event.target.closest('.quiz')
    const value = quiz.querySelector('input').value.trim().normalize('NFC').toLowerCase()
    const answer = quiz.dataset.answer.toLowerCase()
    const plain = s => s.normalize('NFD').replace(/\u0301/g,'')
    const status = quiz.querySelector('[role=status]')
    status.textContent = !value ? t('先试着填一个词。','Try a word first.') :
      value === answer ? '✓ ' + quiz.querySelector('b').textContent.replace('___',answer) :
      plain(answer) === plain(value) ? t('接近了，检查元音上的重音符号。','Almost. Check the accent mark.') :
      t('再试一次，首字母是 ', 'Try again. First letter: ') + answer[0]
  })
  root.addEventListener('input', e => {
    const quiz = e.target.closest('.quiz')
    if (quiz) quiz.querySelector('[role=status]').textContent = ''
  })
  const backup = select('.backup input')
  const message = select('.backup [role=status]')
  select('#es-save').onclick = () => {
    read()
    const download = document.createElement('a')
    const url = URL.createObjectURL(new Blob([encode()], {type:'application/json'}))
    download.href = url
    download.download = 'spanish-56-' + today() + '.json'
    download.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  select('#es-load').onclick = () => backup.click()
  backup.onchange = async () => {
    const file = backup.files[0]
    if (!file) return
    backup.value = ''
    let imported
    try {
      if (file.size > 32768) throw Error()
      imported = decode(await file.text())
    } catch {
      message.textContent = t('这份文件不是有效的西语打卡备份。原记录已保留。', 'Invalid Spanish backup. Progress unchanged.')
      return
    }
    read()
    rows = rows.map(([mask, stamp], i) => {
      const [other, date] = imported[i]
      const together = mask | other
      return [together,stamp || date || (together === 7 ? today() : '')]
    })
    save()
    message.textContent = t('进度已合并。','Progress merged.')
  }

  const speech = window.speechSynthesis
  let voice, active
  function configureVoice() {
    const voices = speech.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang))
    voice = voices.find(v => /^es[-_]MX$/i.test(v.lang)) ||
      voices.find(v => !/^es[-_]ES$/i.test(v.lang)) || voices[0]
    root.querySelectorAll('.voices').forEach(el => { el.hidden = !voice })
  }
  function stopSpeaking() {
    if (active) { active = null; speech.cancel() }
  }
  function speak(button) {
    stopSpeaking()
    const block = button.closest('.phrase,details')
    const msg = button.closest('.step,.lesson-head').querySelector('.voice-note')
    msg.textContent = ''
    const line = block.querySelector('[lang=es]').textContent.replace(/ [—/] /g, ' ')
    const utterance = new SpeechSynthesisUtterance(line)
    utterance.lang = voice.lang
    utterance.voice = voice
    utterance.rate = button.classList.contains('slow') ? .72 : .96
    active = utterance
    utterance.onend = () => { if (active === utterance) active = null }
    utterance.onerror = () => {
      if (active !== utterance) return
      active = null
      msg.textContent = t('点读暂不可用，请听课程视频。','Voice unavailable. Try the lesson video.')
    }
    speech.speak(utterance)
  }
  read()
  root.classList.add('ready')
  fromURL(false)
  if (speech && window.SpeechSynthesisUtterance) {
    speech.addEventListener('voiceschanged',configureVoice)
    configureVoice()
    window.addEventListener('pagehide',stopSpeaking)
  }
})()
