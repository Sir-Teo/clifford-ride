import {westPlans} from './luyi-west-plan.js';
import {southPlans} from './luyi-south-plan.js';
import {eastSurvey} from './luyi-east-axis.js';
import {firstPlant} from './luyi-streets.js';
// Compact rows of 绿怡居. See docs/luyi-site.md. Coordinates in the export
// are decimetres. All plans use metres and the clockwise order of makeBuildings.
// Map data © OpenStreetMap contributors, ODbL.
function outline(ring){
  const p=[];
  let area=0,l=Infinity,r=-Infinity,a=Infinity,b=-Infinity;
  for(let i=0;i<ring.length;i+=2){
    const j=(i+2)%ring.length,x=ring[i]/10,z=ring[i+1]/10;
    area+=ring[i]*ring[j+1]-ring[j]*ring[i+1];
    l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,z);b=Math.max(b,z);
    p.push([x,z]);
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

// Project each neighbouring wall onto the local axes of an approach.
// Also check for an enclosing footprint, and for corners of the same
// building turning back into a recessed bay.
function blocked(rings,x,z,dx,dz,half,depth){
  const mid=(depth+.015)/2,h=(depth-.015)/2;
  for(const {p,l,r,a,b} of rings){
    if(l>x+depth+half||r<x-depth-half||a>z+depth+half||b<z-depth-half)continue;
    if(inside(p,x-dz*mid,z+dx*mid))return true;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const u=(p[i][0]-x)*dx+(p[i][1]-z)*dz,v=(p[i][1]-z)*dx-(p[i][0]-x)*dz-mid;
      const s=(p[j][0]-x)*dx+(p[j][1]-z)*dz,t=(p[j][1]-z)*dx-(p[j][0]-x)*dz-mid;
      if(Math.max(u,s)<-half||Math.min(u,s)>half||Math.max(v,t)<-h||Math.min(v,t)>h)continue;
      if(Math.abs(u*t-v*s)<=half*Math.abs(t-v)+h*Math.abs(s-u))return true;
    }
  }
  return false;
}

function laneIndex(roads){
  const lanes=[];
  roads.forEach(([,width,,,street,ring],roadIndex)=>{
    if(!/^绿怡(南路|[一二三五六七八九十]+街)$/.test(street))return;
    for(let i=2;i<ring.length;i+=2){
      const x=ring[i-2]/10,z=ring[i-1]/10,u=ring[i]/10,v=ring[i+1]/10;
      if(u>x)lanes.push({x,z,u,v,street,roadIndex,width});
    }
  });
  return (x,z,rings)=>{
    let best=null;
    for(const lane of lanes){
      if(x<lane.x||x>lane.u)continue;
      const delta=lane.z+(lane.v-lane.z)*(x-lane.x)/(lane.u-lane.x)-z;
      const gap=Math.abs(delta)-lane.width/2;
      if(gap>20||gap<0||best&&best.gap<=gap)continue;
      const sign=Math.sign(delta);
      if(rings.some(q=>q.l<x&&q.r>x&&q.a<Math.max(z,z+delta)&&q.b>Math.min(z,z+delta)))continue;
      best={roadIndex:lane.roadIndex,street:lane.street,sign,gap};
    }
    return best;
  };
}

const key=(x,z,k)=>(Math.round(x*10)*65536+Math.round(z*10))*8+k;

