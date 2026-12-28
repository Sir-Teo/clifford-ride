// Six-storey blocks of 海晴居. All visible and collision geometry uses
// the same local axes, even where the entrances swap sides of a row.
import {fourth,fourthRear} from './haiqing-fourth.js';
import {waveFront} from './haiqing-wave-front.js';
import {westCourt,endGarden} from './haiqing-end-gardens.js';
import {bendEntry} from './haiqing-bend-plan.js';
import {waveEntry} from './haiqing-parking.js';
import {poolSteps} from './haiqing-pool-plan.js';
import {twinStairs} from './haiqing-twin-plan.js';
import {orchardStairs} from './haiqing-orchard-plan.js';
import {channelWall,channelSide} from './haiqing-channel-plan.js';
import {gardenRail} from './haiqing-circle.js';
import {gardenWall} from './haiqing-circle-plan.js';
import {uphill} from './haiqing-slope.js';
import {gardenGate} from './haiqing-south-entry.js';
import {gardenFront} from './haiqing-south-front.js';
import {detailedHaiqing,westHaiqing,gardenEntry,byPool} from './haiqing-service.js';
import {fitHaiqing} from './haiqing-site.js';
import {hupanEnv} from './hupan-kit.js';
import {haiqingBalconies} from './haiqing-balconies.js';
import {haiqingRoof} from './haiqing-roof.js';
import {makeHaiqingPark} from './haiqing-park.js';
import {apartmentGlass} from './kangyi-walk.js';

const chalk='#ecebe3',pale='#d1d1c9',iron='#3c4441',granite='#b2a899';
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];

function structure(local,s){
  const {quad,block,windowBay,rng}=local;
  const {width,depth,outline,half,foundation,seed}=s;
  const a=width/2,b=depth/2,door=b-2.92,rand=rng(seed);
  const wall=['#f8f7ee','#faf8f1','#f5f3eb','#f1efe7'][Math.floor(rand()*4)];
  // A darker plinth goes down to the lowest point on the sloping sites.
  for(const [i,[u,v]] of outline.entries()){
    const [U,V]=outline[(i+1)%outline.length],w=Math.hypot(u-U,v-V);
    const face=(y,h,c,m)=>quad(m,[[u,y,v],[U,y,V],[U,h,V],[u,h,v]],c,uv(w/3,(h-y)/3));
    if(westHaiqing(s)||uphill(s)||gardenEntry(s)||channelSide(s)||westCourt(s)||fourth(s))face(foundation,.12,'#dddcd4','plain');
    else face(foundation,.12,'#bdb7ab','pave');
    face(.12,17.7,w<3||v===door&&V===door?'#dfdfd7':wall,'plain');
  }
  if(gardenEntry(s))return gardenFront(local,s);
  const court=westCourt(s)||fourth(s);
  if(court)waveFront(local,s);
  const span=a-half;
  // Stair lights are halfway between the apartments. The sheltered
  // threshold and the utility windows are estimates from the plan.
  for(let f=0;f<6;f++){
    const y=f*2.95;
    if(f>0){
      windowBay(0,y+.17,door,2.18,1.94,3,'#bbc4bb');
      block(0,y+.1,door+.12,2.47,.09,.29,chalk);
    }
    for(const side of [-1,1]){
      const frame=rand()<.2?'#788481':'#d1d4ca';
      if(!court){
        const bay=side*(half+span*.7),w=Math.min(2.68,span*.39);
        block(bay,y+.48,b+.123,w+.28,2.05,.26,pale);
        windowBay(bay,y+.55,b+.258,w,1.91,3,frame);
        block(bay,y+2.51,b+.19,w+.45,.106,.42,chalk);
        windowBay(side*(half+span*.215),y+.87,b,span*.25,1.48,2,frame);
        if(f<2||rand()<.11){
          const L=bay-w/2-.05,R=bay+w/2+.05;
          quad('crossRail',[[L,y+.54,b+.384],[R,y+.54,b+.384],
            [R,y+1.28,b+.384],[L,y+1.28,b+.384]],iron,uv(w,1));
        }
        if(span>8)windowBay(side*(half+span*.417),y+1.16,b,.81,1.12,1,frame);
      }
      windowBay(side*half,y+.98,door+1.35,1.1,1.37,2,frame,-2*side);
    }
  }
  for(const side of [-1,1]){
    block(side*(half+.175),0,b+.065,.092,17.62,.09,pale,'metal');
    for(let j=1;j<6;j++)block(side*(half+.175),j*2.95,b+.061,.114,.088,.124,'#92998e');
  }
  // Metallic door frames, glass sidelights, intercom and backlit canopy.
  block(0,0,door+.06,3.34,2.64,.14,'#645e53','metal');
  for(const side of [-1,1]){
    block(side*.5,.055,door+.14,.974,2.28,.075,'#343e38');
    for(const [u,w,h] of [[.5,.84,1.79],[1.33,.49,2.05]]){
      const x=side*u;
      quad('foyer',[[x-w/2,.24,door+.19],[x+w/2,.24,door+.19],
        [x+w/2,h,door+.19],[x-w/2,h,door+.19]],'#ccd8d1');
    }
    block(side*.117,.78,door+.24,.039,.54,.067,'#cbba91','metal');
    block(side*1.82,.01,b-.67,.26,2.54,.28,granite);
    block(side*1.82,-.12,b-.67,.33,.46,.35,'#847d70','pave');
  }
  block(1.84,1.08,door+.064,.19,.39,.13,iron,'metal');
  block(1.84,1.28,door+.138,.138,.104,.025,'#91bab4','white');
  block(0,2.52,b-1.27,4.23,.206,3.36,granite);
  block(0,2.732,b-1.27,4.32,.092,3.45,chalk);
  block(0,2.487,b-1.38,.79,.05,.37,'#fff3d2','white');
}

