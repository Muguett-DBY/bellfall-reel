/* Five fictional appliance-repair cases. Only opaque test identifiers are used. */
(function (root, factory) {
  'use strict'
  if (typeof module === 'object' && module.exports) module.exports = factory()
  else root.VisitCases = factory()
})(globalThis, function buildCases() {
  'use strict'
  const early = '2027-02-17T10:00Z', late = '2027-02-17T14:30Z'
  const ticket = (id,rev,stage,slot=null,extra={}) => ({
    shop:'S-01', event:'E-'+id, contact:'C-19', type:'snapshot',
    job:'J-418', rev, stage, slot, allowed:true, ...extra
  })
  const stop = {shop:'S-01', event:'E-104',contact:'C-19',type:'stop'}
  const initial = ticket(101,1,'enquiry')
  const quote = ticket(102,2,'quoted')
  const booked = ticket(103,3,'booked',early)
  const later = ticket(105,4,'booked',late)
  const second = ticket(106,1,'quoted',null,{job:'J-419'})
  const cancel = ticket(107,5,'cancelled')
  const newJob = ticket(108,1,'booked',late,{job:'J-420'})
  const complete = ticket(109,5,'complete')
  return [
    {
      slug:'stop', label:'One customer, two jobs', tab:'Opt out',
      caption:'A washer visit is booked. A dryer quote is waiting. Both belong to the same customer.',
      start:[booked, second],
      steps:[
        [stop,'Apply STOP','Two drafts removed','Both jobs stay on file. The customer has opted out of messages from this shop.'],
        [later,'Move the visit','The new time is saved','The visit moves to 14:30. No replacement reminder appears.'],
        [newJob,'Book a third job','Still opted out','The new job inherits the contact’s block. A booking alone cannot restore permission.']
      ]
    },
    {
      slug:'replay', label:'The booking arrives twice', tab:'Retry',
      caption:'The calendar recorded a morning visit. The connection dropped before it got a reply.',
      start:[initial,quote,booked],
      steps:[
        [booked,'Retry the booking','One reminder remains','The event ID and contents match. Retrying adds nothing to the queue.'],
        [{...booked,event:'E-110'},'Retry with a new ID','Still one reminder','The second source used a different ID. The revision and visit details still match.'],
        [later,'Move to 14:30','The old time is gone','Revision 4 replaces the morning slot. Only the new time can appear in the draft.']
      ]
    },
    {
      slug:'late', label:'A cancelled visit resurfaces', tab:'Cancel',
      caption:'The customer moved a morning call to 14:30. The calendar is still catching up.',
      start:[booked,later],
      steps:[
        [cancel,'Cancel the visit','Reminder removed','The cancelled ticket remains visible to the dispatcher.'],
        [{...booked,event:'E-111'},'Replay the old booking','Still cancelled','Revision 3 arrived after revision 5. It cannot reopen the visit or create a reminder.']
      ]
    },
    {
      slug:'hold', label:'Two times for one visit', tab:'Conflict',
      caption:'The shop has a 10:00 visit on file. A second source claims the same revision.',
      start:[booked],
      steps:[
        [{...later, event:'E-112',rev:3},'Receive 14:30','Time needs a check','Both updates say revision 3. The recorded time stays visible, but its reminder is on hold.'],
        [{...booked,event:'E-113'},'Repeat 10:00','Still on hold','Repeating one of the disputed times does not resolve the conflict.'],
        [later,'Confirm 14:30 at rev 4','One corrected reminder','After a human check, the source issued revision 4. The new time replaces the old one.']
      ]
    },
    {
      slug:'done', label:'From a quote to feedback', tab:'Complete',
      caption:'The shop has sent a quote. The customer agreed to follow-ups. The repair is still open.',
      start:[initial,quote],
      steps:[
        [booked,'Book the visit','Reminder replaces follow-up','The job is booked. Feedback can wait until the repair is complete.'],
        [complete,'Finish the repair','A neutral request is ready','“How did the repair go?” Everyone with permission gets the same question, regardless of rating.'],
        [stop,'Apply STOP','Request withdrawn','A last-minute opt-out removes even a prepared feedback request.']
      ]
    }
  ]
})
