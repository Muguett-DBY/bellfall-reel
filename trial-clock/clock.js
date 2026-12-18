'use strict'

const one = selector => document.querySelector(selector)
const day = one('#day')
const go = one('#end')
const charts = [one('#early'), one('#late')]
const svgNS = 'http://www.w3.org/2000/svg'
const ending = () => Number(one('input[name=final]:checked').value)
const rate = (numerator, denominator) => denominator ? (100 * numerator / denominator) + '%' : 'Too soon'
const text = (selector, value) => {one(selector).textContent = value}

function dots(section) {
  const canvas = section.querySelector('svg')
  for (let i = 0; i < 100; i++) {
    const group = document.createElementNS(svgNS, 'g')
    group.setAttribute('transform', 'translate(' + (10 + i % 10 * 20) + ',' + (10 + Math.floor(i / 10) * 20) + ')')
    const ring = document.createElementNS(svgNS, 'circle')
    ring.setAttribute('r', '6.6')
    const cross = document.createElementNS(svgNS, 'path')
    cross.setAttribute('d', 'M-4.2 -4.2 4.2 4.2M4.2 -4.2-4.2 4.2')
    group.append(ring, cross)
    canvas.appendChild(group)
  }
}

function plot(section, count) {
  const {age, paid, done} = count
  Array.from(section.querySelector('svg').children).forEach((node, i) => {
    node.setAttribute('class', i < paid ? 'p' : done ? 'c' : 'o')
  })
  section.querySelector('.status').textContent = paid + ' of 100 paid'
  const left = 10 - age
  const desc = done ? 'Window complete' : left + (left === 1 ? ' day left' : ' days left')
  section.querySelector('.note').textContent = desc
}

function update() {
  const at = Number(day.value)
  const target = ending()
  const r = results[target][at]
  const [a, b] = r.groups
  day.setAttribute('aria-valuetext', at + ' April at midnight UTC')
  day.style.setProperty('--progress', 100 * (at - 20) / 9 + '%')
  text('#date', at + ' Apr')
  go.firstChild.nodeValue = at === 29 ? 'Back to 24 Apr ' : 'See 29 Apr '
  go.lastElementChild.textContent = at === 29 ? '↶' : '→'
  plot(charts[0], a)
  plot(charts[1], b)
  text('#raw', rate(r.paid, 200))
  text('#all', r.paid + ' of 200 paid')
  text('#rate', rate(r.finalPaid, r.closed))
  one('#rate').classList.toggle('empty', !r.closed)
  text('#done', r.closed ? r.finalPaid + ' of ' + r.closed + ' paid' : '0 complete trials')
  const left = 10 - b.age
  const days = left === 1 ? 'day' : 'days'
  const status = !a.done ? 'Both windows are open. The first batch finishes on 22 April.' :
      !b.done ? 'Only the first batch has had ten days. The later 100 have ' + left + ' ' + days + ' to go.' :
      'Both batches have had ten days. Compare the full result with the earlier paywall’s 40%.'
  text('#take', status)
  const message = at <= 26 ? 'All three endings look identical on 24 April. Move the date forward to see them diverge.' :
      at < 29 ? 'Only the second batch changes. Choose another ending to see how the last few payments affect the count.' :
      'The last batch added ' + target + ' payments to the first 40. That puts the new paywall at ' + rate(r.finalPaid, 200) + ' overall.'
  text('#story', message)
}
for (const entry of charts) dots(entry)
day.addEventListener('input', update)
go.addEventListener('click', () => {
  day.value = day.value === '29' ? '24' : '29'
  update()
})
for (const input of document.querySelectorAll('input[name=final]')) input.addEventListener('change', update)
update()
for (const el of document.querySelectorAll('figure [hidden]')) el.hidden = false
const copy = one('#copy')
if (navigator.clipboard?.writeText) {
  copy.hidden = false
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(one('#run').textContent)
      text('#copied', 'Copied.')
    } catch {
      const selection = getSelection()
      selection.removeAllRanges()
      const selected = document.createRange()
      selected.selectNodeContents(one('#run'))
      selection.addRange(selected)
      text('#copied', 'Commands selected. Use your copy shortcut.')
    }
  })
}
