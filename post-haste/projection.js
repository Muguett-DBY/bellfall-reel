'use strict'
;(() => {
  const by=id=>document.getElementById(id)
  const v=by('v'), play=by('play'), lang=by('lang'), direct=by('direct')
  const links=[...document.querySelectorAll('[data-frame]')]
  const format=[...document.querySelectorAll('[data-format]')]
  const copy=[...document.querySelectorAll('[data-zh]')].map(e=>[e,e.textContent])
  const labels={portrait:['9:16','Portrait','竖屏'],square:['1:1','Square','方屏'],wide:['16:9','Landscape','横屏']}
  const set=(el,value)=>el.setAttribute('aria-label',value)
  const url=new URL(location.href)
  const local=url.protocol==='file:'
  let zh=url.searchParams.get('lang')==='zh'
  let shape='portrait',after=null,serial=0,desiredCaption=''
  function memory(){
    if(zh)url.searchParams.set('lang','zh')
    else url.searchParams.delete('lang')
    if(shape==='portrait')url.searchParams.delete('format')
    else url.searchParams.set('format',shape)
    if(!local){
      try{history.replaceState(null,'',url.href)}catch{}
    }
  }
  function localize(){
    document.documentElement.lang=zh?'zh-Hans':'en'
    document.title=zh?'邮差急件 · 苏一平':'Post Haste · Yiping Su'
    for(const [el,txt] of copy)el.textContent=zh?el.dataset.zh:txt
    lang.lang=zh?'en':'zh-Hans'
    lang.textContent=zh?'EN':'中文'
    lang.hidden=false
    set(lang,zh?'Switch to English':'切换中文')
    set(by('formats'),zh?'选择画幅':'Choose a framing')
    set(play,zh?'播放邮差急件':'Play Post Haste')
    for(const b of format){
      const l=labels[b.dataset.format]
      set(b,l[zh?2:1]+' '+l[0])
    }
    nameFilm()
  }
  function nameFilm(){
    const l=labels[shape]
    set(v,(zh?'邮差急件，':'Post Haste, ')+l[zh?2:1]+' '+l[0])
  }
  function clock(t){
    const ticks=Math.max(0,Math.floor(t*24+.000001))
    const pad=k=>String(k).padStart(2,'0')
    by('time').textContent='00:'+pad(Math.floor(ticks/24))+':'+pad(ticks%24)
  }
  function present(){
    const opening=(v.paused&&(v.currentTime<.03||v.ended))
    play.hidden=!!v.error||!opening
    v.controls=!opening||!!v.error
  }
  function caption(tag){
    desiredCaption=tag
    for(const track of v.textTracks)track.mode=tag===track.language?'showing':'disabled'
  }
  function syncCaption(){
    if(!desiredCaption)return
    const tag=desiredCaption, expected=serial
    requestAnimationFrame(()=>{if(tag===desiredCaption&&expected===serial)caption(tag)})
  }
  v.addEventListener('loadedmetadata',syncCaption)
  v.addEventListener('loadeddata',syncCaption)
  for(const item of v.querySelectorAll('track'))item.addEventListener('load',()=>{if(item.srclang===desiredCaption)syncCaption()})
  function launch(){
    v.controls=true
    play.hidden=true
    const attempt=v.play()
    if(attempt&&attempt.catch)attempt.catch(err=>{
      if(err.name!=='AbortError'){v.controls=true;play.hidden=true}
    })
  }
  function cue(t,start){
    const id=++serial
    if(after)v.removeEventListener('loadedmetadata',after)
    const apply=()=>{
      if(id!==serial)return
      after=null
      const goal=Math.min(Math.max(0,t),19.996)
      // Some media pipelines acknowledge a paused seek at zero while swapping files.
      // Correct that one early seek, without overriding a later manual scrub.
      const retry=()=>{
        if(serial!==id||goal<.15||v.currentTime>.1||v.error)return
        requestAnimationFrame(()=>{
          if(id===serial&&!v.seeking&&v.readyState>=1&&v.currentTime<.11)v.currentTime=goal
        })
      }
      if(goal>.15)v.addEventListener('seeked',retry,{once:true})
      v.currentTime=goal
      caption(desiredCaption)
      clock(t)
      if(!start)present()
    }
    if(v.readyState>=1)apply()
    else{after=apply;v.addEventListener('loadedmetadata',after,{once:true})}
    if(start)launch()
  }
  function choose(x,init=false){
    if(!Object.hasOwn(labels,x)||x===shape)return
    const at=v.ended?0:v.currentTime||0,go=!v.paused
    const subs=Array.from(v.textTracks).find(t=>t.mode==='showing')
    if(!init)desiredCaption=subs?subs.language:''
    v.pause()
    shape=x
    document.body.dataset.shape=x
    for(const b of format)b.setAttribute('aria-pressed',String(b.dataset.format===x))
    by('failure').hidden=true
    nameFilm()
    v.poster=x+'.jpg'
    direct.href=x+'.mp4'
    for(const link of links)link.href=x+'.mp4#t='+((Number(link.dataset.frame)-1)/24).toFixed(3)
    if(at||go)v.preload='auto'
    v.src=x+'.mp4'
    v.load()
    if(at||go)cue(at,go)
    else{caption(desiredCaption);present();clock(0)}
    by('announce').textContent=labels[x][0]+' · '+labels[x][zh?2:1]
    memory()
  }
  play.addEventListener('click',()=>{
    if(v.ended)v.currentTime=0
    launch()
    v.focus({preventScroll:true})
  })
  v.addEventListener('click',()=>{if(!v.controls&&v.paused)launch()})
  v.addEventListener('keydown',e=>{
    if(!v.controls&&(e.key===' '||e.key==='Enter')){e.preventDefault();launch()}
  })
  v.addEventListener('error',()=>{present();by('failure').hidden=false;direct.href=shape+'.mp4'})
  v.addEventListener('loadedmetadata',()=>{by('failure').hidden=true})
  for(const k of ['pause','play','ended','seeked'])v.addEventListener(k,present)
  for(const k of ['timeupdate','seeked','ended'])v.addEventListener(k,()=>clock(v.currentTime))
  for(const b of format)b.addEventListener('click',()=>choose(b.dataset.format))
  for(const link of links)link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
    if(v.error){link.href=shape+'.jpg';return}
    e.preventDefault()
    cue((Number(link.dataset.frame)-1)/24,true)
    by('film').scrollIntoView({block:'center'})
    v.focus({preventScroll:true})
  })
  lang.addEventListener('click',()=>{
    zh=!zh
    localize()
    caption(zh?'zh':'')
    memory()
  })
  localize()
  caption(zh?'zh':'')
  choose(url.searchParams.get('format')||'portrait',true)
  clock(0)
  present()
  if(v.error)by('failure').hidden=false
})()
