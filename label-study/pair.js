'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const data=window.STUDY
const params=new URLSearchParams(location.search),zh=params.get('lang')==='zh'
const tr=(en,cn)=>zh?cn:en
const copy={
 heading:'一瓶两种标注',stamp:'商品图评测  /  01',skip:'跳到图片对比',title:'哪瓶标的是 <i>30 mL？</i>',by:'Yiping Su　/　2026 年 12 月　/　独立实验',
 lead:'按 CLIP 浮点模型的分数，24 对标签中有 23 对排对了。逐张判断时，48 张标签却只选对了 25 张。',
 compare:'看一组图片',actual:'实际',choice:'模型',delta:'分差',adjust:'切换条件',scenes:'机位与光照',how:'正负分差代表什么？',
 all:'全部 48 张图',design:'一个虚构商品，12 组机位与光照。每组有两种标注容量和两种瓶盖外观，交叉组合成四张图。瓶身尺寸和实际装量始终相同。',
 plan:'比较容量时，固定机位和瓶盖。比较瓶盖时，固定机位和标注容量。每个任务各有 24 对图。',
 tab:'成对排序与单张二选一的答对数',weights:'模型',attr:'目标',input:'画面',wins:'排序',hits:'单张',
 fine:'高亮行对应上面选择的条件。每行统计全部机位，此次没有平分。',
 first:'裁剪改变了什么？',result:'用浮点模型，裁出标签后容量排序从 15 对升到 23 对，但单张只多答对了一张。改用量化模型后，裁剪图的 24 对中有 5 对次序发生变化。',
 second:'遮住数字再试',check:'作为追加对照，我把每张标签送入模型的标准化张量中相同一块区域置零。浮点模型排对了 13 对，量化模型排对了 10 对。遮挡也会盖住数字附近的细节。',
 third:'能用于商品上架吗？',caution:'模型只在两句描述中做选择。上架核对需要准确读出文字。下一步可请人核对新品牌的真实照片，测试文字识别工具会放过多少张错误标签。',
 files:'自己复算',blurb:'含 48 张实际输入图、原始相似度、每对分差、提示词和 Python 脚本。可用标准库离线复算，也可独立用 SQLite 还原配对。',
 zip:'下载数据和代码',details:'输入与计分',inputs:'各版本用 Blender Cycles 单独渲染。两种瓶盖的颜色、粗糙度和反射率均有差异。噪声、压缩和反射也可能影响局部以外的像素。每个目标在 768 × 768 图上共用同一裁剪框。页面显示缩放前的区域，送入模型时逐张缩放为 224 × 224 并标准化。',
 scoring:'CLIP ViT-B/32 计算图文余弦相似度。单张完全同分，或一对图的分差之差绝对值不超过 0.000001，记半分。在同一台机器上把图像倒序输入，两种模型的结果都与各自的第一轮一致到小数点后 12 位。',
 phrases:'四条固定提示词',limits:'局限与来源',scope:'所有视角共用同一包装设计。这些计数只描述一个合成案例。建模和分析脚本借助了 AI，分数来自本机 ONNX Runtime 实测。',
 back:'回到图片对比 ↑'
}
if(zh){
 document.documentElement.lang='zh-Hans'
 document.title='一瓶两种标注 · Yiping Su'
 $('languages').setAttribute('aria-label','语言')
 document.querySelectorAll('[data-k]').forEach(e=>{const t=copy[e.dataset.k];if(!t)throw new Error(e.dataset.k);e.innerHTML=t})
}
document.querySelector('[data-lang="'+(zh?'zh':'en')+'"]').setAttribute('aria-current','page')
const opts={field:['ml','metal'],region:['crop','full'],held:['gold','black'],variant:['float','quant']}
const text={ml:tr('Amount','标注容量'),metal:tr('Cap','瓶盖外观'),crop:tr('Crop','局部'),full:tr('Whole','整图'),gold:tr('Gold','金色'),black:tr('Black','黑色'),30:'30 mL',50:'50 mL',float:tr('Float','浮点'),quant:tr('Quant.','量化')}
const state={field:'ml',region:'crop',held:'gold',variant:'float',view:1}
const names={field:tr('Compare','比较目标'),region:tr('Model input','输入范围'),held:'',variant:tr('CLIP weights','CLIP 权重')}
const pad=n=>String(n).padStart(2,'0')
const margin=x=> (x<0?'−':x>0?'+':'')+Math.abs(x).toFixed(7)
const create=(type,parent,s)=>{let el=document.createElement(type);if(s!==undefined)el.textContent=s;parent.append(el);return el}
const label=x=>text[x]
const tf=x=>String(!!x)
for(let group of Object.keys(opts)){
 const f=create('section',$('opts')),h=create('h3',f,names[group])
 h.id='option-'+group
 const bar=create('div',f)
 bar.className='switch'
 bar.id='bars-'+group
 bar.setAttribute('role','group')
 bar.setAttribute('aria-labelledby',h.id)
 for(let i=0;i<2;i++){
  const b=create('button',bar)
  b.addEventListener('click',()=>{
   state[group]=opts[group][i]
   if(group==='field'){
    const other=state.field==='metal'?'ml':'metal'
    opts.held=[data.design.first[other],data.design.second[other]]
    if(!opts.held.includes(state.held))state.held=opts.held[0]
   }
   draw()
  })
 }
}
for(let i=1;i<=12;i++){
 const b=create('button',$('picks'),pad(i))
 b.setAttribute('aria-label',tr('View '+i,'机位 '+i))
 b.addEventListener('click',()=>{state.view=i;draw()})
}
;['prev','next'].forEach((k,i)=>{
 $(k).setAttribute('aria-label',i?tr('Next view','下一机位'):tr('Previous view','上一机位'))
 $(k).addEventListener('click',()=>{state.view=(state.view+(i?0:10))%12+1;draw()})
})
for(let model of opts.variant)for(let field of opts.field)for(let zone of ['full','crop']){
 const trEl=create('tr',$('numbers'))
 trEl.id=[model,field,zone].join('-')
 const set=data[model].scores[field+'_'+zone]
 create('th',trEl,label(model)).scope='row'
 create('td',trEl,label(field));create('td',trEl,label(zone))
 create('td',trEl,set.wins+'/24');create('td',trEl,set.top1+'/48')
}
Object.values(data.design.queries).flat().forEach(q=>create('li',$('prompts'),q))
function draw(){
 const {field,region,view,held,variant}=state
 const pic=data[variant].contrasts.find(t=>t.field===field&&t.region===region&&t.view===view&&t.held===held)
 const first=label(data.design.first[field]),second=label(data.design.second[field])
 $('option-held').textContent=field==='ml'?tr('Keep this cap','固定瓶盖'):tr('Keep this amount','固定标注容量')
 for(let group in opts)[...$('bars-'+group).children].forEach((b,i)=>{
  const x=opts[group][i]
  b.textContent=text[x]
  b.setAttribute('aria-pressed',tf(x===state[group]))
 })
 ;[...$('picks').children].forEach((b,i)=>b.setAttribute('aria-pressed',tf(view===i+1)))
 const [yaw,pitch]=data.conditions[view-1]
 $('angle').textContent=tr('Yaw '+yaw+'° / Tilt '+pitch+'°','水平 '+yaw+'° / 俯角 '+pitch+'°')
 $('experiment').dataset.show=field+'_'+region
 $('scene').textContent=tr('View '+pad(view),'机位 '+pad(view))+' / 12'
 const guess=[]
 ;[pic.left,pic.right].forEach((id,i)=>{
  const n=i+1
  const im=$('photo'+n)
  if(im.getAttribute('src')!==id+'.webp')im.src=id+'.webp'
  const real=i===0?first:second
  const cap=field==='ml'?label(held):real
  const ml=field==='metal'?label(held):real
  im.alt=tr([cap+' cap',ml+' label',region==='crop'?label(field).toLowerCase()+' crop':'full bottle'].join(', '),cap+'瓶盖，标注 '+ml+'，'+label(region))
  const v=i===0?pic.first_margin:pic.second_margin
  const g=v>0?first:v<0?second:tr('Tie','平分')
  guess.push(g)
  $('real'+n).textContent=real
  $('pick'+n).textContent=g
  $('pick'+n).dataset.match=g===real?'yes':'no'
  $('score'+n).textContent=margin(v)
 })
 const hits=Number(guess[0]===first)+Number(guess[1]===second)
 const pair=pic.credit===1?tr('Right order','次序正确'):pic.credit===0?tr('Reversed order','次序颠倒'):tr('Tied pair','次序平分')
 $('judgment').textContent=tr(pair+'  ·  '+hits+' of 2 individual choices correct',pair+'　·　逐张答对 '+hits+' / 2')
 const same=tr('Both images favour '+guess[0]+'. ','两张图都选了'+guess[0]+'。')
 const diff=tr('The two images get different answers. ','两张图分别选了不同答案。')
 const closer=pic.gap>0?tr('left','左'):tr('right','右')
 $('explain').textContent=(guess[0]===guess[1]?same:diff)+tr('The '+closer+' image has the larger margin for '+first+'.',closer+'图偏向'+first+'的相对分差更大。')
 $('margins').textContent=tr('Take the similarity to '+first+' and subtract the similarity to '+second+'. Positive favours '+first+', negative favours '+second+'.','分差是图片与'+first+'描述的相似度，减去与'+second+'描述的相似度。正值选'+first+'，负值选'+second+'。')
 $('calc').textContent=tr('Left minus right gives '+margin(pic.gap)+'. A pair wins if this exceeds 0.000001. Each image gets its own choice from the sign alone.','这对图左边分差减右边分差得到 '+margin(pic.gap)+'。结果大于 0.000001 就算次序正确。逐张答题时，只看各自分差的正负。')
 const prev=document.querySelector('tr[data-focus]');if(prev)prev.removeAttribute('data-focus')
 $([variant,field,region].join('-')).dataset.focus='1'
}
draw()
})();
