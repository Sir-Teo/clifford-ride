// South of 绿怡南路. The later overheads show two rows at right angles
// to the old parallel spaces. Keep the masonry box around the mast.
// See docs/fuyi-court.md and docs/fuyi-wayfinding.md for dates and qualifications.
import {at} from './road-surface.js';

const median=z=>-484.89+(z-100)*.0028;
export const courtTower=[median(153),153];
// One character per bay. Dots mark gaps in occupancy, not a route.
// The clear space at the north end meets the school zebra.
const blocks=[
  [113.15,'wbwws.wwsdw.w','ww.d..s..w.ww'],
  [159.18,'swbw.swww.sdwww.w','.s.wd..sw.w...b.s'],
  [204.19,'ww..w.s','wds..ww'],
  [239.15,'w.s.wwb.w.d.www.s.bww..wwwsd..w.swdw..','..w..sw.d.w.s.ww.b.dww.s.ws..swdw.w..d']
];
const tones={w:[.72,.71,.662],s:[.324,.346,.34],b:[.064,.119,.224],d:[.034,.036,.041]};
const pitch=2.61;
const shoulders=[[649,996,1212],[224,498,729]];
const western=z=>-492.9+Math.max(0,z-115.7)*.7/237.6;
const eastern=z=>-476.9+(z-90.2)*.7/264.5;
const left=[[129.1,'w'],[135.3,'s'],[141.5,'d'],[147.7,'w'],[160.1,'d'],[172.5,'s'],[178.7,'s'],[184.9,'d'],[197.3,'w'],
  [205.8,'s'],[216.7,'w'],[244.4,'s'],[250.6,'b'],[256.8,'w'],[269.2,'d'],[275.4,'w'],
  [281.6,'w'],[294,'s'],[300.2,'s'],[312.6,'b'],[318.8,'w'],[331.2,'s']];
const right=[[117.2,'s'],[123.4,'w'],[129.6,'d'],[142,'w'],[166.8,'s'],
  [213.2,'w'],[219.4,'d'],[247.7,'w'],[253.9,'d'],[260.1,'w'],[266.3,'s'],[278.7,'w'],
  [284.9,'d'],[291.1,'w'],[297.3,'b'],[303.5,'s'],[322.1,'w'],[328.3,'s'],[334.5,'w']];
const lamps=new Map([
  [1029,[-4876,1094]],[1669,[-4875,1571]],[1836,[-4819,1576]],
  [1349,[-4994,1349]],[1989,[-4992,1989]],[1196,[-4819,1095]],[1515,[-4703,1515]],
  [2155,[-4701,2155]],[2795,[-4699,2795]],[2629,[-4990,2629]],[3269,[-4988,3269]],
  [2309,[-4873,2241]],[2476,[-4816,2483]],[2949,[-4871,2953]],[3116,[-4815,3109]]
]);

export function courtPlan(D){
  if(!D.fuyiSchool||D.fuyiCourt||D.roads[461]?.[5]?.slice(0,4).join()!=='-4929,1157,-5116,1175')return D;
  const paint=new Map(D.qiBays.paint),cars=[],line=[];
  function car(x,z,angle,colour,i){
    const t=[Math.round(x*10),Math.round(z*10),4,angle];
    cars.push(t);
    paint.set(t,{parkModel:[0,2,1,4,5,0,6,1][i%8],c:tones[colour]});
    return t;
  }
  for(const [start,...sides] of blocks)for(const s of [-1,1]){
    const row=sides[+(s>0)];
    for(let j=0;j<row.length;j++){
      if(row[j]==='.')continue;
      const z=start+(j+.5)*pitch;
      car(median(z)+s*2.76,z,(j%4===1?157:-157)*s,row[j],cars.length);
    }
  }
  for(const [s,slots] of [[-1,left],[1,right]])for(const [z,c] of slots){
    const x=(s<0?western:eastern)(z)+s*5.04;
    line.push(car(x,z,s<0?0:314,c,cars.length));
  }
  let n=0;
  const items=D.items.map(t=>{
    const [x,z,k,a]=t;
    // Clearing the spurious gate zebra would expose an old car on its
    // approach. Use the template here without consuming a paint draw.
    if(k===4&&x===-5080&&z===1199)return cars[n++];
    if(z<970||z>3425||x< -5050||x> -4670)return t;
    if(k===4&&((x>=-4891&&x<=-4886)||(x>=-4731&&x<=-4726))){
      const q=cars[n++];paint.get(q).samplePaint=true;
      return q;
    }
    if(k===3&&lamps.has(z))return [...lamps.get(z),k,a];
    // Keep the mature outer trees. Move planted templates from the
    // former wide median to the green banks either side of the road.
    if(k<3){
      if(x> -4890&&x< -4800){
        if(k<2)return [-4669,z,k,a];
        // Keep all three hedge strips off the one-way mouth at 461.
        return [x< -4850?-4661:-4646,z,k,a];
      }
      if(x> -4710)return [x+14,z,k,a];
      if(x< -4990&&x> -5020&&z>=1210)return [x-(z===2467?19:14),z,k,a];
      if(x===-5042&&z===1104)return [-5075,1082,k,a];
      if(x===-5000&&z===1073)return [x,z,1,a];
    }
    return t;
  });
  if(n!==35)return D;
  items.push(...cars.slice(n));
  return {...D,items,qiBays:{...D.qiBays,paint},fuyiCourt:{cars,line}};
}

