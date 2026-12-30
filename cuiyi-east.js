// 翠怡居. The west-side garden path between 绿怡十五街 and 十六街.
import {serviceRun} from './cuiyi-flanks.js';
import {cuiyiIndex} from './cuiyi-site.js';
import {cuiyiRoof} from './cuiyi-roofs.js';
import {planDiewuDoors} from './diewu-doors.js';
import {qingluDoors} from './qinglu-doors.js';
import {compactWalkupShell,compactWalkupGarden} from './qingyi-fronts.js';

const before='994,-4612,-1302,-4620';
// Keep the photographed eastern approach and follow the older aerial
// through the western beds. Long landings meet all three path doors.
export const west576=[
  [-130.2,-462],[-124.9,-463.1],[-119,-463.4],[-103,-463.2],[-98,-463.2],
  [-93,-464.3],[-89,-465.1],[-84,-464.5],[-78,-462.9],[-73,-463.2],[-69,-462.4],
  [-66,-461.1],[-62,-460.7],[-58,-461.3],[-51,-463.7],[-46,-465.1],[-42,-465.1],
  [-32,-463.2],[-23,-462.4],[-13,-461.8],[-3,-461.8],[1,-462.6],[7,-463.5],
  [20,-462.4],[28,-463.5],[33,-461.7],[36,-461.6],[40,-462.5],[51,-462.7],
  [55,-462],[62,-461.8],[66,-461.5],[78,-461.3]
];
const turn=[994,-4665,930,-4665,912,-4664,894,-4659,878,-4652,860,-4642,
  842,-4632,823,-4623,803,-4617,...west576.slice().reverse().flat().map(t=>Math.round(t*10))];
export const path576=B=>B.join()===before?turn:B;
export function cuiyiEastSite(D){
  if(D.cuiyiEast||D.roads?.[576]?.[5]?.join()!==before||D.roads[580]?.[4]!=='绿怡东路'||!D.items)return D;
  const moves=new Map([
    ['959,-4634,4',[959,-4704]],['912,-4660,2',[886,-4636]]
  ]);
  const items=D.items.map(t=>{
    if(t[0]<900||t[0]>980||t[1]< -4680||t[1]> -4620)return t;
    const pos=moves.get(t.slice(0,3).join());
    return pos?[...pos,...t.slice(2)]:t;
  });
  return {...D,cuiyiEast:true,items};
}

let blocked=()=>false;
export const atCuiyiDoor=t=>blocked(t);
export function compactCuiyiEast(W,tops){
  blocked=W.D.cuiyiEast?compactCuiyiPairs(W,tops,[[50,891],[853,869]],[35,115,-520,-410]):()=>false;
}
export function compactCuiyiPairs(W,tops,pairs,[left,right,north,south]){
  const owners=pairs.flat();
  if(!W.D.estate?.[0]||!owners.every(i=>W.D.buildings?.[i]))return ()=>false;
  const blocks=owners.map(i=>W.D.buildings[i]),estate=W.pts(W.D.estate[0]);
  const index=cuiyiIndex(blocks,W.roads),allowed=new Map();
  for(let i=0;i<owners.length;i+=2){
    const pair=index.get(blocks[i]);
    if(pair?.members[1]!==i+1||!pair.p.every(([x,z])=>W.inside(estate,x,z)))continue;
    allowed.set(pair.p.join(),{bi:owners[i],cuiyi:pair.site});
  }
  const nearby=[];
  for(const {p,lo,top,st,floors} of tops){
    if(!p.some(([x,z])=>x>left&&x<right&&z>north&&z<south))continue;
    const home=st===0&&floors===5&&Math.abs(top-lo-16.5)<.02&&allowed.get(p.join());
    nearby.push({p,lo,top,...home});
  }
  const porch=planDiewuDoors(nearby,{...W,items:W.D.items});
  const plans=nearby.filter(o=>o.walkup);
  for(const t of plans){
    const {p}=t;
    W.tops.push(t);
    for(const [i,a] of p.entries())W.walls.push([...a,...p[(i+1)%p.length]]);
    compactWalkupShell(W,t,cuiyiRoof);
    // The south gardens stop at the hedge walk and its staggered beds.
    // 十六街 draws the white piers and garden screens at measured setbacks.
    if((t.cuiyi.roadIndex<594||t.cuiyi.roadIndex>598)&&(t.cuiyi.roadIndex!==599||t.walkup.nz>0||t.walkup.x> -30&&t.walkup.x<0))
      compactWalkupGarden(W,t);
  }
  qingluDoors(plans,W);
  return porch;
}

