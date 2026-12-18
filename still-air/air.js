'use strict'
;(()=>{
 const find=id=>document.getElementById(id)
 const data=window.STILL_AIR
 const video=find('reel'),start=find('go')
 const cursor=find('cursor'),needle=find('needle'),dot=find('dot')
 const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
 const beats=[...document.querySelectorAll('.beats button')]
 const captions=['A dim pink seam between two white tepals.','Two spreading tepals reveal the red stamens in a closer view.','The camera draws back and the inner row settles.','A blush-coloured fold fills the lower edge of the frame.','The cone moves back towards the middle of the flower.','In a tight crop the amber centre stands out against pale pink.']
 const target=f=>Math.max(0,Math.min(959,Math.round(f)))
 const y=n=>Math.round((56-n*.052)*10)/10
 find('signal').setAttribute('d',data.pulse.map((v,i)=>(i?'L':'M')+i+' '+y(v)).join(' '))
 const mark=f=>{
  const n=target(f)
  const t=n/24
  const label=fmt(t)
  cursor.value=String(n)
  cursor.setAttribute('aria-valuetext',label+', frame '+(n+1)+' of 960')
  needle.setAttribute('transform','translate('+Math.min(959,Math.max(n,1))+' 0)')
  dot.setAttribute('cx',n)
  dot.setAttribute('cy',y(data.pulse[n]))
  find('elapsed').textContent=label
  beats.forEach((b,i)=>b.setAttribute('aria-current',String(data.departures[i]<=t&&(i===4||data.departures[i+1]>t))))
 }
 const reveal=()=>{
  start.hidden=true
  video.controls=true
 }
 const play=()=>{
  reveal()
  video.focus({preventScroll:true})
  video.play().catch(()=>{video.controls=true})
 }
 let pending=null
 const seek=n=>{
  const frame=target(n)
  video.pause()
  reveal()
  mark(frame)
  if(video.readyState>=1&&Number.isFinite(video.duration)){
   pending=null
   video.currentTime=frame/24
  }else{
   const need=pending===null
   pending=frame
   if(need)video.load()
  }
 }
 const sync=()=>{
  if(pending===null&&!video.seeking)mark(Math.floor(video.currentTime*24+.001))
 }
 let task=0
 const onframe=()=>{sync();if(!video.paused&&!video.ended)task=requestAnimationFrame(onframe)}
 video.addEventListener('play',()=>{
  reveal()
  cancelAnimationFrame(task)
  task=requestAnimationFrame(onframe)
 })
 video.addEventListener('pause',()=>cancelAnimationFrame(task))
 // WebKit on some desktop systems pauses at a native loop point. Use the
 // ended event in scripted playback. Without scripts the HTML loop remains.
 video.loop=false
 video.addEventListener('ended',()=>{
  if(pending!==null||video.error)return
  video.currentTime=0
  video.play().catch(()=>{video.controls=true})
 })
 video.addEventListener('error',()=>{reveal();pending=null})
 video.addEventListener('loadedmetadata',()=>{if(pending!==null)seek(pending)})
 video.addEventListener('seeked',sync)
 video.addEventListener('timeupdate',sync)
 video.addEventListener('click',()=>{if(!start.hidden)play()})
 if(!video.error){video.controls=false;start.hidden=false}
 start.addEventListener('click',play)
 cursor.addEventListener('input',()=>seek(Number(cursor.value)))
 beats.forEach((b,i)=>{
  const frame=data.peaks[i]
  b.querySelector('small').textContent=(frame/24).toFixed(1)+'s'
  b.setAttribute('aria-label','Peak '+(i+1)+' at '+(frame/24).toFixed(1)+' seconds')
  b.addEventListener('click',()=>seek(frame))
 })
 mark(0)
 document.querySelector('.score').hidden=false
 const curves=data.long
 const point=v=>(59-v*54).toFixed(1)
 let path='M0 '+point(curves[0][3])+' '
 curves.forEach(([first,top,height,low],i)=>{
  const next=curves[(i+1)%curves.length]
  const end=i===curves.length-1?14400:next[0]
  const t1=(first+top)/20,t2=(top+end)/20
  path+='C'+t1+' '+point(low)+' '+t1+' '+point(height)+' '+(top/10)+' '+point(height)+' '
  path+='C'+t2+' '+point(height)+' '+t2+' '+point(next[3])+' '+(end/10)+' '+point(next[3])+' '
 })
 find('pattern').setAttribute('d',path)
 find('overview').hidden=false
 const links=[...document.querySelectorAll('.plate')]
 const update=i=>{
  const image=find('chosen').querySelector('img')
  const key=data.stills[i]
  image.src=key.filename
  image.alt=captions[i]
  find('position').textContent=fmt(key.seconds)
  find('phase').textContent='Movement '+key.phrase+' of 75'
  find('instant').setAttribute('transform','translate('+Math.max(1.5,key.seconds*2.4)+' 0)')
  links.forEach((link,n)=>link.setAttribute('aria-pressed',String(i===n)))
 }
 links.forEach((link,i)=>{
  link.setAttribute('role','button')
  link.setAttribute('aria-label','Show still at '+fmt(data.stills[i].seconds))
  link.setAttribute('aria-controls','chosen')
  link.addEventListener('click',e=>{e.preventDefault();update(i)})
  link.addEventListener('keydown',e=>{
   if(e.key===' '){e.preventDefault();update(i)}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    const next=(i+(e.key==='ArrowRight'?1:5))%6
    links[next].focus()
    update(next)
   }
  })
 })
 update(0)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
})()