// Low planted joints above the pale central line in the overheads.
// Break the narrow bed where a matching pair of spaces is unoccupied.
export function courtBeds({box,ground}){
  for(const [start,a,b] of blocks)for(let i=0;i<a.length;i++){
    if(a[i]==='.'&&b[i]==='.')continue;
    const z=start+(i+.5)*pitch,x=median(z);
    box('hedge',x,ground(x,z)+.075,z,.281,.229,pitch-.024,[.47,.64,.273]);
  }
}

export function courtCut(r,x,z){
  return z>108&&z<341&&(r.i===649&&x> -489||r.i===224&&x< -480);
}
export function courtStep(i,d){
  for(const [id,a,b] of shoulders)if(i===id&&d>a&&d<b)return 1.64*Math.min(1,(d-a)/3,(b-d)/3);
  return 0;
}
export function courtLift(x,z){
  if(z<106||z>343||x< -501||x> -466)return 0;
  const v=x-median(z);
  if(Math.abs(v)<3.35&&z>=107&&z<=342)return .148;
  const o=v<0?western(z)-x:x-eastern(z);
  if(o<4.69)return 0;
  const step=v<0?courtStep(649,873.04+z):courtStep(224,839.6-z);
  if(step&&o<=4.7+step)return .148;
  if(step&&o<=6.8+step)return .26;
  return 0;
}

export function courtPaving({ground,buf,lin},r){
  const up=[0,1,0],stone=lin('#b9b7ac'),white=lin('#e8e3d8');
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  const slab=(b,pts,c)=>b.quad(...pts,up,pts.map(([x,,z])=>[x*.31,z*.31]),c);
  for(const [id,a,b] of shoulders)if(r.i===id){
    const B=buf('lane',...r.p[0]);
    function corner(d,o){
      const [x,z,tx,tz]=at(r,d);
      return p(x-tz*o,z+tx*o,.148);
    }
    for(let d=a;d<b;d+=3)slab(B,[corner(d,4.67),corner(d,4.7+courtStep(id,d)),
      corner(d+3,4.7+courtStep(id,d+3)),corner(d+3,4.67)],stone);
  }
  if(r.i!==649)return;
  const point=(v,z,h)=>p(median(z)+v,z,h);
  function bar(v,V,z){
    const B=buf('plain',median(z)+v,z),q=(x,d)=>point(x,z+d,.168);
    for(let j=0;j<3;j++){
      const a=v+(V-v)*j/3,b=v+(V-v)*(j+1)/3;
      slab(B,[q(a,.039),q(b,.039),q(b,-.039),q(a,-.039)],white);
    }
  }
  // Continue the crossing across the flat median, up to the last
  // stripe painted on each carriageway. Leave the 2017 posts north.
  const stripe=buf('plain',median(230.5),230.5);
  for(let j=-3;j<=3;j++){
    const a=j*.95-.225,b=j*.95+.225;
    slab(stripe,[point(a,232.1,.162),point(b,232.1,.162),point(b,228.9,.162),point(a,228.9,.162)],lin('#c7c3b9'));
  }
  for(let i=0;i<119;i++){
    const z=107+1.98*i,Z=Math.min(342,z+1.98),B=buf('lane',median(z),z);
    for(const v of [-3.35,0])slab(B,[point(v,Z,.148),point(v+3.35,Z,.148),
      point(v+3.35,z,.148),point(v,z,.148)],stone);
  }
  for(const [start,row] of blocks)for(let j=0;j<=row.length;j++)
    for(const s of [-1,1]){
      const z=start+j*pitch;
      if((s<0?[211.46,337.46]:[241.1]).every(h=>Math.abs(h-z)>1.22))bar(s*.28,s*5.22,z);
    }
  for(const [s,slots] of [[-1,left],[1,right]]){
    const zs=new Set();
    for(const [z] of slots)for(const d of [-3.1,3.1])zs.add(Math.round((z+d)*10)/10);
    for(const z of zs)bar(s*11.9,s*14.05,z);
  }
}
