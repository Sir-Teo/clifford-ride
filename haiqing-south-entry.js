// Enclosed gardens along 459 and the north row. V points towards the
// kerb. See docs/haiqing-south-entry.md and docs/haiqing-north.md.
import {bendEntry,bendTerrace} from './haiqing-bend-plan.js';
import {waveEntry} from './haiqing-parking.js';
import {poolSteps} from './haiqing-pool-plan.js';
import {twinStairs} from './haiqing-twin-plan.js';
import {orchardStairs} from './haiqing-orchard-plan.js';
import {palmEntry} from './haiqing-palm-plan.js';
import {byBridge} from './haiqing-bridge-plan.js';
import {slopeLevels,slopeRails,slopeGarden,sixth,uphill} from './haiqing-slope.js';
import {fitHaiqing} from './haiqing-site.js';
import {gardenEntry,northEntry,southeast,laneNorth,byPool} from './haiqing-service.js';

const white='#f0efe8',cap='#c6c1b4',dark='#4c4642';
const axes=(s,u,v)=>[s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz];

// On the far side of the southern bend the street sits uphill from
// the garden. Keep the sill fixed, with a continuous stone walk to
// the gate and a separate crossfall from there to the lane. The pool
// block has no visible gate. It keeps a short drop below the canopy.
function eastLevels(s,floor){
  const b=s.depth/2,a=s.width/2,door=b-2.92,l=door+1.22;
  const pool=byPool(s),gate=pool?l+.62:b+4.75;
  const porch=pool?-.316:Math.max(floor(-a,gate),floor(a,gate),floor(0,gate))+.17;
  const flights=[[door,l,0,0,0],[l,gate,0,porch,pool?2:0]];
  const stops=eastStops(s,floor);
  return {gate,door,toe:gate,sill:0,porch,low:porch,terrace:porch,flights,stops,floor};
}

// Across the palm walk, the short flights sit under the loggias.
// Match both ends of the patio to the high side of each frontage.
function palmLevels(s,floor){
  const b=s.depth/2,a=s.width/2,door=b-2.92,l=door+1.22,gate=b+3.65;
  const terrace=Math.max(floor(-a,b),floor(a,b),floor(-a,gate),floor(a,gate))+.18;
  const porch=Math.max(floor(-1.27,gate),floor(1.27,gate),floor(0,gate))+.225;
  const n=Math.ceil(-porch/.164),finish=l+n*.312;
  const flights=[[door,l,0,0,0],[l,finish,0,porch,n],[finish,gate,porch,porch,0]];
  return {gate,door,toe:gate,sill:0,porch,low:porch,terrace,flights,stops:eastStops(s,floor),floor};
}

function eastStops(s,floor){
  return [-1.27,-1.1,0,1.1,1.27].map(u=>{
    const v=s.reach+u*s.lane.slope+.019;
    return [u,floor(u,v)+.151,v];
  });
}

// Across 462 the ground falls away towards the lane. Split the drop
// between the sheltered vestibule and the outside of the garden gate.
function laneLevels(s,floor){
  const b=s.depth/2,a=s.width/2,door=b-2.92,l=door+1.22,gate=b+4.18;
  const porch=Math.max(floor(-a,b),floor(a,b),floor(0,b))+.174;
  const n=Math.ceil(-porch/.163),finish=l+n*.31;
  const base=Math.max(floor(-1.27,gate),floor(1.27,gate),floor(0,gate));
  const count=Math.floor((porch-base-.166)/.158),toe=gate+count*.32,low=porch-count*.158;
  const flights=[[door,l,0,0,0],[l,finish,0,porch,n],
    [finish,gate,porch,porch,0],[gate,toe,porch,low,count]];
  return {gate,door,toe,sill:0,porch,low,terrace:porch,flights,stops:eastStops(s,floor),floor};
}

