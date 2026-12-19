(()=>{'use strict'
const get=id=>document.getElementById(id),all=sel=>Array.from(document.querySelectorAll(sel))
let zh=new URL(location.href).searchParams.get('lang')==='zh'
const msg=(en,cn)=>zh?cn:en
const records=all('[data-zh]').map(node=>[node,node.textContent,node.dataset.zh])
const attrs=[...all('[data-zha]').map(n=>[n,'aria-label',n.getAttribute('aria-label'),n.dataset.zha]),...all('[data-zhalt]').map(n=>[n,'alt',n.alt,n.dataset.zhalt])]
const frame=get('frame'),hero=get('hero'),views=all('[data-view]'),counter=get('counter')
const angles=24,display=get('announce'),alert=get('failure'),loaded=new Map()
let angle=0,view='turn',drag=null,seq=0
const num=n=>String(n).padStart(2,'0')
const orbit=k=>'orbit-'+num((k+angles)%angles)+'.webp'
function warm(url){
 if(!loaded.has(url)){
    const img=new Image()
    img.decoding='async'
    const done=new Promise(resolve=>{img.onload=()=>resolve(true);img.onerror=()=>{loaded.delete(url);resolve(false)}})
    img.src=url;loaded.set(url,{img,done})
 }
 return loaded.get(url).done
}
async function draw(newView,delta=0){
 view=newView
 if(delta)angle=(angle+delta%angles+angles)%angles
 const id=++seq
 views.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===view)))
 frame.setAttribute('aria-busy','true')
 if(hero.getAttribute('src')==='press.webp'&&hero.complete&&hero.naturalWidth>0&&view==='turn'&&angle===0)loaded.set('press.webp',{img:hero,done:Promise.resolve(true)})
 const src=view==='turn'?(angle===0?'press.webp':orbit(angle)):view+'.webp'
 const ok=await warm(src)
 if(id!==seq)return
 frame.setAttribute('aria-busy','false')
 if(!ok){alert.textContent=msg('View unavailable. Choose another angle.','图像加载失败，请换个角度。');return}
 alert.textContent=''
 hero.src=src
 hero.dataset.view=view
 counter.textContent=view==='turn'?num(angle+1)+' / 24':view==='apart'?msg('EXPLODED','拆解'):msg('INTERIOR','内部')
 const alt=view==='turn'?msg('Saltwick water mill, angle '+(angle+1)+' of 24','水磨坊模型，第 '+(angle+1)+' 个角度，共 24 个角度'):
 view==='apart'?msg('The roof, pin and paddle wheel lifted away from the mill body','屋顶、轴销和水轮从屋身分离的装配图'):msg('Plank floor, removable roof seats and eight pointed windows','室内木板地面、屋顶定位柱和八扇尖拱窗')
 hero.alt=alt;display.textContent=alt
 document.body.dataset.view=view
 document.body.dataset.angle=String(angle)
 if(view==='turn'){warm(orbit(angle-1));warm(orbit(angle+1))}
}
function step(n){draw('turn',n)}
views.forEach(b=>b.addEventListener('click',()=>draw(b.dataset.view)))
if(frame){
 get('prev').addEventListener('click',()=>step(-1))
 get('next').addEventListener('click',()=>step(1))
 frame.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
    if(e.key==='Home'){e.preventDefault();angle=0;draw('turn')}
 })
 frame.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,base:angle,id:e.pointerId}
    frame.setPointerCapture(e.pointerId)
 })
 frame.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,n=Math.round(dx/Math.max(14,frame.clientWidth/16))
    if(view!=='turn'&&n===0)return
    const wanted=((drag.base-n)%angles+angles)%angles
    if(wanted!==angle||view!=='turn'){angle=wanted;draw('turn')}
 })
 for(const ev of ['lostpointercapture','pointerup','pointercancel'])frame.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null})
}
const sets=[[1,15,25,54,95,132,167,212,239,272,306,334],[1,80,153,213],[7,36,50,57],[1,23]]
const parts=all('[data-part]'),rails=get('position'),picture=get('layerpic'),value=get('layerout')
let part=0,samples=[7,1,1,1]
function plot(){
 const list=sets[part],n=list[samples[part]-1],total=[339,307,62,128][part]
 parts.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.part===part)))
 rails.max=list.length;rails.value=samples[part]
 const mark=n+' / '+total+'　·　'+(n/5).toFixed(1)+' mm'
 value.textContent=mark
 rails.setAttribute('aria-valuetext',mark)
 picture.alt=parts[part].textContent+msg(' toolpaths at layer ','，第 ')+n+msg('',' 层挤出路径')
 picture.src='z'+part+'-'+n+'.webp'
}
parts.forEach(b=>b.addEventListener('click',()=>{part=+b.dataset.part;plot()}))
if(rails)rails.addEventListener('input',()=>{samples[part]=+rails.value;plot()})
function localise(){
 document.documentElement.lang=zh?'zh-Hans':'en'
 for(const [node,a,b] of records)node.textContent=msg(a,b)
 for(const [node,attr,a,b] of attrs)node.setAttribute(attr,msg(a,b))
 for(const a of all('a.cv, a.back, #owner')){
   const u=new URL(a.getAttribute('href'),location.href)
   if(zh)u.searchParams.set('lang','zh');else u.searchParams.delete('lang')
   a.href=u.href
 }
 if(frame){draw(view);plot()}
}
get('lang').addEventListener('click',()=>{
 zh=!zh;localise()
 try{const url=new URL(location.href);if(zh)url.searchParams.set('lang','zh');else url.searchParams.delete('lang');history.replaceState(null,'',url.href)}catch{}
})
localise()
})()
