// The short tiled walks use the existing ribbed sheet as paving, rotated
// along the run. Adjacent triangles share both vertices at each landing.
import {shanWalks} from './shan-site.js';
import {yuePoint,fitYue,yueApproach} from './yue-site.js';

function ribbon(R,ground,at,half,length,rise,c){
  // Split only where the ground bends away from the paving. Pick the
  // diagonal closer to the terrain at the middle of each panel.
  const pair=t=>[-half,half].map(u=>{
    const [x,z]=at(u,t);
    return [x,ground(x,z),z];
  });
  const gap=([x,y,z],[X,Y,Z])=>Math.abs((y+Y)/2-ground((x+X)/2,(z+Z)/2));
  const put=(row,t)=>row.forEach(([x,y,z],i)=>
    R.v(x,y+rise,z,0,1,0,(i?half:-half)/8,t*length/3,...c));
  function span(a,b,p,q){
    const diag=gap(p[0],q[1]),other=gap(p[1],q[0]);
    const error=Math.max(gap(p[0],q[0]),gap(p[1],q[1]),Math.min(diag,other));
    if((b-a)*length>1.45&&error>.045){
      const mid=(a+b)/2,m=pair(mid);
      span(a,mid,p,m);span(mid,b,m,q);
    }else{
      put(q,b);
      const i=R.nv-4;
      if(diag<other)R.tri(i,i+1,i+3,i,i+3,i+2);
      else R.tri(i,i+1,i+2,i+1,i+3,i+2);
    }
  }
  let p=pair(0);
  put(p,0);
  const n=Math.ceil(length/6);
  for(let j=1;j<=n;j++){
    const q=pair(j/n);
    span((j-1)/n,j/n,p,q);
    p=q;
  }
}

// The bicycle follows a continuous slope between the full model's stair
// nosings. Match it directly here. Drop the outer faces into the hillside
// and collapse intermediate stations that lie on the same straight line.
function springEntrance(site,R,ground,lin){
  const s=fitYue(site,ground);
  const {flights,width,y0,edge,grade}=yueApproach(s,ground);
  const tile=lin('#c5bcae'),side=lin('#5d5146');
  const add=(v,y,end=false)=>{
    const i=R.nv;
    for(const u of [-width,width]){
      const d=end?edge(u):v,h=s.base+(end?grade(u,d):y);
      const [x,z]=yuePoint(s,s.entry*u,s.entry*d);
      R.v(x,h,z,0,1,0,u/8,d/3,...tile);
      R.v(x,ground(x,z)-.1,z,0,1,0,u/8,d/3,...side);
    }
    if(v===s.sill)return;
    R.tri(i-4,i-2,i+2,i-4,i+2,i);
    for(const j of [i,i+2])R.tri(j-4,j-3,j+1,j-4,j+1,j);
  };
  add(s.sill,y0);
  flights.forEach(({V,Y,dy},j)=>{
    if(flights[j+1]&&Math.abs(flights[j+1].dy-dy)<.0001)return;
    add(V,Y);
  });
  add(0,0,true);
  return s.base+y0;
}

export function towerWalk({s,kind},R,{ground,lin}){
  if(kind==='xiaofeng')return; // Courtyard paths supplied by makeXiaofengGrounds.
  if(kind==='shan')return springEntrance(s,R,ground,lin);
  const hai=kind==='haiqing',t=hai?1:s.entry;
  const start=(hai?s.depth/2-2.92:s.sill)-.16;
  const end=u=>hai?s.reach+u*s.lane.slope:s.edge(u*t);
  const at=(u,f)=>yuePoint(s,t*u,t*(start+f*(end(u)-start)));
  ribbon(R,ground,at,1.2,s.reach-start,.105,lin(hai?'#d6c6ab':'#d3c6b0'));
  return ground(...at(0,0))+.105;
}

export function springWalks({buf,ground,lin}){
  const stone=lin('#d7bb99');
  for(const w of shanWalks){
    const at=(u,t)=>{
      const z=w.z+u;
      return [w.kerb(z)*(1-t)+w.x*t,z];
    };
    ribbon(buf('compactRoof',w.x,w.z),ground,at,w.width/2,
      Math.abs(w.x-w.kerb(w.z)),.16,stone);
  }
}