// A short flight outside the gate is visible in several panoramas.
// Absorb any additional difference to the high side of the building
// inside the garden instead of extending those treads into the street.
export function entryLevels(s,ground){
  const north=northEntry(s),b=s.depth/2,door=b-2.92;
  const gate=north?b+(s.index<8?2.067:s.index===8?4.25:4.68):
    s.reach-(s.index===64?7.16:5.99);
  const floor=(u,v)=>ground(...axes(s,u,v))-s.base;
  if(bendEntry(s)&&s.index===4){
    // The ground mesh changes slope about half a metre to the left of
    // the doorway. Put the inner paving joint on that diagonal so the
    // last triangle reaches the path across its full width.
    const plan=slopeLevels(s,floor),u=-.51,v=s.reach+s.lane.slope*u+.039;
    plan.stops[2]=[u,floor(u,v)+.106,v];
    return plan;
  }
  if(bendTerrace(s)){
    // The iron fence on the outside of the bend ends before the first
    // parked bay. Four short risers share the fall from its doorway.
    const gate=b+1.4,landing=door+1.22,toe=gate+.984;
    const porch=-.161,low=-.635;
    const flights=[[door,landing,0,0,0],[landing,landing+.328,0,porch,1],
      [landing+.328,gate,porch,porch,0],[gate,toe,porch,low,3]];
    const stops=[-1.27,-1.1,0,1.1,1.27].map(u=>{
      const v=s.reach+u*s.lane.slope+.039;
      return [u,floor(u,v)+.106,v];
    });
    return {gate,door,toe,sill:0,porch,low,terrace:porch,flights,stops,floor};
  }
  if(palmEntry(s))return palmLevels(s,floor);
  if(byBridge(s))return s.row==='D'?laneLevels(s,floor):eastLevels(s,floor);
  if(laneNorth(s))return laneLevels(s,floor);
  if(southeast(s)||byPool(s))return eastLevels(s,floor);
  if(waveEntry(s)&&s.row==='B'){
    // The north thresholds are already nearly level with the path.
    const end=door+1.22;
    const stops=[-1.27,-1.1,0,1.1,1.27].map(u=>{
      const v=s.reach+u*s.lane.slope+.039;
      return [u,floor(u,v)+.136,v];
    });
    return {door,flights:[[door,end,0,0,0]],toe:end,low:0,stops,floor};
  }
  if(sixth(s)||uphill(s)||orchardStairs(s)||twinStairs(s)||bendEntry(s)||poolSteps(s)||waveEntry(s))return slopeLevels(s,floor);
  const max=v=>Math.max(floor(-1.27,v),floor(1.27,v),floor(0,v));
  // North entrances have a nearly level garden. The short flight
  // sits just inside the opening below the tiled lintel.
  const count=north?0:s.index>=68?3:4,toe=gate+.33*count;
  const low=max(toe)+(north&&s.lane.i===466 ? .225 : .171);
  const porch=Math.max(low+count*(s.index===69?.118:.155),max(gate)+.117);
  const n=s.index===6?1:2;
  const sill=north?porch+n*.168:Math.max(-.74,porch,max(door)+.115);
  const landing=north?b-.29:door+1.22,inner=north?n:Math.max(0,Math.ceil((sill-porch-.255)/.17));
  const rise=Math.max(porch,sill-inner*.168);
  const finish=landing+inner*.31;
  const edge=u=>s.reach+u*s.lane.slope-.115;
  const flights=[[door,landing,sill,sill,0],[landing,finish,sill,rise,inner],
    [finish,gate,rise,porch,0],[gate,toe,porch,low,count]];
  // Divide the last stretch along the same diagonal as the sidewalk.
  const stops=[-1.27,-1.1,0,1.1,1.27].map(u=>{
    const v=edge(u);
    return [u,floor(u,v)+.155,v];
  });
  // Along the north row the terrain climbs across each site. Keep
  // the two patio floors on a raised plinth even at the uphill end.
  const a=s.width/2;
  const terrace=Math.max(porch,floor(a,b)+.16,floor(-a,b)+.16,
    north?Math.max(floor(a,gate),floor(-a,gate))+.16:porch);
  return {gate,door,toe,sill,porch,low,terrace,flights,stops,floor};
}

