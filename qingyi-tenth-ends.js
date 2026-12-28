// The service recesses across the court and the matching west end.
// See docs/qingyi-tenth.md for the two sightlines and obscured floors.
import {wallSeed} from './architecture.js';
import {apartmentGlass} from './kangyi-walk.js';
import {towerWall} from './compact-towers.js';
import {qingyiSite} from './qingyi-site.js';

const ends=[
  [375,'十街10栋',8,[-2848,-5679,-2849,-5756,-2813,-5756,-2813,-5780,-2850,-5779,
    -2850,-5791,-2976,-5790,-2976,-5779,-3012,-5779,-3012,-5755,-2976,-5755,
    -2975,-5678,-3011,-5678,-3011,-5654,-2975,-5654,-2975,-5643,-2848,-5645,
    -2848,-5656,-2812,-5656,-2813,-5680]],
  [379,'十街12栋',18,[-3323,-5669,-3323,-5746,-3288,-5746,-3288,-5769,-3324,-5769,
    -3324,-5780,-3450,-5780,-3450,-5769,-3486,-5769,-3486,-5744,-3450,-5744,
    -3450,-5668,-3485,-5667,-3485,-5643,-3449,-5644,-3449,-5633,-3323,-5634,
    -3323,-5645,-3287,-5646,-3287,-5669]],
  [380,'十街22栋',8,[-4389,-5660,-4389,-5737,-4354,-5737,-4354,-5761,-4390,-5760,
    -4390,-5772,-4516,-5771,-4516,-5760,-4552,-5760,-4552,-5736,
    -4516,-5736,-4516,-5659,-4551,-5659,-4551,-5634,-4515,-5635,
    -4515,-5624,-4389,-5626,-4389,-5637,-4353,-5637,-4353,-5661]]
];

export function tenthStart(p,site){
  if(p.length!==20||site?.shape!=='small'||site.frontEdge!==15)return;
  for(const [,address,first,ring] of ends)
    if(site.address===address&&p.every(([x,z],i)=>x===ring[2*i]/10&&z===ring[2*i+1]/10))return first;
}

// A narrow part of each north wall continues behind the district
// outline, inside the estate. Keep all affected faces unchanged.
// Entries give the inclusive edge range and exact original ring.
const rear=[
  [376,'十街8栋',3,5,[-2579,-5742,-2547,-5743,-2548,-5754,-2529,-5755,-2529,-5791,
    -2788,-5789,-2788,-5752,-2769,-5752,-2769,-5741,-2738,-5741,
    -2737,-5694,-2769,-5694,-2769,-5682,-2787,-5682,-2787,-5645,
    -2528,-5648,-2528,-5684,-2547,-5684,-2547,-5696,-2579,-5695]],
  [377,'十街6栋',3,5,[-2241,-5745,-2210,-5745,-2210,-5757,-2191,-5757,-2191,-5794,
    -2497,-5792,-2497,-5756,-2478,-5757,-2478,-5745,-2447,-5745,
    -2446,-5698,-2478,-5698,-2478,-5686,-2496,-5686,-2496,-5649,
    -2190,-5650,-2190,-5686,-2209,-5686,-2209,-5698,-2241,-5698]],
  [378,'十街2栋',2,8,[-1998,-5687,-1998,-5764,-1963,-5764,-1963,-5787,-1999,-5787,
    -1999,-5798,-2125,-5798,-2125,-5787,-2161,-5786,-2161,-5762,
    -2125,-5762,-2125,-5686,-2160,-5685,-2160,-5661,-2124,-5662,
    -2124,-5650,-1997,-5652,-1998,-5663,-1961,-5664,-1962,-5687]]
];

export function addTenthEnds({D,roads,pts,inside},allowed){
  if(!D.qiTenth||!D.zones?.[6]?.[3])return;
  const estate=pts(D.estate[0]),zone=pts(D.zones[6][3]);
  for(const [bi] of ends){
    const b=D.buildings[bi],qingyi=qingyiSite(b,roads);
    if(!qingyi)continue;
    const p=pts(b[4]);
    // The rear of 10栋 extends a metre into the strip between the
    // district outline and the fence. Keep its existing rear walls.
    if(!tenthStart(p,qingyi)||!p.every(([x,z],i)=>inside(estate,x,z)&&
       (i>=3&&i<=7||inside(zone,x,z))))continue;
    allowed.set(p.join(),{bi,qingyi,court:true,tenth:[3,7]});
  }
  for(const [bi,address,first,last,ring] of rear){
    const b=D.buildings[bi],qingyi=qingyiSite(b,roads);
    if(qingyi?.address!==address||b[4].length!==ring.length||
       !b[4].every((v,i)=>v===ring[i]))continue;
    const p=pts(ring);
    if(!p.every(([x,z],i)=>inside(estate,x,z)&&(i>first&&i<=last||inside(zone,x,z))))continue;
    allowed.set(p.join(),{bi,qingyi,court:true,tenth:[first,last]});
  }
}

