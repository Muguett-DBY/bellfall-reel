/*! Chain Mail | Yiping Su */
(() => {
 const lang=new URL(location.href).searchParams.get('lang')
 const show=()=>document.body.dataset.count=window.POST_ROUTES.length
 function script(file){
  return new Promise((ok,no)=>{
   const s=document.createElement('script')
   s.src=file
   s.onload=ok
   s.onerror=no
   document.head.append(s)
  })
 }
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 async function run(){
  let fragment=location.hash
  if(fragment.startsWith('#review-')){
   if(!/^#review-[A-Za-z0-9_-]{43}$/.test(fragment))throw Error('Bad review link')
   const value=fragment.slice(8).replace(/-/g,'+').replace(/_/g,'/')
   const key=await crypto.subtle.importKey('raw',decode(value+'='),'AES-GCM',false,['decrypt'])
   await script('delivery.js')
   const sealed=decode(window.POST_SACK)
   const opened=await crypto.subtle.decrypt({name:'AES-GCM',iv:sealed.slice(0,12)},key,sealed.slice(12))
   const post=JSON.parse(new TextDecoder().decode(opened))
   if(post.letters?.length!==24||!/^data:image\/webp;base64,/.test(post.images))throw Error('Bad data')
   window.POST_IMAGES=post.images;window.POST_ROUTES=post.letters
   delete window.POST_SACK
  }
  show()
  await script('post.js')
 }
 run().catch(()=>{
   document.body.dataset.edition='error'
   const line=document.getElementById('clue')
   line.textContent=lang==='zh'?'请使用完整试玩链接，或打开公开体验版。':'Open the complete review link or use the six-letter preview.'
   const a=document.createElement('a')
   a.href='index.html'+(lang==='zh'?'?lang=zh':'')
   a.textContent=lang==='zh'?'开始试玩':'Play the preview'
   document.getElementById('join').replaceChildren(a)
   document.getElementById('stage').hidden=true
 })
})()