const plans=new WeakMap();
export function gardenEntryLift(x,z,sites,ground){
  if(!(x>=-700&&x<=-696&&z>=222&&z<=236||
    x>=-772&&x<=-641&&z>=175&&z<=212||
    x>=-769&&x<=-640&&z>=237&&z<=252||
    x>=-603&&x<=-525&&z>=208&&z<=244||
    x>=-609&&x<=-524.5&&z>=296&&z<=333||
    x>=-783&&x<=-648&&z>=315.15&&z<=335||
    x>=-892&&x<=-809&&z>=233&&z<=249||
    x>=-905&&x<=-794&&z>=123&&z<=161||
    x>=-901&&x<=-809&&z>=189&&z<=209||
    x>=-879&&x<=-803&&z>=274&&z<=335||
    x>=-763&&x<=-525&&z>=125&&z<=162)||!sites?.length)return 0;
  let cache=plans.get(sites);
  if(cache?.ground!==ground){
    const entries=sites.filter(s=>gardenEntry(s)||uphill(s)||orchardStairs(s)||twinStairs(s)||bendEntry(s)||poolSteps(s)||waveEntry(s)||byPool(s)).map(q=>{
      const s=fitHaiqing(q,ground);
      return {s,...entryLevels(s,ground)};
    });
    plans.set(sites,cache={ground,entries});
  }
  for(const {s,door,flights,stops,toe,low} of cache.entries){
    if(Math.abs(x-s.x)>1.79)continue;
    const u=(x-s.x)*s.fz-(z-s.z)*s.fx,v=(x-s.x)*s.fx+(z-s.z)*s.fz;
    if(Math.abs(u)>1.270001||v<door-1e-6||v>s.reach+Math.max(.066,.04+1.27*Math.abs(s.lane.slope)))continue;
    const level=h=>Math.max(0,s.base+h-ground(x,z));
    for(const [l,r,h,H] of flights)
      if(v<=r&&r>l)return level(h+(H-h)*(v-l)/(r-l));
    for(let i=1;i<stops.length;i++){
      const [a,y,A]=stops[i-1],[b,Y,B]=stops[i];
      if(u>b+1e-6)continue;
      const t=(u-a)/(b-a),d=v-toe;
      if(d>(A-toe)*(1-t)+(B-toe)*t+1e-6)return 0;
      if(d<=t*(B-toe))return level(low+(Y-low)*d/(B-toe));
      return level(low+(Y-low)*t+(y-low)*(d-t*(B-toe))/(A-toe));
    }
  }
  return 0;
}

function paving({block,quad},s,{toe,low,flights,stops,floor}){
  const foot=([u,,v])=>[u,floor(u,v)-.26,v];
  const face=(p,q)=>quad('plain',[p,q,foot(q),foot(p)],cap);
  const strip=(p,q,r,t,mid)=>quad('pave',[p,q,r,t],mid?'#d6caba':'#a89f8e',
    [p,q,r,t].map(([u,,v])=>[u*.61,v*.61]));
  for(const [l,r,h,H,n] of flights){
    if(l===r)continue;
    if(n){
      for(let j=0;j<n;j++){
        const v=l+(r-l)*(j+.5)/n,y=h+(H-h)*j/n;
        const bottom=Math.min(y-.23,floor(-1.27,v)-.24,floor(1.27,v)-.24);
        block(0,bottom,v,2.54,y-bottom,(r-l)/n+.002,'#716e65','pave');
        block(0,y-.037,v+.012,2.58,.039,(r-l)/n+.026,white,'pave');
      }
    }else for(let j=1;j<stops.length;j++){
      const L=stops[j-1][0],R=stops[j][0];
      const a=[L,h,l],b=[L,H,r],c=[R,H,r],d=[R,h,l];
      strip(a,b,c,d,j===2||j===3);
      if(j===1)face(b,a);
      if(j===4)face(d,c);
    }
  }
  for(let j=1;j<stops.length;j++){
    const b=stops[j-1],c=stops[j],a=[b[0],low,toe],d=[c[0],low,toe];
    strip(a,b,c,d,j===2||j===3);
    if(j===1)face(b,a);
    if(j===4)face(d,c);
  }
}

