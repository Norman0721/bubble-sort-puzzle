/* Helpers shared by the two casebooks. Do not simulate clicks when restoring choices. */
(()=>{
 const groups=new Map()
 window.folioChoices={
  register(name,get,select){groups.set(name,{get,select})},
  read(){return Object.fromEntries(Array.from(groups,([name,g])=>[name,g.get()]))},
  restore(values){
   for(const [name,g] of groups){
    if(Number.isInteger(values?.[name]))g.select(values[name])
   }
  }
 }
})()