// Same tower texture, shading and sill height as compactBlocks on the
// north-facing edges. No ornamental projections on this side.
export function tenthBack({Q,buf,lin,ground},t,i,{cx,cz,L,P,n}){
  const a=t.p[i],b=t.p[i+1];
  const bottom=Math.min(t.lo,ground(...a),ground(...b),ground((a[0]+b[0])/2,(a[1]+b[1])/2))-.18;
  const seed=Math.abs(Math.round(cx*137+cz*321));
  const face=L<1.7?null:towerWall(null,t,i,Math.max(1,Math.round(L/3.36)),seed,bottom);
  const B=face?buf('compactTower',cx,cz):Q;
  B.quad(P(0,bottom),P(L,bottom),P(L,t.top),P(0,t.top),n,
    face?.uv??Array(4).fill([.15,.15]),lin('#eeeae1'),face?.id,[.59,.59,1,1]);
}

const pale=[.91,.873,.79],grey=[.51,.48,.42],shadow=[.183,.162,.14],pipe=[.58,.56,.51];
const paneUV=[[0,0],[.25,0],[.25,.25],[0,.25]];
const pane=[[.089,.144,.14],[.172,.213,.194],[.093,.114,.122],[.121,.164,.164]];
export function tenthRecess(j,{L,P,n,dx,dz,hi,roof,floor,bi,buf,cx,cz,Q,fits,course,panel,env}){
  const [,,first,ring]=ends.find(e=>e[0]===bi);
  const westFacing=first===8,angle=Math.atan2(-dz,dx);
  // The two blank ends are capped in red tile. The white bands step
  // down beneath it and turn into the recess on both sides.
  const lip=roof-.52;
  course(0,L,lip-.17,lip,.178,pale);
  course(0,L,lip-.27,lip-.195,.096,grey);
  // Meet the adjacent face at the intersection of the two offset
  // lines, including the slight skew of 10栋. End flush at the rear.
  const mitre=k=>{
    if(k<0||k>4)return 0;
    const i=(k+first)%20,r=(i+1)%20;
    const x=ring[2*r]-ring[2*i],z=ring[2*r+1]-ring[2*i+1];
    return (x*dz-z*dx)/(Math.hypot(x,z)+x*dx+z*dz);
  };
  const a=mitre(j-1),b=mitre(j+1),slope=Math.hypot(.52,.17);
  buf('tile',cx,cz).quad(P(.17*a,lip,.17),P(L+.17*b,lip,.17),
    P(L,roof),P(0,roof),
    [n[0]*.52/slope,.17/slope,n[2]*.52/slope],[[0,0],[L/2.25,0],[L/2.25,.54],[0,.54]],[.62,.36,.29]);
  course(0,L,roof-.046,roof+.035,.044,pale);
  if(j===0||j===4){
    // The four interior joints share their mitred vertices. Close
    // only the free end on each pier, down to the plaster wall.
    const k=Q.nv,s=j===0?0:L,sign=j===0?-1:1;
    const normal=[dx*sign,0,dz*sign];
    Q.v(...P(s,lip,.17),...normal,0,0,...pale);
    Q.v(...P(s,roof),...normal,0,.17,...pale);
    Q.v(...P(s,lip),...normal,.06,0,...pale);
    if(j===0)Q.tri(k,k+1,k+2);else Q.tri(k,k+2,k+1);
    return;
  }
  const riser=u=>{
    course(u-.054,u+.054,hi+.05,lip-.28,.114,pipe,true);
    for(let f=0;f<5;f++){
      const y=hi+f*floor+.44;
      course(u-.072,u+.072,y,y+.081,.13,grey,true);
    }
  };
  const unit=(s,f)=>{
    const y=hi+(f+.594)*floor;
    course(s-.531,s+.531,y-.087,y,.514,grey,true);
    course(s-.567,s+.567,y+.627,y+.702,.535,pale,true);
    fits.push([3,...P(s,y+.292,.035),angle,1,1,[.83,.815,.742]]);
  };
  const window=(s,w,f)=>{
    const seed=wallSeed(bi,j,f+(s>3?8:0)),y=hi+f*floor+.834;
    const l=s-w/2,r=s+w/2;
    panel(Q,l-.081,r+.081,y-.05,y+1.625,.024,shadow);
    buf(apartmentGlass(env,seed),cx,cz).quad(P(l,y,.043),P(r,y,.043),
      P(r,y+1.57,.043),P(l,y+1.57,.043),n,paneUV,pane[seed%4],seed);
    panel(Q,s-.029,s+.029,y,y+1.57,.066,pipe);
    course(l-.126,r+.126,y-.113,y-.025,.211,pale,true);
    course(l-.154,r+.154,y+1.624,y+1.724,.26,grey,true);
    fits.push([0,...P(s,y+.785,.049),angle,w,1.57,pale]);
    if(f<=1||seed%7===0)fits.push([2,...P(s,y+.785,.061),angle,w,1.57,grey]);
  };
  if(j===2){
    riser(.35);riser(L-.35);
    for(let f=0;f<5;f++){
      window(1.81,1.36,f);
      window(L-1.81,1.36,f);
      if(westFacing)unit(L-3.37,f);
    }
  }else if(westFacing&&j===3||!westFacing&&j===1){
    const u=westFacing?L-.739:.739;
    riser(westFacing?u-.694:u+.694);
    for(let f=0;f<5;f++){
      unit(u,f);
      if(westFacing)window(.887,1.14,f);
    }
  }
}
