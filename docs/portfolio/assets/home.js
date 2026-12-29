/* 首页、项目目录、实习与外包、个人简介共用同一个静态入口。 */
(()=>{
 'use strict'
 const site=document.querySelector('.fx-site')
 const one=sel=>site.querySelector(sel),many=sel=>Array.from(site.querySelectorAll(sel))
 const title=document.title
 const sections={home:'首页',index:'项目目录',experience:'实习与外包',about:'个人简介'}
 const forHash=hash=>{
   if(/^#works(?:$|-)/.test(hash))return 'index'
   if(/^#(?:experience|internship|outsourcing|teaching-note|review-note)(?:$|-)/.test(hash))return 'experience'
   if(/^#(?:about|role|responsibilities|ai-scope)(?:$|-)/.test(hash))return 'about'
   return 'home'
 }
 function show(hash){
  const name=forHash(hash)
  site.dataset.page=name
  for(const [selector,visible] of [
   ['.fx-main,.fx-exp,[data-home-only]',name==='home'],
   ['.fx-works',['home','index'].includes(name)],
   ['.catalog-color-jump,.catalog-bus,[data-index-only]',name==='index'],
   ['.fx-experience',name==='experience'],
   ['.fx-about,[data-about-only]',name==='about'],
   ['[data-unless-about]',name!=='about'],
   ['.backline',name!=='home']
  ])for(const el of many(selector))el.hidden=!visible
  for(const el of many('[data-page-link]')){
   if(name===el.dataset.pageLink)el.setAttribute('aria-current','page')
   else el.removeAttribute('aria-current')
  }
  document.title=name==='home'?title:sections[name]+' · '+title
  closeMenu()
 }
 let opened
 function closeMenu(focus=false){
  if(!opened)return
  const toggle=opened
  toggle.setAttribute('aria-expanded','false')
  document.getElementById(toggle.getAttribute('aria-controls')).hidden=true
  opened=null
  if(focus)toggle.focus({preventScroll:true})
 }
 function toggleMenu(button,arrow){
  const wasOpen=opened===button
  closeMenu()
  if(wasOpen&&!arrow)return
  const menu=document.getElementById(button.getAttribute('aria-controls'))
  menu.hidden=false
  const panel=button.parentElement
  const rect=button.getBoundingClientRect()
  panel.classList.toggle('above',rect.bottom+menu.offsetHeight+12>innerHeight&&rect.top>menu.offsetHeight+12)
  button.setAttribute('aria-expanded','true')
  opened=button
  if(arrow)menu.querySelector('a').focus()
  else if(getComputedStyle(menu).position==='static'&&menu.getBoundingClientRect().bottom>innerHeight-10){
   menu.scrollIntoView({block:'nearest',behavior:'instant'})
  }
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('button.q-button')
  if(button){toggleMenu(button,e.detail===0&&button!==opened);return}
  if(e.target.closest('.q-option'))return // launcher restores focus to the folded trigger
  closeMenu()
 })
 document.addEventListener('portfolio:launch',()=>closeMenu(true))
 document.addEventListener('keydown',e=>{
  const button=e.target.closest?.('button.q-button')
  if(button&&e.key==='ArrowDown'){e.preventDefault();toggleMenu(button,true);return}
  if(!opened)return
  if(e.key==='Escape'){e.preventDefault();closeMenu(true)}
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&e.target.closest('.q-choices')){
   e.preventDefault()
   const items=[...opened.parentElement.querySelectorAll('.q-option')]
   const n=items.indexOf(e.target)
   items[e.key==='Home'?0:e.key==='End'?items.length-1:(n+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
  }
 })
 document.addEventListener('focusin',e=>{if(opened&&!opened.parentElement.contains(e.target))closeMenu()})
 window.addEventListener('pagehide',()=>closeMenu())
 window.folioHome={show,forHash,sections}
 show(history.state?.reader?.base||location.hash)
})()
