'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const gallery={
 hero:[
 ['span','Front','正面','Four turrets stand over a narrow stone bridge and twin stairways.','两座石阶之间的石桥，桥面两侧有四座尖塔。'],
 ['crossing-back','Reverse','背面','The pointed opening from the opposite bank.','另一侧河岸望向尖拱。'],
 ['join','Exploded','分解','A terracotta beacon floats over the crossing. Two matching blue stairways lift away.','赤陶色界碑和两座蓝色石阶从桥拱上分离。'],
 ['end','End','端面','View along the steps past the half landing.','从台阶下方看向平台与桥面。'],
 ['lintel','Detail','细节','Masonry courses, shield, finials and cut-out windows.','石块、盾牌、塔尖和镂空窗。']],
 play:[
 ['markers','Ranks','队列','Fourteen discs rest on the span and the two landings.','桥面及两侧平台上的十四个圆片。'],
 ['marked-top','Plan','俯视','Twelve smaller discs in two ranks with one larger disc at each end.','两排共十二枚小圆片，两端各有一枚大圆片。'],
 ['platform','Landing','平台','A 32 mm disc on each flat landing between the steps.','石阶的两处平坦平台各摆放一枚 32 毫米圆片。']],
 join:[
 ['close','Seated','装好','Two blue dovetail tongues line up with the sockets in the deck.','两个蓝色燕尾榫对准桥面边缘的凹槽。'],
 ['right','Raised','抬起','A stair flight lifted above the receiving slots.','石阶抬高至榫槽上方。'],
 ['key','Side','侧面','Side view along the two vertical rails.','从侧面看两条竖直导轨。'],
 ['arch-rear','Sockets','榫槽','Rear view of the arch alone with open channels on both sides.','桥拱两端贯通的榫槽。'],
 ['keys','Section','截面','Separated horizontal cuts of the test pair, showing both keyed profiles.','分开显示试插件双方的水平截面与榫形。']],
 mill:[
 ['mill-front','Front','正面','The clock and tiled roof above the mill wheel.','水轮之上的钟楼与瓦顶。'],
 ['mill-back','Rear','背面','The opposite wall and the back of the clock tower.','背面墙体与钟楼后方。'],
 ['mill-open','Interior','室内','Timber floor and open doorway beneath the removable roof.','取下屋顶后可见木地板和门洞。'],
 ['mill-fit','Parts','零件','Body, roof, waterwheel and pin shown apart.','分开的屋体、屋顶、水轮和销钉。']]
}
let zh=new URLSearchParams(location.search).get('lang')==='zh'
const choose=(a,b)=>zh?b:a
const original=[]
for(const [data,attr] of [['cn','innerHTML'],['cnAlt','alt'],['cnLabel','aria-label']]){
 for(const e of $$('[data-'+data.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+']')){
    const source=attr==='innerHTML'?e.innerHTML:e.getAttribute(attr)
    original.push(()=>{const value=choose(source,e.dataset[data])
    if(attr==='innerHTML')e.innerHTML=value
    else e.setAttribute(attr,value)
    if(attr==='aria-label'&&e.title)e.title=value})
 }
}
function button(parent,action){
 const b=document.createElement('button')
 b.type='button';b.onclick=action;parent.appendChild(b);return b
}
const galleries=[]
for(const el of $$('.viewer')){
 const photos=gallery[el.dataset.gallery],img=el.querySelector('img.show'),bar=el.querySelector('.choose'),counter=el.querySelector('.number')
 let selected=0
 const buttons=photos.map((row,i)=>{
  const b=button(bar,()=>display(i))
  b.dataset.image=row[0]
  return b
 })
 function display(n){
  selected=n;const shot=photos[n],file=shot[0]+(shot[0]==='keys'?'.svg':'.webp')
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));b.textContent=photos[i][zh?2:1]})
  img.alt=shot[zh?4:3]
  if(img.getAttribute('src')!==file)img.src=file
  counter.textContent=('0'+(n+1)).slice(-2)+' / 0'+photos.length
  el.querySelector('.panel').dataset.mode=shot[0]
 }
 bar.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return
  const n=(selected+photos.length+(e.key==='ArrowRight'?1:-1))%photos.length
  e.preventDefault();display(n);buttons[n].focus()
 }
 galleries.push(()=>display(selected))
}
for(const b of $$('button[data-tone]')){
 b.onclick=()=>{
  document.body.dataset.tone=b.dataset.tone
  for(const c of $$('button[data-tone]'))c.setAttribute('aria-pressed',String(c===b))
 }
}
let unit=28
for(const bar of $$('#size,#units')){
 for(const size of [28,32]){
  const b=button(bar,()=>adjust(size))
  b.dataset.size=String(size);b.textContent=size+' mm'
 }
}
function adjust(n){
 unit=n
 for(const b of $$('[data-size]'))b.setAttribute('aria-pressed',String(+b.dataset.size===n))
 for(const m of $$('[data-dims]'))m.textContent=m.dataset.dims.split(' ').map(x=>(Number(x)*n/28).toFixed(2)).join(' × ')+' mm'
 const large=n===32
 const data=large?['8.12 g','0.48 mm','255.16 g','312.46 g','567.62 g']:['5.96 g','0.42 mm','186.52 g','225.63 g','412.15 g']
 ;['pair','gap','pa','pb','total'].forEach((k,i)=>$('#'+k).textContent=data[i])
 $('#measure').textContent=large?choose('32 mm · All parts enlarged to 8/7. Both plates fit a nominal 180 mm cube. The stairs leave only 2.18 mm at the tightest bed edge. Split them if needed.','32 毫米版 · 所有部件等比放大至 8/7。两板均在 180 毫米立方范围内。石阶板最窄边距只有 2.18 毫米，必要时分开摆放。'):choose('28 mm · The crossing measures 433.64 × 82.80 × 114.42 mm assembled. Each of the two build plates fits a nominal 180 mm cube.','28 毫米版 · 成桥为 433.64 × 82.80 × 114.42 毫米。两张打印板均在 180 毫米立方范围内。')
}
const film=$('video')
const cue=$$('#chapters button')
const flag=()=>cue.forEach((b,i)=>b.setAttribute('aria-current',String(!film.ended&&film.currentTime>=+b.dataset.t&&(!cue[i+1]||film.currentTime<+cue[i+1].dataset.t))))
for(const b of cue)b.onclick=()=>{
 film.currentTime=+b.dataset.t
 flag()
 film.play().catch(()=>film.focus())
}
for(const event of ['timeupdate','seeked','ended','play'])film.addEventListener(event,flag)
function translate(){
 document.documentElement.lang=zh?'zh':'en'
 document.title=choose('Tithe Bridge · Saltwick VIII | Yiping Su','什一税桥 · 盐湾镇 VIII | 苏一平')
 original.forEach(f=>f());galleries.forEach(f=>f())
 $('#language').lang=zh?'en':'zh';adjust(unit)
 for(const a of $$('#millLink,#works')){let l=new URL(a.href);l.search=zh?'?lang=zh':'';a.href=l.href}
}
$('#language').onclick=()=>{
 zh=!zh;translate()
 const u=new URL(location.href)
 if(zh)u.searchParams.set('lang','zh');else u.searchParams.delete('lang')
 try{history.replaceState(null,'',u)}catch{}
}
translate()
document.body.dataset.ready='yes'
