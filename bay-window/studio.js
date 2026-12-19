'use strict'
const plan={"f":[[0,6520],[8400,6520],[8400,720],[4580,720],[4040,0],[1840,0],[1300,720],[0,720]],"w":[[[8400,6320],[0,6320],[0,6520],[8400,6520]],[[200,6320],[200,920],[0,920],[0,6320]],[[8200,920],[8200,6320],[8400,6320],[8400,920]],[[0,920],[1400,920],[1300,720],[0,720]],[[1400,920],[1940,200],[1840,0],[1300,720]],[[1940,200],[3940,200],[4040,0],[1840,0]],[[3940,200],[4480,920],[4580,720],[4040,0]],[[4480,920],[8400,920],[8400,720],[4580,720]],[[5280,6320],[5280,920],[5160,920],[5160,6320]],[[5280,4300],[8200,4300],[8200,4180],[5280,4180]]],"o":[["D01","S","Entry",960,0,2220,960,0,[[1820,6320],[860,6320],[860,6520],[1820,6520]]],["D02","I1","Washroom",860,0,2140,0,860,[[5280,5800],[5280,4940],[5160,4940],[5160,5800]]],["D03","I1","Bedroom",900,0,2140,0,900,[[5280,3790],[5280,2890],[5160,2890],[5160,3790]]],["W01","W","Worktop",2140,910,2420,0,2140,[[200,4240],[200,2100],[0,2100],[0,4240]]],["W02","N2","West return",600,575,2420,360,480,[[1520,760],[1880,280],[1720,160],[1360,640]]],["W03","N3","Bay centre",1760,575,2420,1760,0,[[2060,200],[3820,200],[3820,0],[2060,0]]],["W04","N4","East return",600,575,2420,360,480,[[4000,280],[4360,760],[4520,640],[4160,160]]],["W05","N5","Sleeping area",1700,770,2420,1700,0,[[5980,920],[7680,920],[7680,720],[5980,720]]],["W06","E","Frosted",770,1640,2290,0,770,[[8200,4940],[8200,5710],[8400,5710],[8400,4940]]]],"v":15.51014}
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const loc=new URL(location.href),cn=loc.searchParams.get('lang')==='zh'
const t=(a,b)=>cn?b:a
if(cn){
 document.documentElement.lang='zh-CN'
 document.title='折窗之下 · 装帧师的家 / 苏一平'
 all('[data-cn]').forEach(el=>el.textContent=el.dataset.cn)
 let lang=$('#language');lang.textContent='English';lang.lang='en'
 all('a.more').forEach(el=>el.href+='?lang=zh')
 const labels=['目录','室内视角','短片片段','W02 的横向和纵向投影分别为 360 和 480 毫米，实际洞宽 600 毫米。','窗体展示方式','朝北的平面图，含装帧室、卧室与卫生间','门窗编号','W06 窗台高度','每侧滑轨预留','柜体状态']
 all('[aria-label]').forEach((el,i)=>el.setAttribute('aria-label',labels[i]))
}
function langlink(){
 const u=new URL(location.href)
 if(cn)u.searchParams.delete('lang');else u.searchParams.set('lang','zh')
 $('#language').href=u.href
}
langlink()
addEventListener('hashchange',langlink)
const cut=[['main','A view north, across the shared table.','从餐桌望向北面折窗。','The press beside the west window and a deep seat behind the oak table, under a vermilion lamp.','朱红吊灯下的橡木桌，左侧工作台上有压书机，远端为折窗座。'],
['bench','The press, just clear of the sill.','压书机与西窗窗台。','A black screw press, red task lamp, bone folder and a stack of clothbound books.','黑色螺旋压书机、红台灯、折纸刀和布面书。'],
['reading','Low drawers under the window seat.','窗座下留了几只浅抽屉。','A broad cushion and three smaller ones sit above built-in drawers in the bay.','折窗下的长坐垫、三个靠垫和内嵌抽屉。'],
['reverse','Facing the kitchenette and entry.','转身看向开放式厨房与入户门。','The dining table faces a blue kitchenette and the red entrance door.','餐桌后方是蓝色厨房地柜和红色入户门。'],
['cut','Roof lifted to show the whole flat.','揭去屋顶，看清三个房间的关系。','An oblique cutaway showing the bindery next to a smaller bedroom and washroom.','剖透视图展示装帧室、卧室与卫生间。'],
['plan','Work and reading to the west, private rooms to the east.','西侧用于工作阅读，卧室和卫生间在东侧。','Top view with a bay on the north wall and an unbroken worktop on the west wall.','正上方俯视，北墙带折窗，西墙为长工作台。']]
function choice(group,key,cb){
 const list=all(group+' button')
 for(const el of list)el.addEventListener('click',()=>{
  for(const b of list)b.setAttribute('aria-pressed',String(b===el))
  cb(el.dataset[key],list.indexOf(el))
 })
 const start=list.findIndex(b=>b.getAttribute('aria-pressed')==='true')
 if(start>=0)cb(list[start].dataset[key],start)
}
function picture(id,base,alt){
 const el=$(id)
 el.alt=alt
 if(el.getAttribute('src')!==base+'.webp')el.src=base+'.webp'
}
choice('#views','view',(v,i)=>{
 const [_,e,c,ea,ca]=cut[i]
 picture('#roomview',v,t(ea,ca))
 $('#roomview').parentElement.classList.toggle('tall',i>=4)
 $('#position').textContent='0'+(i+1)+' / 06'
 $('#legend').textContent=t(e,c)
})
choice('#fitting','fit',(v,i)=>picture('#bayview',v,i?t('Three white window sections assembled around dark frames, with timber ledges.','三面白色墙体与深色窗框、木窗台合拢。'):t('The three walls, frames, glazing and ledges separated along their own axes.','墙体、窗框、玻璃与窗台沿各自轴线拆开。')))
choice('#poses','pose',(v,i)=>picture('#cabview','folio-'+v,t(...[
 ['An open top drawer in a five-drawer cabinet for paper.','五抽纸柜的第一层抽屉拉开。'],
 ['Five blue inset fronts and a recessed plinth.','五块蓝色嵌入式抽屉面板与内缩的踢脚。'],
 ['The cabinet top, sides, drawer stack, back and plinth separated.','柜顶、左右侧板、抽组、背板与底座分离。']
][i])))
const video=$('#video')
const start=async seconds=>{
 try{
  if(video.readyState<1)video.load()
  video.currentTime=seconds
  await video.play()
 }catch(e){if(e.name!=='AbortError')video.controls=true}
}
$('#reel').onclick=()=>start(0)
all('[data-time]').forEach(b=>b.onclick=()=>{if(matchMedia('(max-width:654px)').matches)video.scrollIntoView({block:'center'});start(+b.dataset.time)})
video.addEventListener('play',()=>video.classList.add('playing'))
const path=p=>'M'+p.map(c=>c.join(' ')).join('L')+'Z'
const layer=$('#floor')
const coords=[[1340,5930],[4570,5470],[4570,3270],[702,3180],[945,400],[2920,621],[4880,415],[6840,1392],[7540,5510]]
const chinese=['入户门','卫生间门','卧室门','工作台窗','西侧斜窗','折窗正面','东侧斜窗','卧室窗','卫生间窗']
const tags=$('#tags')
const svg=(tag,props,txt=null,root=layer)=>{
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(props))e.setAttribute(k,v)
 if(txt!==null)e.textContent=txt
 root.appendChild(e)
 return e
}
svg('path',{d:path(plan.f),fill:'#fffefb'})
for(const a of plan.w)svg('path',{d:path(a),stroke:'#252327','stroke-width':8, fill:'#252327'})
for(const [x,y,name] of [[2690,3660,t('Bindery','装帧室')],[6790,2590,t('Sleep','卧室')],[6550,5550,t('Wash','卫生间')]])svg('text',{x,y,class:'name'},name)
svg('path',{d:'M0 396V-90M-85 63L0 -134L85 63',stroke:'#353438','stroke-width':28,fill:'#353438'})
svg('text',{x:0,y:-236},'N')
let active=4,sill=1640
const show=(id,rows)=>{
 $(id).replaceChildren()
 for(const [name,value,mark] of rows){
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=name;dd.textContent=value
  if(mark)dd.className='ischanged'
  $(id).append(dt,dd)
 }
}
const mm=v=>v.toLocaleString('en-US')+' mm'
function updatePlan(){
 const [id,host,en,width,level,head,dx,dy]=plan.o[active]
 const lower=id==='W06'?sill:level
 all('#floor .mark').forEach((el,i)=>el.classList.toggle('active',i===active))
 all('#tags button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)))
 $('#detailtitle').textContent=id+'　'+t(en,chinese[active])
 show('#details',[[t('Wall','所属墙'),host],[t('Plan spans X × Y','平面投影 X × Y'),dx+' × '+dy+' mm'],[t('Width along wall','沿墙洞宽'),mm(width)],[id[0]==='W'?t('Sill level','窗台标高'):t('Base level','底标高'),mm(lower)],[t('Head level','上口标高'),mm(head)]])
 const delta=(1640-sill)*770*200/1e9
 $('#volume').textContent=t('Walls  ','墙体  ')+(plan.v-delta).toFixed(5)+' m³'+(delta?'　(−'+delta.toFixed(5)+' m³)':'')
}
plan.o.forEach(([id,h,en,w,z,head,dx,dy,points],i)=>{
 const [x,y]=coords[i]
 const g=svg('g',{class:'mark',id:'mark-'+id,'aria-hidden':'true'})
 const d=path(points)
 svg('path',{d,class:'edge'},null,g)
 const mid=(a,b)=>[0,1].map(k=>(a[k]+b[k])*.5).join(' ')
 svg('path',{d:'M'+mid(points[0],points[3])+'L'+mid(points[1],points[2]),stroke:'#284e6b','stroke-width':24},null,g)
 svg('text',{x,y},id,g)
 svg('path',{d,class:'hit'},null,g)
 let b=document.createElement('button')
 b.type='button';b.dataset.mark=id;b.textContent=id
 b.setAttribute('aria-pressed',String(active===i))
 b.addEventListener('click',()=>{active=i;updatePlan()})
 g.addEventListener('click',()=>b.click())
 tags.append(b)
})
choice('#sills','sill',v=>{if(sill!==+v)active=8;sill=Number(v);updatePlan()})
all('[data-sill]').forEach(b=>b.addEventListener('click',()=>{active=8;updatePlan()}))
function inch(q){
 const n=Math.floor(q/16),r=q%16
 let d=16
 while(d>1&&r%d!==0)d/=2
 return n+(r?' '+r/d+'/'+16/d:'')+'″'
}
choice('#runners','gap',v=>{
 const w=456-2*Number(v),tight=v==='9'
 show('#parts',[[t('Front width','面板宽度'),inch(452)],[t('Box outside','抽盒外宽'),inch(w),tight],[t('End panel','两侧之间的端板'),inch(w-16),tight],[t('Bottom width','底板宽度'),inch(w),tight]])
 $('#resize').textContent=tight?t('15 of 39 panels lose 1/8 inch in width. The ten side panels slide inward without changing size.','39 块板里，10 块端板和 5 块底板各收窄 1/8 英寸。10 块侧板内移，尺寸不变。'):t('The 39-panel starting point. Each drawer has two ends and one applied bottom.','初版共 39 块板，每个抽屉有两块端板和一块下贴底板。')
})
$('#shelltext').textContent=t('I drew the plan in DXF and used Python to build a Blender model. I read the GLB back in Three.js and reopened two IFC4 variants with IfcOpenShell. All nine openings kept their host walls. The 220 mm change to W06 removed 0.03388 m³ from the east wall.','用 DXF 绘制平面，借助 Python 在 Blender 中生成模型。用 Three.js 回读 GLB，再用 IfcOpenShell 打开两版 IFC4。九个洞口和所属墙体均对应。W06 窗台下调 220 毫米，东墙净体积减少 0.03388 立方米。')
document.body.dataset.ready='yes'
