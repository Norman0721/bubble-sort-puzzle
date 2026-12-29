/* Reader state belongs to a history entry, never to a copied URL.
   A single-use, same-tab handoff connects separately served HTML documents. */
(()=>{
 'use strict'
 const $=id=>document.getElementById(id)
 const home=window.folioHome,header=$('yx-head'),fold=header?.querySelector('.yx-fold')
 const bar=document.querySelector('.backline')
 const back=document.querySelector('[data-return]')
 const project=document.body.dataset.shortName
 const dir=header?.querySelector('[data-directory]')
 const overview=header?.querySelector('.yx-overview')
 const headings=Array.from(document.querySelectorAll('[data-chapter-link]'),link=>({link,section:$(link.hash.slice(1))}))
 const meter=header?.querySelector('.yx-track i')
 const root=new URL(home?'./':'../',location.href)
 const namespace='yx:reading:'+root.pathname+':'
 const indexOfPage=()=>window.navigation?.currentEntry?.key||''
 const newId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
 const loaded=performance.getEntriesByType('navigation')[0]?.type
 const sameTab=e=>!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey
 const overlay=hash=>/^#(?:open\/|play(?:$|\/))/.test(hash)
 const normalHash=h=>!h||['#home','#overview','#all','#top'].includes(h)?'':h
 const landing=hash=>['','#about','#experience','#works'].includes(hash)
 const safeURL=url=>{
  try{
   const u=new URL(url,location.href)
   return u.origin===root.origin&&u.protocol===root.protocol&&u.pathname.startsWith(root.pathname)&&
    /^(?:(?:color-jump|bus|bubble|elevators|broforce)\/)?(?:index\.html)?$/.test(u.pathname.slice(root.pathname.length))
  }catch{return false}
 }
 function get(key){
  try{return JSON.parse(sessionStorage.getItem(namespace+key))}catch{return null}
 }
 function set(key,data){
  try{
   if(data===null)sessionStorage.removeItem(namespace+key)
   else sessionStorage.setItem(namespace+key,JSON.stringify(data))
  }catch{}
 }
 function fresh(hash,parent=null){
  const id=newId()
  return {id,visit:id,base:overlay(hash)?'':normalHash(hash),parent,steps:parent?1:0}
 }
 function arrive(){
  const sent=get('next')
  set('next',null)
  if(history.state?.reader)return history.state.reader
  const params=new URL(location.href).searchParams
  const valid=sent&&sent.url===location.href&&safeURL(sent.source.href)&&Date.now()-sent.time<60000&&
    !['back_forward','reload'].includes(loaded)
  if(valid)return fresh(location.hash,sent.source)
  if(!home&&project==='巴士'&&params.get('from')==='experience'){
   return fresh(location.hash,{label:'返回实习与外包',href:new URL('index.html#experience',root).href,legacy:true})
  }
  return fresh(location.hash)
 }
 function replace(state,url){
  try{history.replaceState(state,'',url||location.href);return true}catch{return false}
 }
 function push(state,url){
  try{history.pushState(state,'',url);return true}catch{location.assign(url);return false}
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual'
 let reader=arrive(),departing=false
 const clean=new URL(location.href)
 if(clean.searchParams.has('notes')||clean.searchParams.get('from')==='experience'){
  clean.searchParams.delete('from')
  clean.searchParams.delete('notes')
 }
 replace({...history.state,reader},clean.href)
 let caseVisit='',timer=0,pending=0,routeCount=0,manual=0
 function saveCase(){
  if(!window.folioCase)return
  set('case:'+reader.visit,window.folioCase.read())
 }
 function restoreCase(){
  if(!window.folioCase||caseVisit===reader.visit)return
  caseVisit=reader.visit
  const saved=get('case:'+reader.visit)||reader.position?.case
  if(saved)window.folioCase.restore(saved)
 }
 function position(ref){
  const focus=ref?.id?ref:null
  const section=Array.from(document.querySelectorAll('main details')).map(el=>el.open)
  const p={y:Math.max(0,scrollY),width:innerWidth,section}
  if(focus&&focus.getClientRects().length&&!focus.closest('.yx-head,.backline')){
   p.focus=focus.id
   p.offset=focus.getBoundingClientRect().top
  }
  return p
 }
 function save(ref,leaving=false){
  clearTimeout(timer)
  if(departing||overlay(location.hash)||history.state?.reader?.id!==reader.id)return
  const p=position(ref)
  if(!p.focus&&!leaving){
   const old=get('pos:'+reader.id)
   if(old?.focus&&Math.abs(old.y-p.y)<2){p.focus=old.focus;p.offset=old.offset}
  }
  set('pos:'+reader.id,p)
  saveCase()
  if(leaving){
   reader={...reader,position:{...p,case:window.folioCase?.read()}}
   replace({...history.state,reader})
  }
 }
 function later(){
  clearTimeout(timer)
  if(!overlay(location.hash))timer=setTimeout(()=>save(),170)
 }
 function sectionName(){return home?.forHash(reader.base)}
 function source(a){
  const view=sectionName(),via=a.dataset.via||(a.closest('.yx-end')?'end':undefined)
  const name=project==='Color Jump'?' Color Jump ':project
  let label
  if(home)label='返回'+home.sections[view]
  else if(via==='case')label=a.dataset.backLabel
  else if(via==='roles')label='返回'+name+'项目分工'
  else if(via==='experience')label='返回巴士项目'
  else label='返回'+name+(via==='end'?'页尾':'项目')
  const anchor=a.id&&!a.closest('.yx-head,.fx-top,.backline')?a.id:''
  const href=new URL(location.href)
  if(anchor){
   if(!home)href.hash=anchor
   else if(view==='index'&&a.closest('.project-row'))href.hash=a.closest('.project-row').id
   else if(view==='home'||home.forHash('#'+anchor)===view)href.hash=anchor
  }
  return {label,via,href:href.href,entry:indexOfPage(),view,from:reader.id}
 }
 function paintLinks(){
  const parent=reader.parent
  if(parent&&safeURL(parent.href)){
   back.href=parent.href
   back.textContent=(home?'← ':'')+parent.label
   back.dataset.hasSource='true'
   back.title=parent.via==='end'?'回到原项目页尾的入口':parent.label
  }else{
   back.href=home?'#home':'#overview'
   back.textContent=home?'← 返回首页':'项目概览'
   back.removeAttribute('data-has-source')
   back.removeAttribute('title')
  }
  if(dir)dir.hidden=parent?.view==='index'
  if(bar)bar.classList.toggle('from-project',!!parent&&!parent.view)
 }
 function goBack(){
  const p=reader.parent
  if(!p||!safeURL(p.href))return false
  if(p.legacy){location.assign(p.href);return true}
  // Prefer the exact source entry, even after chapter jumps or nested readers.
  if(p.entry&&window.navigation?.traverseTo){
   const entry=navigation.entries().find(e=>e.key===p.entry)
   if(entry&&entry.index<navigation.currentEntry.index){
    navigation.traverseTo(p.entry).finished.catch(()=>{})
    return true
   }
  }
  if(reader.steps>0&&history.length>reader.steps){
   history.go(-reader.steps)
   return true
  }
  location.assign(p.href)
  return true
 }


 function closeSections(focus=false){
  if(fold?.getAttribute('aria-expanded')==='true'){
   fold.setAttribute('aria-expanded','false')
   if(focus)fold.focus({preventScroll:true})
  }
 }
 const measure=()=>{
  if(header)document.body.style.setProperty('--head-height',header.offsetHeight+'px')
 }
 function highlight(){
  pending=0
  if(bar&&!bar.hidden)bar.classList.toggle('pinned',bar.getBoundingClientRect().top<=.5&&scrollY>0)
  if(!header)return
  const raised=header.getBoundingClientRect().top<=.5&&scrollY>0
  header.classList.toggle('stuck',raised)
  const h=header.offsetHeight
  const ratio=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
  meter.style.transform='scaleX('+ratio+')'
  let active=overview
  for(const {link,section} of headings){
   if(section.getBoundingClientRect().top<=h+Math.min(115,innerHeight*.19))active=link
  }
  if(ratio>.996)active=headings.at(-1).link
  for(const a of [overview,...headings.map(o=>o.link)]){
   if(a===active){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}
   else a.removeAttribute('aria-current')
  }
 }
 function scrollSpy(){if(!pending)pending=requestAnimationFrame(highlight)}
 function focusAt(el){
  if(!el||!el.getClientRects().length)return
  if(!el.matches('a,button,select,input,summary,[tabindex]'))el.setAttribute('tabindex','-1')
  el.focus({preventScroll:true})
 }
 const scrollToY=y=>window.scrollTo({top:Math.max(0,y),left:0,behavior:'instant'})
 function align(hash,moveFocus){
  const node=$(hash.slice(1))
  if(landing(hash)||!node){
   scrollToY(0)
   if(moveFocus)focusAt(home?(!hash?$('home-mark'):document.querySelector('.fx-site section:not([hidden]) h1')):header.querySelector('.yx-book'))
   return
  }
  const offset=(header?.offsetHeight||(!bar?.hidden?bar.offsetHeight:0))+15
  const ref=node.matches('.part,.chapter')?node.querySelector('.rule,.heading')||node:node
  let y=ref.getBoundingClientRect().top+scrollY-offset
  if(node.matches('.project-row,.role-line'))y-=Math.min(135,innerHeight*.16)
  if(node.matches('.bn-section,.bn-decision,.bn-lab,.case-three'))y+=Math.max(0,parseFloat(getComputedStyle(node).paddingTop)-9)
  scrollToY(y)
  if(moveFocus)focusAt(node.matches('.project-row')?node.querySelector('.row-main'):node)
 }
 function recover(p,moveFocus){
  const el=p.focus&&$(p.focus)
  let y=p.y
  if(el&&el.getClientRects().length&&Number.isFinite(p.offset)){
   const dest=innerWidth===p.width?p.offset:Math.min(innerHeight*.33,Math.max(110,p.offset))
   y=scrollY+el.getBoundingClientRect().top-dest
  }
  scrollToY(y)
  if(moveFocus&&el)focusAt(el)
 }
 function present({restore=false,focus=false,initial=false}={}){
  const key=++routeCount,clicks=manual
  closeSections()
  if(home)home.show(reader.base)
  paintLinks()
  measure()
  restoreCase()
  const saved=restore&&((initial&&loaded==='back_forward'&&reader.position?.focus&&reader.position)||get('pos:'+reader.id)||reader.position)
  if(saved?.section&&!home)document.querySelectorAll('main details').forEach((d,i)=>{
   if(typeof saved.section[i]==='boolean')d.open=saved.section[i]
  })
  const place=move=>{
   if(key!==routeCount||manual!==clicks)return
   if(saved)recover(saved,move)
   else align(reader.base,move)
   highlight()
  }
  place(focus&&!overlay(location.hash))
  // The browser may run automatic fragment targeting after deferred scripts.
  if(initial||restore){
   requestAnimationFrame(()=>{place(false);requestAnimationFrame(()=>place(false))})
   if(document.readyState!=='complete')window.addEventListener('load',()=>place(false),{once:true})
  }
 }
 function go(hash,a=null){
  hash=normalHash(hash)
  const before=sectionName(),next=home?.forHash(hash)
  closeSections()
  if(hash===reader.base&&hash===location.hash){
   document.dispatchEvent(new CustomEvent('portfolio:chapter',{detail:hash||'#overview'}))
   align(hash,true)
   return
  }
  save(a,true)
  const nextReader=home&&before!==next
    ?fresh(hash,next==='home'?null:source(a))
    :{...reader,base:hash,id:newId(),position:null,steps:reader.steps+1}
  if(!push({reader:nextReader},location.href.split('#')[0]+hash))return
  reader=nextReader
  document.dispatchEvent(new CustomEvent('portfolio:chapter',{detail:hash||'#overview'}))
  present({focus:true})
 }
 function follow(e){
  if(!sameTab(e))return
  const a=e.target.closest('a[href]')
  if(!a||a.target||a.hasAttribute('download')||a.matches('[data-game],[data-work]')||!a.closest('main')||!safeURL(a.href))return
  if(a.matches('[data-return]')&&reader.parent){
   e.preventDefault();goBack();return
  }
  const u=new URL(a.href)
  if(u.pathname===location.pathname&&!a.matches('[data-home]')){
   if(overlay(u.hash))return
   e.preventDefault()
   go(u.hash,a)
   return
  }
  save(a,true)
  departing=true
  if(a.matches('[data-home]')){
   set('next',null)
   return
  }
  set('next',{url:u.href,time:Date.now(),source:source(a)})
 }
 // Overlay steps leave the underlying entry intact. The player handles frame visibility.
 function launch(hash,trigger){
  if(!overlay(location.hash))save(trigger,true)
  return push({reader,fromFolio:true,sourceSection:sectionName()},hash)
 }
 function sync(){
  if(overlay(location.hash))return
  let next=history.state?.reader
  if(!next||normalHash(location.hash)!==next.base){
   next=fresh(location.hash)
   replace({reader:next})
  }
  reader=next
  present({restore:true,focus:true})
 }
 document.addEventListener('click',follow)
 if(fold){
  fold.addEventListener('click',()=>fold.setAttribute('aria-expanded',String(fold.getAttribute('aria-expanded')!=='true')))
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&fold.getAttribute('aria-expanded')==='true'){closeSections(true);e.preventDefault()}
   if(e.key==='ArrowDown'&&e.target===fold){
    e.preventDefault();fold.setAttribute('aria-expanded','true');overview.focus({preventScroll:true})
   }
  })
  document.addEventListener('click',e=>{if(!e.target.closest('.yx-fold,.yx-sections'))closeSections()})
  document.addEventListener('focusin',e=>{if(!e.target.closest('.yx-fold,.yx-sections'))closeSections()})
  if(window.ResizeObserver)new ResizeObserver(()=>{measure();scrollSpy()}).observe(header)
 }
 addEventListener('scroll',()=>{scrollSpy();later()},{passive:true})
 addEventListener('resize',()=>{measure();scrollSpy();if(fold&&!fold.offsetWidth)closeSections()},{passive:true})
 for(const ev of ['pointerdown','wheel','keydown','touchstart']){
  addEventListener(ev,()=>{manual++},{capture:true,passive:true})
 }
 document.addEventListener('click',later)
 document.addEventListener('change',later)
 document.addEventListener('toggle',later,true)
 addEventListener('pagehide',()=>{save();closeSections();clearTimeout(timer)})
 addEventListener('pageshow',e=>{departing=false;if(e.persisted)sync()})
 addEventListener('popstate',sync)
 addEventListener('hashchange',()=>{if(!overlay(location.hash)&&normalHash(location.hash)!==reader.base)sync()})
 window.folioJourney={go,launch,source:()=>reader.base}
 present({restore:true,initial:true,focus:loaded==='back_forward'})
})()
