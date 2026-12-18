'use strict';
const reel=document.getElementById('relay')
const ad=document.getElementById('spot')
const list=Array.from(document.querySelectorAll('[data-sec]'))
const variants=Array.from(document.querySelectorAll('[data-cut]'))
const canPlay=v=>!!v.canPlayType('video/mp4')
function current(els,match){
 for(const el of els)if(el===match)el.setAttribute('aria-current','true')
 else el.removeAttribute('aria-current')
}
function mark(){
 const s=reel.currentTime
 current(list,list.filter(el=>Number(el.dataset.sec)<=s).pop())
}
function observe(v){
 v.addEventListener('play',()=>{if(v===reel)ad.pause();else reel.pause()})
}
function reveal(v){
 const r=v.getBoundingClientRect()
 if(r.top<-4||r.bottom>innerHeight+4)v.scrollIntoView({block:'center',behavior:'instant'})
}
function simple(evt){return evt.button===0&&!evt.ctrlKey&&!evt.shiftKey&&!evt.metaKey&&!evt.altKey}
observe(reel)
observe(ad)
for(const el of list)el.addEventListener('click',evt=>{
 if(!simple(evt)||!canPlay(reel)||reel.error)return
 evt.preventDefault()
 reel.currentTime=Number(el.dataset.sec)
 current(list,el)
 reveal(reel)
 reel.play().catch(()=>{})
})
for(const k of ['loadedmetadata','timeupdate','seeked'])reel.addEventListener(k,mark)
function choose(el,play){
 const cut=el.dataset.cut
 const title=el.querySelector('span').textContent
 if(ad.dataset.cut!==cut){
  const useCC=ad.textTracks.length&&ad.textTracks[0].mode==='showing'
  ad.pause()
  ad.dataset.cut=cut
  ad.poster=cut+'.jpg'
  ad.querySelector('source').setAttribute('src',cut+'.mp4')
  ad.querySelector('track').setAttribute('src',cut+'.vtt')
  ad.setAttribute('aria-label','Nacre Vale, '+title)
  document.getElementById('which').textContent=el.querySelector('b').textContent+' · '+title
  document.getElementById('source').href=cut+'.mp4'
  ad.load()
  if(useCC&&ad.textTracks[0])ad.textTracks[0].mode='showing'
 }
 current(variants,el)
 if(play){
  if(!ad.error)ad.currentTime=0
  reveal(ad)
  ad.play().catch(()=>{})
 }
}
for(const el of variants)el.addEventListener('click',evt=>{
 if(!simple(evt)||!canPlay(ad))return
 evt.preventDefault()
 choose(el,true)
})
ad.dataset.cut='house'
current(variants,variants[0])
const focus=new URLSearchParams(location.search).get('cut')
const alt=variants.find(el=>el.dataset.cut===focus)
if(alt)choose(alt,false)
mark()
