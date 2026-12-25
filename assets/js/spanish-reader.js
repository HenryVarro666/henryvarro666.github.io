// Only the selected day owns readers. Never send a local textbook to a remote viewer.
(() => {
  'use strict'
  const root = document.querySelector('#es56.ready')
  if (!root) return
  const zh = document.documentElement.lang.startsWith('zh')
  const t = (cn,en) => zh ? cn : en
  const find = s => root.querySelector(s)
  const library = find('#es-library')
  const picker = find('#es-files')
  const forget = find('#es-forget')
  const modal = find('#es-enlarged')
  const catalog = new Map([...root.querySelectorAll('.book-item[data-volume]')].map(el => [el.dataset.volume, {
    url:el.querySelector('a').href, digest:el.dataset.digest, el
  }]))
  const local = new Map()
  const docs = new Map()
  let lesson, db, persistent = true
  const vendor = '/media/spanish-56/pdfjs-6.5.438/'
  let libraryPromise
  function pdfjs() {
    if (!libraryPromise) libraryPromise = import(vendor+'pdf.min.js').then(lib => {
      lib.GlobalWorkerOptions.workerSrc = vendor+'pdf.worker.min.js'
      return lib
    }).catch(e => { libraryPromise = null; throw e })
    return libraryPromise
  }
  function documentFor(id) {
    const book = catalog.get(id)
    if (!docs.has(id)) {
      const job = (async () => {
        const lib = await pdfjs()
        const source = id === 'workbook' ? {url:book.url} : {data:await local.get(id).arrayBuffer()}
        return lib.getDocument({...source, wasmUrl:new URL(vendor,location.origin).href,
          isEvalSupported:false, useSystemFonts:true}).promise
      })()
      docs.set(id,job)
      job.catch(() => { if (docs.get(id) === job) docs.delete(id) })
    }
    return docs.get(id)
  }

  // Cache only exact copies of the linked editions. Names and file paths are irrelevant.
  function openStore() {
    return new Promise((resolve,reject) => {
      const r = indexedDB.open('cc.spanish.books',1)
      r.onupgradeneeded = () => r.result.createObjectStore('editions')
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => reject(r.error)
      r.onblocked = () => reject(new Error("Blocked"))
    })
  }
  function transaction(write,work) {
    return new Promise((resolve,reject) => {
      const tx = db.transaction('editions',write ? 'readwrite' : 'readonly')
      const result = work(tx.objectStore('editions'))
      tx.oncomplete = () => resolve(result)
      tx.onabort = tx.onerror = () => reject(tx.error)
    })
  }
  const ready = (async () => {
    try {
      db = await openStore()
      const saved = await transaction(false, store =>
        [...catalog].filter(([id]) => id !== 'workbook').map(([id,b]) => [id,store.get(b.digest)]))
      for (const [id,r] of saved) if (r.result instanceof Blob) local.set(id,r.result)
    } catch { persistent = false }
    showLibrary()
  })()
  function showLibrary(message='') {
    for (const [id,b] of catalog) b.el.classList.toggle('on-device',local.has(id))
    forget.hidden = !local.size
    const status = local.size ? t('已选入 '+local.size+' / 4 本','Loaded '+local.size+' of 4') : ''
    const note = !persistent && local.size ? t('仅本次打开有效','This session only') : ''
    root.querySelectorAll('.import-status').forEach(el => {
      el.textContent = [message,status,note].filter(Boolean).join(' · ')
    })
  }
  async function importFiles(files) {
    await ready
    if (!files.length) return
    showLibrary(t('正在核对教材…','Checking editions…'))
    let skipped = 0
    const valid = new Map()
    for (const f of files) {
      try {
        if (f.size > 20*1024*1024) { skipped++; continue }
        const hash = await crypto.subtle.digest('SHA-256',await f.arrayBuffer())
        const digest = Array.from(new Uint8Array(hash),v => v.toString(16).padStart(2,'0')).join('')
        const match = [...catalog].find(([,b]) => b.digest === digest)
        if (match) valid.set(match[0],f.slice(0,f.size,'application/pdf'))
        else skipped++
      } catch { skipped++ }
    }
    if (valid.size && db) {
      try {
        await transaction(true,store => {
          for (const [id,blob] of valid) store.put(blob,catalog.get(id).digest)
        })
      } catch { persistent = false }
    }
    for (const [id,blob] of valid) local.set(id,blob)
    if (valid.size && lesson) bookReader.select(lesson,bookReader.key)
    showLibrary(skipped ? t('未匹配的文件已跳过，请选下方链接的原版 PDF。','Skipped unmatched files. Choose the original PDFs listed below.') : '')
  }
  picker.onchange = () => {
    const files = Array.from(picker.files)
    picker.value = ''
    importFiles(files)
  }
  library.querySelector('.import-pdf').onclick = () => picker.click()
  forget.onclick = async () => {
    if (!confirm(t('移除本浏览器中保存的教材副本？打卡和电脑原文件都会保留。','Remove the copies stored in this browser? Check-ins and original files will stay.'))) return
    if (db) {
      try { await transaction(true,s => s.clear()) }
      catch { showLibrary(t('移除失败，请重试。','Removal failed. Please retry.')); return }
    }
    for (const id of local.keys()) {
      docs.get(id)?.then(pdf=>pdf.destroy()).catch(()=>{})
      docs.delete(id)
    }
    local.clear()
    bookReader.select(lesson,false)
    showLibrary(t('本地副本已移除','Copies removed'))
  }

  const make = (tag,cls,text) => {
    const e = document.createElement(tag)
    if (cls) e.className=cls
    if (text) e.textContent=text
    return e
  }
  const pageName = n => t('第 '+n+' 页','p. '+n)
  const dayNumber = day => Number(day.id.slice(4))
  const numberOf = link => Number(new URLSearchParams(link.hash.slice(1)).get('page'))
  const supportsFrame = navigator.pdfViewerEnabled && !/Android|iPhone|iPad|iPod/.test(navigator.userAgent)
    && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints>1)
  function control(parent,label,action,cls='') {
    const button = make('button',cls,label)
    button.type='button'
    button.onclick=action
    parent.append(button)
    return button
  }
  class Reader {
    constructor(sheet) {
      this.sheet=sheet
      this.node=make('section','pdf-reader')
      this.node.setAttribute('aria-label',sheet?t('页内练习册','Embedded workbook'):t('页内教材','Embedded textbook'))
      const bar=make('div','pdf-tools')
      this.status=make('span','pdf-position')
      this.status.setAttribute('role','status')
      bar.append(this.status)
      this.other=control(bar,'',()=>this.select(lesson,!this.key),'pdf-key')
      this.expand=control(bar,'',()=>this.toggleExpanded(),'pdf-expand')
      this.hide=control(bar,'',()=>this.toggleHidden(),'pdf-collapse')
      this.panel=make('div','pdf-panel')
      this.stage=make('div','pdf-stage')
      this.stage.tabIndex=0
      this.panel.append(this.stage)
      this.options=make('div','pdf-options')
      this.smaller=control(this.options,'−',()=>this.setZoom(this.zoom-.25))
      this.larger=control(this.options,'+',()=>this.setZoom(this.zoom+.25))
      this.smaller.setAttribute('aria-label',t('缩小','Zoom out'))
      this.larger.setAttribute('aria-label',t('放大','Zoom in'))
      this.fit=control(this.options,t('适宽','Fit width'),()=>this.setZoom(1))
      this.full=control(this.options,'',()=>{this.focused=!this.focused;this.paint()})
      this.original=make('a','pdf-original',t('原 PDF ↗','Original PDF ↗'))
      this.original.target='_blank'
      this.original.rel='noopener noreferrer'
      this.options.append(this.original)
      this.panel.append(this.options)
      if (sheet) {
        this.check=control(this.options,t('检查填空','Check'),()=>lesson.querySelector('.quiz form').requestSubmit(),'pdf-check')
        this.feedback=make('div','pdf-feedback')
        this.feedback.setAttribute('role','status')
        this.panel.append(this.feedback)
      } else {
        const tools=make('div','pdf-local')
        this.notice=make('span','pdf-explain')
        tools.append(this.notice)
        control(tools,t('选入本机 PDF','Choose local PDFs'),()=>picker.click(),'import-pdf')
        const output=make('span','import-status')
        output.setAttribute('role','status')
        tools.append(output)
        this.panel.append(tools)
      }
      this.node.append(bar,this.panel)
      this.setCollapsed(false)
      this.ticket=0
    }
    setCollapsed(collapsed) {
      this.panel.hidden=collapsed
      this.hide.textContent=collapsed?t('展开','Show'):t('收起','Hide')
      this.hide.setAttribute('aria-expanded',String(!collapsed))
      this.expand.hidden=collapsed||this.stage.hidden
      this.expand.textContent=modal.contains(this.node)?t('关闭大图','Close'):t('大图','Expand')
    }
    toggleHidden() {
      this.setCollapsed(!this.panel.hidden)
      if (!this.panel.hidden && !this.stage.hasChildNodes()) this.paint()
    }
    toggleExpanded() {
      if (modal.open) { modal.close(); return }
      this.expand.textContent=t('关闭大图','Close')
      this.hide.hidden=true
      if (modal.moveBefore) modal.moveBefore(this.node,null)
      else modal.append(this.node)
      modal.showModal()
      this.expand.focus({preventScroll:true})
      modal.onclose=()=>{
        if (this.slot.moveBefore) this.slot.moveBefore(this.node,null)
        else this.slot.append(this.node)
        this.hide.hidden=false
        this.expand.textContent=t('大图','Expand')
        this.setZoom(1)
        this.expand.focus({preventScroll:true})
      }
    }
    select(day,key) {
      const host=day.querySelector(this.sheet?'.paper-copy':'.reading')
      this.slot=host.querySelector('.page-slot')
      if (!modal.contains(this.node) && this.node.parentNode!==this.slot) this.slot.append(this.node)
      const base=host.querySelector(this.sheet?'.sheet':'.reading-title')
      const second=host.querySelector(this.sheet?'.sheet-key':'.read-check')
      this.key=!!(second && key)
      this.source=this.key?second:base
      this.id=this.sheet?'workbook':(this.key && host.dataset.volume==='cocc'?'key':host.dataset.volume)
      this.page=numberOf(this.source)
      this.focused=this.sheet && !this.key && dayNumber(day)%7!==0
      this.original.href=this.source.href
      this.other.hidden=!second
      this.other.textContent=this.key?(this.sheet?t('返回练习','Exercise'):t('返回教材','Textbook')):this.sheet?t('本周答案','Weekly key'):
        this.id==='cocc'?t('教材答案','Book key'):t('对照','Reference')
      this.other.setAttribute('aria-pressed',String(this.key))
      this.setCollapsed(false)
      this.paint()
    }
    setZoom(z) {
      this.zoom=Math.max(1,Math.min(3,z))
      const page=this.stage.querySelector('.pdf-paper')
      if (page) page.style.width=(100*this.zoom)+'%'
      this.smaller.disabled=this.zoom<=1
      this.larger.disabled=this.zoom>=3
    }
    showCanvasControls(visible) {
      for (const el of [this.smaller,this.larger,this.fit]) el.hidden=!visible
      this.full.hidden=!visible || !this.sheet || this.key || dayNumber(lesson)%7===0
      this.full.textContent=this.focused?t('看整页','Full page'):t('只看今天','Today only')
    }
    fallback(day) {
      const quick=day.querySelector('.quick-practice')
      quick.open=true
      this.stage.hidden=true
      this.expand.hidden=!modal.contains(this.node)
      this.notice.textContent=this.id==='cocc'||this.id==='key'
        ? t('校方限制跨站显示。选入教材和答案后会自动翻页，也可先做下方随堂题。','COCC blocks embedding. Choose the book and key once for automatic page selection, or do the exercise below.')
        : t('在此设备选入教材，可直接显示指定页。也可先做下方随堂题。','Choose a local copy to show the assigned page here, or try the exercise below.')
    }
    async paint() {
      const ticket=++this.ticket
      const day=lesson, id=this.id, target=this.page
      this.renderJob?.cancel()
      this.renderJob=null
      this.stage.replaceChildren()
      this.stage.hidden=false
      // Reserve the printed area before IndexedDB and the PDF worker respond.
      this.stage.style.aspectRatio=this.sheet?(this.focused?'612 / 326':'612 / 792'):'3 / 4'
      this.expand.hidden=this.panel.hidden
      if (this.sheet) {
        this.check.hidden=true
        this.feedback.hidden=true
      }
      this.stage.scrollTop=this.stage.scrollLeft=0
      this.showCanvasControls(false)
      this.status.textContent=(this.key?t('核对','Key'):this.sheet?t('练习册','Workbook'):t('教材','Textbook'))+' · '+pageName(target)
      if (!this.sheet) this.notice.textContent=''
      await ready
      if (ticket!==this.ticket) return
      if (!this.sheet && !local.has(id)) {
        if (id==='cocc'||id==='key'||!supportsFrame) { this.fallback(day);return }
        this.stage.style.aspectRatio=''
        const frame=make('iframe','pdf-frame')
        frame.title=this.source.textContent.trim()
        frame.referrerPolicy='no-referrer'
        frame.loading='lazy'
        frame.src=this.source.href+'&view=FitH&navpanes=0'
        this.stage.append(frame)
        this.notice.textContent=t('原站加载较慢或页码不对？可选入本机教材。','Slow or wrong page? Choose a local copy.')
        return
      }
      const wait=make('div','pdf-wait',t('正在打开','Opening ')+pageName(target)+'…')
      this.stage.append(wait)
      try {
        const pdf=await documentFor(id)
        if (ticket!==this.ticket) return
        const page=await pdf.getPage(target)
        if (ticket!==this.ticket) return
        // The six regular days share three pages. Crop to the assigned block in PDF points.
        const scale=2.5
        const start=this.focused?((dayNumber(day)-1)%7%2?417:76):0
        const view=page.getViewport({scale,offsetY:-start*scale,rotation:id==='viaje'&&target===42?270:page.rotate})
        const canvas=make('canvas')
        canvas.width=Math.round(view.width)
        canvas.height=Math.round(this.focused?scale*326:view.height)
        canvas.setAttribute('role','img')
        canvas.setAttribute('aria-label',this.source.textContent.trim())
        const paper=make('div','pdf-paper')
        paper.append(canvas)
        const job=page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport:view})
        this.renderJob=job
        await job.promise
        if (ticket!==this.ticket) return
        this.renderJob=null
        if (this.sheet && !this.key) {
          const annotations=await page.getAnnotations()
          if (ticket!==this.ticket) return
          this.overlay(day,paper,view,annotations)
        }
        this.stage.style.aspectRatio=''
        this.stage.replaceChildren(paper)
        this.setZoom(1)
        this.showCanvasControls(true)
        if (!this.sheet) this.notice.textContent=t('已从本机打开。','Opened on this device.')
        page.cleanup()
      } catch (e) {
        if (ticket!==this.ticket) return
        this.stage.style.aspectRatio=''
        this.stage.replaceChildren(make('span','pdf-error',t('本页显示失败。','Could not show this page.')))
        control(this.stage,t('重试','Retry'),()=>this.paint())
        if (!this.sheet) day.querySelector('.quick-practice').open=true
      }
    }
    overlay(day,paper,view,annotations) {
      const suffix='-'+String(dayNumber(day)).padStart(2,'0')
      const field=day.querySelector('.quiz input')
      const canvas=paper.firstChild
      const attach=(el,ann) => {
        if (!ann) return
        const [x1,y1]=view.convertToViewportPoint(ann.rect[0],ann.rect[1])
        const [x2,y2]=view.convertToViewportPoint(ann.rect[2],ann.rect[3])
        Object.assign(el.style,{
          left:100*Math.min(x1,x2)/canvas.width+'%',top:100*Math.min(y1,y2)/canvas.height+'%',
          width:100*Math.abs(x2-x1)/canvas.width+'%',height:100*Math.abs(y2-y1)/canvas.height+'%'
        })
        paper.append(el)
      }
      const box=make('input','pdf-word')
      box.lang='es'
      box.value=field.value
      box.autocomplete='off'
      box.autocapitalize='off'
      box.spellcheck=false
      box.maxLength=field.maxLength
      box.setAttribute('aria-label',t('练习册填词','Workbook answer'))
      box.oninput=()=>{
        field.value=box.value
        field.dispatchEvent(new Event('input',{bubbles:true}))
      }
      box.onkeydown=e=>{
        if(e.key==='Enter' && !e.isComposing) {e.preventDefault();field.form.requestSubmit()}
      }
      attach(box,annotations.find(a=>a.fieldName==='word'+suffix))
      this.check.hidden=this.feedback.hidden=!box.parentNode
      this.feedback.textContent=day.querySelector('.quiz [role=status]').textContent
      const done=make('input','pdf-done')
      done.type='checkbox'
      done.checked=day.classList.contains('completed')
      done.setAttribute('aria-label',t('当天三项均已完成','All tasks completed today'))
      done.title=t('勾选即完成当天三项打卡','Check to mark all three tasks complete')
      done.onchange=()=>day.querySelector('.done').click()
      attach(done,annotations.find(a=>a.fieldName==='done'+suffix))
    }
  }

  const bookReader=new Reader(false), workbookReader=new Reader(true)
  const feedback=new MutationObserver(() => {
    workbookReader.feedback.textContent=lesson.querySelector('.quiz [role=status]').textContent
  })
  function mount(day) {
    if (!day || day===lesson) return
    if (modal.open) modal.close()
    lesson=day
    bookReader.select(day,false)
    workbookReader.select(day,false)
    feedback.disconnect()
    feedback.observe(day.querySelector('.quiz [role=status]'),{childList:true})
  }
  root.addEventListener('es:lesson',e=>mount(e.detail))
  root.addEventListener('es:progress',e=>{
    if (lesson!==e.target) return
    const box=workbookReader.node.querySelector('.pdf-done')
    if (box) box.checked=lesson.classList.contains('completed')
  })
  root.addEventListener('input',e=>{
    if (!e.target.matches('.quiz input')) return
    const word=workbookReader.node.querySelector('.pdf-word')
    if (word && word.value!==e.target.value) word.value=e.target.value
  })
  const links='.reading-title,.read-check,.sheet,.sheet-key'
  root.querySelectorAll(links).forEach(link=>{
    const text=link.lastElementChild||link
    text.textContent=text.textContent.trim().replace('↗','↓')
  })
  root.addEventListener('click',e=>{
    const link=e.target.closest(links)
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const reader=link.closest('.paper-copy')?workbookReader:bookReader
    const key=link.matches('.read-check,.sheet-key')
    if (reader.key!==key || reader.panel.hidden) reader.select(lesson,key)
    reader.node.scrollIntoView({block:'nearest'})
  })
  mount(find('.lesson:not([hidden])'))
  // On reload the resumed lesson can differ in length from the last one viewed.
  if (location.hash==='#books') {
    window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
      if (location.hash==='#books') find('#books').scrollIntoView({block:'start'})
    }),{once:true})
  }
})()
