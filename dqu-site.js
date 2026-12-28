import {nurseryFronts} from './dqu-nursery.js';

export function dquEntrances(site){
  if(!site.fronts)return [site];
  return site.fronts.map(({door,face},i)=>({...site,door,wing:i,fronts:null,
    edges:site.edges.map((edge,j)=>j===site.frontEdge?face:edge)}));
}

// 祈福新邨D区. Map data © OpenStreetMap contributors, ODbL.
// See docs/dqu-site.md for the inferred frontages and clearance model.
const key=(x,z,k)=>(Math.round(x*10)*65536+Math.round(z*10))*8+k;

function outline(ring){
  const p=[];
  let area=0,l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
  for(let i=0;i<ring.length;i+=2){
    const j=(i+2)%ring.length,x=ring[i]/10,z=ring[i+1]/10;
    area+=ring[i]*ring[j+1]-ring[j]*ring[i+1];
    p.push([x,z]);
    l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,z);b=Math.max(b,z);
  }
  if(area>0)p.reverse();
  return {p,l,r,a,b};
}

function inside(p,x,z){
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [u,v]=p[i],[s,t]=p[j];
    if((v>z)!==(t>z)&&x<u+(z-v)*(s-u)/(t-v))yes=!yes;
  }
  return yes;
}

// Clip every neighbouring outline to the width of this bay in wall-local
// space. A polygon crossing the wall or enclosing the bay has zero clearance.
function wallGap(neighbours,x,z,dx,dz,half){
  let gap=Infinity;
  for(const {p} of neighbours){
    let near=Infinity,far=-Infinity;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const u=(p[i][0]-x)*dx+(p[i][1]-z)*dz,s=(p[j][0]-x)*dx+(p[j][1]-z)*dz;
      if(Math.min(u,s)>half||Math.max(u,s)<-half)continue;
      const v=(p[i][1]-z)*dx-(p[i][0]-x)*dz,t=(p[j][1]-z)*dx-(p[j][0]-x)*dz;
      const f=u===s?0:(Math.max(-half,Math.min(half,u))-u)/(s-u);
      const g=u===s?1:(Math.max(-half,Math.min(half,s))-u)/(s-u);
      near=Math.min(near,v+f*(t-v),v+g*(t-v));
      far=Math.max(far,v+f*(t-v),v+g*(t-v));
    }
    if(far>0)gap=Math.min(gap,Math.max(0,near));
  }
  return gap;
}

// Front and back are the east-west elevations, even on the narrow homes.
// Crossing the road centreline with a normal ray avoids side-street matches.
function laneAt(lanes,x,z,dx,dz,limit){
  let lane=null;
  for(const {a,b,u,v,street,roadIndex} of lanes){
    const scale=u*dx+v*dz;
    if(Math.abs(scale)<.65*Math.hypot(u,v))continue;
    const t=((x-a)*dx+(z-b)*dz)/scale;
    if(t<0||t>1)continue;
    const distance=(b+t*v-z)*dx-(a+t*u-x)*dz;
    if(distance>0&&distance<limit){
      lane={street,roadIndex,distance};
      limit=distance;
    }
  }
  return lane;
}

function props(data,district){
  const list=[];
  function add(X,Z,k,A,bay=false){
    const x=X/10,z=Z/10;
    if(x<district.l-10||x>district.r+10||z<district.a-10||z>district.b+10)return;
    list.push({x,z,k,bay,sin:Math.sin(A/100),cos:Math.cos(A/100)});
  }
  for(const [x,z,k,a] of data.items||[])add(x,z,k,a);
  for(const [x,z,a] of data.bays||[])add(x,z,4,a,true);
  return list;
}

