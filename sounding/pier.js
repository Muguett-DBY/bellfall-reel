(() => {
  'use strict'
  const one = s => document.querySelector(s)
  const video = one('#movie'), start = one('#watch'), nav = one('#cuts')
  const track = one('track')
  if (location.protocol === 'file:') {
    const direct = new Blob(["WEBVTT\n\n00:00:00.000 --> 00:00:03.875\n[Clock ticks under a soft, rising chord]\n\n00:00:04.000 --> 00:00:07.875\n[Two quick clicks. A low beat comes in.]\n\n00:00:08.000 --> 00:00:12.875\n[Bells play over a steady tick]\n\n00:00:17.300 --> 00:00:23.850\n[A ratchet spins, slows and clicks shut]\n\n00:00:24.000 --> 00:00:27.800\n[A soft brushing sound]\n\n00:00:28.000 --> 00:00:33.625\n[The bass fades. A single bell rings.]\n\n00:00:33.750 --> 00:00:37.875\n[The beat returns]\n\n00:00:38.000 --> 00:00:41.958\n[The last chord rings out]\n"],{type:'text/vtt'})
    track.src = URL.createObjectURL(direct)
  } else track.src = track.dataset.src
  const cuts = [...nav.querySelectorAll('button')]
  const value = one('#tc'), hand = one('#hand'), marks = one('#marks')
  const notice = one('#notice'), slider = one('#slider')
  const switches = [...document.querySelectorAll('.swatches button')]
  for (let i = 0; i < 60; i++) {
    const stroke = document.createElementNS('http://www.w3.org/2000/svg','line')
    for (const [k,v] of Object.entries({ x1:50,x2:50,y1:7,y2:i%5?10:15,
      stroke:i===0?'#ff7543':'#f7f1de','stroke-width':i%5?1:2.2,transform:'rotate('+6*i+' 50 50)' }))
      stroke.setAttribute(k,v)
    marks.appendChild(stroke)
  }
  const update = () => {
    const t = video.currentTime || 0
    value.textContent = '00:' + String(Math.min(42,Math.floor(t+.015))).padStart(2,'0')
    hand.setAttribute('transform','rotate('+t*6+' 50 50)')
    const current = cuts.filter(b=>Number(b.dataset.t)<=t+.01).pop()
    for (const b of cuts) {
      if (b===current) b.setAttribute('aria-current','true')
      else b.removeAttribute('aria-current')
    }
  }
  function showMovie() {
    video.controls = true
    start.hidden = true
    notice.textContent = ''
  }
  function playAt(sec,focus) {
    showMovie()
    if (focus) video.focus({preventScroll:true})
    if (sec !== undefined) video.currentTime = sec
    const action = video.play()
    if (action) action.catch(e => {
      if(e.name!=='AbortError') notice.textContent = 'Use the video controls or open the MP4 directly.'
    })
  }
  if (video.canPlayType('video/mp4')) {
    video.controls = false
    start.hidden = false
    nav.hidden = false
    video.addEventListener('click',()=>{ if (!start.hidden) playAt(0,true) })
    start.addEventListener('click',()=>playAt(0,true))
    video.addEventListener('play',showMovie)
    video.addEventListener('ended',()=>{
      video.controls = false
      start.hidden = false
      start.querySelector('span').textContent = 'Replay'
      update()
    })
    video.addEventListener('pause',update)
    video.addEventListener('timeupdate',update)
    video.addEventListener('seeked',update)
    video.addEventListener('error',()=>{
      showMovie()
      notice.textContent = 'Playback failed. Open the MP4 or read the film notes.'
    })
    cuts.forEach(b=>b.addEventListener('click',()=>playAt(Number(b.dataset.t),false)))
  }
  const move = n => {
    slider.value = n
    slider.closest('.divide').style.setProperty('--split',slider.value+'%')
    slider.setAttribute('aria-valuetext',slider.value+'% midnight, '+(100-Number(slider.value))+'% copper')
    for (const b of switches)
      b.setAttribute('aria-pressed',String(b.dataset.value===slider.value))
  }
  switches.forEach(b=>b.addEventListener('click',()=>move(b.dataset.value)))
  slider.addEventListener('input',()=>move(slider.value))
  move(slider.value)
  update()
})()