// Ease each approach onto its own crossfall. Stop the stone treads as
// soon as they meet grade, then follow the path out to the facing kerb.
function walk({block,quad,point,ground},s){
  const {base,depth,reach,lane}=s,door=depth/2-2.92,start=door+1.19;
  const grade=(u,v)=>{
    const [x,,z]=point(u,0,v);
    return ground(x,z)+(lane.c===10?.099:.155)-base;
  };
  const step=.31;
  let n=0;
  while(n<32&&n*.175<-grade(0,start+step*n))n++;
  const run=Math.min(step,(reach-start-.37)/Math.max(n,1)),end=start+run*n;
  const fall=Math.max(0,-grade(0,end));
  const landing=1.19;
  block(0,s.foundation,door+landing/2,3.91,-s.foundation,landing,'#c4bbad','pave');
  for(let i=0;i<n;i++){
    const v=start+run*(i+.5),top=-i*fall/n;
    const y=Math.min(grade(-1.32,v),grade(1.32,v),top)-.26;
    block(0,y,v,2.55,top-y,run+.002,granite,'pave');
    block(0,top-.036,v+run*.5,2.58,.04,.061,'#e8e1cd');
    if(n>3)for(const side of [-1,1]){
      const x=1.239*side,next=top-fall/n;
      if(i===0||i%3===1||i===n-1)block(x,top-.09,v,.054,.99,.054,iron,'metal');
      const l=v-run*.5,r=v+run*.5;
      quad('metal',[[x,top+.9,l],[x,next+.9,r],[x,next+.968,r],[x,top+.968,l]],iron);
    }
  }
  const edge=u=>reach+u*lane.slope+.052;
  const N=Math.max(1,Math.ceil((reach-end)/1.45));
  const node=(u,j)=>{
    const v=end+(edge(u)-end)*j/N;
    return [u,j===0?-fall:grade(u,v),v];
  };
  const cuts=[-1.27,-1.12,1.12,1.27];
  for(let j=0;j<N;j++)for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i];
    const q=[node(l,j),node(l,j+1),node(r,j+1),node(r,j)];
    quad('pave',q,i===2?'#cdbfaa':'#938578',q.map(([x,,z])=>[x/1.4,z/1.4]));
    if(i!==2){
      const [p,t]=i===1?[q[1],q[0]]:[q[3],q[2]],foot=([x,y,z])=>[x,y-.48,z];
      quad('plain',[foot(p),foot(t),t,p],granite);
    }
  }
}

function residence(env,s){
  const {p,base}=s,local=hupanEnv(env,s);
  env.tops.push({haiqing:s,p,st:1,name:'',floors:6,lo:base,top:base+19.71});
  p.forEach((a,i)=>env.walls.push([...a,...p[(i+1)%p.length]]));
  structure(local,s);
  if(orchardStairs(s)||twinStairs(s)||bendEntry(s)||poolSteps(s)||waveEntry(s)||uphill(s)||byPool(s))gardenGate(local,s);
  else if(!gardenEntry(s))walk(local,s);
  const rear=gardenWall(s)||channelWall(s);
  if(rear)gardenRail(local,s,rear);
  endGarden(local,s);
  if(fourth(s))fourthRear(local,s);
  haiqingBalconies(local,s);
  haiqingRoof(local,s);
}

// All 74 homes use the physical bays, loggias, walks and tiled roofs.
// Require an ordered centimetre match to the right compact shell.
export function compactHaiqing(env,tops){
  const {D,inside,pts,ground,buf}=env;
  if(!D.haiqing||!D.estate?.[0])return;
  const estate=pts(D.estate[0]);
  const key=p=>p.flat().map(n=>Math.round(n*100)).join(',');
  const rings=new Map();
  for(const s of D.haiqing.sites){
    if(!detailedHaiqing(s)||!s.p.every(q=>inside(estate,...q)))continue;
    rings.set(key(s.p),fitHaiqing(s,ground));
  }
  // Compact glass has no room atlas. Use the existing lit pane batch
  // with the same ID on all three facets of each canted window.
  for(const t of tops){
    if(t.st!==1||t.floors!==6||t.p.length!==20)continue;
    const k=key(t.p),s=rings.get(k);
    if(!s||Math.abs(t.lo-s.base)>.006||Math.abs(t.top-s.base-19.71)>.006)continue;
    rings.delete(k);
    const glass={quad(a,b,c,d,n,uv,tint,id){
      buf(apartmentGlass(env,id),s.x,s.z).quad(a,b,c,d,n,uv,tint,id);
    }};
    residence({...env,buf:(m,x,z)=>m==='dquPane'?glass:buf(m,x,z)},s);
  }
}

export function makeHaiqing(env,records){
  const sites=records.map(s=>fitHaiqing(s,env.ground));
  for(const s of sites)residence(env,s);
  return makeHaiqingPark(env,sites);
}