// Concrete cover slabs along the west kerb. Both ends meet the raised
// pavement and the shallow channel across the walk follows the ride surface.
export const cuiyiEastCut=(x,z,i)=>i===580&&x<97&&z> -472&&z< -455;
const edge=z=>99.2-(z+429.7)*.3/62.9-4.5;
const width=2.16;
function profile(u,z){
  const rise=Math.min(1,Math.max(0,(Math.abs(z+466.5)-1.12)/1.62));
  const lip=Math.max(0,Math.min(1,(-471-z)/2),Math.min(1,(z+456)/2));
  return (.107+.052*u/width)*(1-rise)+(.176+.106*lip)*rise;
}
export function cuiyiEastLift(x,z){
  if(z< -475||z> -452||x<92||x>95)return 0;
  const u=x-edge(z)+width;
  return u>=0&&u<=width+.024?profile(u,z):0;
}
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
function slabs({buf,ground,lin}){
  const Q=buf('plain',94,-466),dark=lin('#797568'),light=lin('#968f82');
  const p=(u,z,dy=0)=>{
    const x=edge(z)-width+u;
    return [x,ground(x,z)+profile(u,z)+dy,z];
  };
  const count=31;
  for(let i=0;i<count;i++){
    const a=-475+i*23/count,b=a+23/count;
    const shade=i%3===0?lin('#9f988a'):light;
    for(const [l,r,c] of [[a,a+.024,dark],[a+.024,b,shade]]){
      Q.quad(p(0,l),p(0,r),p(width+.024,r),p(width+.024,l),up,uv,c);
    }
    for(const s of [0,width+.024]){
      Q.quad(p(s,a),p(s,b),p(s,b,-.31),p(s,a,-.31),[s?1:-1,0,0],uv,dark);
    }
  }
  // White end strokes only. Leave the inset between the bays unpainted.
  for(const z of [-473.1,-467.9,-460,-454.45]){
    const x=edge(z)+.055;
    const mark=(d,h)=>[x+d,ground(x+d,z+h)+.162,z+h];
    Q.quad(mark(0,0),mark(0,.105),mark(1.96,.105),mark(1.96,0),up,uv,lin('#ece9e1'));
  }
}

// The new shelf positions in servicePanels also locate these round pipes.
function wings({tops,box,cyl,ground}){
  for(const [x,z,length] of [[91.5,-473.7,5.5],[91.1,-450,5.4]]){
    const t=tops.find(t=>t.p.some(([X,Z])=>X===x&&Z===z));
    if(!t||Math.abs(t.top-t.lo-16.5)>.02)continue;
    const {r}=serviceRun(z,length,z===-450?-1:1);
    const foot=ground(x+.114,z-r)-.052;
    if(t.lo>foot)cyl('plain',x+.114,foot,z-r,.063,t.lo-foot,'#d6cfc0',7);
    cyl('plain',x+.114,t.lo,z-r,.063,15.5,'#ded9ca',7);
    for(let f=0;f<5;f++){
      const y=t.lo+(f+.63)*3.1;
      cyl('metal',x+.114,y+.92,z-r,.075,.047,'#aaa395',7);
    }
    box('plain',x+.058,t.lo,z-.165,.152,6.15,.32,'#f1ede2');
    box('plain',x+.063,t.lo+5.78,z-.165,.21,.097,.43,'#d6d0c1');
  }
}

export function cuiyiEast(W,compact){
  slabs(W);
  wings(W);
  gardens(W,compact);
}

