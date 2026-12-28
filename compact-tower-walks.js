import {westWalks} from './shan-west-plan.js';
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
function steppedEntrance(site,R,ground,lin){
  const s=fitYue(site,ground);
  const {flights,width,y0,edge,grade}=yueApproach(s,ground);
  const tile=lin('#c5bcae'),side=lin('#5d5146'),rows=[];
  function landing(v,y,end=false){
    const k=R.nv;
    for(const u of [-width,width]){
      const d=end?edge(u):v,h=s.base+(end?grade(u,d):y);
      const [x,z]=yuePoint(s,s.entry*u,s.entry*d);
      R.v(x,h,z,0,1,0,u/8,d/3,...tile);
    }
    if(rows.length)R.tri(k-2,k-1,k+1,k-2,k+1,k);
    rows.push(k);
  }
  landing(s.sill,y0);
  flights.forEach(({V,Y,dy},j)=>{
    if(flights[j+1]&&Math.abs(flights[j+1].dy-dy)<.0001)return;
    landing(V,Y);
  });
  landing(0,0,true);
  // Each side is one vertical plane. A single buried lower edge joins
  // all its landings. Put the rear corner below every tread's extended
  // slope so even convex changes of grade keep the same winding.
  for(const offset of [0,1]){
    const pos=rows.map(k=>{
      const i=(k+offset)*3;
      return [R.P[i],R.P[i+1],R.P[i+2]];
    });
    const [x,y,z]=pos[0],[X,Y,Z]=pos.at(-1);
    let floor=Math.min(y,Y)-.35,run=0;
    for(let j=1;j<pos.length;j++){
      const [a,b,c]=pos[j-1],[d,e,f]=pos[j];
      const span=Math.hypot(d-a,f-c);
      floor=Math.min(floor,b-run*(e-b)/span-.25,ground(a,c)-.35);
      run+=span;
    }
    floor=Math.min(floor,ground(X,Z)-.35);
    const first=R.nv,u=offset?width/8:-width/8;
    R.v(x,floor,z,0,1,0,u,s.sill/3,...side);
    R.v(X,floor,Z,0,1,0,u,(s.sill+run)/3,...side);
    const face=(a,b,c)=>offset?R.tri(a,c,b):R.tri(a,b,c);
    for(let j=1;j<rows.length;j++)face(rows[j-1]+offset,first,rows[j]+offset);
    face(rows.at(-1)+offset,first,first+1);
  }
  return s.base+y0;
}

export function towerWalk({s,kind},R,{ground,lin}){
  if(kind==='xiaofeng')return; // Courtyard paths supplied by makeXiaofengGrounds.
  if(kind==='shan'||kind==='yue')return steppedEntrance(s,R,ground,lin);
  const start=s.depth/2-3.08;
  const end=u=>s.reach+u*s.lane.slope;
  const at=(u,f)=>yuePoint(s,u,start+f*(end(u)-start));
  ribbon(R,ground,at,1.2,s.reach-start,.105,lin('#d6c6ab'));
  return ground(...at(0,0))+.105;
}

export function springWalks({buf,ground,lin}){
  const stone=lin('#d7bb99');
  for(const w of shanWalks){
    if(westWalks[w.up])continue; // Both modes draw the western approaches in shan-west.
    const at=(u,t)=>{
      const z=w.z+u;
      return [w.kerb(z)*(1-t)+w.x*t,z];
    };
    ribbon(buf('compactRoof',w.x,w.z),ground,at,w.width/2,
      Math.abs(w.x-w.kerb(w.z)),.16,stone);
  }
}
