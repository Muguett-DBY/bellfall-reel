// Board inches, upper-left trim origin. Geometry is mirrored by a half turn.
(()=>{
'use strict'
const W=60,H=44,epsilon=1e-7
const half=p=>[W-p[0],H-p[1]]
const turn=r=>[W-r[0]-r[2],H-r[1]-r[3],r[2],r[3]]
const marks=[[9.94,11.45],[37.59,14.44],[30,22],[22.41,29.56],[50.06,32.55]]
const markLabels=['02','04','07','05','03']
const gates=[[11,5],[30,5],[49,5]]
const sample=Array.from({length:9},(_,i)=>[6+i*6,39])
// Two 8-inch walls leave 1.44 in at the goods gate. More direct lanes run along both piers.
const common=[[5.8,17,6.4,1.1],[5.8,12.8,1.1,4.2],
              [15.4,9.6,6.7,1.15],[20.95,10.75,1.15,4.8],
              [39.9,16.6,5.9,1.28],[44.52,11.25,1.28,5.35],
              [20.5,19.55,1.92,4.9]]
function plan(mode){
 if(mode==='clear')return []
 const l=mode==='yard' ? [[22.81,11.8,6.47,1.2],[30.72,11.8,4.5,1.2]]
                      : [[24.24,11.8,1.2,6.47],[33.76,11.8,1.2,4.5]]
 const base=common.concat(l)
 return base.concat(base.map(turn))
}
const pad=(r,d)=>[r[0]-d,r[1]-d,r[2]+2*d,r[3]+2*d]
const inside=(p,r)=>p[0]>r[0]+epsilon&&p[1]>r[1]+epsilon&&p[0]<r[0]+r[2]-epsilon&&p[1]<r[1]+r[3]-epsilon
// Segment against an open box. Travel on the edge of an expanded box is allowed.
// The separate point-sight calculation slightly expands the footprint so touching counts.
function enter(a,b,r){
 let lo=0,hi=1
 for(let k=0;k<2;k++){
   let dx=b[k]-a[k],x=r[k]-a[k],z=x+r[k+2]
   if(Math.abs(dx)<epsilon){
     if(x>=-epsilon||z<=epsilon)return Infinity
     continue
   }
   x/=dx;z/=dx
   if(x>z)[x,z]=[z,x]
   lo=Math.max(lo,x);hi=Math.min(hi,z)
   if(hi-lo<=epsilon)return Infinity
 }
 return lo
}
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
function sight(a,b,blocks){
 let t=Infinity,hit=-1
 for(const [i,r] of blocks.entries()){
   const q=enter(a,b,pad(r,.00005))
   if(q<t){t=q;hit=i}
 }
 const f=hit<0?1:t
 return {end:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],hit,goal:b}
}
// A square bounding a circular base gives a conservative clearance around every corner.
// Build a visibility graph with the vertices of the expanded obstacles and board bounds.
function field(mode,mm){
 const blocks=plan(mode),r=mm/50.8
 const expanded=blocks.map(b=>pad(b,r))
 const valid=p=>p[0]>=r&&p[1]>=r&&p[0]<=W-r&&p[1]<=H-r&&!expanded.some(b=>inside(p,b))
 const visible=(a,b)=>!expanded.some(v=>Number.isFinite(enter(a,b,v)))
 const vertices=[]
 for(let [x,y,w,h] of expanded)
   for(const p of [[x,y],[x+w,y],[x+w,y+h],[x,y+h]])
     if(valid(p)&&!vertices.some(q=>dist(p,q)<epsilon))vertices.push(p)
 const neighbours=vertices.map(()=>[])
 for(let i=0;i<vertices.length;i++)for(let j=0;j<i;j++){
    const a=vertices[i],b=vertices[j]
    if(visible(a,b)){
     const d=dist(a,b);neighbours[i].push([j,d]);neighbours[j].push([i,d])
    }
 }
 const routes=(a,b)=>{
   if(!valid(a)||!valid(b))return null
   if(visible(a,b))return {path:[a,b],length:dist(a,b)}
   const cost=vertices.map(v=>visible(a,v)?dist(a,v):Infinity)
   const prev=cost.map(()=>-1),done=cost.map(()=>false)
   let best=Infinity,end=-1
   for(let k=0;k<cost.length;k++){
     let low=best,u=-1
     for(let i=0;i<cost.length;i++)if(cost[i]<low&&!done[i]){low=cost[i];u=i}
     if(u===-1)break
     done[u]=true
     const p=vertices[u],len=low+dist(p,b)
     if(len<best&&visible(p,b)){end=u;best=len}
     for(const [j,d] of neighbours[u]){
       if(done[j]||cost[j]<=low+d)continue
       cost[j]=low+d;prev[j]=u
     }
   }
   if(end<0)return null
   let path=[b]
   for(let j=end;j!==-1;j=prev[j])path.push(vertices[j])
   path.push(a)
   return {path:path.reverse(),length:best}
 }
 return {blocks,expanded,valid,routes,vertices,sight:(a,b)=>sight(a,b,blocks),r}
}
const api={W,H,half,turn,marks,markLabels,gates,sample,plan,dist,field}
if(typeof module!=='undefined')module.exports=api
else window.Yards=api
})()