function post({block,quad},x,g,y,base){
  block(x,base,g,.668,y+.392-base,.662,'#b7ae9b');
  block(x,y+.392,g,.702,.084,.691,cap);
  block(x,y+.476,g,.562,1.637,.553,white);
  block(x,y+2.11,g,.671,.103,.68,'#a69f90');
  block(x,y+2.213,g,.776,.077,.774,white);
  for(const d of [-1,1])for(const sign of [-1,1]){
    const pt=(v,w,h)=>d>0?[x+sign*v,y+h,g+sign*w]:[x+sign*w,y+h,g-sign*v];
    quad('plain',[pt(-.388,.388,2.29),pt(.388,.388,2.29),
      pt(.048,.048,2.486),pt(-.048,.048,2.486)],'#e5e0d4');
  }
  block(x,y+2.479,g,.099,.016,.099,cap);
  // Hexagonal metal wall lamp on a short hook beneath the cap.
  block(x,y+1.76,g+.345,.049,.068,.198,dark,'metal');
  for(let i=0;i<6;i++){
    const p=(j,h,r)=>[x+r*Math.sin(j*Math.PI/3),y+h,g+.43+r*Math.cos(j*Math.PI/3)];
    for(const [a,b,r,R,m,c] of [[1.251,1.328,.032,.108,'metal',dark],
      [1.328,1.584,.108,.124,'white','#e8dabe'],[1.584,1.724,.157,.027,'metal',dark]])
      quad(m,[p(i,a,r),p(i+1,a,r),p(i+1,b,R),p(i,b,R)],c);
    quad('metal',[p(i,1.324,.112),p(i+.17,1.324,.112),
      p(i+.17,1.587,.128),p(i,1.587,.128)],dark);
  }
  block(x,y+1.707,g+.43,.043,.079,.044,dark,'metal');
}

// The corner piers and gateposts have a cream inset panel on the
// plinth and grooves flanking the lantern in the view from the bend.
function relief({quad,block},x,v,y){
  const panel=(a,b,h,H,d,c)=>{
    const p=(u,t)=>[x+u,y+t,v+d];
    quad('plain',[p(a,h),p(b,h),p(b,H),p(a,H)],c);
  };
  panel(-.324,.324,-.047,.382,.334,white);
  panel(-.203,.203,-.048,.302,.336,'#989587');
  panel(-.183,.183,-.048,.279,.338,'#d1cdbd');
  for(const d of [-.193,.193]){
    panel(d-.022,d+.022,.538,2.067,.28,'#aaa69a');
    block(x+d,y+.564,v+.284,.028,1.479,.027,white);
  }
}

