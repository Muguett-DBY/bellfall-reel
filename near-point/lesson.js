(() => {
'use strict'
const by = id=>document.getElementById(id)
const all = s=>Array.from(document.querySelectorAll(s))
const zh = new URLSearchParams(location.search).get('lang')==='zh'
const words=(en,cn)=>zh?cn:en
if(zh){
  document.documentElement.lang='zh-Hans'
  document.title='近处的焦点 · Yiping Su'
  all('[data-zh]').forEach(n=>n.textContent=n.dataset.zh)
  all('[data-aria]').forEach(n=>n.setAttribute('aria-label',n.dataset.aria))
  by('lang').textContent='English'
  by('lang').lang='en'
  by('lang').href='./'
}
const media=by('movie')
if(zh && media.textTracks.length>1)media.textTracks[1].mode='showing'
for(const b of all('[data-sec]'))b.addEventListener('click',()=>{
  const to=Number(b.dataset.sec)
  if(media.readyState<1)media.addEventListener('loadedmetadata',()=>{media.currentTime=to},{once:true})
  else media.currentTime=to
  media.play().catch(()=>{})
  if(media.getBoundingClientRect().bottom>innerHeight || media.getBoundingClientRect().top<0)media.scrollIntoView({block:'center'})
})
const langlink=by('lang')
langlink.addEventListener('click',()=>{langlink.hash=location.hash})
const stage=by('stage'),gl=by('gl'),ink=by('ink'),c=ink.getContext('2d'),slider=by('focus')
const pins=all('[data-view]'),turns=document.querySelector('.angles'),sim=window.opticalSamples
const pressed=(b,state)=>b.setAttribute('aria-pressed',String(state))
const cap=(v,l,h)=>Math.min(Math.max(l,v),h)
const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
const state={d:4,i:0,view:0,lit:true,yaw:-10,pitch:4}
let engine=null,queued=0,pointer=null,frame=0,glcontext
const rev=()=>state.i+(state.d?41:0)
const sample=()=>sim[rev()]
const speaker=by('speak')
function notify(){
  const s=sample()
  speaker.textContent=words('Lens setting ','调节量 ')+s.a.toFixed(1)+' D. '+by('reading').textContent+' '+by('rel').textContent
}
function diagram(s){
  const z=s.f-24
  const end=165,focus=end+z*83,left=7
  const dy=x=>((focus-x)*.094).toFixed(3)
  const pt=(x,y)=>x.toFixed(3)+' '+y.toFixed(3)
  const branch=(x,y)=>[-1,1].map(k=>'M'+pt(x,39+k*dy(x))+'L'+pt(y,39+k*dy(y))).join(' ')
  by('incident').setAttribute('d',branch(left,end))
  by('dotted').setAttribute('d',z>0?branch(end,focus):'')
  by('crossing').setAttribute('cx',focus.toFixed(3))
  by('reading').textContent=Math.abs(z)<.005?'< 0.01 mm':Math.abs(z).toFixed(2)+' mm'
  by('rel').textContent=z<0?words('in front of the retina','在视网膜前方'):words('behind the retina','在视网膜后方')
}
function update(){
  const d=state.d,i=state.i,s=sample()
  pressed(by('near'),!!d)
  pressed(by('far'),!d)
  slider.value=String(i)
  slider.style.setProperty('--pct',2.5*i+'%')
  const t=s.a.toFixed(1)+' D'
  slider.setAttribute('aria-valuetext',t)
  by('amount').textContent=t
  const replay=(d?i===40:i===0)
  const txt=replay?(d?words('Relax the lens','放松晶状体'):words('Try the near object','换到近处')):(d?words('Focus at 25 cm','对焦到 25 厘米'):words('Focus in the distance','对焦到远处'))
  by('match').querySelector('span').textContent=txt
  by('match').dataset.replay=String(d&&replay)
  by('thick').textContent=s.th.toFixed(2)+' mm'
  by('radius').textContent=s.radius.toFixed(2)+' mm'
  by('pwr').textContent=s.power.toFixed(2)+' D'
  diagram(s);paintSoon()
}
function endMove(){if(frame)cancelAnimationFrame(frame);frame=0}
function move(to){
  endMove()
  const start=state.i,dist=to-start,ms=motion.matches?0:Math.max(235,Math.abs(dist)*27)
  const t0=performance.now()
  function tick(t){
    const u=ms?cap((t-t0)/ms,0,1):1
    const i=Math.round(start+dist*u*u*(3-2*u))
    if(i!==state.i){state.i=i;update()}
    if(u<1)frame=requestAnimationFrame(tick)
    else{frame=0;notify()}
  }
  tick(t0)
}
slider.addEventListener('input',()=>{endMove();state.i=Number(slider.value);update()})
slider.addEventListener('change',notify)
function target(d){endMove();state.d=d;update();notify()}
by('far').onclick=()=>target(0)
by('near').onclick=()=>target(4)
by('match').onclick=()=>{
  if(state.i===0&&state.d===0){target(4);return}
  move(state.d&&state.i<40?40:0)
}
function aim(yaw,pitch){
  state.yaw=cap(yaw,-38,38);state.pitch=cap(pitch,-23,23)
  by('turnLeft').disabled=state.yaw===-38
  by('turnRight').disabled=state.yaw===38
  paintSoon()
}
function changeView(v){
  state.view=v
  pins.forEach((b,i)=>pressed(b,v===i))
  by('light').disabled=v===2
  if(v===2)by('light').setAttribute('aria-pressed','false')
  else pressed(by('light'),state.lit)
  aim([-10,-11,-12][v],[4,2,3][v])
}
pins.forEach((p,i)=>p.onclick=()=>changeView(i))
by('light').onclick=()=>{state.lit=!state.lit;pressed(by('light'),state.lit);paintSoon()}
by('turnLeft').onclick=()=>aim(state.yaw-12,state.pitch)
by('turnRight').onclick=()=>aim(state.yaw+12,state.pitch)
by('resetView').onclick=()=>aim(0,0)
stage.addEventListener('pointerdown',e=>{
  if(!engine||e.button!==0||!e.isPrimary)return
  pointer={x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch,id:e.pointerId}
  stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('pointermove',e=>{
  if(pointer&&pointer.id===e.pointerId)aim(pointer.yaw+(e.clientX-pointer.x)*91/stage.clientWidth,pointer.pitch+(pointer.y-e.clientY)*69/stage.clientHeight)
})
function drop(e){if(pointer&&pointer.id===e.pointerId)pointer=null}
for(const type of ['lostpointercapture','pointerup','pointercancel'])stage.addEventListener(type,drop)
function paintSoon(){
  if(!queued)queued=requestAnimationFrame(draw)
}
let proj,view
function stroke(points,width,color,opacity=1,fill=null){
  if(!points.length)return
  c.globalAlpha=opacity;c.lineJoin='round';c.lineCap='round'
  c.beginPath()
  points.forEach(([x,y],i)=>{if(i)c.lineTo(x,y);else c.moveTo(x,y)})
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(width>0){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  c.globalAlpha=1
}
function path(a,w,col,fill){stroke(a.map(([x,z])=>proj(x,z)),w,col,1,fill)}
function dot([x,y],r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function box(){
  const w=stage.clientWidth,h=stage.clientHeight
  const i=state.view,l=state.i/40
  const is3d=!!engine
  const x=[10.6,5.55,5.18][i],z=[0,.0,5.31-.16*l][i]
  const y=[.0,.23,.0][i],az=is3d?state.yaw*Math.PI/180:0,el=is3d?state.pitch*Math.PI/180:0
  const widthMm=Math.max([36.2,15.,7.8][i],[26.5,13.7,5.03][i]*w/h)
  const scale=w/widthMm,heightMm=h/scale
  const sin=Math.sin,cos=Math.cos
  proj=(a,b,d=0)=>[w*.5+scale*(cos(az)*(a-x)+sin(az)*(d-y)),h*.5-scale*(-sin(az)*sin(el)*(a-x)+cos(az)*sin(el)*(d-y)+cos(el)*(b-z))]
  const ratio=Math.min(2.2,Math.max(1.35,devicePixelRatio||1))
  const raster=[Math.round(w*ratio),Math.round(h*ratio)]
  if(ink.width!==raster[0]||ink.height!==raster[1]){ink.width=raster[0];ink.height=raster[1]}
  c.setTransform(ink.width/w,0,0,ink.height/h,0,0);c.clearRect(0,0,w,h)
  return {x,y,z,w:widthMm,h:heightMm,az,el,scale,pixel:ratio,width:w,height:h,a:state.i*.1}
}
function flat(){
  const at=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  const ln=state.i,quality=view.scale,ratio=ln/40
  const shape=sim[ln].shape
  function arc(x,r0,back,max){
    const a=Math.asin(r0/max),rx=(back-x)/(1+Math.cos(a))
    return at(97,u=>{const k=a+u*(Math.PI-a);return [back-rx*(1+Math.cos(k)),max*Math.sin(k)]})
  }
  function sym(p,k){return p.map(([x,y])=>[x,k*y])}
  const wall=(q,d)=>q.concat(d.slice().reverse())
  const a=arc(2.189,5.5,25.38,12.18)
  const b=arc(2.95,5.46,24.64,11.49),d=arc(3.18,5.43,24.26,11.26),r=arc(3.432,5.4,24.,11.09)
  const full=q=>q.concat(sym(q.slice().reverse(),-1))
  path([[23,0],[27,-1.5],[33,-2.2],[41,-2.9],[40,-6.8],[32,-6.3],[27,-5.2],[23,-3]],1,'#986451','#ab7556')
  path(wall(full(a),full(b)),1.1,'#f6dfc8','#ebd6c3')
  path(wall(full(b),full(d)),1.1,'#724151','#55213d')
  path(wall(full(d),full(r)),1.2,'#ec7659','#de7051')
  const col=c.createLinearGradient(0,0,view.width,0)
  col.addColorStop(0,'#120f24');col.addColorStop(1,'#41162e')
  const sag=(R,q,x)=>x*x/(R+Math.sqrt(R*R-(1+q)*x*x))
  const outer=at(55,t=>[sag(7.72,-.26,t*5.5),5.5*t])
  const inner=at(55,t=>[.55+sag(6.5,0.,5.4*t),5.4*t])
  path(full(r).concat(sym(inner.slice().reverse(),-1),inner),0,'#f47b58',col)
  path(full(r),1.25,'#f47b58')
  for(const k of [1,-1]){
    path(sym(wall(outer,inner),k),1.28,'#c5eafa','#76accd')
    path(sym([[3.01,1.7],[3.36,1.7],[4.39,5.62],[4.11,5.62]],k),1.15,'#fec587','#c2663a')
    const body=at(32,t=>[3.435+4*t,5.42+4.12*t-Math.sin(t*Math.PI)*(1.18+.347*ratio)])
    const muscle=r.slice(0,20).concat(body.slice().reverse())
    path(sym(muscle,k),1.08,'#fe9579','#b73749')
    for(let j=0;j<6;j++){
      const s=shape[j%2][30+Math.floor(j/2)*2]
      path(sym([body[14+j%2],[(body[14][0]+s[0])/2+((j%2)*2-1)*.15*ratio,(body[14][1]+s[1])*.5],s],k),Math.min(2,quality*.037),'#f3daaa')
    }
  }
  let h=shape[0].concat(shape[1].slice().reverse())
  let contour=full(h)
  const rl=c.createLinearGradient(...proj(3.5,0),...proj(7.6,0))
  rl.addColorStop(0,'#a4dcff');rl.addColorStop(.6,'#3c659d');rl.addColorStop(1,'#acd4f4')
  path(contour,1.7,'#c6eaff',rl)
  for(const t of [.93,.7])path(contour.map(([x,y])=>[5.48+(x-5.48)*t**1.26,t*y]),1.01,'#a4d6fb',t===.7?'#386fa6':null)
}
function rayLayer(){
  if(!state.lit||state.view===2)return
  const lines=sample().lines.map(data=>data.map(([x,z])=>proj(x,z,-.15)))
  for(let i=0;i<lines.length;i++) {
    const axis=i===3
    stroke(lines[i],axis?2.5:3.4,'#f98822',axis ? .14 : .2)
    stroke(lines[i],axis ? .74 : 1.36,'#ffe19b',axis ? .88 : .99)
  }
  if(!state.view){
    const p=proj(24,0,-.15)
    const mag=1-cap(Math.abs(sample().f-24)/1.5,0,1)
    const spread=17+12*mag,g=c.createRadialGradient(...p,0,...p,spread)
    g.addColorStop(0,'rgba(255,205,117,'+(.16+.40*mag)+')')
    g.addColorStop(1,'rgba(239,119,24,0)')
    c.fillStyle=g;c.fillRect(p[0]-spread,p[1]-spread,spread*2,spread*2)
  }
}
function guide(x,z,text,u,v,tint){
  const w=view.width,h=view.height
  const [ax,ay]=proj(x,z,-.06)
  if(ax<4||ax>w-4||ay<4||ay>h-4)return
  const pt=w<520?13:w<790?15:16
  c.font='540 '+pt+'px Source, "Microsoft YaHei",sans-serif'
  const ww=c.measureText(text).width
  const tx=cap(u*w,ww/2+10,w-ww/2-10),ty=cap(v*h,pt+7,h-pt-6)
  const x2=tx+Math.sign(ax-tx)*(ww/2+8)
  stroke([[ax,ay],[x2+Math.sign(ax-tx)*14,ty],[x2,ty]],1.25,'#151220',.84)
  stroke([[ax,ay],[x2+Math.sign(ax-tx)*14,ty],[x2,ty]],1,tint,.89)
  dot([ax,ay],3.85,'#131222');dot([ax,ay],2.1,tint)
  c.textBaseline='middle';c.textAlign='center';c.lineWidth=5.4;c.strokeStyle='#0f1023'
  c.lineJoin='round';c.strokeText(text,tx,ty)
  c.fillStyle='#fff7ed';c.fillText(text,tx,ty)
}
function labels(){
  const blue='#b7e0ff',peach='#ffaa8a',gold='#ffe4b0'
  if(engine&&(Math.abs(state.yaw)>21||Math.abs(state.pitch)>14))return
  const i=state.view
  if(i===0){
    guide(1.31,3.72,words('Cornea','角膜'),.116,.23,blue)
    guide(5.88,-2.78,words('Lens','晶状体'),.122,.785,blue)
    guide(23.48,3.52,words('Retina','视网膜'),.91,.217,peach)
  }else if(i===1){
    guide(3.61,3.04,words('Iris','虹膜'),.117,.23,peach)
    guide(5.7,-1.6,words('Lens','晶状体'),.796,.762,blue)
  }else{
    const p=state.i*.025
    guide(4.811,6.17-.17*p,words('Ciliary muscle','睫状肌'),.81,.164,peach)
    guide(5.52-.085*p,5.03-.18*p,words('Zonules','悬韧带'),.825,.57,gold)
    guide(5.1,4.03-.12*p,words('Lens','晶状体'),.16,.86,blue)
  }
}
function draw(){
  queued=0
  if(stage.clientWidth<1||stage.clientHeight<1)return
  view=box()
  if(engine){engine.draw(view)}
  else flat()
  rayLayer();labels()
}
function syncMode(is3d){
  stage.classList.toggle('max',is3d)
  turns.hidden=!is3d
  by('mode').textContent=words(is3d?'3D':'2D',is3d?'三维模型':'二维剖面')
  by('drag').textContent=is3d?words('Drag to turn','拖动旋转'):words('Optical diagram','光学示意')
  stage.dataset.mode=is3d?'3d':'2d'
  paintSoon()
}
function offline(){
  engine=null
  gl.hidden=true
  syncMode(false)
}
const load=(src,after)=>{
  const el=document.createElement('script')
  el.src=src;el.onload=after;el.onerror=offline
  document.head.appendChild(el)
}
function open(){
  if(!window.DecompressionStream||!window.WebGL2RenderingContext)return
  try{glcontext=gl.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})}catch{}
  if(!glcontext)return
  gl.addEventListener('webglcontextlost',e=>{e.preventDefault();offline()},{once:true})
  window.nearPoint={gl:glcontext,canvas:gl,offline,online(obj){engine=obj;gl.hidden=false;syncMode(true)}}
  load('eye.js',()=>load('section.js',()=>{}))
}
document.fonts.ready.then(paintSoon)
new ResizeObserver(paintSoon).observe(stage)
syncMode(false);update();open()
})()
