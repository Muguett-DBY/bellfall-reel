'use strict'
;(()=>{
 const demo=document.body.dataset.mode==='sample'
 const selector=document.querySelector('.selector')
 if(selector){
  const mast=document.querySelector('.yard .view')
  const base=new URL('.',mast.src)
  const labels={picket:'Open pickets',privacy:'Privacy panels'}
  const alt={picket:'White pickets and a low walk gate keep the front porch in view.',privacy:'Solid white panels shield the front garden, with a gate across the same path.'}
  const urls=[...document.querySelectorAll('[data-quote]')].map(a=>[a,new URL(a.href)])
  const set=()=>{
   const value=selector.querySelector('input:checked').value
   if(!Object.hasOwn(labels,value))return
   mast.srcset=new URL(value+'-sm.webp',base).href+' 760w, '+new URL(value+'.webp',base).href+' 1520w'
   mast.src=new URL(value+'.webp',base).href
   mast.alt=alt[value]
   document.querySelector('#label').textContent=labels[value]
   for(const [a,u] of urls){
    u.searchParams.set('style',value)
    a.href=u.href
   }
  }
  selector.hidden=false
  selector.addEventListener('change',set)
  window.addEventListener('pageshow',set)
 }
 const form=document.querySelector('#quote')
 if(!form)return
 if(!demo){
  if(!document.querySelector('#preview').hidden)document.querySelector('#done').focus()
  else if(!document.querySelector('#feedback').hidden)document.querySelector('#feedback').focus()
  return
 }
 const preview=document.querySelector('#preview')
 const again=document.querySelector('#again')
 const choices=['area','style','gate']
 const args=new URL(location.href).searchParams
 for(const key of choices){
  const el=form.elements.namedItem(key)
  if([...el.options].some(o=>o.value===args.get(key)))el.value=args.get(key)
 }
 const length=form.elements.namedItem('length')
 const n=args.get('length')||''
 if(/^[1-9][0-9]{0,2}$/.test(n)&&Number(n)>=8&&Number(n)<=600)length.value=n
 const choice=key=>form.elements.namedItem(key).selectedOptions[0].textContent.trim()
 form.addEventListener('submit',e=>{
  e.preventDefault()
  if(!form.reportValidity())return
  const parts=[choice('area'),choice('style'),length.value+' ft',choice('gate')]
  document.querySelector('#result').textContent=parts.join(' / ')
  preview.hidden=false
  form.hidden=true
  document.querySelector('#done').focus()
 })
 again.addEventListener('click',e=>{
  e.preventDefault()
  form.hidden=false
  preview.hidden=true
  form.elements.namedItem('area').focus()
 })
 document.querySelector('#run').disabled=false
})()
