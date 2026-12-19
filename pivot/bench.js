'use strict'
const $=s=>document.querySelector(s)
const params=new URLSearchParams(location.search)
const zh=params.get('lang')==='zh'
const tr=(en,cn)=>zh?cn:en
const parts=RESULTS.data
let key=Object.hasOwn(parts,params.get('part'))?params.get('part'):'BR-47',large=false
const G=x=>x.toFixed(2)
const P=x=>(x*100).toFixed(3)+'%'
const fmt=n=>n.toLocaleString('en-US')
if(zh){
 document.documentElement.lang='zh-Hans'
 document.title='销轴能穿过吗？ · 苏一平'
 for(const e of document.querySelectorAll('[data-zh]'))e.textContent=e.dataset.zh
 for(const e of document.querySelectorAll('[data-label]'))e.setAttribute('aria-label',e.dataset.label)
 $('#lang').textContent='English'
 $('#lang').lang='en'
 $('#work').href+='?lang=zh'
}
function gauge(){
 const p=parts[key],g=p.g[+large],diam=G(2*g.radius_mm)
 const y=large?36:48,h=134-2*y
 $('#slim').textContent='Ø '+G(2*p.g[0].radius_mm)+' mm'
 $('#wide').textContent='Ø '+G(2*p.g[1].radius_mm)+' mm'
 $('#slim').setAttribute('aria-pressed',String(!large))
 $('#wide').setAttribute('aria-pressed',String(large))
 $('#fit').textContent=large?tr('Blocked','发生干涉'):tr('Slides through','可以穿过')
 $('#fit').classList.toggle('fail',large)
 $('#clash').textContent=G(g.overlap_mm3)+' mm³ '+tr('overlap','交叠')
 const bore=G(p.nominal[8]*2)
 $('#detail').textContent=large?tr('The '+diam+' mm pin cuts into both lugs. The nominal bore is '+bore+' mm.','销轴直径 '+diam+' mm，两块耳板都挡住了它。标称孔径 '+bore+' mm。'):tr('The nominal bore is '+bore+' mm. The '+diam+' mm pin clears both lugs.','标称孔径 '+bore+' mm。直径 '+diam+' mm 的销轴能穿过两块耳板。')
 const dark='#1a1f2a',edge='#ad3813',fill=large?'#ede3d7':'#d7dffb',stroke=large?edge:'#30488e'
 let part=''
 for(const x of [77,232]){
   part+='<path fill="url(#cut)" stroke="'+dark+'" d="M'+x+' 4h51v36h-51z M'+x+' 94h51v36h-51z"/>'
   if(large)part+='<path fill="#b93209" d="M'+x+' 35h51v6h-51z M'+x+' 93h51v6h-51z"/>'
 }
 $('#pin').innerHTML='<defs><pattern id="cut" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M0 0v6" stroke="#565656" stroke-width="1.5"/></pattern></defs>'+
 '<rect x="17" width="326" rx="3" y="'+y+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>'+part+
 '<path d="M1 67h358" stroke="#434853" stroke-dasharray="16 5 3 5"/>'+
 '<path d="M26 23h27m-6-6 6 6-6 6" fill="none" stroke="'+stroke+'" stroke-width="2"/>'
}
function decode(code){
 const raw=atob(code), data=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer)
 const a=[]
 for(let n=0;n<raw.length;n+=2)a.push(data.getUint16(n,true))
 return a
}
function masks(p){
 $('#masks').replaceChildren()
 for(const [id,name]of [['top',tr('Top','俯视')],['front',tr('Front','正视')],['side',tr('Side','侧视')]]){
  const fig=document.createElement('figure'),canvas=document.createElement('canvas'),cap=document.createElement('figcaption')
  const q=p.iou[id],miss=q.extra_px+q.missing_px
  canvas.width=960;canvas.height=720
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label',name+' · '+miss+tr(' differing pixels',' 个像素不同'))
  const ctx=canvas.getContext('2d')
  for(const mode of [2,1,0]){
    const runs=decode(p.view[id][mode])
    const extra=mode===2?0:3
    ctx.fillStyle=mode===2?'#242932':'#f66525'
    for(let n=0;n<runs.length;n+=3)ctx.fillRect(runs[n+1]-extra,runs[n]-extra,runs[n+2]+extra*2,1+extra*2)
  }
  cap.innerHTML='<b>'+name+'</b><span>IoU '+P(q.iou)+'</span>'
  fig.append(canvas,cap)
  $('#masks').append(fig)
 }
 const err=p.err.toFixed(5)
 $('#fiterror').textContent=tr('Largest absolute error among the 13 fitted dimensions for '+key+' is '+err+' mm. IoU measures intersection over union. ',key+' 的 13 个估算尺寸中，最大绝对误差为 '+err+' mm。IoU 是前景区域的交并比。')
}
function breaks(p){
 const t=p.topology,c=$('#issues').getContext('2d')
 c.clearRect(0,0,960,592)
 let x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity
 const a=p.lines,w=p.wire
 for(let i=0;i<w.length;i+=2){
   x1=Math.min(x1,w[i]);x2=Math.max(x2,w[i]);y1=Math.min(y1,w[i+1]);y2=Math.max(y2,w[i+1])
 }
 const factor=Math.min(830/(x2-x1),485/(y2-y1)),x=v=>480+factor*(v-(x1+x2)/2),y=v=>296+factor*(v-(y1+y2)/2)
 c.beginPath()
 for(let i=0;i<w.length;i+=4){c.moveTo(x(w[i]),y(w[i+1]));c.lineTo(x(w[i+2]),y(w[i+3]))}
 c.strokeStyle='#91a2bf';c.lineWidth=1.9;c.stroke()
 c.beginPath()
 for(let i=0;i<a.length;i+=4){c.moveTo(x(a[i]),y(a[i+1]));c.lineTo(x(a[i+2]),y(a[i+3]))}
 c.strokeStyle='#ffb681';c.lineWidth=3.5;c.lineCap='round';c.stroke()
 c.fillStyle='#ff8d40'
 for(let i=0;i<a.length;i+=2){c.beginPath();c.arc(x(a[i]),y(a[i+1]),3.35,0,Math.PI*2);c.fill()}
 $('#defects').textContent=key
 $('#count').textContent=t.original_boundary_edges+' → '+t.final_boundary_edges
 $('#repairnote').textContent=tr('I split '+t.split_edges+' long edges where the opposing chain matched within 0.001 mm. The repaired STL has one closed shell and '+fmt(p.stl)+' triangles.','只对能在 0.001 mm 范围内逐段配对的 '+t.split_edges+' 条长边细分。修复后的 STL 有一个封闭外壳，共 '+fmt(p.stl)+' 个三角面。')
}
for(const id of Object.keys(parts)){
 const b=document.createElement('button')
 b.dataset.part=id
 b.textContent=id
 b.onclick=()=>{key=id;refresh()}
 $('#selector').append(b)
}
$('#slim').onclick=()=>{large=false;gauge()}
$('#wide').onclick=()=>{large=true;gauge()}
function refresh(){
 const p=parts[key]
 $('#lang').href='?lang='+(zh?'en':'zh')+'&part='+key
 for(const b of document.querySelectorAll('[data-part]'))b.setAttribute('aria-pressed',String(b.dataset.part===key))
 $('#photo').src=key+'.webp'
 $('#photo').alt=tr('Orange twin-lug pivot bracket ','橙色双耳支架 ')+key
 $('#part').textContent=key
 $('#spec').textContent=p.nominal[0]+' × '+p.nominal[1]+' mm'
 gauge()
 masks(p)
 breaks(p)
}
const t=RESULTS.totals
for(const [value,title]of [[t.exports,tr('Closed meshes','封闭网格文件')],[t.gauge_checks,tr('Gauge tests','柱体试插')],[fmt(t.ray_checks),tr('Test rays','射线检测')],[P(t.min_iou),tr('Lowest IoU','最低交并比')]]){
 const box=document.createElement('div')
 box.innerHTML='<span class="total">'+value+'</span><span class="micro">'+title+'</span>'
 $('#numbers').append(box)
}
refresh()
