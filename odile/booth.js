'use strict'
// Times are first displayed frames in the silent reel. An optional second
// number selects a particular hold without clamping the next playback.
const cues = [
 [0, 'Breathing'], [6, 'Forward fold', 8.04], [9.875, 'Hands behind', 11.32],
 [13.042, 'Lunge', 15.34], [18, 'Wave'], [21, 'Nod'], [23.5, 'Beckon'],
 [27, 'Celebration'], [30, 'Eyes and mouth'], [32.8, 'Speech poses']
]
const byID = id => document.getElementById(id)
const film=byID('film'), proof=byID('proof'), queue=byID('queue')
const targets = ["neutral","browDownLeft","browDownRight","browInnerUp","browOuterUpLeft","browOuterUpRight","cheekPuff","cheekSquintLeft","cheekSquintRight","eyeBlinkLeft","eyeBlinkRight","eyeLookDownLeft","eyeLookDownRight","eyeLookInLeft","eyeLookInRight","eyeLookOutLeft","eyeLookOutRight","eyeLookUpLeft","eyeLookUpRight","eyeSquintLeft","eyeSquintRight","eyeWideLeft","eyeWideRight","jawForward","jawLeft","jawOpen","jawRight","mouthClose","mouthDimpleLeft","mouthDimpleRight","mouthFrownLeft","mouthFrownRight","mouthFunnel","mouthLeft","mouthLowerDownLeft","mouthLowerDownRight","mouthPressLeft","mouthPressRight","mouthPucker","mouthRight","mouthRollLower","mouthRollUpper","mouthShrugLower","mouthShrugUpper","mouthSmileLeft","mouthSmileRight","mouthStretchLeft","mouthStretchRight","mouthUpperUpLeft","mouthUpperUpRight","noseSneerLeft","noseSneerRight","tongueOut","viseme_sil","viseme_PP","viseme_FF","viseme_TH","viseme_DD","viseme_kk","viseme_CH","viseme_SS","viseme_nn","viseme_RR","viseme_aa","viseme_E","viseme_ih","viseme_oh","viseme_ou"]
const pad = x=>String(x).padStart(2,'0')
for (const [start,title,hold] of cues) {
 const line=document.createElement('div')
 const play=document.createElement('button')
 play.type='button'
 const time=document.createElement('span')
 time.textContent='00:'+pad(Math.floor(start))
 play.append(time,document.createTextNode(title))
 play.setAttribute('aria-label','Play '+title)
 play.addEventListener('click',()=>seek(start,title,false))
 line.appendChild(play)
 if(hold) {
  const freeze=document.createElement('button')
  freeze.type='button'
  freeze.className='still'
  freeze.textContent='Hold'
  freeze.setAttribute('aria-label','Hold '+title.toLowerCase()+' pose')
  freeze.addEventListener('click',()=>seek(hold,title,true))
  line.appendChild(freeze)
 }
 queue.append(line)
}
let version=0
function seek(to,title,hold){
 const ticket=++version
 film.pause()
 proof.pause()
 const display=byID('notice')
 const run=()=>{
  if(ticket!==version)return
  proof.currentTime=to
  display.textContent=(hold?'Held pose · ':'From cue · ')+title
  if(!hold)proof.play().catch(()=>{
   if(ticket===version)display.textContent=title+' · Press play on the recording.'
  })
 }
 if(proof.readyState===0){
  proof.addEventListener('loadedmetadata',run,{once:true})
  if(proof.networkState!==2)proof.load()
 }else run()
 if(matchMedia('(max-width: 740px)').matches){
  const rect=proof.getBoundingClientRect()
  if(rect.top<0||rect.bottom>innerHeight)proof.scrollIntoView({block:'center'})
 }
}
function note(){
 const t=proof.currentTime
 let selected=0
 for(let i=0;i<cues.length;i++)if(cues[i][0]<=t+.001)selected=i
 for(const [i,row]of [...queue.children].entries()){
  if(i===selected)row.firstElementChild.setAttribute('aria-current','true')
  else row.firstElementChild.removeAttribute('aria-current')
 }
}
proof.addEventListener('timeupdate',note)
proof.addEventListener('seeked',note)
proof.addEventListener('play',()=>{film.pause();byID('notice').textContent='Seven actions · Three.js capture · 24 fps'})
film.addEventListener('play',()=>{++version;proof.pause()})
proof.addEventListener('ended',()=>{byID('notice').textContent='End of recording · Choose a cue to replay'})
proof.addEventListener('error',()=>{byID('notice').textContent='Playback unavailable. Open the recording directly.'})
const target=byID('target'),neutral=byID('neutral'),choices=byID('shape'),compare=byID('flip')
const groupNames=[[1,'Brows'],[6,'Cheeks'],[9,'Eyes'],[23,'Jaw'],[27,'Mouth'],[50,'Nose'],[52,'Tongue'],[53,'Speech']]
let group
function caption(name){
 const s=name.replace('viseme_','Viseme ').replace(/([a-z])([A-Z])/g,'$1 $2')
 return s.slice(0,1).toUpperCase()+s.slice(1)
}
for(let i=1;i<targets.length;i++){
 const pair=groupNames.find(([index])=>index===i)
 if(pair){group=document.createElement('optgroup');group.label=pair[1];choices.append(group)}
 group.append(new Option(caption(targets[i]),String(i)))
}
let current=9
function showBase(on){
 target.hidden=on
 neutral.hidden=!on
 compare.setAttribute('aria-pressed',String(on))
 compare.textContent=on?'Return to selected pose':'Compare with neutral'
 byID('tag').textContent=on?'Neutral':targets[current]
 byID('framecount').textContent=on?'00 / 67':pad(current)+' / 67'
}
function setTarget(index){
 current=1+((index-1+67)%67)
 if(target.getAttribute('src')!=='face-'+pad(current)+'.webp')target.src='face-'+pad(current)+'.webp'
 target.alt='Odile · '+caption(targets[current])
 choices.value=String(current)
 for(const b of document.querySelectorAll('.hot button'))b.setAttribute('aria-pressed',String(Number(b.dataset.frame)===current))
 showBase(false)
}
choices.addEventListener('change',()=>setTarget(Number(choices.value)))
byID('prev').addEventListener('click',()=>setTarget(current-1))
byID('next').addEventListener('click',()=>setTarget(current+1))
compare.addEventListener('click',()=>showBase(neutral.hidden))
for(const b of document.querySelectorAll('.hot button'))b.addEventListener('click',()=>setTarget(Number(b.dataset.frame)))
setTarget(current)
const sets=[
 ['Three views of the same pose.', 'Odile from the front', 'Odile in profile', 'Odile from behind'],
 ['Joint positions in three demanding poses.', 'Side view of a fold with the hip and leg chains marked', 'Rear view of the shoulder, wrist and finger chains', 'Lunge with the skeleton overlaid'],
 ['A smile seen in colour and as triangles.', 'Close view of the smile', 'A side view of the same smile', 'Wireframe over the face in three-quarter view']
]
const viewButtons=document.querySelectorAll('[data-set]')
for(const item of viewButtons)item.addEventListener('click',()=>{
 const set=Number(item.dataset.set)
 for(const b of viewButtons)b.setAttribute('aria-pressed',String(b===item))
 for(const [index,card]of [...byID('cards').children].entries()){
  const frame='view-'+(3*set+index)+'.webp'
  const img=card.querySelector('img')
  img.src=frame
  img.alt=sets[set][index+1]
  card.href=frame
 }
 byID('decktext').textContent=sets[set][0]+' Select an image for the full frame.'
})