// Complete the front walks after choosing the porch. Bend gently towards
// a gap in the roadside planting, leaving the landing and door bay fixed.
function frontWalk(e,rings,items,roadGap){
  const {x,z,nx,nz,dx,dz}=e,depth=e.run-.08;
  const gap=(u,v)=>roadGap(x+dx*u+nx*v,z+dz*u+nz*v);
  // End houses can be nearer a side street at the threshold.
  let remaining=e.depth-depth;
  for(let step=0;step<10;step++){
    const more=gap(0,depth+remaining)-.28;
    if(more<.01)break;
    remaining+=more;
  }
  if(remaining+depth-e.depth<.18||remaining>12)return;
  const end=depth+remaining;
  const obstacles=[];
  for(const o of items){
    const r=o.k===4?2.75:o.k===2?.46:.5;
    const u=(o.x-x)*dx+(o.z-z)*dz,v=(o.x-x)*nx+(o.z-z)*nz;
    if(Math.abs(u)<4+r&&v>depth-r&&v<end+r+.5&&!e.hits.includes(key(o.x,o.z,o.k)))
      obstacles.push({u,v,r});
  }
  const count=Math.ceil(remaining/1.44),start=[0,depth,.94];
  for(let j=0;j<=Math.min(84,remaining*18);j++){
    for(const half of [.65,.54,.46,.41]){
      const shift=Math.ceil(j/2)*(j%2?-.05:.05);
      const finish=end+Math.min(gap(shift-half,end),gap(shift+half,end),gap(shift,end))-.28;
      if(finish<depth+.15||finish>end+.5||
        blocked(rings,x+nx*(depth-.02),z+nz*(depth-.02),dx,dz,
          Math.max(.95,Math.abs(shift)+half)+.03,finish-depth+.04))continue;
      const line=[start];
      let clear=true;
      for(let i=1;i<=count&&clear;i++){
        const t=i/count,k=Math.min(1,t*1.76),u=shift*k*k*(3-2*k),v=depth+(finish-depth)*t;
        const w=half+(.94-half)*Math.max(0,1-(v-depth)/1.5);
        const [a,b,h]=line.at(-1),du=u-a,dv=v-b;
        for(const o of obstacles){
          const s=Math.max(0,Math.min(1,((o.u-a)*du+(o.v-b)*dv)/(du*du+dv*dv)));
          if(Math.hypot(o.u-a-du*s,o.v-b-dv*s)<o.r+Math.max(w,h)){clear=false;break}
        }
        line.push([u,v,w]);
      }
      if(clear&&[-1,0,1].every(side=>gap(shift+side*half,finish)>.22)&&
        gap(shift,finish)<.35)return line;
    }
  }
}

// Road 580 faces eight pairs of matching end walls. Each pair abuts
// the same service alley. Both original corners must still be present.
// [source record, numbered street, south x,z, north x,z] in decimetres.
const ends=[
  [[496,4,951,740,951,672],[492,585,952,627,951,558]],
  [[504,585,942,408,941,339],[500,588,942,294,942,225]],
  [[528,588,942,80,942,11],[532,586,942,-34,942,-103]],
  [[553,586,943,-251,942,-320],[555,587,943,-365,943,-434]],
  [[601,587,940,-580,940,-649],[613,591,940,-694,940,-763]],
  [[632,591,941,-913,941,-982],[644,589,939,-1029,939,-1098]],
  [[653,589,940,-1239,939,-1308],[672,590,940,-1353,940,-1422]],
  [[693,590,933,-1570,933,-1638],[712,592,933,-1684,933,-1752]],
  [[733,592,944,-1902,943,-1970],[752,593,944,-2016,944,-2084]],
  [[806,593,937,-2232,937,-2301],[777,594,937,-2346,937,-2415]]
];
function eastPlans(data,plans){
  if(!eastSurvey(data))return;
  for(const pair of ends)for(const [side,[id,road,x,z,X,Z]] of pair.entries()){
    if(id<=504&&(data.roads[585]?.[5]?.join()!=='-1015,582,1061,485'||
      data.roads[4]?.[4]!=='绿怡南路'||data.roads[4][5][2]!==1154))continue;
    const b=data.buildings[id],plan=plans.get(b),i=3-side;
    if(plan?.roadIndex!==road||plan.edges.length!==6||plan.edges[i].kind!=='side'||
      !plan.edges[i].exposed.every(Boolean)||!plan.door||plan.door.nz*(1-2*side)<.99||
      b[4].slice(2*i,2*i+4).join()!==[x,z,X,Z].join())continue;
    plan.eastEnd={id,i,x:x/10,z:z/10,X:X/10,Z:Z/10,partner:pair[1-side][0]};
    if(id===496&&plan.door.edge===0&&plan.edges[2].kind==='front'&&
      b[4][4]===879&&b[4][5]===741)plan.eastEnd.front=2;
  }
}

