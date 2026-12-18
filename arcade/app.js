'use strict'
const players=[...document.querySelectorAll('video')]
const btn=document.querySelector('#gif'),figure=document.querySelector('#tilt')
const toggle=(state)=>{
 if(state)players.forEach(v=>v.pause())
 if(state!==btn.classList.contains('running')){
  figure.src=state?'wobble.gif':'wobble.jpg'
  btn.classList.toggle('running',state)
  btn.textContent=state?'Stop loop':'Play loop'
 }
}
function exclusive(active){
 for(const film of players)if(film!==active&&!film.paused)film.pause()
 toggle(false)
}
for(const el of players){
 const button=el.parentElement.querySelector('button')
 const restore=()=>{
  button.hidden=false
  el.controls=false
 }
 const request=()=>{
  exclusive(el)
  el.controls=true
  button.hidden=true
  if(el.ended)el.currentTime=0
  el.focus({preventScroll:true})
  el.play().catch(()=>{el.controls=true;button.hidden=true})
 }
 el.addEventListener('play',()=>{
  exclusive(el)
  el.controls=true
  button.hidden=true
 })
 el.addEventListener('ended',()=>{
  const focused=document.activeElement===el
  button.setAttribute('aria-label','Replay '+el.closest('article').querySelector('h2').textContent)
  restore()
  if(focused)button.focus({preventScroll:true})
 })
 el.addEventListener('error',()=>{el.controls=true;button.hidden=true})
 button.addEventListener('click',request)
 el.addEventListener('click',()=>{if(!button.hidden)request()})
 if(!el.error)restore()
}
btn.addEventListener('click',()=>toggle(!btn.classList.contains('running')))
btn.hidden=false
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)exclusive(null)
})
