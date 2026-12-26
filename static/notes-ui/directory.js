/* One public catalog. All personal reading data stays in this origin's browser storage. */
(() => {
  'use strict';
  const data=JSON.parse(document.getElementById('notes-directory-data').textContent);
  if(!data)return;
  const {notes,areas,kinds,collections}=data;
  const get=selector=>document.querySelector(selector);
  const app=get('#notebook'),original=get('#notes-original'),page=get('#nb-page'),input=get('#find-notes');
  const notice=get('.nb-notice'),tabs=get('.nb-tabs'),byId=new Map(notes.map(n=>[n.id,n]));
  const escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const searchKey=t=>String(t).normalize('NFKD').toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu,'');
  const icons={
    ml:'<path d="M3 3v18h18M6 15l4-6 5 4 6-9"/><circle cx="10" cy="9" r="1"/><circle cx="15" cy="13" r="1"/>',
    data:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    languages:'<path d="M3 5h11M8 2v3m4 0c-1 6-5 10-9 12m2-9c1 3 3 5 6 7m1 6 5-12 5 12m-8-4h6"/>',
    auto:'<path d="m3 11 3-6h12l3 6v7H3zM3 11h18M6 14h2m8 0h2M5 18v2m14-2v2"/>',
    money:'<path d="M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8M20 12h-5v4h5"/>',
    nutrition:'<path d="M3 12h18a9 9 0 0 1-18 0Zm6 9h6M12 12c0-5-3-7-8-7 0 4 2 7 8 7Zm0-2c0-4 3-7 8-7 0 4-2 7-8 7Z"/>',
    devices:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    star:'<path d="M12 2.8 15 9l6.8.9-4.9 4.7 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.7L9 9Z"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4"/>',
    review:'<path d="M4 7a9 9 0 1 1-1 7M4 2v5h5M12 7v5l4 2"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    book:'<path d="M12 6v15M3 4c3-1 6-1 9 2 3-3 6-3 9-2v15c-3-1-6-3-9 0-3-3-6-3-9-2z"/>'
  };
  const icon=(k,w=18)=>`<svg width="${w}" height="${w}" aria-hidden="true" viewBox="0 0 24 24">${icons[k]||icons.book}</svg>`;
  const key=t=>'cc.notes.'+t+'.v1';
  const read=(k,fallback='')=>{try{return localStorage.getItem(key(k))??fallback}catch{return fallback}};
  function write(k,v){
    try{localStorage.setItem(key(k),v);return true}
    catch{toast(tr('Browser storage is unavailable.','浏览器未允许保存数据。'));return false}
  }
  let lang=0, state={},timer,saved,review,recent;
  const tr=(en,zh)=>lang?zh:en, t=arr=>escape(arr[lang]||arr[0]);
  const count=n=>tr(n+(n===1?' note':' notes'),n+' 篇');
  const section=(n,h)=>h?n.sections.find(s=>s.h[0]===h):null;
  const identifier=(id,h='')=>id+'#'+h;
  function pageUrl(n,h='',l=lang){
    const fragment=section(n,h)?.h[l];
    return escape(n.url[l]+(fragment?'#'+encodeURI(fragment):''));
  }
  function shelf(k){
    try{
      const rows=JSON.parse(read(k,'[]'));
      return rows.filter(r=>byId.has(r?.id)&&typeof r.h==='string'&&(!r.h||section(byId.get(r.id),r.h)));
    }catch{return []}
  }
  function refresh(){
    saved=new Set(shelf('saved').map(r=>identifier(r.id,r.h)));
    review=new Set(shelf('review').map(r=>identifier(r.id,r.h)));
    recent=shelf('recent');
  }
  function toast(text){
    clearTimeout(timer);notice.textContent=text;notice.hidden=false;
    timer=setTimeout(()=>{notice.hidden=true},1900);
  }
  function localPath(params){
    const u=new URLSearchParams();
    for(const [k,v] of Object.entries(params))if(v&&k!=='q')u.set(k,v);
    if(state.lang)u.set('lang',state.lang);
    // Fragments stay on the device, including when returning from an article.
    const query=params.q?'#'+new URLSearchParams({q:params.q}):'';
    return '/notes/'+(u.size?'?'+u:'')+query;
  }
  const nav=(params,label,cls='',attrs='')=>`<a data-nav href="${escape(localPath(params))}" class="${cls}" ${attrs}>${label}</a>`;
  const lookupPath=id=>collections.find(c=>c.id===id);
  function parse(){
    const params=Object.fromEntries(new URLSearchParams(location.search));
    const fragment=new URLSearchParams(location.hash.slice(1));
    if(fragment.has('q'))params.q=fragment.get('q');
    state={};
    for(const k of ['view','area','type','tag','sort','q','collection','lang','shelf'])if(params[k])state[k]=params[k];
    if(!Object.hasOwn(areas,state.area))delete state.area;
    if(!Object.hasOwn(kinds,state.type))delete state.type;
    if(!lookupPath(state.collection))delete state.collection;
    if(!['en','zh'].includes(state.lang))delete state.lang;
    lang=state.lang?Number(state.lang==='zh'):Number(read('lang')==='1');
    if(state.lang)write('lang',String(lang));
    if(state.area||state.type||state.tag)state.view='library';
    if(state.collection)state.view='collections';
    if(!['library','mine','collections'].includes(state.view))state.view='';
    if(!['review','recent'].includes(state.shelf))delete state.shelf;
    if(new URLSearchParams(location.search).has('q'))history.replaceState({},'',localPath(state));
    try{sessionStorage.setItem(key('return'),location.pathname+location.search+location.hash)}catch{}
  }
  function navigate(href,replace=false,scroll=true){
    history[replace?'replaceState':'pushState']({},'',href);
    render();if(scroll)window.scrollTo(0,0);
  }
  function heading(left,right='',type=''){
    return `<div class="nb-label ${type}"><h2>${left}</h2>${right}</div>`;
  }
  function action(id,h='',type='saved'){
    const star=type==='saved',active=(star?saved:review).has(identifier(id,h));
    const n=byId.get(id),s=section(n,h);
    const label=star?(active?tr('Remove bookmark','取消收藏'):tr('Save','收藏')):(active?tr('Mark reviewed','复习完成'):tr('Review later','稍后复习'));
    return `<button type="button" class="nb-icon nb-${type}" data-mark="${type}" data-id="${id}" data-h="${escape(h)}" aria-pressed="${active}" title="${label}" aria-label="${label} · ${s?t(s.t):t(n.short)}">${icon(star?'star':active?'check':'review',17)}</button>`;
  }
  function noteLink(n,h='',text=''){
    const s=section(n,h);
    return `<a class="nb-title" href="${pageUrl(n,h)}" title="${s?t(s.t):t(n.title)}">${text||(s?t(s.t):t(n.short))}</a>`;
  }
  function openEntry(id,h='',opts={}){
    const n=byId.get(id),s=section(n,h);
    const parent=s?`<span class="nb-parent">${t(n.short)}</span>`:'';
    const prefix=opts.prefix?`<span class="nb-prefix">${opts.prefix}</span>`:'';
    return `<div class="nb-line">${prefix}<div class="nb-heading">${parent}${noteLink(n,h,opts.text)}</div>${opts.review?action(id,h,'review'):''}${action(id,h)}</div>`;
  }
  function details(n){
    const links=n.url[0]===n.url[1]?'':`<a class="nb-other" href="${pageUrl(n,'',1-lang)}">${tr('中文','English')} ↗</a>`;
    const tags=n.topics.map(tag=>nav({view:'library',tag},escape(tag),'nb-tag')).join('');
    return `<div class="nb-summary"><p>${t(n.desc)}</p><div class="nb-controls">${links}${tags}<button type="button" data-outline="${n.id}" aria-expanded="false">${icon('list',15)}${tr('Contents','章节目录')} (${n.sections.length})</button></div><div id="outline-${n.id}" class="nb-outline" hidden></div></div>`;
  }
  function noteRow(n,{date=false,modified=false,reviewButton=false}={}){
    const stamp=n.modified||n.date;
    const label=tr('Last modified','最新修改')+' '+stamp.slice(0,16).replace('T',' ')+' · '+tr('Published','发布')+' '+n.date;
    const when=modified?`<time class="nb-modified" datetime="${stamp}" title="${label}" aria-label="${label}">${stamp.slice(5,10)}<small>${stamp.slice(11,16)}</small></time>`:
      date?`<time datetime="${n.date}">${n.date.slice(5)}</time>`:'';
    return `<div class="nb-note"><div class="nb-line">${when}<div class="nb-heading">${noteLink(n)}</div><span class="nb-kind">${t(kinds[n.kind])}</span>
    <button type="button" class="nb-icon nb-expander" data-expand="${n.id}" aria-controls="more-${n.id}" aria-expanded="false" title="${tr('Summary and contents','摘要与目录')}" aria-label="${tr('Summary and contents','摘要与目录')} · ${t(n.short)}">${icon('next',15)}</button>
    ${reviewButton?action(n.id,'','review'):''}${action(n.id)}</div><div hidden id="more-${n.id}"></div></div>`;
  }
  function progressRow(id,store,total,mask){
    const n=byId.get(id);
    if(!n)return '';
    try{
      const days=JSON.parse(localStorage.getItem(store))?.days?.map(mask);
      if(days?.length!==total||!days.some(Boolean))return '';
      const done=days.filter(d=>d===7).length;
      const next=days.findIndex(d=>d!==7)+1;
      const h=next?'day-'+next:'';
      return `<div class="nb-line nb-course"><div class="nb-heading"><span class="nb-parent">${t(n.short)} · ${done}/${total}</span>${noteLink(n,h,next?'':tr('Review the course','回顾课程'))}</div><progress aria-label="${t(n.short)}" value="${done}" max="${total}"></progress>${action(n.id,h)}</div>`;
    }catch{return ''}
  }
  function courseProgress(){
    return progressRow('auto-english-plan','cc.repair-english.v1',28,d=>d.read|d.listen<<1|d.speak<<2)+
      progressRow('spanish-56-days','cc.spanish-56.v1',56,d=>d[0]);
  }
  function continueReading(){
    if(!recent.length)return '';
    return heading(tr('Keep reading','继续阅读'),nav({view:'mine',shelf:'recent'},tr('History','阅读记录')+' →'))+
      `<div class="nb-resume">${recent.slice(0,2).map(r=>openEntry(r.id,r.h)).join('')}</div>`;
  }
  function overview(){
    const topicRows=Object.entries(areas).map(([id,[title,hint]])=>{
      const total=notes.filter(n=>n.areas.includes(id)).length;
      const body=`${icon(id,19)}<div><strong>${t(title)}</strong><span class="nb-hint">${t(hint)}</span></div><span class="nb-count">${count(total)}</span>${icon('next',15)}`;
      return nav({area:id},body,'nb-topic');
    }).join('');
    const recentNotes=notes.slice(0,4).map(n=>noteRow(n,{date:true})).join('');
    return continueReading()+heading(tr('Browse by topic','按主题浏览'),nav({view:'library'},tr('All ','全部 ')+count(notes.length)+' →'))+
      `<div class="nb-topics">${topicRows}</div>`+
      heading(tr('Latest notes','最近发布'),nav({view:'library',sort:'newest'},tr('By date','按发布日期查看')+' →'),'nb-spaced')+recentNotes;
  }
  function cards(paths){
    return paths.map(c=>nav({collection:c.id},`<div><strong>${t(c.name)}</strong><p>${t(c.goal)}</p></div><span class="nb-count">${c.mode==='menu'?tr('Practice','任选'):tr(c.steps.length+' steps',c.steps.length+' 步')}</span>${icon('next',15)}`,'nb-path')).join('');
  }
  function collection(){
    const path=lookupPath(state.collection);
    if(!path)return heading(tr('Learning paths & practice','学习路线与练习'),`<span>${collections.length} ${tr('collections','个专题')}</span>`)+cards(collections);
    const ordered=path.mode==='path';
    const steps=path.steps.map((s,i)=>openEntry(s.id,s.h,{text:t(s.t),prefix:ordered?String(i+1).padStart(2,'0'):icon('languages',17),review:true})).join('');
    const related=notes.filter(n=>path.steps.some(step=>step.id===n.id));
    return `<div class="nb-breadcrumb">${nav({view:'collections'},'← '+tr('Collections','全部专题'))}${nav({area:path.area},t(areas[path.area][0])+' →')}</div><h2 class="nb-feature">${t(path.name)}</h2><p class="nb-goal">${t(path.goal)}</p><div class="nb-steps">${steps}</div>`+heading(tr('Full notes','完整笔记'),'','nb-spaced')+related.map(n=>noteRow(n)).join('');
  }
  function selector(name,options,label){
    const opts=options.map(([v,l])=>`<option value="${escape(v)}"${(state[name]||'')===v?' selected':''}>${l}</option>`).join('');
    return `<label><span>${label}</span><select data-filter="${name}" aria-label="${label}">${opts}</select></label>`;
  }
  function library(){
    const {area,type,tag,sort}=state;
    const rows=notes.filter(n=>(!area||n.areas.includes(area))&&(!type||type===n.kind)&&(!tag||n.topics.includes(tag)));
    const plain=sort==='title',modified=!['newest','asc','title'].includes(sort);
    if(plain)rows.sort((a,b)=>a.short[lang].localeCompare(b.short[lang],lang?'zh-Hans':'en'));
    else if(modified)rows.sort((a,b)=>Date.parse(b.modified||b.date)-Date.parse(a.modified||a.date)||b.date.localeCompare(a.date));
    else rows.sort((a,b)=>sort==='asc'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
    const filters=selector('area',[['',tr('All topics','全部主题')],...Object.entries(areas).map(([id,a])=>[id,t(a[0])])],tr('Topic','主题'))+
      selector('type',[['',tr('All formats','全部类型')],...Object.keys(kinds).map(k=>[k,t(kinds[k])])],tr('Format','类型'))+
      selector('sort',[['',tr('Last modified','最新修改')],['newest',tr('Newest first','最新发布')],['asc',tr('Oldest first','最早发布')],['title',tr('Title','按标题')]],tr('Sort','排序'));
    const header=`<div class="nb-filters">${filters}</div>`;
    const reset=nav({view:'library'},tr('Clear filters','清除筛选'));
    const tags=[...new Set(notes.flatMap(n=>n.topics))].sort().map(k=>nav({...state,tag:tag===k?'':k},escape(k),'nb-tag',tag===k?'aria-current="true"':'')).join('');
    const tagView=`<details class="nb-tags"${tag?' open':''}><summary>${tr('Filter by tag','按标签筛选')}${tag?' · '+escape(tag):''}</summary><div class="nb-chiprow">${tags}</div></details>`;
    let month='',body='';
    const grouped=!area&&!plain&&rows.length>7;
    for (const n of rows){
      const now=(modified&&n.modified||n.date).slice(0,7);
      if(grouped&&month!==now)body+=`<h3 class="nb-month">${now}</h3>`;
      month=now;body+=noteRow(n,{date:!plain,modified,reviewButton:true});
    }
    const title=area?t(areas[area][0]):tr('All notes','全部笔记');
    const paths=area&&!type&&!tag?collections.filter(c=>c.area===area||(area==='languages'&&c.id==='brake-quote')):[];
    const links=area&&!type&&!tag?data.quick[area]:null;
    const shortcuts=links?.length?`<div class="nb-quick"><span>${tr('Quick links','常用入口')}</span>${links.map(([id,h,...labels])=>noteLink(byId.get(id),h,t(labels))).join('')}</div>`:'';
    return header+tagView+heading(title+' <span class="nb-metric">'+count(rows.length)+'</span>',(area||type||tag)?reset:'')+
      shortcuts+
      (body||empty(tr('No notes match these filters.','没有符合条件的笔记。'),reset))+
      (paths.length?heading(tr('Related collections','相关专题'),'','nb-spaced')+cards(paths):'');
  }
  function empty(message,action=''){
    return `<div class="nb-empty"><p>${message}</p>${action}</div>`;
  }
  function mine(){
    const slots={saved:tr('Saved','收藏'),review:tr('Review later','待复习'),recent:tr('History','最近阅读')};
    const active=state.shelf||'saved';
    const rows=shelf(active);
    const controls=Object.entries(slots).map(([id,name])=>nav({view:'mine',shelf:id},name+' '+shelf(id).length,'',id===active?'aria-current="page"':'')).join('');
    const guide={
      saved:tr('Star a note or section to find it here.','点笔记或章节旁的星标，就能在这里找到它。'),
      review:tr('Use the clock in the library to set aside a note or section for review.','在文库点时钟图标，标记需要复习的笔记或章节。'),
      recent:tr('Your most recently opened notes will appear here.','读过的笔记会在这里显示，并记住上次读到的章节。')
    };
    const content=rows.map(r=>openEntry(r.id,r.h,{review:true})).join('')||empty(guide[active],nav({view:'library'},tr('Browse the library','浏览全部笔记')+' →'));
    const course=courseProgress();
    return (course?heading(tr('Course progress','课程进度'))+course:'')+
      `<nav class="nb-shelf" aria-label="${tr('My notes','我的笔记')}">${controls}</nav>${content}
      <div class="nb-personal"><span>${tr('Saved in this browser only.','记录仅保存在当前浏览器。')}</span>
      ${active==='recent'&&rows.length?`<button data-clear-history>${tr('Clear history','清空阅读记录')}</button>`:''}</div>`;
  }
  const searchable=notes.map(n=>({
    n, title:searchKey([n.id,...n.short,...n.title].join(' ')),
    meta:searchKey([n.keywords,...n.topics,...n.desc,...kinds[n.kind],...n.areas.flatMap(a=>areas[a][0])].join(' ')),
    sections:n.sections.map(s=>({s,title:searchKey(s.t.join(' ')),alias:searchKey(s.k+' '+s.h[0])}))
  }));
  function results(){
    const q=state.q.trim(),terms=q.split(/\s+/).map(searchKey).filter(Boolean), norm=searchKey(q);
    const hits=[];
    if(terms.length)for(const {n,title,meta,sections} of searchable){
      const allInTitle=terms.every(w=>title.includes(w));
      if(allInTitle || terms.every(w=>title.includes(w)||meta.includes(w)))
        hits.push({n,score:allInTitle?0:4});
      for (const {s,title:heading,alias} of sections){
        const match=w=>heading.includes(w)||alias.includes(w);
        if(!terms.some(match)||!terms.every(w=>match(w)||title.includes(w)))continue;
        const score=s.t.some(v=>searchKey(v)===norm)?-1:heading.includes(norm)?1:alias.includes(norm)?2:3;
        hits.push({n,h:s.h[0],score});
      }
    }
    hits.sort((a,b)=>a.score-b.score);
    const rows=hits.map(r=>r.h?openEntry(r.n.id,r.h,{review:true}):noteRow(r.n,{reviewButton:true})).join('');
    const samples=['PR-AUC',tr('Brake quote','刹车报价'),tr('Backfill','回填'),'Tailscale'].map(q=>nav({q},escape(q))).join(' ');
    return heading(tr('Search results','搜索结果')+` <span class="nb-metric">${hits.length}</span>`,`<button data-exit>${tr('Clear search','清空搜索')}</button>`)+
      (rows||empty(tr('No matches. Try a shorter term in either language.','没找到匹配内容，可以换个更短的中英文关键词。'),`<div class="nb-samples">${samples}</div>`));
  }
  function renderPage(){
    refresh();
    const countTotal=notes.length;
    const totalSections=notes.reduce((a,n)=>a+n.sections.length,0);
    get('#notes-name').innerHTML='Notes'+`<span>${count(countTotal)} · ${totalSections}${tr(' sections',' 个章节与工具')}</span>`;
    const hasQuery=Boolean(state.q?.trim());
    get('.nb-clear').hidden=!input.value;
    get('.nb-find kbd').hidden=Boolean(input.value);
    const links=[['',tr('Overview','概览')],['collections',tr('Collections','专题')],['library',tr('Library','文库')],['mine',tr('My Notes','我的笔记')]];
    tabs.innerHTML=links.map(([v,name])=>nav({view:v},name,'',!hasQuery&&state.view===v?'aria-current="page"':'')).join('');
    page.innerHTML=hasQuery?results():state.view==='library'?library():state.view==='collections'?collection():state.view==='mine'?mine():overview();
    if(hasQuery)get('.nb-label')?.setAttribute('role','status');
  }
  function render(){
    parse();app.lang=lang?'zh-CN':'en';
    input.placeholder=tr('Find notes or sections','搜索笔记、章节或工具');
    input.setAttribute('aria-label',tr('Search notes, sections and tools','搜索笔记、章节或工具'));
    get('.nb-clear').setAttribute('aria-label',tr('Clear search','清除关键词'));
    input.value=state.q||'';
    get('.slot.intro').textContent=tr('Study notes, guides and exercises.','学习笔记、实用指南与交互练习。');
    app.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.language===lang)));
    renderPage();
  }
  function toggleMark(b){
    const {id,h,mark}=b.dataset;
    const rows=shelf(mark),i=rows.findIndex(x=>x.id===id&&x.h===h);
    const added=i===-1;
    if(added)rows.unshift({id,h,lang,at:Date.now()});else rows.splice(i,1);
    if(!write(mark,JSON.stringify(rows)))return;
    const msg=mark==='review'?(added?tr('Added to review','已加入待复习'):tr('Marked as reviewed','已完成复习')):(added?tr('Bookmark added','已收藏'):tr('Bookmark removed','已取消收藏'));
    toast(msg);refresh();
    if(state.view==='mine'&&!state.q){
      renderPage();return;
    }
    app.querySelectorAll('[data-mark]').forEach(btn=>{
      if(btn.dataset.id!==id||btn.dataset.h!==h||btn.dataset.mark!==mark)return;
      const restoreFocus=btn===document.activeElement;
      const box=document.createElement('div');box.innerHTML=action(id,h,mark);
      const fresh=box.firstElementChild;
      btn.replaceWith(fresh);if(restoreFocus)fresh.focus({preventScroll:true});
    });
  }
  function exitSearch(){
    navigate(localPath({...state,q:''}),true);input.focus({preventScroll:true});
  }
  function startSearch(){
    const q=input.value;
    const u=localPath({...state,q});
    history[state.q?'replaceState':'pushState']({},'',u);
    parse();renderPage();window.scrollTo(0,0);
  }
  let lastSearch='';
  input.addEventListener('input',e=>{if(!e.isComposing){lastSearch=input.value;startSearch()}});
  input.addEventListener('compositionend',()=>{if(lastSearch!==input.value)startSearch()});
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&state.q)page.querySelector('.nb-title')?.click();
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
    if(e.key==='/'&&!['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)){
      e.preventDefault();input.focus();input.select();
    }
    if(e.key==='Escape'&&input.value){e.preventDefault();exitSearch()}
  });
  function toggleDetails(b){
    const d=b.dataset,id=d.expand||d.outline,n=byId.get(id);
    const opening=b.getAttribute('aria-expanded')!=='true';
    const box=document.getElementById((d.expand?'more-':'outline-')+id);
    if(opening&&!box.children.length){
      box.innerHTML=d.expand?details(n):n.sections.map(s=>openEntry(n.id,s.h[0],{review:true})).join('');
      if(d.outline)box.querySelectorAll('.nb-parent').forEach(x=>x.remove());
    }
    box.hidden=!opening;b.setAttribute('aria-expanded',String(opening));
  }
  // Keep the open outlines with the originating list, even after visiting a
  // translation or following related articles. No new parameters in public URLs.
  function captureList(){
    const opened=attr=>[...page.querySelectorAll('[data-'+attr+'][aria-expanded="true"]')].map(b=>b.dataset[attr]);
    return {url:location.pathname+location.search+location.hash,expand:opened('expand'),outline:opened('outline'),
      tags:page.querySelector('.nb-tags')?.open,y:window.scrollY};
  }
  function restoreList(place){
    if(place?.url!==location.pathname+location.search+location.hash)return;
    for(const attr of ['expand','outline']){
      page.querySelectorAll('[data-'+attr+']').forEach(b=>{
        if(place[attr]?.includes(b.dataset[attr])&&b.getAttribute('aria-expanded')==='false')toggleDetails(b);
      });
    }
    if(place.tags&&page.querySelector('.nb-tags'))page.querySelector('.nb-tags').open=true;
    window.scrollTo({top:place.y||0,behavior:'instant'});
  }
  function loadDirectory(){
    render();original.hidden=true;app.hidden=false;
    try{
      const place=JSON.parse(sessionStorage.getItem(key('place')));
      sessionStorage.removeItem(key('place'));
      restoreList(place);
    }catch{}
  }
  app.addEventListener('click',e=>{
    if(e.target.closest('a.nb-title,a.nb-other')){
      try{sessionStorage.setItem(key('place'),JSON.stringify(captureList()))}catch{}
    }
    const a=e.target.closest('a[data-nav]');
    if(a&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.button===0){
      e.preventDefault();navigate(a.href);return;
    }
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.language!=null){
      state.lang=+d.language?'zh':'en';
      navigate(localPath({...state}),true,false);
    }else if(d.mark)toggleMark(b);
    else if(d.expand||d.outline)toggleDetails(b);
    else if(d.clearHistory!=null){
      if(confirm(tr('Clear reading history on this device? Bookmarks and course progress will remain.','清空此浏览器的阅读记录？收藏和学习打卡会保留。'))){
        write('recent','[]');renderPage();
      }
    }else if(b.classList.contains('nb-clear')||d.exit!=null)exitSearch();
  });
  app.addEventListener('change',e=>{
    const k=e.target.dataset.filter;if(!k)return;
    navigate(localPath({...state,[k]:e.target.value}),false,false);
    app.querySelector('[data-filter="'+k+'"]')?.focus({preventScroll:true});
  });
  window.addEventListener('popstate',render);
  window.addEventListener('pageshow',e=>{if(e.persisted)loadDirectory()});
  window.addEventListener('storage',e=>{
    if(!e.key||e.key.startsWith('cc.')){
      const place=captureList();renderPage();restoreList(place);
    }
  });
  loadDirectory();
})();