function portal(wall,edge,bay,base,ground){
  const {dx,dz,width,x:X,z:Z,length,things,depths}=wall;
  const s=(bay+.5)*width,x=X+s*dx,z=Z+s*dz,nx=-dz,nz=dx;
  let depth=Math.min(3.6,depths[bay]-.15),gardenDepth=wall.garden;
  const hits=[];
  let score=Math.abs(length/2-s);
  // Reserve bays and lamps. Reduce the fence depth before filtering foliage.
  for(const {u,v,w,d,k} of things){
    if(k<3||v+d<=0)continue;
    gardenDepth=Math.min(gardenDepth,v-d-.16);
    if(Math.abs(u-s)<1.12+w&&v-d<depth)depth=v-d-.1;
  }
  if(width<2.3||depth<.8)return null;
  if(gardenDepth<1.55)gardenDepth=0;
  const run=Math.min(1.37,depth-.05),grades=[];
  for(const side of [-1.1,0,1.1])for(const t of [0,run/2,run]){
    grades.push(ground(x+side*dx+t*nx,z+side*dz+t*nz));
  }
  const low=Math.min(...grades),high=Math.max(...grades);
  const grade=ground(x+run*nx,z+run*nz)+.055;
  const y=Math.min(base,grade+(run<1?.31:.48));
  if(y<high+.025||y<=grade)return null;
  for(const {u,v,w,d,k,id} of things){
    if(k>=3||v+d<0)continue;
    const path=Math.abs(u-s)<1.04+w&&v-d<depth;
    const fence=gardenDepth>0&&v-d<gardenDepth+.15&&
      (v+d>gardenDepth-.75||Math.min(u,length-u)<w+.24);
    if(path||fence)hits.push(id);
    if(path)score+=.3;
  }
  const steps=Math.ceil((y-grade)/.17);
  score+=4*(high-low)+Math.max(0,1.37-run)*5;
  return {edge,bay,x,z,dx,dz,nx,nz,width,run,depth,gardenDepth,lo:low,low,grade,y,steps,hits,score};
}

// Pair only the two narrow formats south of 绿怡南路. The export
// already contains three unsplit doubles, so walk west-to-east within
// matching full-wall runs rather than pairing adjacent export indices.
function pairRows(homes,skipped){
  const format=({p,l,r,a})=>{
    if(a<90||p.length!==4)return 0;
    const w=r-l;
    return Math.abs(w-7.45)<.16?1:Math.abs(w-9.35)<.16?2:0;
  };
  const west=new Map();
  for(const home of homes){
    if(!format(home))continue;
    const {p}=home;
    for(let i=0;i<4;i++){
      const [x,z]=p[i],[u,v]=p[(i+1)%4];
      if(v-z>10&&Math.abs(x-u)<.15)west.set(p[(i+1)%4]+'|'+p[i],{home,i});
    }
  }
  for(const left of [...homes].sort((a,b)=>a.l-b.l)){
    if(!format(left)||skipped.has(left.record))continue;
    const {p}=left;
    for(let j=0;j<4;j++){
      const pair=west.get(p[j]+'|'+p[(j+1)%4]);
      if(!pair||skipped.has(pair.home.record)||format(left)!==format(pair.home))continue;
      const {home:right,i}=pair;
      const merged=[p[(j+2)%4],p[(j+3)%4],right.p[(i+2)%4],right.p[(i+3)%4]];
      // Preserve both outer corners of each half. Reject a bent seam
      // where replacing two runs by a single elevation would move the wall.
      if([1,3].some((q,k)=>{
        const [x,z]=merged[q],[u,v]=merged[(q+1)%4],[a,b]=p[(j+k)%4];
        return Math.abs((x+u)/2-a)>.11||Math.abs((z+v)/2-b)>.11;
      }))continue;
      left.p=merged;left.r=right.r;
      left.a=Math.min(left.a,right.a);left.b=Math.max(left.b,right.b);
      left.members.push(right.members[0]);
      skipped.add(right.record);
      break;
    }
  }
}

