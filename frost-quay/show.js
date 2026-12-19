(()=>{
'use strict'
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q))
const api=window.Yards,zh=new URLSearchParams(location.search).get('lang')==='zh'
const L=(a,b)=>zh?b:a
const cn={
 studio:'桌游设计',mill:'水磨坊 ↗',intro:'一座落雪的货运码头。移动标记，换个底座，看看谁能穿过闸门。',surface:'游戏垫设计  /  01',tool:'互动布局',
 view:'预览模式',plan:'布局',art:'纯底图',cut:'裁切示意',detail:'放大细节',ground:'俯瞰有积雪的铁轨转盘、装卸区和木码头。',bleed:'出血范围、裁切线和文字安全线。',control:'移动底座起点',panel:'调整布局',
 move:'到目标位置的路程',reset:'重置 ↺',foot:'底座直径',config:'闸门布局',tight:'窄门',wide:'宽门',none:'去掉墙体',target:'目标',start:'起点',left:'西侧',middle:'中间',right:'东侧',flip:'换边',rays:'视线',grid:'英寸网格',
 check:'试试 36.6 毫米的闸门',hint:'从中间前往 07，把 40 毫米换成 32 毫米，观察路线如何变直。',stock:'印刷文件',print:'给裁切留余地',explain:'铁轨和积雪向四边各延伸了 1.5 英寸。编号都在距边缘 2 英寸以上的安全区内。墙体、距离和网格单独显示。',master:'母稿',file:'格式',cutfile:'裁切 JPG',allfile:'出血 JPG',
 printnote:'两张 150 ppi 的 JPG 均小于 36 MB。网页预览带水印。还需要印厂的色彩配置文件和实物打样。',explore:'查看三处局部',
 under:'看得到，走得过吗？',under1:'从北侧窄门直视转盘，40 毫米的底座要绕行，全程 21.45 英寸。换成 32 毫米就能直走 17 英寸。挪动两段挡墙，两个尺寸都能直达。',
 model:'怎么看这张图',under2:'黄线是底座外接正方形的最短路径，转角处会多留一点空间。九条视线按平面上的点和实心墙体计算。两种布局旋转半圈都能重合。',
 built:'怎么做的',under3:'底图由 Rust 和 Canvas 绘制，交互测量用 JavaScript。另用 Shapely 和 NetworkX 复核了 3,840 条路线和 6,912 条视线。Codex 协助了设计、编程与测试。尚未进行实体桌游测试。',
 files:'测试记录 ↗',older:'潮汐磨坊地图编辑器 ↗',crop:'局部细节',done:'关闭 ×',metal:'铆钉',bay:'喷漆编号',rope:'缆绳',source:'每张取自 300 ppi 母稿，范围为 3⅓ × 2.4 英寸。WebP 保留该局部原始像素数，页面按屏幕大小显示。'
}
const alts={drive:L('Steel bands and worn rivets on the rail turntable.','轨道转盘上的钢板和铆钉。'),wharf:L('The distressed paint of a number stencil.','装卸区褪色的喷漆编号。'),rope:L('A coil of tan rope on a snowy timber dock.','积雪木码头上的一盘缆绳。')}
if(zh){
 document.documentElement.lang='zh-CN'
 document.title='霜港 · 苏一平的桌游地形设计'
 $$('[data-i]').forEach(n=>{if(!cn[n.dataset.i])throw Error(n.dataset.i);n.textContent=cn[n.dataset.i]})
 $$('[data-a]').forEach(n=>n.setAttribute('aria-label',cn[n.dataset.a]))
 $$('[data-alt]').forEach(n=>n.alt=cn[n.dataset.alt]||alts[n.dataset.alt])
 $('#language').href='?lang=en';$('#language').textContent='EN';$('#language').lang='en'
 $('nav').setAttribute('aria-label','其他作品')
 $$('.external').forEach(n=>n.href+='?lang=zh')
}
const defaults=()=>({mode:'plan',plan:'yard',base:40,at:api.gates[1].slice(),target:2,side:0,gate:1,rays:true,grid:false})
let s=defaults(),g
const supported=[32,40],plans=['yard','open','clear']
const points=n=>n.map(x=>x.map(t=>(t*20).toFixed(2)).join(',')).join(' ')
const line=(path,color,w,attr='')=>'<polyline points="'+points(path)+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none" '+attr+'/>'
const circle=(p,r,c,k='none',t=0)=>'<circle cx="'+20*p[0]+'" cy="'+20*p[1]+'" r="'+r+'" fill="'+c+'" stroke="'+k+'" stroke-width="'+t+'"/>'
const label=(p,l,c,sz=17)=>'<text x="'+20*p[0]+'" y="'+(20*p[1]+sz*.338)+'" font-family="Consolas,monospace" fill="'+c+'" font-weight="bold" font-size="'+sz+'" text-anchor="middle">'+l+'</text>'
const at=(b)=>s.side?api.half(b):b
const field=()=>{g=api.field(s.plan,s.base);if(!g.valid(s.at)){s.at=at(api.gates[1]);s.gate=1;return true}return false}
const active=(attr,value)=>$$('[data-'+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===String(value))))
const keys=a=>a.map(([k,t])=>'<span><i class="'+k+'"></i>'+t+'</span>').join('')
const hint=L('Click or drag to place the base. Use arrow keys to move, Shift for a fine step.','点击或拖动设置起点。方向键移动，按住 Shift 微调。')
const notify=(t,bad=false)=>{$('#help').textContent=t;$('#help').classList.toggle('error',bad)}
const noteBad=L('That base would overlap a wall or edge. The last clear position is kept.','底座会压到墙体或边缘，已保留上一个可用位置。')
const f=(p)=>p.map(v=>v.toFixed(2)).join(', ')
const stat=(k,val)=>{document.body.dataset[k]=String(val)}
function view(){
 const play=s.mode==='plan'
 $('#touch').hidden=!play;$('#map').toggleAttribute('hidden',!play);$('#trimbox').hidden=s.mode!=='cut'
 $('#mat').hidden=s.mode==='cut';$('#planPanel').hidden=!play;$('#artPanel').hidden=play
 active('m',s.mode);stat('view',s.mode)
 if(!play){
   const cut=s.mode==='cut'
   $('#key').innerHTML=cut?keys([['',L('Trim line','裁切线')],['blocked',L('Text safe area','文字安全区')]]):keys([['',L('Artwork preview  ·  60 × 44 in','底图预览  ·  60 × 44 英寸')]])
   notify(cut?L('Shaded border for bleed. The inner dashed line sits 2 inches inside the trim.','阴影是出血部分，内侧虚线距成品边缘 2 英寸。'):L('Preview at one tenth of master resolution per axis. The watermark is for review only.','预览图长宽各为裁切母稿的十分之一，水印只用于展示。'))
 }else{
   notify(hint);render()
 }
}
function render(){
 const target=api.marks[s.target]
 const path=g.routes(s.at,target)
 if(!path)throw Error('No route from '+s.at+' to '+target)
 const rays=api.sample.map(p=>g.sight(s.at,at(p)))
 const lit=rays.filter(p=>p.hit<0).length,extra=Math.max(0,path.length-api.dist(s.at,target))
 $('#distance').textContent=path.length.toFixed(2)+'″'
 $('#targetName').textContent=api.markLabels[s.target]
 $('#extra').textContent=extra<.005?L('Direct route','直达'):'+'+extra.toFixed(2)+'″ '+L('detour','绕行')
 $('#visible').textContent=lit+L(' of 9 visible',' / 9 可见')
 stat('position',f(s.at));stat('side',s.side);stat('path',path.length.toFixed(2));stat('visible',lit);stat('size',s.base);stat('plan',s.plan);stat('bay',s.target)
 $('#touch').setAttribute('aria-label',L('Starting base at '+f(s.at)+' inches. Arrow keys to move.','起点为 '+f(s.at)+' 英寸。用方向键移动。'))
 active('b',s.base);active('c',s.plan);active('g',s.gate);active('t',s.target)
 $('#sight').checked=s.rays;$('#grid').checked=s.grid
 const amber='#ffda47',ice='#bfddff',red='#ff8d60',ink='#181b21',pale='#fffbed'
 const descriptors=[['base',L('Start','起点')],['',L('Route','路线')]]
 if(g.blocks.length)descriptors.push(['wall',L('Wall','墙')])
 if(s.rays){descriptors.push(['point',L('Clear','可见')]);if(lit<9)descriptors.push(['blocked',L('Blocked','遮挡')])}
 $('#key').innerHTML=keys(descriptors)
 let v='<defs><pattern id="braces" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#a8472a"/><path d="M1 0 V14" stroke="#e0a678" stroke-width="3"/></pattern><pattern id="floor" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" fill="none" stroke="white" stroke-width="1.3" opacity=".56"/></pattern></defs><rect width="1200" height="880" fill="#07121f" fill-opacity=".19"/>'
 if(s.grid)v+='<rect width="1200" height="880" fill="url(#floor)"/>'
 const yedge=s.side?100:780
 v+='<path d="M70 '+yedge+' h1060" stroke="#d9e6ec" opacity=".63" stroke-dasharray="4 8" stroke-width="2"/>'
 for(const [x,y,w,h]of g.blocks){
   const a=' x="'+20*x+'" y="'+20*y+'" width="'+20*w+'" height="'+20*h+'"'
   v+='<rect'+a+' stroke="#171a1e" stroke-width="8" fill="#2a2021"/>'
   v+='<rect'+a+' stroke="#f6e6d3" stroke-width="2" fill="url(#braces)"/>'
 }
 if(s.rays){
  for(let t of rays){
   const color=t.hit<0?ice:red,p=t.goal
   const d=[s.at,t.end]
   v+=line(d,ink,5,'opacity=".85"')+line(d,color,3,'stroke-dasharray="11 8"')
   v+=circle(p,9,t.hit<0?ice:ink,pale,2)
   if(t.hit>=0){
     v+=circle(t.end,5,red,ink,2)
     const [x,y]=p
     v+=line([[x-.18,y-.18],[x+.18,y+.18]],red,3)+line([[x-.18,y+.18],[x+.18,y-.18]],red,3)
   }
  }
 }
 v+=line(path.path,ink,12)+line(path.path,amber,6.5)
 for(let p of path.path.slice(1,-1))v+=circle(p,7,amber,ink,3)
 for(const [i,t]of api.marks.entries()){
   const on=i===s.target
   if(on)v+=circle(t,31,'none',amber,3)
   v+=circle(t,on?23:20,on?amber:ink,on?ink:pale,2)+label(t,api.markLabels[i],on?ink:pale,on?22:19)
 }
 const p=s.at,b=g.r*20
 v+=circle(p,b+6,'none','#ffdb56',3)+circle(p,b,pale,ink,3)
 v+=circle(p,4.2,ink)
 $('#map').innerHTML=v
}
function move(x,y){
 let next=[x,y].map(a=>Math.round(a*1000)/1000)
 if(!g.valid(next)){notify(noteBad,true);return}
 s.at=next;s.gate=-1;notify(hint);render()
}
const choice=(attr,handle)=>$$('[data-'+attr+']').forEach(n=>n.addEventListener('click',()=>handle(n.dataset[attr])))
$('#dest').innerHTML=api.markLabels.map((key,i)=>'<button data-t="'+i+'">'+key+'</button>').join('')
choice('m',m=>{s.mode=m;view()})
choice('c',c=>{if(!plans.includes(c))return;s.plan=c;updateField()})
choice('b',b=>{if(!supported.includes(+b))return;s.base=+b;updateField()})
choice('t',t=>{s.target=+t;notify(hint);render()})
choice('g',n=>{s.gate=+n;s.at=api.gates[+n].slice();if(s.side)s.at[1]=39;notify(hint);render()})
function updateField(){
 const clipped=field()
 notify(clipped?L('The previous point is too close to a wall. Returned to the middle start.','原位置离墙太近，已回到中间起点。'):hint,clipped)
 render()
}
$('#mirror').onclick=()=>{s.side=1-s.side;s.at=api.half(s.at);s.target=4-s.target;if(s.gate>=0)s.gate=2-s.gate;notify(hint);render()}
$('#reset').onclick=()=>{s=defaults();field();view()}
$('#sight').onchange=e=>{s.rays=e.target.checked;render()}
$('#grid').onchange=e=>{s.grid=e.target.checked;render()}
let dragging=null
const plate=$('#touch')
const place=e=>{const d=plate.getBoundingClientRect();move((e.clientX-d.left)*60/d.width,(e.clientY-d.top)*44/d.height)}
plate.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 dragging=e.pointerId;plate.setPointerCapture(dragging);plate.classList.add('dragging');place(e)
}
plate.onpointermove=e=>{if(dragging===e.pointerId)place(e)}
plate.onpointerup=plate.onpointercancel=plate.onlostpointercapture=()=>{dragging=null;plate.classList.remove('dragging')}
plate.onkeydown=e=>{
 const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(!m)return
 e.preventDefault();const step=e.shiftKey ? .1 : 1;move(s.at[0]+m[0]*step,s.at[1]+m[1]*step)
}
const show=()=>$('#proof').showModal()
$('#detail').onclick=show;$('#study').onclick=show
$('#close').onclick=()=>$('#proof').close()
choice('p',a=>{active('p',a);$('#selected').src=a+'.webp';$('#selected').alt=alts[a]})
field();view()
})()
