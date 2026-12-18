(() => {
  'use strict'
  const id = s => document.getElementById(s)
  const film = id('film')
  const markers = [...document.querySelectorAll('[data-frame]')]
  const next = id('next'), prev = id('prev'), launch = id('launch'), note = id('notice')
  const fps=30, size=720
  const limit = n => Math.max(0,Math.min(size-1,n))
  const index = () => limit(Math.floor(film.currentTime*fps+.00001))
  const notify = () => {
    launch.hidden=true
    note.hidden=false
    note.textContent='Use the player controls or open the MP4 directly.'
  }
  function display(n=index()) {
    id('counter').textContent='Frame '+(n+1)+' / '+size
    const cue=markers.filter(x=>n>=+x.dataset.frame).at(-1)
    for(const m of markers) {
      if(m===cue) m.setAttribute('aria-current','true')
      else m.removeAttribute('aria-current')
    }
    prev.disabled=n===0
    next.disabled=n>=size-1
  }
  function play(){
    if(film.ended || index()>=size-1)film.currentTime=0
    launch.hidden=true
    note.hidden=true
    film.play().catch(e=>{if(e.name!=='AbortError')notify()})
  }
  let readySeek=null
  function seek(n,go=false){
    n=limit(n)
    film.pause()
    launch.hidden=true
    if(film.readyState===0){
      readySeek=()=>seek(n,go)
      film.preload='auto'
      if(film.networkState===film.NETWORK_EMPTY)film.load()
      return
    }
    readySeek=null
    film.currentTime=(n+.25)/fps
    display(n)
    if(go)play()
  }
  function watch(){
    if(film.paused||film.ended)return
    display()
    requestAnimationFrame(watch)
  }
  film.addEventListener('loadedmetadata',()=>{if(readySeek)readySeek()})
  film.addEventListener('play',()=>{launch.hidden=true;note.hidden=true;watch()})
  film.addEventListener('ended',()=>{launch.hidden=false;launch.setAttribute('aria-label','Replay Kiln');display(size-1)})
  film.addEventListener('seeked',()=>{launch.hidden=true;display()})
  film.addEventListener('pause',()=>display())
  film.addEventListener('error',notify)
  launch.addEventListener('click',play)
  id('replay').addEventListener('click',()=>seek(0,true))
  for(const m of markers)m.addEventListener('click',()=>seek(+m.dataset.frame,true))
  id('impact').addEventListener('click',()=>seek(407))
  next.addEventListener('click',()=>seek(index()+1))
  prev.addEventListener('click',()=>seek(index()-1))
  document.querySelector('nav').hidden=false
  id('replay').hidden=false
  display(0)
  const target=location.hash.slice(1)
  const selected=markers.find(m=>m.dataset.key===target)
  if(target==='impact'||selected){
    seek(selected?+selected.dataset.frame:407)
    launch.hidden=true
  }else if(!film.error)launch.hidden=false
  else notify()
})()