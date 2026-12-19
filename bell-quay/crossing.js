/* Bell Quay, a 60 Hz browser port. Compare the captured state of each tick to Godot. */
(function(scope){
'use strict'
const set={"version":1,"steps":60,"width":400,"height":224,"ledges":[[0,176,112],[144,144,80],[256,160,48],[336,128,64]],"posts":[[92,151],[183,119],[281,135]],"cells":[[4,0,12],[4,0,13],[5,1,12],[6,1,13],[6,2,12],[6,2,13],[6,3,12],[6,3,13],[5,4,12],[6,4,13],[6,5,12],[5,5,13],[7,6,12],[7,6,13],[0,0,11],[2,1,11],[1,2,11],[2,3,11],[1,4,11],[2,5,11],[3,6,11],[8,9,9],[10,10,9],[9,11,9],[10,12,9],[11,13,9],[8,16,10],[10,17,10],[11,18,10],[4,21,9],[4,21,10],[4,21,11],[4,21,12],[4,21,13],[6,22,9],[6,22,10],[6,22,11],[5,22,12],[6,22,13],[6,23,9],[5,23,10],[5,23,11],[5,23,12],[6,23,13],[7,24,9],[7,24,10],[7,24,11],[7,24,12],[7,24,13],[0,21,8],[2,22,8],[1,23,8],[3,24,8]],"goal":[371,128],"start":[48,176]}
class Crossing {
 constructor(){this.reset()}
 reset(){
   this.x=set.start[0];this.y=set.start[1]*10;this.speed=0;this.floor=0;this.face=1
   this.grace=5;this.buffer=0;this.age=0;this.mask=0;this.misses=0;this.won=false;this.winAt=0;this.moving=false
 }
 step(dir,leap){
   this.age++
   if(this.won)return
   this.moving=dir!==0
   if(dir)this.face=dir
   if(leap)this.buffer=6
   if(this.buffer>0&&this.grace>0){this.speed=-46;this.buffer=this.grace=0;this.floor=-1}
   this.buffer=Math.max(0,this.buffer-1)
   this.x=Math.max(14,Math.min(386,this.x+dir*2))
   let prev=this.y
   this.speed=Math.min(64,this.speed+2);this.y+=this.speed;this.floor=-1
   for(let [i,[x,y,w]] of set.ledges.entries()){
     if(this.x>=x-3&&this.x<=x+w+3&&prev<=y*10&&this.y>=y*10&&this.speed>=0){
       this.floor=i;this.speed=0;this.y=y*10;break
     }
   }
   this.grace=this.floor>=0?5:Math.max(0,this.grace-1)
   for(let [i,[x,y]] of set.posts.entries()){
     if(!(this.mask&(1<<i))&&Math.abs(x-this.x)<=14&&Math.abs(this.y-160-y*10)<=210)this.mask|=1<<i
   }
   if(this.y>2490){
     this.misses++;this.x=set.start[0];this.y=set.start[1]*10;this.speed=this.buffer=this.floor=0;this.face=1;this.grace=5;this.moving=false
   }
   if(this.floor===3&&this.x>=366&&this.mask===7){this.won=true;this.moving=false;this.winAt=this.age}
 }
 auto(){
   this.step([[54,80],[94,141],[158,205],[222,262]].some(([l,r])=>this.age>=l&&this.age<r)?1:0,[94,158,222].includes(this.age))
 }
 row(){return this.won?3:this.floor<0?2:this.moving?1:0}
 pose(){return this.floor<0?Math.min(7,Math.max(0,Math.floor((this.speed+46)/12))):Math.floor(this.age/(this.moving?5:8))%8}
 state(){return [this.age,this.x,this.y,this.speed,this.floor,this.mask,this.misses,+this.won,this.row(),this.pose()]}
}
scope.Bell={Crossing,set}
})(typeof module!=='undefined'?module.exports:window)
