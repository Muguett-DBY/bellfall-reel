(()=>{
'use strict'
const $=id=>document.getElementById(id)
const {rows,pages,replay}=issue07
const loadPlate=n=>'page-'+String(n===11?6:n).padStart(2,'0')+'.png'
const captions={
  1:'Five required revisions are listed for issue 07.',
  2:'All six bays have windows.',3:'Five windows. The final bay is brick.',
  4:'Only four windows. The final two bays are brick.',
  5:'Two galvanised door sets.',6:'Three blue doors.',11:'The same three blue doors as on page 6.',
  7:'The board has a red face.',8:'The board has a blue face.',
  9:'The only gate drawing in the pack.',10:'Three cabinets with six drawers each.'
}
const notes={
 'A-211':['Allow five windows.','Page 3 shows five glazed bays and a brick infill. The newer P04 sheet shows only four windows, but the issuer marked it as a draft.'],
 'A-312':['Count three, once.','Pages 6 and 11 show the same three doors. Their drawing streams match byte for byte. Adding both rows would double the quantity.'],
 'A-411':['Ask which paint to use.','Pages 7 and 8 carry the same revision. One specifies Oxide red and the other Ink blue. Ask for a corrected drawing before pricing the sign.'],
 'A-513':['Request the missing sheet.','The register asks for P02. The only gate drawing is P01 on page 9. Keep the older sheet for reference and leave the two price inputs empty.'],
 'A-608':['Allow three racks.','Page 10 matches the issue register. Each six-drawer cabinet counts as one rack. The title block confirms three in total.']
}
const label={match:'Checked',repeat:'Count once',conflict:'Conflict',missing:'Missing'}
let current=0
const pageOf=n=>pages.find(p=>p.page===n)
const pending=r=>['conflict','missing'].includes(r.state)
function node(tag,txt,cls=''){
 const el=document.createElement(tag)
 if(txt!=null)el.textContent=txt
 if(cls)el.className=cls
 return el
}
function option(menu,value,txt){
 const el=node('option',txt);el.value=value;menu.append(el)
}
for(const [idx,r] of rows.entries()){
 const btn=node('button')
 btn.type='button'
 const head=node('span',null,'meta')
 head.append(node('span',r.drawing),node('span',r.revision))
 const title=node('span',r.title,'itemtitle')
 const flag=node('span',null,'itemflag')
 flag.append(node('i',null,pending(r)?'warn':'ok'),document.createTextNode(label[r.state]))
 btn.append(head,title,flag)
 btn.onclick=()=>activate(idx)
 $('items').append(btn)
 option($('choose'),String(idx),r.title)
}
const buttons=[...$('items').children]
$('choose').onchange=()=>activate(Number($('choose').value))
$('prev').onclick=()=>activate((current+rows.length-1)%rows.length)
$('next').onclick=()=>activate((current+1)%rows.length)
function activate(idx,focus=false){
 current=idx
 const rec=rows[idx]
 $('choose').value=String(idx)
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)))
 const docs=pages.filter(p=>p.drawing===rec.drawing)
 const menu=$('pages')
 menu.replaceChildren()
 const tabs=new Map()
 const isMain=p=>rec.pages.includes(p.page)
 for(const p of docs){
   const state=p.purpose==='Draft'?'Draft':isMain(p)?(rec.state==='repeat'&&p.page===11?'Copy':rec.state==='conflict'?p.finish:'Issued'):'Earlier'
   const b=node('button')
   b.type='button'
   b.append(node('span',p.revision),node('span',state))
   b.setAttribute('aria-label',p.revision+' '+state+', page '+p.page)
   b.onclick=()=>display(p.page)
   menu.append(b)
   tabs.set(p.page,b)
 }
 const cover=node('button','Register','front')
 cover.type='button';cover.onclick=()=>display(1)
 cover.setAttribute('aria-label','Issue register, page 1')
 menu.append(cover)
 tabs.set(1,cover)
 $('outcome').classList.toggle('hold',pending(rec))
 $('status').textContent=pending(rec) ? 'On hold':'For pricing'
 $('req').textContent=rec.drawing+' / '+rec.revision
 const [verdict,why]=notes[rec.drawing]
 $('verdict').textContent=verdict
 $('why').textContent=why
 $('fields').replaceChildren()
 for(const [key,val] of [['Issue',rec.revision],['Units',rec.units],['Finish',rec.finish]]){
    const group=node('div')
    group.append(node('dt',key),node('dd',val??'Held'))
    $('fields').append(group)
 }
 function display(n){
   for(const [k,b] of tabs.entries())b.setAttribute('aria-pressed',String(k===n))
   const item=pageOf(n)
   $('filepage').textContent='MY-07.pdf  /  '+n+' of 11'
   $('pdf').href='MY-07.pdf#page='+n
   let handling='The register requests '+rec.drawing+' '+rec.revision+'.'
   if(item){
    const rel=item.purpose==='Draft'?'Draft, excluded':!isMain(item)?'Earlier issue, excluded':pending(rec)?'Conflicting copy':(rec.state==='repeat'?'Repeated sheet':'Register match')
    handling=[item.revision,item.finish,item.units+(item.units===1?' unit':' units')].join(' · ')+'. '+rel+'.'
   }
   $('plate').alt=(item?item.title+', '+item.revision+'. ':'Issue 07. ')+captions[n]+' '+handling
   $('plate').src=loadPlate(n)
   $('seen').textContent=handling
   $('sheetname').textContent=(item?item.drawing+' / '+item.revision:'Register')+' · Page '+n
   let next=1
   if([3,2].includes(n))next=4
   else if(n===4)next=3
   else if(n===6)next=11
   else if(n===11)next=6
   else if(n===7)next=8
   else if(n===8)next=7
   else if(n===1)next=rec.pages[0]||docs[0].page
   else if(n===5)next=6
   $('compare').firstElementChild.textContent=n===1?'Back to sheet':next===4?'Check the draft':next===1?'Check the register':next===11?'See the repeat':next===8||next===7?'Compare the paint':'See page '+next
   $('compare').onclick=()=>{display(next);if($('drawing').getBoundingClientRect().top<0)menu.scrollIntoView({block:'start'})}
 }
 display(rec.pages[0]||docs[0].page)
 if(focus){
    const ctrl=getComputedStyle($('items')).display==='none'?$('choose'):buttons[idx]
    $('work').scrollIntoView({block:'start'})
    ctrl.focus({preventScroll:true})
 }
}
function zoom(){
 $('big').src=$('plate').src
 $('big').alt=$('plate').alt
 $('viewer').showModal()
 $('canvas').scrollTo(0,0)
}
$('paper').onclick=$('enlarge').onclick=zoom
$('dismiss').onclick=()=>$('viewer').close()
activate(0)

