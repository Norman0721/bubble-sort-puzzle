(()=>{
 'use strict'
 const $=id=>document.getElementById(id)
 const home=!!$('paper-folio'),puzzle=!!$('bpfolio'),player=$('player'),holder=$('game-container')
 const back=$('exit'),title=$('game-heading'),loading=holder.querySelector('.loading-game')
 const expand=$('expand'),separate=$('separate'),fallback=$('fallback')
 const capable=typeof HTMLDialogElement!=="undefined"&&typeof player.showModal==='function'
 const bubble=puzzle?'':'bubble/'
 const keyForGame=puzzle?'game':'bubble'
 const catalog={
  bubble:['Bubble Puzzle','bubble/play.html','V1.20'],
  editor:['Bubble Puzzle','bubble/editor.html#/editor.html','独立编辑器 V1.10'],
  replay:['Bubble Puzzle','bubble/compare.html#12','50 关推演'],
  study:['《武装原型》','broforce/study.html','系统拆解'],
  tickets:['终点开牌','elevators/tickets.html',''],
  terminal:['方块航站楼','elevators/terminal.html',''],
  neighbors:['同楼搭子','elevators/neighbors.html','']
 }
 const kind=$('casebook')?.dataset.project
 const guides={
   study:['《武装原型》','study.html','系统拆解'],
   score:['《武装原型》','study.html#lab','救援收益试算'],
   sources:['《武装原型》','study.html#p58','资料索引'],
   roster:['《武装原型》','study.html#characters','角色对照']
 }
 const liftGames=Object.fromEntries(['tickets','neighbors','terminal'].map(k=>[k,[catalog[k][0],k+'.html','完整试玩']]))
 const work={
  game:['Bubble Puzzle','play.html','V1.20'],
  tools:['Bubble Puzzle','editor.html#/editor.html','独立编辑器 V1.10'],
  lab:['Bubble Puzzle','compare.html#12','50 关推演'],
  notes:['Bubble Puzzle','levels.html','逐关配置与验证']
 }
 let origin=null,clearLoad=0
 const views=[]
 const active=()=>views[views.length-1]
 const chapter=()=>document.querySelector('.fx-site')?.dataset.page||'home'
 const showSrc=src=>{fallback.href=separate.href=src}
 const isLevel=n=>Number.isInteger(n)&&n>=1&&n<=50
 const historyLabel=hash=>hash?.startsWith('#open/notes')?'返回逐关资料':'返回逐发推演'
 function selectAddress(view,hash,src){
  view.currentSrc=src
  showSrc(src)
  if(view.hash===hash||view.hash!==location.hash)return
  // A changed selection updates this entry. Back still closes one layer.
  try{history.replaceState(history.state,'',hash);view.hash=hash}catch{}
 }
 function practice(item,n){
  if(!n)return item
  item.src+='?practice='+n;item.version='V1.20 · 自由练习';item.level=n
  return item
 }
 function destination(hash){
  if(!puzzle&&!kind){
   const found=/^#play(?:\/([1-9][0-9]?))?$/.exec(hash)
   if(found&&Number(found[1]||0)<=50){
    const level=found[1],base=home?'color-jump/play.html':'play.html'
    return {id:'jump',name:'Color Jump',src:base+(level?'?level='+level:''),version:'V6.1',level}
   }
  }
  const m=/^#open\/([a-z]+)(?:\/([1-9][0-9]?))?$/.exec(hash)
  if(!m||(!puzzle&&!home&&!kind))return null
  if(kind){
   const items=kind==='broforce'?guides:liftGames,id=m[1],n=Number(m[2]||0)
   if(!Object.hasOwn(items,id)||n>60||n&&id!=='study')return null
   let [name,src,version]=items[id]
   if(id==='score')src='study.html?retry='+$('chance').value+'#lab'
   if(n)src+='#p'+String(n).padStart(2,'0')
   return {id,name,src,version}
  }
  const entries=home?catalog:work,id=m[1],n=Number(m[2]||0)
  if(!Object.hasOwn(entries,id))return null
  let [name,src,version]=entries[id]
  if(home&&id==='study'&&n&&n<=60)return {id,name,src:src+'#p'+String(n).padStart(2,'0'),version}
  if(n&&!isLevel(n))return null
  if(id===keyForGame)return practice({id,name,src,version},n)
  if(n&&!['lab','notes','replay'].includes(id))return null
  if(n)src=bubble+(id==='notes'?'levels':'compare')+'.html#'+n
  return {id,name,src,version,level:n||undefined}
 }
 function render(){
  clearTimeout(clearLoad)
  const top=active()
  if(!top){
   if(player.open)player.close()
   document.documentElement.classList.remove('game-on')
   if(origin?.isConnected)origin.focus({preventScroll:true})
   origin=null
   return
  }
  for(const v of views)v.frame.hidden=v!==top
  const previous=views.at(-2)
  const previousHash=previous?.hash||history.state?.toolParent
  const label=previousHash?historyLabel(previousHash):home?(chapter()==='index'?'返回项目目录':'返回首页'):(history.state?.fromFolio?'返回详情页':'查看项目详情')
  const shared=!home&&!previousHash&&!history.state?.fromFolio
  player.toggleAttribute('data-shared',shared)
  if($('tool-directory'))$('tool-directory').hidden=!shared
  back.lastChild.textContent=label
  back.setAttribute('aria-label',label)
  title.querySelector('b').textContent=top.name
  title.querySelector('span').textContent=top.version+(top.level?' · 第 '+top.level+' 关':'')
  showSrc(top.currentSrc||top.src)
  loading.querySelector('span').textContent='正在载入'+top.name+'…'
  expand.hidden=!document.fullscreenEnabled||typeof top.frame.requestFullscreen!=='function'
  const ready=top.frame.classList.contains('ready')
  fallback.hidden=true
  loading.hidden=ready
  if(!ready)clearLoad=setTimeout(()=>{if(active()===top)fallback.hidden=false},5000)
  if(!player.open){document.documentElement.classList.add('game-on');player.showModal()}
  if(ready)top.frame.focus({preventScroll:true})
 }
 function show(hash,trigger=null){
  const item=destination(hash)
  if(!item){
   if(!views.length)return
   while(views.length)views.pop().frame.remove()
   render()
   return
  }
  if(active()?.hash===hash)return
  const index=views.findIndex(v=>v.hash===hash)
  if(index>=0){
   while(views.length>index+1)views.pop().frame.remove()
   render()
   return
  }
  if(!capable){location.assign(item.src);return}
  const parent=active()
  const nested=parent&&(parent.id==='notes'&&item.id==='lab'||['replay','lab'].includes(parent.id)&&item.id===keyForGame)
  if(!nested){
   while(views.length)views.pop().frame.remove()
   origin=trigger?.closest('.q-panel')?.querySelector('button.q-button')||trigger
  }
  const frame=document.createElement('iframe')
  const view={...item,frame,hash}
  frame.title=item.name+(item.version?' · '+item.version:'')+(item.level?' · 第 '+item.level+' 关':'')
  frame.allow='fullscreen; autoplay'
  frame.addEventListener('load',()=>{
   frame.classList.add('ready')
   if(active()===view)render()
  },{once:true})
  document.dispatchEvent(new Event('portfolio:launch'))
  frame.src=item.src
  views.push(view)
  render()
  holder.append(frame)
 }
 function launch(hash,trigger){
  if(!destination(hash))return
  const toolParent=active()?.hash,returnKey=window.navigation?.currentEntry?.key
  const focus=trigger?.closest('.q-panel')?.querySelector('button.q-button')||trigger
  if(!window.folioJourney.launch(hash,focus))return
  try{history.replaceState({...history.state,toolParent,returnKey},'',hash)}catch{}
  show(hash,trigger)
 }
 function close(){
  if(!active())return
  if(active().hash===location.hash&&history.state?.fromFolio){
   const key=history.state.returnKey
   // A tool may have created its own nested history (for example the editor's home screen).
   if(key&&window.navigation?.traverseTo&&navigation.entries().some(entry=>entry.key===key&&entry.index<navigation.currentEntry.index)){
    navigation.traverseTo(key).finished.catch(()=>{})
   }else history.back()
   return
  }
  const prev=views.at(-2)?.hash||window.folioJourney.source()||''
  try{history.replaceState({reader:history.state?.reader},'',location.href.split('#')[0]+prev)}catch{}
  show(prev)
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-work],a[data-game]')
  if(!link||!capable||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const level=new URL(link.href).searchParams.get('level')
  const hash=link.dataset.work?'#open/'+link.dataset.work:'#play'+(level?'/'+level:'')
  const item=destination(hash)
  if(!item||new URL(item.src,location.href).href!==link.href)return
  e.preventDefault()
  launch(hash,link)
 })
 // Only accept a small set of commands from the currently displayed local tool.
 window.addEventListener('message',e=>{
  const top=active()
  if(!top||top.frame.contentWindow!==e.source)return
  if(['study','score','sources','roster'].includes(top.id)){
   if(e.origin!==location.origin&&!(location.protocol==='file:'&&e.origin==='null'))return
   if(e.data?.type==='portfolio:page'&&/^#(?:p(?:0[1-9]|[1-5][0-9]|60)|characters|bro[0-9]{1,2})$/.test(e.data.hash)){
    const page=/^#p(\d\d)$/.exec(e.data.hash)
    const hash=page?'#open/study/'+Number(page[1]):(e.data.hash==='#characters'&&!home?'#open/roster':top.hash)
    selectAddress(top,hash,top.src.split('#')[0]+e.data.hash)
   }
   return
  }
  if(!['lab','notes','replay'].includes(top.id))return
  // A local file has an opaque messaging origin. The window reference above
  // and the allowlisted review document below must both identify this tool.
  const localReview=location.protocol==='file:'&&e.origin==='null'&&
    top.frame.src===new URL(top.src,location.href).href
  if((!localReview&&e.origin!==location.origin)||!e.data||typeof e.data!=='object')return
  const {type,level}=e.data
  if(type==='portfolio:game'&&top.id!=='notes'){
   if(level===null||level===undefined||isLevel(level))launch('#open/'+keyForGame+(isLevel(level)?'/'+level:''))
   return
  }
  if(!Number.isInteger(level)||level<1||level>50)return
  if(type==='portfolio:lab'&&top.id==='notes'){launch('#open/lab/'+level);return}
  if(type==='portfolio:level'){
   top.level=level
   top.frame.title=top.name+' · '+top.version+' · 第 '+level+' 关'
   title.querySelector('span').textContent=top.version+' · 第 '+level+' 关'
   selectAddress(top,'#open/'+top.id+'/'+level,bubble+(top.id==='notes'?'levels':'compare')+'.html#'+level)
  }
 })
 back.addEventListener('click',close)
 player.addEventListener('cancel',e=>{e.preventDefault();close()})
 const match=()=>{if(!standalone())show(location.hash)}
 window.addEventListener('popstate',match)
 window.addEventListener('hashchange',match)
 expand.addEventListener('click',async()=>{
  const current=active()?.frame
  if(!current)return
  try{await current.requestFullscreen();current.focus({preventScroll:true})}catch{expand.hidden=true}
 })
 document.addEventListener('fullscreenchange',()=>{if(player.open)active()?.frame.focus({preventScroll:true})})
 // A directly shared home shortcut has no underlying catalogue or previous page.
 // Resolve to the owning detail page so both the overview and directory remain available.
 function standalone(){
  if(!home||history.state?.fromFolio)return false
  const item=destination(location.hash)
  if(item){
   const folders={jump:'color-jump',bubble:'bubble',editor:'bubble',replay:'bubble',study:'broforce'}
   const project=folders[item.id]||'elevators'
   const key=({bubble:'game',editor:'tools',replay:'lab'})[item.id]||item.id
   const hash=item.id==='jump'?location.hash:location.hash.replace('#open/'+item.id,'#open/'+key)
   location.replace(project+'/index.html'+hash);return true
  }
 }
 match()
})()
