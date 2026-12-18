'use strict';
(() => {
const one = q => document.querySelector(q)
const many = q => Array.from(document.querySelectorAll(q))
const all = many('.piece'), filters = many('.modes button')
const lang = one('#language'), type = one('#type')
const editor = one('#proposal'), reply = one('#copied'), copy = one('#copy')
const filterNames = {all:['Software & motion','软件与动画'],software:['Software','软件'],film:['Motion','动画'],web:['Web 3D','网页 3D']}
const briefs = {
 web:[
  ['Web 3D','Hi Yiping, I want visitors to [action] on [device].\nI can share [sample assets].\nThe first scene should [result].\nCould you quote a prototype by [date]?'],
  ['网页 3D','你好，希望用户在［设备］上完成［操作］。\n我可以提供［现有素材］。\n第一个场景需要［预期效果］。\n想在［日期］前看原型，方便报个价吗？']
 ],
 tool:[
  ['Software','Hi Yiping, I’d like to change how [task] works.\nThe current input is [example].\nA good result would be [what should happen].\nCould you quote a first version by [date]?'],
  ['软件','你好，我想改进一下［工作流程］。\n目前有［输入示例］。\n希望最后能［预期结果］。\n想在［日期］前看到第一版，方便报个价吗？']
 ],
 data:[
  ['Data checks','Hi Yiping, I have [number and type of files].\nI need to check [field or rule].\nPlease flag exceptions in [output format].\nCould you quote a first pass by [date]?'],
  ['数据核对','你好，我有［文件类型和数量］，想核对［字段或规则］。\n有问题的地方请标在［交付格式］里。\n想在［日期］前拿到初稿，方便报个价吗？']
 ],
 film:[
  ['Motion','Hi Yiping, I need a short film about [subject].\nI can supply [assets]. It will run on [screen or platform].\nTarget length and shape [seconds and aspect ratio].\nCould you quote a first shot by [date]?'],
  ['动画','你好，我想做一条关于［主题］的短片。\n手头有［素材］，准备发在［渠道］。\n预计时长和画幅是［秒数和比例］。\n想在［日期］前看一个试镜头，方便报个价吗？']
 ]
}
let zh = false, mode = 'all', selected = '', revision = 0
const typed = new Map()
function template() {
 if(selected) typed.set(selected, editor.value)
 selected = (zh ? 'zh' : 'en') + type.value
 editor.value = typed.get(selected) ?? briefs[type.value][Number(zh)][1]
 clear()
}
function clear(){ revision += 1; reply.textContent = '' }
function url(next, chinese){
 const u = new URL(location.href)
 u.search = ''
 if(next!=='all') u.searchParams.set('view',next)
 if(chinese) u.searchParams.set('lang','zh')
 if (u.hash && !['#brief','#top','#projects'].includes(u.hash)) u.hash=''
 return u
}
function sync(next, cn, reason) {
 const change = zh!==cn || mode!==next
 mode = next; zh = cn
 const i=Number(zh)
 document.documentElement.lang=zh?'zh-CN':'en'
 document.title = (zh?'苏一平':'Yiping Su')+' — '+filterNames[mode][i]
 lang.lang=zh?'en':'zh-CN'
 lang.hreflang=lang.lang
 lang.textContent=zh?'English':'中文'
 lang.href=url(mode,!zh).href
 many('[data-label]').forEach(a=>{
  if(!a.dataset.english) a.dataset.english=a.getAttribute('aria-label')
  a.setAttribute('aria-label',zh?a.dataset.label:a.dataset.english)
 })
 const primary=mode==='web'?'east':mode==='software'?'yard':'post'
 let count=0
 for(const card of all){
  card.hidden=mode==='web'?!card.dataset.web:mode!=='all'&&card.dataset.kind!==mode
  card.classList.toggle('feature',card.id===primary)
  if(!card.hidden) count++
 }
 for(const b of filters) b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
 one('.patches').hidden=mode==='film'
 one('#interest').hidden=mode!=='web'
 one('#general').hidden=mode!=='all'
 one('#filmtext').hidden=mode!=='film'
 one('#devtext').hidden=mode!=='software'
 for(const h of many('[data-heading]'))h.hidden=h.dataset.heading!==mode
 for(const card of all)card.classList.remove('last')
 if(count%2===0) all.filter(a=>!a.hidden).at(-1).classList.add('last')
 one('#status').textContent=zh?'显示 '+count+' 个项目':count+' projects shown'
 many('#type option').forEach(o=>o.textContent=briefs[o.value][i][0])
 if(!selected||reason==='filter'||reason==='load') type.value=mode==='film'?'film':mode==='web'?'web':'tool'
 if(!selected||change) template()
 one('#tool').hidden=false
 for(const [selector,slug] of [['#post a','post-haste/'],['#near a','near-point/']]){
  for (const a of many(selector)){
   const u=new URL(a.href)
   if(u.pathname.endsWith('/'+slug)){
    u.search=zh?'?lang=zh':''
    a.href=u.href
   }
  }
 }
 if(reason!=='load') {
  try { history.replaceState(null,'',url(mode,zh)) } catch { /* Some file viewers prohibit history changes. */ }
 }
}
function load(){
 const p=new URLSearchParams(location.search)
 const v=p.get('view')
 sync(v==='software'||v==='film'||v==='web'?v:'all',p.get('lang')==='zh','load')
}
filters.forEach(b=>b.addEventListener('click',()=>{
 if(b.dataset.mode!==mode) sync(b.dataset.mode,zh,'filter')
}))
lang.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button) return
 e.preventDefault();sync(mode,!zh,'language')
})
type.addEventListener('change',template)
editor.addEventListener('input',clear)
copy.addEventListener('click',async ()=>{
 const now=++revision
 if(!editor.value.trim()){
  editor.focus()
  reply.textContent=zh?'请先写下项目需求。':'Add a few details first.'
  return
 }
 try {
  await navigator.clipboard.writeText(editor.value)
  if(revision===now)reply.textContent=zh?'已复制。请粘贴到消息里。':'Copied. Paste it into your reply.'
 }catch{
  if(revision!==now)return
  editor.focus();editor.select()
  reply.textContent=zh?'已选中草稿，请手动复制。':'Draft selected. Copy it manually.'
 }
})
load()
})()