const explanations={
 'multiple matches':'The wording points to more than one item. Ask for one drawing.',
 'no match':'The code or description has no consistent match in this register.',
 'outside scope':'This request goes beyond one field in the pricing issue.',
 'unsupported field':'Ask about one quantity, finish or revision.',
 'no valid model output':'The model supplied no valid selection.',
 'route not confirmed':'No source suggestion was confirmed.',
 'conflict':'The two sign drawings disagree.',
 'missing':'The required gate drawing is absent.'
}
let misses=0
const failed=replay.filter(t=>!t.pass)
function showResult(){
 const t=replay[Number($('question').value)]
 const code=t.drawing||t.suggestion?.split('/')[0]||t.previous?.drawing
 $('query').textContent=t.question
 const picked=t.suggestion?'Possible source '+t.suggestion.split('/')[0]+'. Review it before use.':explanations[t.reason]
 $('replay').textContent=t.status==='answered'?
    t.drawing+' · '+(t.field==='units'?t.value+' units':t.value)+' · See pages '+t.pages.join(', ')+'.':('Held. '+picked)
 let msg
 if(t.previous)msg='The first version selected “finish”. The cross-check caught the mistake. A direct lookup now returns the revision.'
 else if(t.group.startsWith('cards-')){
    const target=t.expected==='none'?'no suggested source':t.expected.split('/')[0]
    msg=(t.pass?'Matched the reference. ':'Missed the reference. ')+(t.path==='suggestion'?'Local model. ':'Stopped before inference. ')+'Expected '+target+'. No value was released.'
 }else msg='Matches the reference. Direct check with no model call.'
 $('expected').textContent=msg
 $('inspect').hidden=!code
 if(code){
    $('inspect').firstElementChild.textContent='Inspect '+code
    $('inspect').onclick=()=>activate(rows.findIndex(r=>r.drawing===code),true)
 }
}
function group(key,choice){
 $('set').value=key
 $('question').replaceChildren()
 let seq=0
 replay.forEach((t,i)=>{
   if(t.group!==key)return
   seq++
   option($('question'),i,String(seq).padStart(2,'0')+'   '+t.question)
 })
 if(choice!=null)$('question').value=String(choice)
 showResult()
}
$('set').onchange=()=>group($('set').value)
$('question').onchange=showResult
$('failure').onclick=()=>{
 const t=failed[misses++%failed.length]
 group(t.group,replay.indexOf(t))
}
group('direct',9)
})()
