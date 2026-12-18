'use strict'
const $=id=>document.querySelector(id)
const film=$('video'), launch=$('#play'), clock=$('#clock'), speed=$('#slow')
const chapters=Array.from(document.querySelectorAll('nav button'))
const stills=Array.from(document.querySelectorAll('.markers button'))
const markers=chapters.concat(stills)
const fmt=n=>String(n).padStart(2,'0')
const frame=()=>Math.min(659,Math.floor(film.currentTime*30+.00001))
let previous=-1,painting=0

function show(){
  const n=frame()
  if(n===previous)return
  previous=n
  clock.textContent='00:'+fmt(Math.floor(n/30))+':'+fmt(n%30)
  function set(el,active){
    if(active)el.setAttribute('aria-current','true')
    else el.removeAttribute('aria-current')
  }
  chapters.forEach((el,i)=>set(el,n>=Number(el.dataset.frame)&&n<Number(chapters[i+1]?.dataset.frame??660)))
  stills.forEach(el=>set(el,n===Number(el.dataset.frame)))
}
function animate(){
  show()
  if(!film.paused)painting=requestAnimationFrame(animate)
}
function reveal(){
  launch.hidden=true
  film.controls=true
}
function transport(){
  const paused=film.paused
  $('#toggle').setAttribute('aria-label',paused?'Play':'Pause')
  $('#icon').setAttribute('d',paused?'M4 1 19 10 4 19Z':'M4 2h4v16H4zM12 2h4v16h-4z')
}
function fail(){
  reveal()
  $('#error').hidden=false
}
async function play(){
  reveal()
  try{await film.play()}catch(err){if(err.name!=='AbortError')fail()}
}
function seek(n,resume=false){
  reveal()
  n=Math.max(0,Math.min(659,n))
  if(!resume){film.pause();film.controls=false;transport()}
  film.currentTime=(n+.24)/30
  show()
  if(resume)play()
}
function jump(){
  const id=location.hash.slice(1)
  const marker=markers.find(el=>el.dataset.key===id)
  if(marker)seek(Number(marker.dataset.frame))
}
function step(d){seek(frame()+d)}
if(!film.canPlayType('video/mp4'))fail()
else {
  film.controls=false
  for(const q of ['#play','nav','.shuttle','.inspect'])$(q).hidden=false
  launch.addEventListener('click',()=>{film.currentTime=0;play()})
  $('#toggle').addEventListener('click',()=>{if(film.paused)play();else film.pause()})
  film.addEventListener('click',()=>{if(!film.controls)play()})
  film.addEventListener('play',()=>{
    reveal();transport();cancelAnimationFrame(painting);animate()
  })
  film.addEventListener('pause',()=>{cancelAnimationFrame(painting);transport();show()})
  film.addEventListener('ended',()=>{
    film.controls=false
    launch.querySelector('span').textContent='Replay'
    launch.hidden=false
  })
  for(const k of ['seeked','loadedmetadata','timeupdate'])film.addEventListener(k,show)
  film.addEventListener('error',fail)
  if(film.error)fail()
  $('#back').addEventListener('click',()=>step(-1))
  $('#forward').addEventListener('click',()=>step(1))
  speed.addEventListener('click',()=>{film.playbackRate=film.playbackRate===.5?1:.5})
  film.addEventListener('ratechange',()=>speed.setAttribute('aria-pressed',String(film.playbackRate===.5)))
  for(const el of markers)el.addEventListener('click',()=>{
    seek(Number(el.dataset.frame),chapters.includes(el))
    const pos=film.getBoundingClientRect()
    if(pos.top<0||pos.bottom>innerHeight)film.scrollIntoView({block:'start'})
  })
  addEventListener('hashchange',jump)
  addEventListener('keydown',e=>{
    if(![',','.'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
    if(!e.target.closest('.desk')||e.target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
    e.preventDefault()
    step(e.key==='.'?1:-1)
  })
  if(film.readyState>=1)jump()
  else film.addEventListener('loadedmetadata',jump,{once:true})
  show()
}