export function luyiSiteIndex(data,{ground,roadGap}){
  const plans=new Map(),clear=new Set();
  plans.blocksItem=({x,z,k})=>clear.has(key(x,z,k));
  const zone=data.zones.find(([name])=>name==='祈福新邨绿怡居');
  if(!zone)return plans;
  const district=outline(zone[3]),streetAt=laneIndex(data.roads);
  const near=({l,r,a,b})=>l<district.r+10&&r>district.l-10&&a<district.b+10&&b>district.a-10;
  const rings=data.buildings.map(record=>({...outline(record[4]),record})).filter(near);
  const items=[];
  for(const item of data.items||[]){
    const x=item[0]/10,z=item[1]/10;
    if(x<district.l-6||x>district.r+6||z<district.a-6||z>district.b+6)continue;
    items.push(firstPlant({x,z,k:item[2]}));
  }
  for(const home of rings){
    const {p,l,r,a,b,record}=home;
    const cx=(l+r)/2,cz=(a+b)/2;
    if(record[0]!==0||record[1]!==4||record[2]!==1||record[3]!==''||record[5]!==2||
      (p.length!==6&&p.length!==8)||b-a<6||b-a>7.2||r-l<7||r-l>14.5||!inside(district.p,cx,cz))continue;
    const neighbours=rings.filter(q=>q.l<r+6&&q.r>l-6&&q.a<b+22&&q.b>a-22);
    const lane=streetAt(cx,cz,neighbours.filter(q=>q!==home));
    if(!lane)continue;
    const local=items.filter(o=>o.x>l-8&&o.x<r+8&&o.z>a-8&&o.z<b+8);
    let base=-Infinity;
    const edges=p.map(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
      const n=Math.ceil(length/2),dx=(u-x)/length,dz=(v-z)/length;
      for(let j=0;j<n;j++)base=Math.max(base,ground(x+(u-x)*j/n,z+(v-z)*j/n)+.25);
      const count=Math.max(1,Math.round(length/3.4)),width=length/count;
      const exposed=[],projects=[];
      for(let q=0;q<count;q++){
        const X=x+dx*(q+.5)*width,Z=z+dz*(q+.5)*width;
        const half=width*.49;
        const visible=!blocked(neighbours,X,Z,dx,dz,half,.18);
        exposed.push(visible);
        projects.push(visible&&!blocked(neighbours,X,Z,dx,dz,half,1.25)&&
          [-half,0,half].every(s=>roadGap(X+s*dx,Z+s*dz)>1.5));
      }
      const kind=!exposed.some(Boolean)?'party':Math.abs(dx)<.8?'side':dx*lane.sign>0?'front':'rear';
      return {kind,length,count,width,dx,dz,exposed,projects};
    });
    const plan={type:'row',cx,cz,span:r-l,base,edges,roadIndex:lane.roadIndex,street:lane.street};
    let best=null,frontEdge=-1;
    edges.forEach(({kind,length,count,width,dx,dz,exposed},edge)=>{
      if(kind!=='front'&&kind!=='rear')return;
      if(kind==='front'&&(frontEdge<0||length>edges[frontEdge].length))frontEdge=edge;
      if(width<2.4)return;
      const [X,Z]=p[edge],nx=-dz,nz=dx;
      for(let bay=0;bay<count;bay++){
        if(!exposed[bay])continue;
        const s=(bay+.5)*width,x=X+dx*s,z=Z+dz*s;
        const at=(u,d)=>[x+dx*u+nx*d,z+dz*u+nz*d];
        let gap=99;
        for(let j=-3;j<=3;j++)gap=Math.min(gap,roadGap(...at(j*.38,0)));
        if(gap<1.12)continue;
        let depth=Math.min(gap-.33,kind==='rear'?1.5:3.6);
        while(depth>=.78&&blocked(neighbours,x,z,dx,dz,1.18,depth))depth-=.25;
        if(depth<.78)continue;
        const run=Math.min(1.37,depth-.05),grades=[];
        for(const u of [-1,0,1])for(const d of [0,run*.5,run])grades.push(ground(...at(u,d)));
        const low=Math.min(...grades),high=Math.max(...grades),grade=ground(...at(0,run))+.055;
        const y=Math.min(base,grade+(run<1?.31:.48));
        if(y<high+.025||y<=grade)continue;
        const steps=Math.ceil((y-grade)/.17),hits=[];
        let score=kind==='front'?0:40;
        for(const o of local){
          const u=Math.abs((o.x-x)*dx+(o.z-z)*dz),v=(o.x-x)*nx+(o.z-z)*nz;
          if(v<-.1||Math.hypot(Math.max(0,u-1),Math.max(0,v-depth))>(o.k===4?2.75:o.k===2?.57:.38))continue;
          score+=o.k>=3?6:o.k===2?.35:1;
          hits.push(key(o.x,o.z,o.k));
        }
        score+=4*(high-low)+Math.max(0,1.37-run)*4+Math.abs(x-cx)*.35;
        if(!best||best.score>score)best={edge,bay,x,z,width,dx,dz,nx,nz,depth,run,lo:low,low,grade,y,steps,hits,score};
      }
    });
    if(best)for(const id of best.hits)clear.add(id);
    if(best&&edges[best.edge].kind==='front')
      best.walk=frontWalk(best,neighbours,items,roadGap);
    plan.door=best;
    plan.frontEdge=best&&edges[best.edge].kind==='front'?best.edge:frontEdge;
    plans.set(record,plan);
  }
  westPlans(data,plans);
  eastPlans(data,plans);
  southPlans(data,plans);
  return plans;
}
