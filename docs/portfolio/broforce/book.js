(()=>{
 const $=s=>document.querySelector(s),id=n=>document.getElementById(n)
 function bind(parent,n,callback){
   const group=id(parent),buttons=Array.from(group.querySelectorAll('button'))
   const select=i=>{buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));callback(i)}
   buttons.forEach((b,i)=>b.onclick=()=>select(i));select(n)
   folioChoices.register(parent,()=>buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'),i=>{if(buttons[i])select(i)})
 }
 const paths=[
  ['楼板完好，翻上去的瞬间最危险','沿左墙抢上屋顶，越过红桶直奔出口。机枪还未开火时，这条近路才有优势。','黄线 · 翻越射界'],
  ['把高处的威胁拉到同一层','削掉机枪兵脚下的支撑就能平射。落点离俘虏太近时，反而堵住救援入口。','虚线框 · 支撑消失'],
  ['火力消失，起跳处也可能塌下去','借红桶同时清除上层威胁。平台缩短之后，原来能跳过去的缺口可能需要绕行。','虚线框 · 受损平台'],
  ['绕过正面火力，先多拿一次机会','横向掘进到俘虏下方，打开竖井。接触救出后换了角色，出洞的方案也要重看。','黄线 · 绕向下层']
 ]
 let line=2,before=false
 function render(){
   id('route').dataset.line=before?'start':line
   id('map-label').textContent=before?'行动前 · 初始地形':paths[line][2]
   id('before').setAttribute('aria-pressed',String(before))
   $('#before span').textContent=before?'返回推演':'对照原地形'
   $('#move-note b').textContent=paths[line][0]
   $('#move-note p').textContent=paths[line][1]
   id('mapviz').setAttribute('aria-label',before?'行动前，楼顶有红桶和机枪兵。':paths[line][0])
 }
 id('before').onclick=()=>{before=!before;render()}
 bind('route-choices',line,i=>{line=i;before=false;render()})
 let ceiling=true,way=1
 const choices=[
  ['Rambro · 助跑起跳','起跳台足够长，能用助跑积累的速度越过缺口。','上方空了，起跳台长度没变，助跑方案仍可尝试。'],
  ['Indiana Brones · 长鞭摆荡','鞭子挂住上沿，越过沟底后再松手。','原来的抓点消失，长鞭无法再借这块顶板摆过去。'],
  ['The Brodator · 插矛借力','长矛插在对侧墙上，落到矛柄后再跳上平台。','对侧墙仍能承矛。只移除上沿，这条路还有落脚点。']
 ]
 function across(){
   id('gap').dataset.way=way
   id('gap').classList.toggle('gone',!ceiling)
   $('#roof span').textContent=ceiling?'移除上沿':'恢复上沿'
   id('roof').setAttribute('aria-pressed',String(!ceiling))
   $('#gap-note b').textContent=choices[way][0]
   $('#gap-note p').textContent=choices[way][ceiling?1:2]
   id('gapviz').setAttribute('aria-label',choices[way][0]+'，'+choices[way][ceiling?1:2])
 }
 id('roof').onclick=()=>{ceiling=!ceiling;across()}
 bind('movement',1,i=>{way=i;across()})
 bind('aim',0,i=>{
  id('shot').dataset.i=i
  id('aim-note').textContent=['先引爆红桶，假定爆炸恰好削短了起跳台。清场成功了，助跑过沟的路线却断了。','同样先清场，只避开红桶。若保住起跳台就能通过，下一步该复查清场手段，暂时保留救援顺序。'][i]
 })
 const chance=id('chance')
 function math(){
   const d=chance.valueAsNumber,p=.98*(60+.4*d),relative=p-75
   for(const a of document.querySelectorAll('a[data-work=score]'))a.href='study.html?retry='+d+'#lab'
   id('percent').value=d+'%'
   id('bar').style.setProperty('--n',p+'%')
   id('result').textContent=p.toFixed(1)+'%'
   id('difference').textContent=relative===0?'两条路线持平。':'绕路救人的通过率'+(relative>0?'高':'低')+' '+Math.abs(relative).toFixed(1)+' 个百分点。'
   id('formula').textContent='98% × (60% + 40% × '+d+'%) ≈ '+p.toFixed(1)+'%'
 }
 for(const b of document.querySelectorAll('[data-rate]'))b.onclick=()=>{chance.value=b.dataset.rate;math()}
 chance.oninput=math;math()
 window.folioCase={
  read:()=>({before,ceiling,chance:chance.valueAsNumber,groups:folioChoices.read()}),
  restore(s){
   folioChoices.restore(s.groups)
   before=s.before===true;ceiling=s.ceiling!==false
   if(Number.isFinite(s.chance))chance.value=s.chance
   render();across();math()
  }
 }
})()
