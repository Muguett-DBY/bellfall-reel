'use strict'
;(()=>{
 const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
 const zh=new URL(location.href).searchParams.get('lang')==='zh'
 if(zh){
   document.documentElement.lang='zh-Hans'
   document.title='Colour Cargo · 电车的颜色去哪儿了 · 苏一平'
   all('[data-zh]').forEach(x=>x.textContent=x.dataset.zh)
   all('[data-label]').forEach(x=>x.setAttribute('aria-label',x.dataset.label))
   all('[data-alt]').forEach(x=>x.alt=x.dataset.alt)
   Object.assign($('#lang'),{textContent:'EN',href:'./',lang:'en'})
   $('#other').href='../low-water/?lang=zh'
 }
 const panel=$('.compare'),range=$('#wipe')
 function wipe(n){
    const gray=Math.min(100,Math.max(0,Math.round(n)))
    range.value=String(gray)
    panel.dataset.edge=String(gray===100||gray===0)
    panel.style.setProperty('--p',gray+'%')
    range.setAttribute('aria-valuetext',zh?'灰色 '+gray+'%，彩色 '+(100-gray)+'%':gray+'% grey, '+(100-gray)+'% paint')
 }
 range.addEventListener('input',()=>wipe(range.valueAsNumber))
 $('#allgrey').onclick=()=>wipe(100)
 $('#allpaint').onclick=()=>wipe(0)
 $('#split').onclick=()=>wipe(50)
 wipe(36)
 const shots=all('[data-shot]')
 let order=0
 const loaded=new Map()
 function photo(src){
   if(!loaded.has(src)){
      const im=new Image();im.src=src
      loaded.set(src,im.decode().then(()=>im).catch(e=>{loaded.delete(src);throw e}))
   }
   return loaded.get(src)
 }
 shots.forEach(button=>button.onclick=async()=>{
    const id=++order,i=button.dataset.shot
    const out=$('#viewout')
    panel.setAttribute('aria-busy','true')
    try{
       const [a,b]=await Promise.all(['direct','proof'].map(key=>photo(key+i+'.png')))
       if(id!==order)return
       $('#mask').src=a.src;$('#proof').src=b.src
       shots.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===button)))
       out.textContent=button.querySelector('[data-zh]').textContent
    }catch{
       if(id===order)out.textContent=zh?'未加载，请重试':'Could not load. Try again.'
    }finally{if(id===order)panel.removeAttribute('aria-busy')}
 })
})()