// Round over the hedge shoulders and wrap the two corners either side
// of the entrance, leaving the feeder walk from the north stair open.
export function clippedRows({ground,buf,lin},rand){
  return function row(points,tint,height,width=.39,base=-.04){
    const c=lin(tint),hedge=buf('hedge',...points[0]);
    let last;
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(a[1]-b[1])/len,nz=(b[0]-a[0])/len;
      const p=(d,h)=>[x+nx*d*width/.39,ground(x,z)+h,z+nz*d*width/.39];
      const top=height+.05*rand();
      const profile=[p(-.32,base),p(-.39,top-.14),p(-.27,top),p(.27,top),p(.39,top-.14),p(.32,base)];
      if(last){
        const w=Math.hypot(x-a[0],z-a[1])/1.14;
        for(let j=0;j<5;j++){
          const u=Math.sin((j-2)*Math.PI/4),v=Math.cos((j-2)*Math.PI/4);
          hedge.quad(last[j],last[j+1],profile[j+1],profile[j],[nx*u,v,nz*u],
            [[0,j/3],[0,(j+1)/3],[w,(j+1)/3],[w,j/3]],c,undefined,
            j===0?[.4,.8,.8,.4]:j===4?[.8,.4,.4,.8]:[.9,1,1,.9]);
        }
      }
      if(!last||i===points.length-1){
        const k=last?1:-1,n=[nz*k,0,-nx*k];
        for(let j=0;j<2;j++)hedge.quad(profile[j],profile[j+1],profile[4-j],profile[5-j],n,uv,c);
      }
      last=profile;
    }
  };
}

function gardens({ground,buf,lin,rng,box,cyl,solid},compact){
  const leaves=buf('white',90,-465),rand=rng(576),row=clippedRows({ground,buf,lin},rand);
  row([[92.06,-451],[92.06,-454],[92.06,-456.4],[92.06,-459],[92.06,-462],
    [92.06,-463.8],[91.8,-464.47],[91.19,-464.75],[90.1,-464.55],[88.4,-463.7],
    [86.4,-462.55],[84.6,-461.55],[82.4,-460.55],[80,-460.05]],'#cdd59e',.66);
  row([[80,-463.15],[82,-463.9],[84,-464.87],[85.8,-465.86],[87.55,-466.85],
    [89.4,-467.43],[91,-467.9],[91.81,-468.3],[92.04,-469.3],[92.04,-472],[92.04,-475]],'#d0e3bd',.66);
  row([[91.2,-457.8],[91.2,-459.2],[91.2,-461],[90.8,-462.8],[89.8,-463.36],
    [88,-462.8],[86.3,-461.8],[84.2,-460.7]],'#e7eaaf',.9);
  // Burgundy rosettes among the lower pale ground cover.
  for(const [x,z,h,r,n,colors] of [
    [88,-460.9,1.24,1.8,15,['#6a253a','#8a3344','#a83f61','#be5774']],
    [90.5,-458.75,.91,1.3,15,['#abc383','#b3c37c','#eddfc4','#d4d68a']],
    [87.4,-467.7,.93,1,9,['#88ab67','#829f62','#d5c174','#89945e']]
  ]){
    const palette=colors.map(lin);
    for(let i=0;i<n;i++){
      const a=x+(rand()-.5)*2*r,b=z+(rand()-.5)*r,y=ground(a,b);
      for(let k=0;k<(compact?8:12);k++){
        const angle=rand()*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle);
        const p=(u,v,d)=>[a+u*c-v*s,y+d*h,b+u*s+v*c];
        const w=.06+rand()*.075,l=.27+rand()*.42,g=.85+rand()*.32;
        leaves.quad(p(0,0,.12),p(l*.56,w,g*.86),p(l,0,g),p(l*.56,-w,g*.86),
          [-c*.8,.6,-s*.8],uv,palette[k%4],undefined,[.38,.72,1,.84]);
      }
    }
  }
  // Short clipped hedges at the exposed wings, with both pockets open.
  for(const [x,a,b] of [[92.07,-488.35,-483.7],[92.05,-478.9,-475],[91.95,-451,-450.4],[91.95,-445.53,-440.76]])
    row([[x,a],[x,(a+b)/2],[x,b]],'#e2e9ab',.43,.29);
  // A red hydrant sits just outside the south wing, facing the parking row.
  cuiyiHydrant({ground,cyl,box,solid},92.48,-455.9);
}

export function cuiyiHydrant({ground,cyl,box,solid},x,z,dir=1){
  const y=ground(x,z),red='#bb2923';
  for(const [base,r,h,R] of [[0,.14,.18,.14],[.18,.087,.59,.087],[.3,.115,.04,.115],
    [.71,.131,.055,.131],[.765,.119,.1,.047],[.865,.039,.046,.039]])
    cyl('metal',x,y+base,z,r,h,red,9,R);
  box('metal',x+dir*.106,y+.427,z,.161,.133,.136,red);
  box('metal',x+dir*.19,y+.448,z,.042,.088,.088,'#e86346');
  solid(x,z,.29,.24);
}