function forecourt(local,s,plan){
  const {block,quad,walls}=local;
  const {gate:g,porch:y,floor,terrace}=plan,a=s.width/2-.29,b=s.depth/2;
  for(const side of [-1,1]){
    const center=side*1.724;
    post(local,center,g,y,Math.min(floor(center,g)-.28,y-.38));
    const edge=side*a,start=side*1.394;
    if(southeast(s)||laneNorth(s)||byBridge(s)||palmEntry(s)){
      relief(local,center,g,y);
      // A lower square pier closes the exposed far corner above
      // the side path. Keep it inside the original frontage limits.
      if(side===1&&(s.index===70||s.index===46||s.index===21)||side===-1&&(s.index===57||s.index===33)){
        const x=edge-side*.178,lo=floor(x,g)-.24;
        block(x,lo,g,.578,y+.359-lo,.567,cap);
        block(x,y+.352,g,.5,.923,.5,white);
        block(x,y+1.275,g,.605,.085,.587,cap);
        block(x,y+1.36,g,.661,.079,.646,white);
        if(s.index===21){
          block(x,y+1.439,g,.141,.066,.141,dark,'metal');
          const p=(u,v)=>[x+.156*Math.sin(u)*Math.cos(v),y+1.649+.156*Math.sin(v),
            g+.156*Math.cos(u)*Math.cos(v)];
          for(let i=0;i<10;i++)for(let j=-3;j<3;j++){
            const a=i*Math.PI/5,b=a+Math.PI/5,l=j*.496,h=l+.496;
            quad('white',[p(a,l),p(b,l),p(b,h),p(a,h)],'#e7c46c');
          }
        }
      }
    }
    const line=(u,v,U,V,high)=>{
      const base=northEntry(s)||palmEntry(s)?Math.max(y,terrace-.16):y;
      const L=Math.hypot(u-U,v-V),bottom=Math.min(y-.41,floor(u,v)-.39,floor(U,V)-.39);
      const rail=(h,H,w,c,m)=>block((u+U)/2,h,(v+V)/2,u===U?w:L,H,u===U?L:w,c,m);
      rail(bottom,base+.314-bottom,.22,'#dad6c8');
      rail(base+.295,.073,.276,cap);
      const n=Math.ceil(L/1.54),h=base+.37;
      const p=(q,t)=>[u+(U-u)*q,h+t,v+(V-v)*q];
      quad('walkupIron',[p(0,0),p(1,0),p(1,high),p(0,high)],dark,
        [[0,0],[L,0],[L,1],[0,1]]);
      rail(h+high,.043,.061,dark,'metal');
      for(let i=0;i<=n;i++)block(...p(i/n,-.021),.055,high+.113,.055,dark,'metal');
      walls.push([...axes(s,u,v),...axes(s,U,V)]);
    };
    line(start,g,edge,g,1.043);
    line(edge,g,edge,b,1.043);
    // A low hedge follows the path between the two private patios.
    const startV=b+(northEntry(s)||bendTerrace(s) ? .316 : 2.06),endV=g-.43;
    const lo=Math.min(floor(center,startV),floor(center,endV))-.36;
    block(center,lo,(startV+endV)/2,.598,y+.372-lo,endV-startV,[1.11,1.19,.89],'hedge');
    // Keep patio slabs behind the posts, leaving both stair flights open.
    const u0=1.43,back=g-.14;
    const floorAt=(u,v)=>[side*u,.023+(northEntry(s)||palmEntry(s)?terrace:y+(terrace-y)*(back-v)/(back-b)),v];
    const patio=[floorAt(u0,b),floorAt(u0,back),floorAt(a-.1,back),floorAt(a-.1,b)];
    if(side<0)patio.reverse();
    quad('pave',patio,'#c4b6a1',patio.map(([u,,v])=>[u*.5,v*.5]));
    const A=floorAt(u0,b),B=floorAt(u0,back);
    const under=([u,,v])=>[u,floor(u,v)-.29,v];
    const wall=[A,B,under(B),under(A)];
    quad('plain',side>0?wall.reverse():wall,'#b9b1a2');
    if(terrace>y){
      const top=floorAt(a-.1,b),low=floorAt(a-.1,back);
      const seam=[top,low,under(low),under(top)];
      quad('plain',side>0?seam:seam.reverse(),'#a9a49a');
    }
    walls.push([...axes(s,side*u0,g-.34),...axes(s,side*u0,b)]);
  }
}

export function gardenGate(local,s){
  const plan=entryLevels(s,local.ground);
  paving(local,s,plan);
  if(bendTerrace(s)){forecourt(local,s,plan);return plan}
  if(byPool(s)||waveEntry(s)&&s.row==='B')return plan;
  if(sixth(s)||uphill(s)||orchardStairs(s)||twinStairs(s)||bendEntry(s)||poolSteps(s)||waveEntry(s)){
    slopeRails(local,s,plan);
    if(sixth(s))slopeGarden(local,s,plan,post);
  }else{
    if(byBridge(s)&&s.row==='D')slopeRails(local,s,plan);
    forecourt(local,s,plan);
  }
  return plan;
}
