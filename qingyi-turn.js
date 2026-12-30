// North end of 青怡居, behind the gate. See docs/qingyi-turn.md.
import {radialPaving} from './qingyi-ring.js';
const x0=-315.55,z0=-521.8,rad=Math.PI/180;
const sector=[
  // East of south, pitch fitted around the apartment corners.
  [-159,-118,5,[0,1,2,3,4]],
  [-94,-55,5,[0,1,2,3,4]],
  [-36,-22,2,[1]],
  [109,154,6,[0,2,4,5]],
  [43,51,1,[0]]
];
const angle=(x,z)=>Math.atan2(x-x0,z-z0)/rad;
const radius=(x,z)=>Math.hypot(x-x0,z-z0);
const match=(a,pad=0)=>sector.some(([l,r])=>a>=l-pad&&a<=r+pad);
const near=21.64,back=27.94,core=9.15,edge=16.68;
// At the inlet on 90 (station 67.5), follow the straight road edge
// with 2 cm of overlap. The first slot is 4 cm from the road edge.
const pitch=360/22,start=90+4*pitch,stop=start+pitch/4;
function apronRadius(a){
  if(a<start-pitch/2||a>start+pitch/2)return edge;
  if(a<start)return 16.222+(edge-16.222)*(start-a)/(pitch/2);
  if(a>stop)return 16.267+(edge-16.267)*(a-stop)/(pitch/4);
  return 16.222+.045*(a-start)/(pitch/4);
}
const source=(x,z)=>Math.abs(radius(x/10,z/10)-21.8)<1.6;
const polar=(a,r)=>[Math.round((x0+r*Math.sin(a*rad))*10),Math.round((z0+r*Math.cos(a*rad))*10)];

export function qiTurnPlan(D){
  const r=D.roads?.[90];
  if(!D.qiNorth||D.qiTurn||r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||r[5]?.length!==44||
    r[5].slice(0,4).join()!=='-3155,-5027,-3214,-5036'||r[5].slice(20,22).join()!=='-3156,-5409')return D;
  const bays=D.bays.filter(([x,z])=>!source(x,z));
  if(D.bays.length-bays.length!==14)return D;
  const cars=[];
  for(const [l,r,n,places] of sector)for(const j of places){
    const a=l+(r-l)*(j+.5)/n;
    cars.push([...polar(a,25),4,Math.round((a+(j===3?180:0))*rad*100)]);
  }
  let used=0;
  const items=D.items.map(t=>{
    const [X,Z,k,s]=t;
    if(k===4&&source(X,Z))return cars[used++];
    if(k>2||X< -3450||X> -2860||Z> -4940||Z< -5500)return t;
    const a=angle(X*.1,Z*.1),d=radius(X*.1,Z*.1);
    if(d<21||d>28.65||!match(a,1.62))return t;
    if(X===-3366&&Z===-5338)return [-3395,-5381,k,s];
    return [...polar(a,k===2?28.54:29.22),k,s];
  });
  if(used!==cars.length)return D;
  return {...D,items,bays,qiTurn:{cars}};
}
export function qiTurnLift(x,z){
  if(x< -344||x> -287||z> -493||z< -550)return 0;
  const r=radius(x,z);
  if(r<=edge)return r>=core&&(r<16.22||r<=apronRadius(angle(x,z)))?.143:0;
  return r>=near&&r<=back&&match(angle(x,z)) ? .143 : 0;
}
export const qiTurnCut=(x,z)=>radius(x,z)<19||match(angle(x,z),1.2);
export function qiTurnPaving(site){
  const {arc,mark}=radialPaving(site,x0,z0);
  // Keep the new inner bays on the same pavement level as the outside
  // of this bend. The bay separators are half a sector from the axles.
  const rings=[core,11.5,14,apronRadius];
  arc(90,start,pitch/2,rings,core,1);
  arc(start,start+pitch/2,pitch/4,rings,core,1);
  arc(start+pitch/2,450,pitch/2,rings,core,1);
  for(let i=0;i<22;i++)mark(90+i*pitch,.221,core+.12,14.64);
  for(const [a,b,n] of sector){
    const pitch=(b-a)/n;
    arc(a,b,pitch/2,[near,23.74,25.84,back],back,-1);
    for(let j=0;j<=n;j++)mark(a+j*pitch,.093,22.45,back-.08);
  }
}
