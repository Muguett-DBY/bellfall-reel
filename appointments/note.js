'use strict'
;(()=>{
 const $=id=>document.getElementById(id), data=window.TermStudy
 const language=$('language')
 let zh=false, rule='adopted'
 const textNodes=[...document.querySelectorAll('[data-s]')]
 const en=Object.fromEntries(textNodes.map(n=>[n.dataset.s,n.textContent]))
 const cn={
  topic:'研究笔记',label:'数据核验　 /　 任期记录',day:'2026 年 12 月 18 日',
  title:'任期从哪一天开始？',
  intro:'联合国大会任命秘书长的决议上，同时有通过日期、文件分发日期和任期起止日期。选错一个字段，数据里就可能出现两人同时在任的假象。',
  try:'选择起算日期',decided:'决议通过日',issued:'文件分发日',term:'任期首日',
  service:'任期',early:'提前 210 天',zero:'首日',late:'晚 60 天',bias:'相差',
  egtitle:'同一页上的三个日期',claim:'这里仅改变每条记录的起算日，结束日始终取决议明载的日期。研究对象是决议规定的任期，包含核对时尚未到来的 2026 年 12 月余下日期。',
  records:'核对六份决议',csv:'下载 CSV',jump:'每份决议只有一页。请对照右上角的分发日期、任命条款中的起止日期和全体会议旁的通过日期。',
  method:'如何复算',process:'先核对十二份中英文 PDF、提取结果和逐页记录，再用两种方法独立计数。Python 按日期边界分段，SQL 则依次核对区间内全部 10,957 天。',
  limit:'两种语言的文件表达的是同一项决定。这个小样本涉及三任秘书长，不能据此推算其他机构的错误率。此项独立研究使用了 AI 辅助。',
  bundle:'数据、代码与测试',codebook:'英文方法和字段说明',json:'JSON 结果',footer:'独立研究　·　Yiping Su',back:'回到顶部 ↑'
 }
 const str=(a,b)=>zh?b:a
 const tags={adopted:'decided',distributed:'issued',starts:'term'}
 const node=(tag,text,cls)=>{
  const e=document.createElement(tag)
  if(text!==undefined)e.textContent=text
  if(cls)e.className=cls
  return e
 }
 const date=x=>new Intl.DateTimeFormat(zh?'zh-CN':'en-GB',{year:'numeric',month:zh?'numeric':'short',day:'numeric',timeZone:'UTC'}).format(new Date(x+'T00:00:00Z'))
 const sum=data.results.summary
 function plot(offset){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 270 22')
  svg.setAttribute('preserveAspectRatio','none')
  svg.setAttribute('aria-hidden','true')
  function box(x,y,w,h,fill){
   const r=document.createElementNS('http://www.w3.org/2000/svg','rect')
   Object.entries({x,y,width:w,height:h,fill}).forEach(([k,v])=>r.setAttribute(k,String(v)))
   svg.append(r)
  }
  box(0,10.7,270,0.6,'#ddd5c9')
  for(const x of [0,60,120,180,240,269.5])box(x,8,.5,6,'#c6beaf')
  if(offset)box(Math.min(210,210+offset),5,Math.abs(offset),12,offset>0?'#22648c':'#972e50')
  box(209.4,0,1.2,22,'#1d1e26')
  if(!offset)box(206,7,8,8,'#1d1e26')
  return svg
 }
 function line(r,i){
  const v=data.results.boundaries[i]
  const n=rule==='starts'?0:rule==='adopted'?-v.adoption_lead:-v.distribution_lead
  const tr=node('div',undefined,'plot-line')
  const surname=zh?['安南','潘基文','古特雷斯'][Math.floor(i/2)]:['Annan','Ban','Guterres'][Math.floor(i/2)]
  const a=node('a',surname+'  '+r.starts.slice(0,4))
  a.href='#term-'+i
  a.setAttribute('aria-label',str('Details for ','查看 ')+a.textContent)
  const diff=node('span',n===0?'0':(n<0?'−':'+')+Math.abs(n),n>0?'pos':n<0?'neg':'')
  diff.setAttribute('title',date(r[rule]))
  tr.append(a,plot(n),diff)
  return tr
 }
 function explain(){
  const x=sum[rule], total=x.same_person+x.different_people
  $('amount').textContent=total.toLocaleString(zh?'zh-CN':'en')
  $('count-label').textContent=str('days of overlap','天记录重叠')
  const eng=total ? x.same_person+' days count the same person twice. On '+x.different_people+' days, two different people appear to hold the office.' :
    'All 10,957 days have exactly one scheduled term. The six consecutive terms meet without a gap.'
  const chinese=total?'其中 '+x.same_person+' 天重复记录了同一个人，另外 '+x.different_people+' 天出现了两位不同的在任人。':'全部 10,957 天每天都对应一份任期记录，六个任期连续衔接，没有缺口。'
  $('explain').textContent=str(eng,chinese)+(x.uncovered?str(' 50 days are missing.',' 另有 50 天无人覆盖。'):'')
  $('rows').replaceChildren(...data.terms.map(line))
  $('edge').textContent=str('Offsets are in days relative to the stated start. Negative means early. The 15 days between the first decision and the start of 1997 fall outside the 1997–2026 window.','偏差以任期首日为基准，负数表示提前。统计区间为 1997 至 2026 年。第一份决议通过后至 1997 年初的 15 天在范围之外。')
  for(const btn of $('choices').children)btn.setAttribute('aria-pressed',String(btn.dataset.rule===rule))
 }
 function sources(r,i){
  const wrap=node('div',undefined,'item')
  wrap.id='term-'+i
  wrap.tabIndex=-1
  const h=node('h3',zh?r.name_zh:r.name_en),dur=node('span',r.starts.slice(0,4)+'–'+r.ends.slice(0,4))
  h.append(dur)
  const badge=node('p',r.symbol,'ref')
  const t=node('p',date(r.starts)+' – '+date(r.ends),'dates-of')
  const middle=node('p',str('Adopted ','通过 ')+date(r.adopted)+'  ·  '+str('Distributed ','分发 ')+date(r.distributed),'sub')
  const nav=node('div',undefined,'links')
  for(const lang of ['EN','ZH']){
    const a=node('a',lang==='EN'?'EN':'中文')
    a.href=lang==='EN'?r.en:r.zh
    a.hreflang=lang.toLowerCase()
    a.setAttribute('aria-label',a.textContent+' · '+r.symbol+' '+str('resolution in ','决议，')+(lang==='EN'?str('English','英文'):str('Chinese','中文')))
    nav.append(a)
  }
  wrap.append(h,t,badge,middle,nav)
  return wrap
 }
 function render(){
  document.documentElement.lang=zh?'zh-Hans':'en'
  document.title=(zh?cn.title:en.title)+' · Yiping Su'
  language.textContent=str('中文','English')
  language.lang=zh?'en':'zh-Hans'
  for(const n of textNodes)n.textContent=(zh?cn:en)[n.dataset.s]
  $('egtext').textContent=str('Kofi Annan’s first term began on 1 January 1997. The distribution date on the resolution is 50 days later. Starting the record there erases all of January and the first 19 days of February.','科菲·安南的首个任期从 1997 年 1 月 1 日开始，决议的分发日期比它晚 50 天。若用分发日作为起点，整个一月和二月前十九天都会从记录中消失。')
  $('example').replaceChildren(...['adopted','starts','distributed'].map(k=>{
    const block=node('div')
    const head=node('div',(zh?cn:en)[tags[k]])
    const d=node('time',date(data.terms[0][k]));d.dateTime=data.terms[0][k]
    block.append(head,d)
    return block
  }))
  $('list').replaceChildren(...data.terms.map(sources))
  explain()
 }
 for(const button of $('choices').children)button.addEventListener('click',()=>{rule=button.dataset.rule;explain()})
 language.addEventListener('click',()=>{zh=!zh;render()})
 if(location.search==='?lang=zh')zh=true
 render()
})()
