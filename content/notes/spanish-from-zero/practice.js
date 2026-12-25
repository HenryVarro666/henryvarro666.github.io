(() => {
  const card = document.querySelector('.es-dialog')
  const pairs = Array.from(card.querySelectorAll('.es-pair'))
  const scenes = card.querySelector('select')
  const count = card.querySelector('.es-count')
  const status = card.querySelector('.es-status')
  const back = card.querySelector('[data-step="-1"]')
  const next = card.querySelector('[data-step="1"]')
  const zh = card.lang.startsWith('zh')
  const nextLabel = next.textContent
  const speech = window.speechSynthesis
  let current = 0
  let active = null

  function stop() {
    if (active) {
      active = null
      speech.cancel()
    }
    status.textContent = ''
  }

  function show(i) {
    stop()
    current = i
    pairs.forEach((pair, n) => {
      pair.hidden = n !== current
      pair.querySelector('details').open = false
    })
    scenes.value = pairs[i].dataset.scene
    count.textContent = (i + 1) + ' / ' + pairs.length
    back.disabled = i === 0
    next.textContent = i === pairs.length - 1 ? (zh ? '从头练习' : 'Restart') : nextLabel
  }

  scenes.addEventListener('change', () => show(pairs.findIndex(p => p.dataset.scene === scenes.value)))
  card.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
    show((current + Number(b.dataset.step)) % pairs.length)
  }))
  card.querySelectorAll('.es-controls').forEach(el => { el.hidden = false })
  const scene = new URLSearchParams(location.search).get('scene')
  const start = pairs.findIndex(p => Number(p.dataset.scene) + 1 === Number(scene))
  show(start < 0 ? 0 : start)

  // Reading aloud is optional. Leave the whole exercise usable without a voice or JavaScript.
  if (!speech || !window.SpeechSynthesisUtterance) return
  function spanishVoice() {
    const voices = speech.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang))
    return voices.find(v => /^es[-_]MX$/i.test(v.lang)) ||
      voices.find(v => !/^es[-_]ES$/i.test(v.lang)) || voices[0]
  }
  function update() {
    const available = Boolean(spanishVoice())
    card.querySelectorAll('.es-speech').forEach(el => { el.hidden = !available })
  }
  speech.addEventListener('voiceschanged', update)
  update()
  card.addEventListener('click', event => {
    const button = event.target.closest('button.es-speech')
    if (!button) return
    stop()
    const voice = spanishVoice()
    if (!voice) return update()
    const utterance = new SpeechSynthesisUtterance(button.previousElementSibling.textContent)
    utterance.voice = voice
    utterance.lang = voice.lang
    utterance.rate = card.querySelector('input').checked ? .72 : .96
    active = utterance
    utterance.onend = () => { if (active === utterance) active = null }
    utterance.onerror = () => {
      if (active !== utterance) return
      active = null
      status.textContent = zh ? '点读不可用，请听下方教材录音。' : 'Voice unavailable. Try the textbook audio below.'
    }
    speech.speak(utterance)
  })
  window.addEventListener('pagehide', stop)
})()
