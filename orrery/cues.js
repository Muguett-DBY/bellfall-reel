'use strict'
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const film=q('#short'),cues=all('[data-start]'),frames=all('[data-photo]'),panels=all('[data-view]')
function mark(t){
 const i=cues.findLastIndex?cues.findLastIndex(el=>Number(el.dataset.start)<=t):Math.min(4,Math.floor(t/8))
 cues.forEach((button,k)=>{if(k===i)button.setAttribute('aria-current','true')
 else button.removeAttribute('aria-current')})
}
cues.forEach(b=>b.addEventListener('click',()=>{
 const t=Number(b.dataset.start)
 film.currentTime=t
 film.play().catch(()=>{q('.openlink a').focus()})
 mark(t)
}))
film.addEventListener('timeupdate',()=>mark(film.currentTime))
const stills=[
 ['First light','The first blue hour. A pulse of light leaves the sun and travels to the outer clocks.','Brass clockwork glows against a blue sky.'],
 ['Mechanism','The outer moons turn towards the room. The gold rims brighten on each downbeat.','Amber wheels on a copper horizon.'],
 ['Meridian','The inner clocks grow larger. Two armillary rings cross in front of the sun.','Nested rings and a white sun against cobalt blue.'],
 ['Transit','A black disc slips across the third screen. Its shadow holds for two bars as the bells recede.','A dark disc covers the sun in a red sky.'],
 ['Afterglow','The shadow clears. The room returns to blue before the first note comes round again.','Five clocks against the last violet light.']
]
const names=['West moon','Flood tide','Sun','Ebb tide','East moon']
let idx=2,phase=0
function panel(j){
 idx=(j+5)%5
 panels.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===idx)))
 q('#crop').style.transform='translateX('+(-idx*20)+'%)'
 q('#crop').alt=names[idx]+' during '+stills[phase][0].toLowerCase()+'.'
 q('#panel').textContent='0'+(idx+1)+'   '+names[idx]
}
function photo(j){
 phase=j
 frames.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===j)))
 q('#wall').src=q('#crop').src='wall'+(j+1)+'.webp'
 q('#movement').textContent=stills[j][0]
 q('#note').textContent=stills[j][1]
 q('#wall').alt='All five screens. '+stills[j][2]
 panel(idx)
}
for(const [i,b]of frames.entries())b.addEventListener('click',()=>photo(i))
for(const [i,b]of panels.entries())b.addEventListener('click',()=>panel(i))
q('#back').addEventListener('click',()=>panel(idx-1))
q('#forward').addEventListener('click',()=>panel(idx+1))
