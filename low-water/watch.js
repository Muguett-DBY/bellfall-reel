'use strict'
;(()=>{
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
const zh=new URL(location.href).searchParams.get('lang')==='zh'
const say=(en,cn)=>zh?cn:en
if(zh){
 document.documentElement.lang='zh-Hans'
 document.title='Low Water · 落潮 · 苏一平'
 all('[data-zh]').forEach(el=>el.textContent=el.dataset.zh)
 all('[data-alt]').forEach(el=>el.alt=el.dataset.alt)
 all('[data-label]').forEach(el=>el.setAttribute('aria-label',el.dataset.label))
 Object.assign($('#lang'),{href:'./',textContent:'EN',hreflang:'en',lang:'en'})
 $('#works').href='../work/?view=film&lang=zh'
}
const canvas=$('#stage'),video=$('#film'),curtain=$('.curtain'),progress=$('progress'),play=$('#watch'),launch=$('#launch'),status=$('#status')
const controls=all('[data-cmd]'),actions=['Watch','Walk','Hail','Lift','Listen']
const buttons=new Map(controls.map(b=>[b.dataset.cmd,b]))
const cmd=s=>{if(typeof window.lowWaterCommand==='function')window.lowWaterCommand(s)}
let view='guide',live=false,loading=false,engine,state,freezeOnReturn=false,watchdog,loadId=0
function show(next){
 view=next
 if(next!=='film')video.pause()
 if(next!=='live'&&live&&state&&!state.hold){
    freezeOnReturn=true
    cmd('hold')
 }
 $('#guide').hidden=next!=='guide'
 $('#deck').hidden=next!=='live'
 $('#stilltext').hidden=next!=='film'
 $('#cover').hidden=next!=='guide'
 video.hidden=next!=='film'
 canvas.hidden=next!=='live'
 play.setAttribute('aria-pressed',String(next==='film'))
 launch.setAttribute('aria-pressed',String(next==='live'))
}
function focusView(){
 const box=$('#frame').getBoundingClientRect()
 if(box.top<-2||box.bottom>window.innerHeight)$('#frame').scrollIntoView({block:'start'})
}
function update(s){
 state=s
 for(const [k,b] of buttons){
    if(!b.hasAttribute('aria-pressed'))continue
    b.setAttribute('aria-pressed',String(actions.includes(k)?k===s.action:k==='lamp'?s.tool:k==='lod'?s.far:Boolean(s[k])))
 }
 const tris=(s.far?(s.coat?7006:7288):(s.coat?18390:20284))+(s.tool?1856:1822)
 const item=s.tool?say('lantern','提灯'):say('pail','水桶')
 const detail=s.far?say('far','远景'):say('near','近景')
 $('.readout').textContent=say('Body, kit and '+item+' · '+detail+' · '+tris.toLocaleString('en-US')+' triangles. Drag to orbit.','身体、服装和'+item+' · '+detail+' · '+tris.toLocaleString('en-US')+' 个三角形。可拖动旋转。')
}
function failure(text){
 clearTimeout(watchdog)
 ++loadId
 if(engine)try{engine.requestQuit()}catch{}
 live=false;loading=false
 engine=null;state=null;freezeOnReturn=false
 curtain.hidden=true;launch.disabled=false
 show('guide')
 status.textContent=text
}
function bootScript(){
 return new Promise((resolve,reject)=>{
    if(typeof Engine==='function'){resolve();return}
    const el=document.createElement('script')
    el.onload=resolve;el.onerror=reject
    el.src='harbour.js'
    document.head.append(el)
 })
}
const unsupported=say('This browser needs WebGL 2, WebAssembly and gzip streams for live 3D. The film is available below.','实时演示需要浏览器支持 WebGL 2、WebAssembly 和 gzip 流。可点击下方播放短片。')
const failed=say('The scene could not start. Try the film, or reload this page to try 3D again.','实时场景未能启动，可以先看短片，或刷新页面重试。')
async function start(){
 if(loading||view==='live')return
 status.textContent=''
 if(live){
    show('live')
    if(freezeOnReturn){
       if(state.hold)cmd('hold')
       freezeOnReturn=false
    }
    focusView()
    return
 }
 if(location.protocol==='file:'){failure(say('For live 3D, open this page over HTTP or HTTPS. The local film is also available.','实时场景需要通过 HTTP 或 HTTPS 打开。也可直接播放本地短片。'));return}
 if(!window.DecompressionStream||!window.WebAssembly){failure(unsupported);return}
 const run=++loadId
 loading=true;launch.disabled=true
 show('guide')
 $('#phase').textContent=say('Loading the harbour…','正在载入码头…')
 curtain.hidden=false
 progress.removeAttribute('value')
 focusView()
 watchdog=setTimeout(()=>{if(loading&&loadId===run)failure(failed)},80000)
 try{
    await bootScript()
    if(loadId!==run)return
    if(Engine.getMissingFeatures({threads:false}).length){failure(unsupported);return}
    window.lowWaterState=data=>{
        if(run!==loadId)return
        const s=JSON.parse(data)
        if(!live){
            if(s.joints!==35){failure(failed);return}
            live=true;loading=false
            clearTimeout(watchdog)
            curtain.hidden=true;launch.disabled=false
            show('live')
        }
        update(s)
    }
    canvas.hidden=false
    engine=new Engine({...window.keeperEngineConfig,args:['--audio-driver','Dummy'],canvas})
    await engine.startGame({
        canvas,
        onProgress:(done,total)=>{
           if(run!==loadId||!loading)return
           if(total>0&&done>=0){
              progress.value=Math.min(100,Math.round(100*done/total))
              if(done>=total)$('#phase').textContent=say('Starting Godot…','正在启动 Godot…')
           }
        },
        onExit:()=>{if(run===loadId)failure(failed)}
    })
 }catch(err){if(run===loadId){console.warn(String(err));failure(failed)}}
}
canvas.addEventListener('webglcontextlost',()=>{if(live||loading)failure(failed)})
launch.addEventListener('click',start)
for(const [k,b] of buttons)b.addEventListener('click',()=>{if(live&&view==='live')cmd(k)})
play.addEventListener('click',()=>{
 if(loading)failure('')
 status.textContent=''
 const replay=view==='film'
 show('film')
 if(!video.hasAttribute('src')){
    video.src='brin.mp4'
    video.load()
 }
 if(replay&&!video.paused)video.currentTime=0
 video.play().catch(()=>{if(view==='film')status.textContent=say('Use the video controls or open the MP4 link.','请使用视频播放控件或直接打开 MP4 链接。')})
 focusView()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
    if(view==='film')video.pause()
    if(view==='live'&&live&&state&&!state.hold)cmd('hold')
 }
})
})()
