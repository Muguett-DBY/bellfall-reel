(()=>{'use strict'
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s)),body=document.body,D=body.dataset
const sections=['play','layers','motion'],params=new URLSearchParams(location.search),q=new Bell.Crossing(),data=Bell.set
const zh={skip:'前往游戏',work:'作品',pause:'暂停',show:'继续',title:'暮钟码头',play:'试玩',layers:'拆解',film:'实录',views:'视图',stage:'海鸥信使妮尔在码头上',video:'Godot 运行录像',caption:'400 × 224 · 网页试玩',movieLink:'打开短片',reset:'重来',order:'傍晚的邮班',objective:'赶上最后一班船',how:'收齐三封信，去右边敲钟。从每段码头的边缘起跳。',controls:'游戏控制',left:'向左',right:'向右',jump:'跳跃',keyboard:'左右方向键移动，空格键跳跃',demo:'看一遍',depth:'场景分层',cut:'从天际到码头',cutText:'选择一层，看看画面多了什么。',planes:'图层',sky:'夕照',sea:'潮汐',town:'小镇',packet:'帆船',pier:'栈桥',company:'角色',isolate:'单看这一层',ingame:'送信过海',take:'妮尔收齐三封信，敲响码头的钟。录像和网页自动演示用了相同的操作。',movieNotes:'Godot 原始视口为 400 × 224，等比放大三倍。原创配乐和钟声在录制后加入。',tech:'查看英文测试记录',sheets:'图块与动作',nell:'妮尔',crab:'螃蟹',bell:'铜钟',tiles:'图块',zoom:'单张放大',clips:'动作',idle:'待机',run:'奔跑',leap:'起跳',wave:'挥翅',cells:'逐帧查看',hold:'定格',credits:'制作过程',process:'我先画了妮尔的脚。两脚踩在最后一行像素上，落地的瞬间就很明确。石沿、木桩和箱子用了另一套尺寸减半的网格。',specs:'Godot 工程里有一个 TileMapLayer 和八组动作。这里可以试玩独立的 Canvas 移植版。在演示路线中，两个版本的位移、收信进度和姿势在 384 个时间点上都一致。',ai:'苏一平的独立作品。所有像素素材均为本场景原创，以代码绘制。美术、配乐、逻辑和测试使用了 Codex 辅助。',fonts:'字体许可',index:'更多作品 ↗'}
const status={
 watch:['Showing the route','演示中'],arrived:['Right on time.','刚好赶上！'],achieved:['All three letters are on board. The bell tells the crew to cast off.','三封信都已送到。钟声一响，船就可以启航了。'],again:['Play again','再玩一次'],finish:['Your turn','自己试试'],last:['Ring the bell.','去敲钟吧！'],lasthelp:['Make the last jump and walk under the brass bell on the right.','跳过最后一段水面，走到右侧的铜钟下面。'],lost:['Back on the quay.','回到码头'],retry:['The letters you found are safe. Walk to the edge, then jump while moving.','收过的信还在。走到边缘，保持前进再跳。'],skip:['Keep moving to the right','向右移动'],get:['letters collected','封信已收集'],ready:['Resume','继续'],stopped:['Paused','已暂停'],tableau:['Visible through layer','已叠加至'],focus:['Isolated layer','单独显示'],stack:['Stack layers','叠加图层'],movie:['Godot capture · 192 frames','Godot 实录 · 192 帧'],full:['Show all','全部显示'],graph:['16 × 16 tiles','16 × 16 图块'],cell:['Cell','图块'],seq:['Frame','第'],of:['of','/'],resume:['Play frames','播放'],chart:['Quay pieces','码头组件'],quay:['Nell, ferry post','信使妮尔'],side:['Shore crab','岸边小蟹'],chime:['Harbour bell','港口铜钟'],hard:['Working copy unavailable. Please reload.','资源尚未载入，请刷新。'],move:['Continue playing','返回试玩'],walk:['Follow Nell across the piers. Try the same route when the bell rings.','看看妮尔从哪里起跳。敲钟之后，亲自来试一次。'],paused:['Select Resume or press a movement key to continue.','选择“继续”或按移动键恢复。']}
