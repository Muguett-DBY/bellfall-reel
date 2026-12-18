const clips = {
  trailer: ['Game trailer', 'A 60-second cut with 41 seconds of browser gameplay. The Blender inserts are labelled on screen. Two missed shots make the player change lanes and try again.'],
  play: ['In the browser', 'Five shots across three levels in a single run. The ball passes straight through the arch on the first try. A shift to the right brings the bridge down.'],
  layout: ['Layout to final', 'Follow the brass bell. The layout and the colour pass share eight camera moves and a single 625-body Blender simulation. Each frame number refers to the vertical spot.'],
  short: ['Vertical spot', 'Three animated targets, each harder to bring down. I framed the vertical camera separately so the outer buoys stay visible during the approach. This is a cinematic concept for the game.']
}
const video=document.querySelector('video'),launch=document.querySelector('.start')
const links=[...document.querySelectorAll('nav a')]
function apply(id) {
  if(!Object.hasOwn(clips,id))id='trailer'
  for(const a of links) {
    if(a.dataset.id===id)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  const [name,description]=clips[id]
  video.parentElement.dataset.shape=id==='short'?'tall':'wide'
  const src='media/'+id+'.mp4'
  if(video.getAttribute('src')!==src) {
    video.pause()
    video.poster='media/'+id+'.jpg'
    video.src=src
    video.load()
  }
  document.title=name+' — Bellfall by Yiping Su'
  video.setAttribute('aria-label',name)
  document.querySelector('#now').textContent=name
  document.querySelector('#summary').textContent=description
  document.querySelector('#mp4').setAttribute('href',src)
  launch.setAttribute('aria-label','Play '+name.toLowerCase())
  launch.hidden=false
}
window.addEventListener('popstate',()=>apply(new URLSearchParams(location.search).get('film')))
launch.onclick=()=>video.play().catch(()=>{launch.hidden=true;video.focus()})
video.addEventListener('play',()=>{launch.hidden=true})
video.addEventListener('ended',()=>{launch.hidden=false;launch.setAttribute('aria-label','Replay this film')})
for(const a of links)a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||location.protocol==='file:')return
  e.preventDefault()
  const k=a.dataset.id
  if(!a.getAttribute('aria-current')){history.pushState({},'',a.href);apply(k)}
  const top=video.getBoundingClientRect().top
  if(top<0||innerWidth<821)video.scrollIntoView({block:'start'})
  if(video.paused)video.play().catch(()=>{launch.hidden=false})
}
apply(new URLSearchParams(location.search).get('film'))