export function dquSiteIndex(data,{ground,roadGap}){
  const plans=new Map(),clear=new Set();
  plans.skipped=new Set();
  plans.blocksItem=({x,z,k})=>clear.has(key(x,z,k));
  const zone=data.zones.find(([name])=>name==='祈福新邨D区');
  if(!zone)return plans;
  const district=outline(zone[3]),lanes=[],objects=props(data,district);
  data.roads.forEach(([,,,,street,p],roadIndex)=>{
    if(!street)return;
    for(let i=2;i<p.length;i+=2){
      const a=p[i-2]/10,b=p[i-1]/10,x=p[i]/10,z=p[i+1]/10;
      if(Math.max(a,x)<district.l-25||Math.min(a,x)>district.r+25||
         Math.max(b,z)<district.a-25||Math.min(b,z)>district.b+25)continue;
      lanes.push({a,b,u:x-a,v:z-b,street,roadIndex});
    }
  });
  const rings=[];
  for(const [index,record] of data.buildings.entries()){
    const ring=record[4];
    if(ring[0]/10<district.l-100||ring[0]/10>district.r+100||
       ring[1]/10<district.a-100||ring[1]/10>district.b+100)continue;
    rings.push({...outline(ring),record,members:[index]});
  }
  const homes=rings.filter(({record,p,l,r,a,b})=>record[0]===0&&record[1]===4&&record[2]===1&&
    record[3]===''&&record[5]===2&&(p.length===4||p.length===5)&&inside(district.p,(l+r)/2,(a+b)/2));
  pairRows(homes,plans.skipped);
  const walls=rings.filter(t=>!plans.skipped.has(t.record));
  for(const home of homes){
    const {p,record,l,r,a,b,members}=home,cx=(l+r)/2,cz=(a+b)/2;
    if(plans.skipped.has(record))continue;
    const near=walls.filter(q=>q!==home&&q.l<r+24&&q.r>l-24&&q.a<b+24&&q.b>a-24);
    const local=objects.filter(o=>o.x>l-9&&o.x<r+9&&o.z>a-9&&o.z<b+9);
    let base=-Infinity;
    const edges=p.map(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
      const steps=Math.ceil(length/2);
      for(let j=0;j<steps;j++)base=Math.max(base,ground(x+(u-x)*j/steps,z+(v-z)*j/steps)+.25);
      const row=Math.abs(dx)>.9&&length>7;
      const count=row?(length>=11.55?5:3):Math.max(1,Math.round(length/3.4));
      const width=length/count,depths=[],exposed=[],projects=[],projectDepth=[];
      const centreX=(x+u)/2,centreZ=(z+v)/2;
      const wallDepth=wallGap(near,centreX,centreZ,dx,dz,length/2-.025);
      const lane=row&&laneAt(lanes,centreX,centreZ,dx,dz,Math.min(23,wallDepth));
      let garden=Math.min(2.6,wallDepth-.17);
      for(let q=0;q<count;q++){
        const mid=width*(q+.5),half=width/2-.025;
        const gap=wallGap(near,x+dx*mid,z+dz*mid,dx,dz,half);
        let road=Infinity;
        const n=Math.ceil(width/.5);
        for(let j=0;j<=n;j++){
          const s=width*(q+j/n);
          road=Math.min(road,roadGap(x+dx*s,z+dz*s)-.45);
        }
        const d=Math.max(0,Math.min(gap-.06,road));
        garden=Math.min(garden,d);
        depths.push(d);
        exposed.push(length>2&&gap>.18);
        projectDepth.push(length>2?Math.min(1.5,d):0);
        projects.push(projectDepth[q]>=1.25);
      }
      const things=[];
      for(const o of local){
        const U=(o.x-x)*dx+(o.z-z)*dz,V=(o.z-z)*dx-(o.x-x)*dz;
        const h=o.bay?2.9:2.6,k=o.bay?1.75:1.2;
        const sin=Math.abs(o.sin*dx+o.cos*dz),cos=Math.abs(o.cos*dx-o.sin*dz);
        const w=o.k===4?h*sin+k*cos:o.k===2?.6:.39,d=o.k===4?h*cos+k*sin:w;
        if(U+w>=0&&U-w<=length&&V+d>=0&&V-d<=4)
          things.push({u:U,v:V,w,d,k:o.k,id:key(o.x,o.z,o.k)});
      }
      const kind=!exposed.some(Boolean)?'party':row?'rear':'side';
      return {x,z,dx,dz,count,width,length,lane,kind,exposed,projects,projectDepth,depths,garden,things};
    });
    let door=null,best=Infinity;
    edges.forEach((edge,i)=>{
      if(edge.kind!=='rear')return;
      for(let q=0;q<edge.count;q++){
        const candidate=portal(edge,i,q,base,ground);
        if(!candidate)continue;
        const score=candidate.score+(edge.lane?edge.lane.distance:50-Math.min(8,edge.depths[q]));
        if(score<best){door=candidate;best=score}
      }
    });
    const frontEdge=door?.edge??-1,lane=edges[frontEdge]?.lane;
    if(door){
      edges[frontEdge].kind='front';
    }
    const facades=edges.map(({things,depths,garden,lane,...face})=>face);
    const extra=data.dquSouth,offset=extra&&members[0]-extra.start;
    const estimate=extra&&offset>=0&&offset<extra.count?'S'+String(offset+1).padStart(2,'0'):null;
    const plan={p,members,cx,cz,base,estimate,span:r-l,edges:facades,frontEdge,door,fallback:!lane,
      roadIndex:lane?.roadIndex??null,street:lane?.street??null};
    const fronts=nurseryFronts(plan,edges[frontEdge],portal,ground);
    if(fronts){
      plan.fronts=fronts;
      plan.door=fronts[0].door;
    }
    if(door)for(const {door:d} of fronts||[plan])for(const id of d.hits)clear.add(id);
    plans.set(record,plan);
  }
  return plans;
}
