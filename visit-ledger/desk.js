'use strict'
;(()=>{
  const $=id=>document.getElementById(id), cases=window.VisitCases
  let index=0, position=0
  const labels={'J-418':'Washer', 'J-419':'Dryer', 'J-420':'Fridge'}
  const reasons={stopped:'Opted out',review:'Check the time',draft:'Ready',cancelled:'Cancelled','no permission':'No permission'}
  const statuses={booked:'Booked',quoted:'Quoted',enquiry:'New',complete:'Complete',cancelled:'Cancelled'}
  const resultNames={
    opened:'Opened',updated:'Updated',duplicate:'Duplicate ignored',repeat:'No change',
    stop:'Contact blocked',stale:'Old revision ignored','revision conflict':'Held for review',reconciled:'Resolved'
  }
  const node=(tag,cls='',text='')=>{
    const el=document.createElement(tag)
    if(cls)el.className=cls
    el.textContent=text
    return el
  }
  const svg=(tag,attrs)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
    return el
  }
  function appliance(job) {
    const graphic=svg('svg',{'aria-hidden':'true',width:39,height:45,viewBox:'0 0 39 45',fill:'none',stroke:'currentColor','stroke-width':1.55,'stroke-linecap':'round','stroke-linejoin':'round'})
    if(job==='J-420'){
      graphic.append(svg('rect',{x:7,y:2,width:25,height:40,rx:3}),svg('path',{d:'M7 16h25M11 9v4m0 7v8m0 14v1m17-1v1'}))
    }else{
      graphic.append(
        svg('rect',{x:3,y:3,width:33,height:38,rx:2}),
        svg('path',{d:'M3 12h33M7 7.5h7m-7 34V43m25-1.5V43'}),
        svg('circle',{cx:19.5,cy:26.5,r:10.5}),
        svg('circle',{cx:29,cy:7.5,r:1.9}),
        svg('circle',{cx:22.5,cy:7.5,r:.4})
      )
      graphic.append(svg('path',{d:job==='J-418'?'M12 27c4-4 10 4 15 0m-13 4c2-1 6 2 10 0':'M14 25c3 2-1 3 1 5m4-8c3 3-2 5 1 9m4-7c3 2-2 4 0 6'}))
    }
    return graphic
  }
  const fmt=(n,what)=>n+' '+what+(n===1?'':'s')
  const pad=n=>String(n).padStart(2,'0')
  function jobItem(row){
    const li=node('div','job')
    const info=node('div','about'), headline=node('div','job-head')
    headline.append(node('h3','',labels[row.job]),node('span','id','#'+row.job.slice(2)+' · r'+row.rev))
    const title=statuses[row.stage]+(row.slot?' at '+row.slot.slice(11,16):'')
    info.append(headline,node('div','state',title))
    const msg=node('div','decision '+(row.key?'yes':'no'),row.intent||reasons[row.state])
    const icon=node('span','seal',row.key?'•':row.state==='review'?'?':'×')
    icon.setAttribute('aria-hidden','true')
    msg.prepend(icon)
    li.append(appliance(row.job),info,msg)
    return li
  }
  function eventItem(e,result){
    const li=node('li')
    const line=e.type==='stop'?'STOP · Customer 19':
      '#'+e.job.slice(2)+' · '+statuses[e.stage]+(e.slot?' '+e.slot.slice(11,16):'')+' · r'+e.rev
    li.append(node('span','eventid',e.event),node('span','change',line),
      node('span','outcome',resultNames[result.code]||result.code),
      node('span','number',fmt(result.keys.length,'draft')))
    return li
  }
  function paint(announce=true){
    const c=cases[index], last=position>0?c.steps[position-1]:null
    const events=c.start.concat(c.steps.slice(0,position).map(t=>t[0]))
    const {history,rows}=window.VisitLedger.run(events,'S-01')
    const n=history.at(-1).keys.length
    const blocked=rows.every(r=>r.state==='stopped')
    const complete=position===c.steps.length
    for(const [i,b] of [...$('choices').children].entries()) b.setAttribute('aria-pressed',String(i===index))
    $('kicker').textContent='Case '+pad(index+1)+'   /   '+c.tab
    $('title').textContent=last?last[2]:c.label
    $('context').textContent=last?last[3]:c.caption
    $('verb').textContent=complete?(index===cases.length-1?'First case':'Next case'):c.steps[position][1]
    $('undo').disabled=position===0
    $('restart').disabled=position===0
    $('step').textContent=complete?'Complete':position===0?'Start':position+' of '+c.steps.length
    $('dashes').replaceChildren(...c.steps.map((_,i)=>node('i',i<position?'filled':'')))
    $('count').textContent=fmt(n,'draft')
    $('count').classList.toggle('empty',n===0)
    $('jobs').replaceChildren(...rows.map(jobItem))
    $('status').textContent=blocked?'Opted out':rows.some(r=>r.hold)?'On hold':rows.every(r=>r.stage==='cancelled')?'Closed':'Opted in'
    $('status').classList.toggle('muted',n===0)
    $('events').replaceChildren(...events.map((e,i)=>eventItem(e,history[i])).reverse())
    $('size').textContent=String(events.length)
    if (announce) $('announce').textContent=$('title').textContent+'. '+$('context').textContent+' '+fmt(n,'draft')+' in queue. '+$('verb').textContent+' available.'
  }
  const select=i=>{index=i;position=0;paint()}
  cases.forEach((c,i)=>{
    const b=node('button')
    b.type='button'
    b.append(node('span','order',pad(i+1)),document.createTextNode(c.tab))
    b.addEventListener('click',()=>select(i))
    $('choices').append(b)
  })
  $('act').addEventListener('click',()=>{
    if(position<cases[index].steps.length) {position++;paint()}
    else select((index+1)%cases.length)
  })
  $('undo').addEventListener('click',()=>{
    if(position>0){position--;paint();if(position===0)$('act').focus({preventScroll:true})}
  })
  $('restart').addEventListener('click',()=>{select(index);$('act').focus({preventScroll:true})})
  paint(false)
})()
