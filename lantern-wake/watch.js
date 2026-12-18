'use strict'
const el=k=>document.getElementById(k)
const clip=el('video'),cuts=Array.from(document.querySelectorAll('[data-cut]')),scenes=Array.from(document.querySelectorAll('[data-scene]'))
const drawings=[
 ['lighthouse','The beam and striped tower come first. The denser versions add the lantern, a doorway and waves.'],
 ['sailing boat','The two sails and pennant carry the shape. At higher counts the boat gains stitching and cabin lights.'],
 ['whale','The smaller drawing keeps the eye and tail. The larger one picks out the fin, jaw and two stars.'],
 ['orrery','The central star anchors the orbits. Extra lights trace a second rim and mark the small planets.']
]
let active=2,prior=[100,500]
function refresh(which){
 const n=Number(el('a').value),m=Number(el('b').value)
 if(n===m){
  const other=which==='a'?el('b'):el('a')
  other.value=String(which==='a'?prior[0]:prior[1])
 }
 for(const [k,key] of [['a','left'],['b','right']]){
  const count=el(k).value
  const f='v'+count+'-'+active+'.webp'
  el(key).src=f
  el(key+'Link').href=f
  el(key).alt=count+'-light '+drawings[active][0]+' above the harbour'
 }
 prior=[Number(el('a').value),Number(el('b').value)]
 scenes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
 el('changes').textContent=drawings[active][1]
}
for(const f of ['a','b'])el(f).addEventListener('change',()=>refresh(f))
for(const [i,b]of scenes.entries())b.addEventListener('click',()=>{active=i;refresh()})
for(const b of cuts)b.addEventListener('click',()=>{
 clip.currentTime=Number(b.dataset.cut)
 clip.play().catch(()=>document.querySelector('.info .link').focus())
})
clip.addEventListener('timeupdate',()=>{
 const cur=Math.min(3,Math.floor(clip.currentTime/6.))
 cuts.forEach((b,i)=>{
  if(i===cur)b.setAttribute('aria-current','true')
  else b.removeAttribute('aria-current')
 })
})
refresh()
