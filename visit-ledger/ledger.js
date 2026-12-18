/* Visit Ledger • reference rules. Trusted, full snapshots only. No delivery adapter. */
(function (root, factory) {
  'use strict'
  if (typeof module === 'object' && module.exports) module.exports = factory()
  else root.VisitLedger = factory()
})(globalThis, function buildLedger() {
  'use strict'
  const types = Object.freeze({
    enquiry: 'Acknowledge enquiry', quoted: 'Quote follow-up',
    booked: 'Visit reminder', complete: 'Ask for honest feedback', cancelled: ''
  })
  const stages = Object.keys(types)
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x)
  const code = (v, prefix) => typeof v === 'string' && new RegExp('^' + prefix + '-[0-9]{2,6}$').test(v)
  const date = v => {
    if (typeof v !== 'string' || !/^20\d\d-\d\d-\d\dT\d\d:\d\dZ$/.test(v)) return false
    const t = new Date(v)
    return Number.isFinite(t.valueOf()) && t.toISOString().slice(0,16) === v.slice(0,16)
  }
  const exact = (obj, list) => Object.keys(obj).length === list.length && list.every(k => Object.hasOwn(obj,k))
  function parse(e) {
    if (!plain(e)) return null
    const keys = ['shop','event','contact','type']
    const {shop,event,contact,type} = e
    if (!code(shop,'S') || !code(event,'E') || !code(contact,'C')) return null
    if (type === 'stop') return exact(e,keys) ? {shop,event,contact,type} : null
    if (type !== 'snapshot' || !exact(e,keys.concat('job','rev','stage','slot','allowed'))) return null
    const {job,rev,stage,slot,allowed} = e
    if (!code(job,'J') || !Number.isSafeInteger(rev) || rev < 1 || rev > 999999999) return null
    if (!stages.includes(stage) || (stage === 'booked' ? !date(slot) : slot !== null)) return null
    if (typeof allowed !== 'boolean') return null
    return {shop,event,contact,type,job,rev,stage,slot,allowed}
  }
  const blank = () => ({seen:{}, jobs:{}, stopped:{}})
  const pair = (x,y) => x + '/' + y
  const fingerprint = s => JSON.stringify([s.contact,s.job,s.rev,s.stage,s.slot,s.allowed])
  function reason(s, book) {
    if (book.stopped[pair(s.shop,s.contact)]) return 'stopped'
    if (s.hold) return 'review'
    if (s.stage === 'cancelled') return 'cancelled'
    if (!s.allowed) return 'no permission'
    return 'draft'
  }
  // Recalculate on every read so STOP covers all open and future jobs for this contact.
  function view(book, shop) {
    return Object.values(book.jobs).filter(j => !shop || shop === j.shop)
      .sort((a,b) => pair(a.shop,a.job).localeCompare(pair(b.shop,b.job),'en'))
      .map(s => {
        const state = reason(s,book)
        const intent = state === 'draft' ? types[s.stage] : ''
        return {...s,state,intent,key:intent ? [s.shop,s.job,s.rev,s.stage].join('/') : null}
      })
  }
  function quarantine(current, rev) {
    current.hold = true
    current.holdUntil = Math.max(current.holdUntil || current.rev, rev)
  }
  // Only the in-flight copy is mutated. Caller serializes and commits successful writes.
  function apply(book, input) {
    const e = parse(input)
    if (!e) return {code:'invalid', change:false}
    const stamp = pair(e.shop,e.event)
    const prior = book.seen[stamp]
    const canonical = JSON.stringify(e)
    if (prior === canonical) return {code:'duplicate',change:false}
    const ck = pair(e.shop,e.contact)
    if (e.type === 'stop') {
      const already = !!book.stopped[ck]
      book.stopped[ck] = true
      if (!prior) book.seen[stamp] = canonical
      return {code:prior ? 'stop collision' : already ? 'already stopped' : 'stop', change:!prior || !already}
    }
    const id = pair(e.shop,e.job)
    const cur = book.jobs[id]
    // An id reused by a different snapshot is rejected, never treated as a successful retry.
    if (prior) {
      if (cur && e.rev >= cur.rev && fingerprint(e) !== fingerprint(cur)) quarantine(cur, e.rev)
      return {code:'id collision', change:!!(cur && cur.hold)}
    }
    book.seen[stamp] = canonical
    if (cur && e.rev < cur.rev) return {code:'stale',change:true}
    if (cur && e.rev === cur.rev && fingerprint(e) === fingerprint(cur)) return {code:'repeat',change:true}
    if (cur && (e.contact !== cur.contact || e.rev === cur.rev)) {
      quarantine(cur, e.rev)
      return {code:e.contact !== cur.contact ? 'contact conflict' : 'revision conflict',change:true}
    }
    if (cur && cur.hold && e.rev <= cur.holdUntil) return {code:'awaiting correction',change:true}
    // A terminal ticket must be reopened under a new job id. Quarantine regressions.
    if (cur && ((cur.stage === 'cancelled' || cur.stage === 'complete') && cur.stage !== e.stage ||
        stages.indexOf(e.stage) < stages.indexOf(cur.stage))) {
      quarantine(cur, e.rev)
      return {code:'stage conflict',change:true}
    }
    const {shop,contact,job,rev,stage,slot,allowed} = e
    book.jobs[id] = {shop,contact,job,rev,stage,slot,allowed,hold:false}
    return {code:cur ? cur.hold ? 'reconciled' : 'updated' : 'opened',change:true}
  }
  function run(events, shop) {
    const book = blank(), history = []
    for (const input of events) {
      const out = apply(book,input)
      const rows = view(book,shop)
      history.push({code:out.code,keys:rows.map(x=>x.key).filter(Boolean)})
    }
    return {history,rows:view(book,shop)}
  }
  return Object.freeze({blank, parse, apply, view, run})
})
