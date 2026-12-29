// The track is the roof over the garage. These tests apply only to
// walkers already upstairs. The road underneath still uses garage walls.
import {schoolDeckHeight,deckPassage,fieldGate} from './school-garage.js';
import {schoolSportsPlan,basketPost,netHalf,jumpSurface} from './school-sports.js';
import {bendGardens} from './school-bend.js';
import {sportsDayBlocks} from './school-sports-day.js';
import {skippingBlocks} from './school-skipping.js';
import {panelBlocks} from './school-sports-panels.js';
import {northBendBlocks} from './school-north-bend.js';

export function createDeck(W){
  const plan=schoolSportsPlan(W.D);
  if(!plan){
    const closed=()=>false;
    return {contains:closed,safe:closed,clear:closed,gate:closed,gateView:closed,height:W.ground};
  }
  const level=schoolDeckHeight(W.ground);
  const [,x0,z0,x1,z1]=plan.old[0];
  const contains=(x,z)=>x>=251.2&&x<=396.4&&z>=-580&&z<=(x<355.9?-404:-406.5);
  const gate=(x,z)=>x>=fieldGate.l+.5&&x<=fieldGate.r-.5&&Math.abs(z-fieldGate.z)<=1;
  // The view still trails on the ramp when the walker steps onto the
  // deck. Include the camera radius past the foot of the 6 m handrails.
  const gateView=(x,z)=>x>fieldGate.l+.04&&x<fieldGate.r-.04&&z>fieldGate.z-1&&z<fieldGate.z+6.25;
  function height(x,z){
    if(!contains(x,z))return W.ground(x,z);
    // The uncovered border of the garage is 35 mm below the painted field.
    const [l,n,r,s]=jumpSurface;
    const runway=x>=l&&x<=r&&z>=n&&z<=s;
    const apron=x>=x1&&z>=s&&z<=z1;
    return x>=355.9||runway||apron||gate(x,z)||x>=x0&&x<=x1&&z>=z0&&z<=z1?level:level-.035;
  }

  // Only axis-aligned footprints occur here. Split them at the rail.
  // All solid fittings are further than a walker radius from the split.
  const field=[],courts=[];
  function block(list,x,z,w,d,overhead=false){
    list.push({l:x-w/2,r:x+w/2,n:z-d/2,s:z+d/2,overhead});
  }
  // The end booths sit on the same line as the seating and stairs. The
  // opening between them clears both the walker and the trailing camera.
  for(const {x,z,w,d} of plan.westBanks)block(field,x,z,w,d);
  for(const z of [-494.6,-488.4])block(field,252.8,z,.33,.41);
  northBendBlocks((...args)=>block(field,...args));
  panelBlocks((...args)=>block(field,...args));
  skippingBlocks((...args)=>block(field,...args));
  for(const [x,z] of plan.masts)block(x<355.9?field:courts,x,z,.58,.58);
  for(const {x,z,w,d} of plan.serviceBlocks)block(x<355.9?field:courts,x,z,w+.16,d);
  for(const {x,z,w} of plan.backstops)block(courts,x,z,w+.072,.072);
  for(const {posts,beds} of bendGardens)
    for(const {x,z,w,d} of [...posts,...beds])block(field,x,z,w,d);

  for(const {x,z,dx,dz,half,d,r} of plan.goals){
    // The side nets reach the posts. The rear net slopes inwards to
    // 52% depth at the crossbar. Leave the goal mouth open to players.
    const part=(u,v,w,l,high)=>block(field,x+dx*v-dz*u,z+dz*v+dx*u,dx?l:w,dx?w:l,high);
    for(const s of [-1,1])part(s*half,d/2,r*2,d+r*2);
    part(0,d*.76,half*2,d*.48+.055);
    part(0,d*.26,half*2,d*.52+r*2,true);
  }

  for(const z of plan.eastLights){
    block(courts,357.25,z+9,1.17,15);
    for(const x of [359,395.5])block(courts,x,z,.188,.188);
  }
  for(const z of plan.terraces)block(courts,357.25,z,1.14,10.28);
  sportsDayBlocks((...args)=>block(courts,...args));
  for(const q of plan.courts){
    if(!q.east)continue;
    const {kind,x,z,d}=q;
    if(kind==='basketball'){
      for(const s of [-1,1]){
        const line=z-s*d/2;
        block(courts,x,basketPost(line,s),.51,.56);
        // The camera can rise into the angled support, rim and backboard
        // even though the player can run under them.
        block(courts,x,line+s*.35,.13,1.77,true);
        block(courts,x,line+s*1.2,1.8,.09,true);
        block(courts,x,line+s*1.575,.48,.48,true);
      }
    }else{
      const span=netHalf(q)*2+.092;
      block(courts,x,z,kind==='tennis'?.092:span,kind==='tennis'?span:.092);
    }
  }
  function open(x,z,r,camera){
    if(!contains(x,z))return false;
    if(gate(x,z))return true;
    const east=x>=355.9;
    // The paved passage crosses the two slabs. Stop short of both rail
    // ends, including the short return guarding the south deck edge.
    const passage=z>deckPassage.n+.036+r&&z<deckPassage.s-.081-r;
    if(east){
      if(!passage&&x<355.61+r||x>396.1-r||z< -579.72+r||z> -406.78-r)return false;
    }else if(x<251.61+r||!passage&&x>355.53-r||z< -579.56+r||z> -404.44-r)return false;
    const list=east?courts:field;
    for(let i=0;i<list.length;i++){
      const t=list[i];
      if(x<t.l-r||x>t.r+r||z<t.n-r||z>t.s+r||!camera&&t.overhead)continue;
      const a=Math.max(t.l-x,0,x-t.r),b=Math.max(t.n-z,0,z-t.s);
      if(a*a+b*b<=r*r)return false;
    }
    return true;
  }
  return {contains,height,gate,gateView,safe:(x,z)=>open(x,z,.33,false),clear:(x,z)=>open(x,z,.16,true)};
}