let orig={},isZh=params.get('lang')==='zh',view=sections.includes(params.get('view'))?params.get('view'):'play'
let depth=6,solo=false,demo=false,held=new Map(),keys=new Set(),pending=false,freeze=matchMedia('(prefers-reduced-motion:reduce)').matches,actor='nell',clip=0,cell=0,hold=freeze,ready=false,warning=-1
let spriteElapsed=0,motionTime=0,last=0,previous='',buffer=0,frameLoop=0,lastMessage='',frIndex=-1
const size={nell:[32,32,'quay'],crab:[24,16,'side'],chime:[32,32,'chime'],tiles:[16,16,'chart']}
const t=k=>status[k]?status[k][+isZh]:isZh?(zh[k]||k):(orig[k]||k)
const attr=(e,k,x)=>{if(e.getAttribute(k)!==String(x))e.setAttribute(k,x)}
const pressed=(e,b)=>attr(e,'aria-pressed',b)
const write=(id,s)=>{let e=$(id);if(e.textContent!==s)e.textContent=s}
let pic={}
const screen=$('screen'),g=screen.getContext('2d'),movie=$('movie')
g.imageSmoothingEnabled=false
function sprite(ctx,img,col,row,w,h,x,y,dx=w,dy=h,flip=false){
 if(flip){ctx.save();ctx.translate(x+dx,y);ctx.scale(-1,1);x=0;y=0}
 ctx.drawImage(img,col*w,row*h,w,h,x,y,dx,dy)
 if(flip)ctx.restore()
}
function render(){
 if(!ready||view==='motion')return
 g.clearRect(0,0,400,224)
 let clock=view==='layers'?motionTime:q.age
 let s=clock/60,r=Math.round,idx=Math.floor
 let shown=i=>view==='play'||(solo?depth===i:depth>=i)
 let shift=view==='play'?(q.x-48)/320:.5+.49*Math.sin(s*.61)
 if(shown(1))g.drawImage(pic.dusk,0,0)
 if(shown(2))g.drawImage(pic.swell,0,0)
 if(shown(3)){
   const x=-r(shift*3);g.drawImage(pic.islet,x,0)
   if(x<0)g.drawImage(pic.islet,x+400,0)
 }
 if(shown(4)){
   g.drawImage(pic.packet,215-r(shift*8)+r(Math.sin(s*.63)*2),3+r(Math.sin(s*2.2)))
   for(let i=0;i<3;i++)sprite(g,pic.tern,(idx(s*9)+i*2)%8,0,24,16,r(([142,118,162][i]+s*(12+i)+24)%424-24),r([45,39,30][i]+3*Math.sin(s*2+i)))
 }
 if(shown(5)){
   for(let [id,x,y] of data.cells)sprite(g,pic.quay,id%8,idx(id/8),16,16,x*16,y*16)
   g.drawImage(pic.detail,0,0)
 }
 if(shown(6)){
   let playing=view==='play'
   sprite(g,pic.chime,playing?(q.won?idx((q.age-q.winAt)/5)%8:0):idx(s*8)%8,0,32,32,355,81)
   sprite(g,pic.crab,idx(s*7)%8,0,24,16,195+r(4*Math.sin(s*1.8)),128)
   for(let [i,[x,y]] of data.posts.entries())if(!playing||!(q.mask&(1<<i)))sprite(g,pic.letter,(idx(s*8)+i*3)%8,0,24,24,x-12,y-12+r(2*Math.sin(3.2*s+i)))
   if(playing)sprite(g,pic.nell,q.pose(),q.row(),32,32,q.x-16,r(q.y/10)-32,32,32,q.face<0)
   else sprite(g,pic.nell,idx(clock/8)%8,0,32,32,32,144)
 }
}
function ui(force=false){
 const earned=Number(!!(q.mask&1))+Number(!!(q.mask&2))+Number(!!(q.mask&4)),miss=warning>=q.age
 const key=[freeze,demo,q.won,q.mask,q.misses,miss,isZh,view,depth,solo,ready].join('.')
 if(!force&&key===previous)return
 previous=key
 D.score=earned;D.misses=q.misses;D.ready=ready?'yes':'no';D.mode=demo?'demo':'game';D.won=q.won?'yes':'no';D.pause=String(freeze);D.depth=depth;D.view=view
 write('score',earned+' / 3')
 all('.dots i').forEach((e,i)=>e.classList.toggle('on',!!(q.mask&(1<<i))))
 let call=freeze?'stopped':q.won?'arrived':demo?'watch':miss?'lost':earned===3?'last':'objective'
 let how=freeze?'paused':q.won?'achieved':demo?'walk':miss?'retry':earned===3?'lasthelp':'how'
 write('call',t(call));write('how',t(how));write('demo',demo?t('finish'):q.won?t('again'):t('demo'))
 const message=t(call)+' '+earned+' '+t('get')
 if(lastMessage!==message){write('reader',message);lastMessage=message}
 write('motion',freeze?t('ready'):t('pause'));pressed($('motion'),freeze)
 write('depth',depth+' / 6');write('solo',t(solo?'stack':'isolate'));pressed($('solo'),solo)
 all('#planes button').forEach((b,i)=>pressed(b,i+1===depth))
 write('reset',t(view==='play'?'reset':'full'))
 write('caption',view==='motion'?t('movie'):view==='layers'?t(solo?'focus':'tableau')+' '+depth:t('caption'))
}
function setLanguage(){
 document.documentElement.lang=isZh?'zh-CN':'en'
 all('[data-t]').forEach(el=>{let key=el.dataset.t;orig[key]??=el.textContent;el.textContent=t(key)})
 all('[data-label]').forEach(el=>{let key=el.dataset.label;orig[key]??=el.getAttribute('aria-label');attr(el,'aria-label',t(key))})
 $('language').lang=isZh?'en':'zh-CN';write('language',isZh?'English':'中文')
 document.title=t('title')+' · Yiping Su'
 for(let key of ['author','portfolio'])$(key).href=location.protocol==='file:'?'https://muguett-dby.github.io/bellfall-reel/work/'+(isZh?'?lang=zh':''):'../work/'+(isZh?'?lang=zh':'')
}
function flush(){
 held.clear();keys.clear();pending=false;all('.press').forEach(e=>e.classList.remove('press'))
}
function swap(target){
 flush();view=target
 if(view!=='motion')movie.pause()
 movie.hidden=view!=='motion';screen.hidden=!movie.hidden;$('mp4').hidden=movie.hidden
 $('gameInfo').hidden=view!=='play';$('layerInfo').hidden=view!=='layers';$('filmInfo').hidden=movie.hidden
 $('reset').hidden=!movie.hidden;$('motion').hidden=!movie.hidden
 all('button[data-view]').forEach(b=>pressed(b,b.dataset.view===view))
 ui(true);render();stateURL()
}
function stateURL(){
 let p=new URL(location.href);if(isZh)p.searchParams.set('lang','zh');else p.searchParams.delete('lang')
 if(view!=='play')p.searchParams.set('view',view);else p.searchParams.delete('view')
 if(p.protocol!=='file:')history.replaceState(null,'',p.toString())
}
function reset(on=false,unfreeze=false){
 flush();demo=on;if(unfreeze)freeze=false
 q.reset();warning=-1;buffer=0;ui(true);render()
}
function manual(key){
 if(demo||q.won)reset(false,true)
 if(freeze){freeze=false;ui(true)}
 if(key==='jump')pending=true
}
function mapKey(k){
 return {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyX:'jump'}[k]
}
function switchPause(){freeze=!freeze;flush();ui(true);drawSprite(true);if(freeze)movie.pause()}
function launch(){
 for(let el of all('button[data-view]'))el.onclick=()=>swap(el.dataset.view)
 $('motion').onclick=switchPause
 $('language').onclick=()=>{isZh=!isZh;setLanguage();ui(true);makeCells();stateURL()}
 $('reset').onclick=()=>{if(view==='layers'){depth=6;solo=false;ui();render()}else reset(false)}
 $('demo').onclick=()=>{reset(!demo&&!q.won,true);screen.focus({preventScroll:true})}
 all('#planes button').forEach((b,i)=>b.onclick=()=>{depth=i+1;ui();render()})
 $('solo').onclick=()=>{solo=!solo;ui();render()}
 for(let key of ['left','right','jump']){
   let b=$(key)
   b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);manual(key);held.set(e.pointerId,key);b.classList.add('press')}
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{held.delete(e.pointerId);b.classList.remove('press')}
   b.onclick=e=>{
    if(e.detail!==0)return
    manual(key)
    if(key!=='jump'){for(let i=0;i<4;i++)q.step(key==='left'?-1:1,false);ui(true);render()}
   }
   b.oncontextmenu=e=>e.preventDefault()
 }
 window.addEventListener('keydown',e=>{
   if(view!=='play'||e.altKey||e.ctrlKey||e.metaKey)return
   if((e.code==='Space'||e.code==='Enter')&&e.target.closest('button,a,summary'))return
   if(e.code==='KeyP'&&!e.repeat){switchPause();return}
   if(e.code==='KeyR'&&!e.repeat){reset(false);return}
   let k=mapKey(e.code);if(!k)return
   e.preventDefault()
   if(!e.repeat){manual(k);keys.add(e.code)}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',flush)
 document.addEventListener('visibilitychange',()=>{last=0;buffer=0;flush()})
 all('[data-sheet]').forEach(b=>b.onclick=()=>{actor=b.dataset.sheet;clip=cell=0;hold=freeze;makeCells()})
 all('#clips button').forEach((b,i)=>b.onclick=()=>{clip=i;cell=0;hold=freeze;makeCells()})
 $('animate').onclick=()=>{hold=!(hold||freeze);if(!hold&&freeze){freeze=false;ui(true)}drawSprite(true)}
}

function makeCells(){
 if(!ready)return
 let blocks=actor==='tiles',n=blocks?24:8,[w,h,name]=size[actor],image=pic[blocks?'quay':actor],holder=$('frames')
 $('clips').hidden=actor!=='nell'
 $('animate').hidden=blocks
 all('[data-sheet]').forEach(b=>pressed(b,actor===b.dataset.sheet))
 all('#clips button').forEach((b,k)=>pressed(b,k===clip))
 write('spec',w+' × '+h+' px')
 write('description',t(name))
 holder.replaceChildren()
 for(let i=0;i<n;i++){
   let b=document.createElement('button'),can=document.createElement('canvas')
   can.width=w;can.height=h;b.type='button';b.appendChild(can);can.setAttribute('aria-hidden','true')
   b.setAttribute('aria-label',t(blocks?'cell':'seq')+(isZh?'':' ')+(i+1)+(isZh&&!blocks?'帧':''))
   sprite(can.getContext('2d'),image,i%8,blocks?Math.floor(i/8):clip,w,h,0,0)
   b.onclick=()=>{hold=true;cell=i;drawSprite(true)}
   holder.appendChild(b)
 }
 D.sheet=actor;D.clip=clip;spriteElapsed=0;drawSprite(true)
}
function drawSprite(force=false){
 if(!ready||!force&&frIndex===cell)return
 frIndex=cell;D.frame=cell
 let z=$('enlarge').getContext('2d'),blocks=actor==='tiles',[w,h]=size[actor],scale=blocks?3:2
 z.imageSmoothingEnabled=false;z.clearRect(0,0,64,64)
 sprite(z,pic[blocks?'quay':actor],cell%8,blocks?Math.floor(cell/8):clip,w,h,32-w*scale/2,32-h*scale/2,w*scale,h*scale)
 all('#frames button').forEach((b,i)=>pressed(b,i===cell))
 write('animate',t(hold||freeze?'resume':'hold'))
 write('animCaption',(blocks?t('cell')+' ':isZh?'帧 ':'Frame ')+String(cell+1).padStart(2,'0')+' / '+(blocks?'24':'08'))
}
function tick(){
 if(view==='play'){
   if(demo){
    if(q.age===383)q.reset()
    q.auto()
   }else{
    let val=[...held.values(),...[...keys].map(mapKey)]
    const before=q.misses
    q.step(+val.includes('right')-(+val.includes('left')),pending)
    pending=false
    if(before!==q.misses)warning=q.age+84
   }
 }else if(view==='layers')motionTime++
 if(!hold&&actor!=='tiles'){
   spriteElapsed++
   if(spriteElapsed>=(actor==='nell'&&clip===1?5:8)){spriteElapsed=0;cell=(cell+1)%8}
 }
}
function loop(now){
 let ms=last?Math.min(105,now-last):0
 last=now
 if(!freeze&&!document.hidden){
   buffer+=ms
   let n=0
   while(buffer+1e-5>=1000/60){buffer-=1000/60;tick();n++}
   if(n){
    if(view==='play'&&(frameLoop++%3===0||q.won)){D.x=q.x;D.ground=q.floor;D.age=q.age;ui()}
    drawSprite()
    if(view==='play'&&(demo||held.size||keys.size||q.floor<0||q.moving||frameLoop%2===0)||view==='layers')render()
   }
 }
 requestAnimationFrame(loop)
}
async function init(){
 setLanguage()
 await Promise.all(['dusk','swell','islet','packet','detail','quay','nell','letter','chime','tern','crab'].map(async name=>{
   let im=new Image()
   pic[name]=im
   await new Promise((ok,fail)=>{im.onload=ok;im.onerror=fail;im.src=name+'.png'})
 }))
 $('fallback').hidden=true
 ready=true
 launch();swap(view);makeCells()
 requestAnimationFrame(loop)
}
init().catch(()=>{D.ready='error';write('how',t('hard'))})
})()
