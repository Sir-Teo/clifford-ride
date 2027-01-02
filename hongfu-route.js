// Street axes in local metres. Between the two surface links the alignment
// is OSM way 832857996, © OpenStreetMap contributors, ODbL 1.0.
// https://www.openstreetmap.org/way/832857996
import {jinshanCut} from './jinshan-cut.js';
const bore=[
  [477.5,-603],[560.5,-602.6],[570.1,-603.1],[580.1,-604.6],[587.5,-607],
  [594.1,-610.5],[598.9,-615.6],[601.3,-621.9],[602,-630.4],[602.4,-640.4],
  [602,-981.1],[602.7,-1012.6],[603.5,-1025.5],[604.3,-1038.5],[605.5,-1053.8],
  [607.8,-1072.6],[610.7,-1089.1],[614.9,-1108.2],[619.2,-1126.7],[623.8,-1143],
  [627.7,-1155.1],[632.7,-1167.7],[638.5,-1179.5],[645.7,-1191.2],
  [653.4,-1203.6],[665.2,-1220.6]
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const atan=(u,v)=>Math.atan2(u,-v);
const difference=h=>Math.atan2(Math.sin(h),Math.cos(h));
export function hongfuRoute(data,ground){
  const west=data.roads[267],north=data.roads[291];
  if(west?.[5]?.join()!=='3024,-5910,3488,-6011,4060,-6031,4775,-6030'||
    north?.[5]?.join()!=='6652,-12206,6824,-12460,6933,-12630,7014,-12764,7088,-12904,7176,-13093,7255,-13319,7369,-13684')return;
  const axis=[[378,-602.12],[406,-603.1],...bore,[682.4,-1246],[693.3,-1263],
    [701.4,-1276.4],[708.8,-1290.4],[717.6,-1309.3],[725.5,-1331.9]];
  const parts=[];
  let length=0;
  for(let i=1;i<axis.length;i++){
    const [x,z]=axis[i-1],[X,Z]=axis[i],l=Math.hypot(X-x,Z-z);
    parts.push({x,z,s:length,l,u:(X-x)/l,v:(Z-z)/l});
    length+=l;
  }
  const entry=parts[2].s,exit=parts[1+bore.length].s;
  const start=ground(...axis[0])+.164,end=ground(...axis.at(-1))+.164;
  // Heights are reconstructed. Roll the 5% approach into a low point
  // beneath the junction and rise between the two northern carriageways.
  const levels=[[0,start],[entry+110,start-(entry+110)*.05],[entry+300,9],
    [entry+451,5.2],[exit-145,10.2],[exit,17.95],[length,end]];
  function height(s){
    let i=1;
    while(i<levels.length-1&&s>levels[i][0])i++;
    const [a,y]=levels[i-1],[b,Y]=levels[i];
    return y+(Y-y)*(s-a)/(b-a);
  }
  function sample(d){
    const s=clamp(d,0,length);
    const i=parts.findLastIndex(p=>p.s<=s),p=parts[i],a=s-p.s;
    let h=atan(p.u,p.v);
    // Blend the tangent on both sides of the surveyed nodes. A shared
    // section at each bend keeps both linings watertight.
    const b=Math.min(4,p.l*.5);
    if(i&&a<b)h+=difference(atan(parts[i-1].u,parts[i-1].v)-h)*.5*(1-a/b);
    if(i+1<parts.length&&p.l-a<b)h+=difference(atan(parts[i+1].u,parts[i+1].v)-h)*.5*(1-(p.l-a)/b);
    const x=p.x+p.u*a,z=p.z+p.v*a;
    return {x,z,s,y:height(s),h,u:Math.sin(h),v:-Math.cos(h)};
  }
  function nearest(x,z){
    if(x<371||x>735||z> -594||z< -1340)return;
    let best=Infinity,s;
    for(const p of parts){
      const a=clamp((x-p.x)*p.u+(z-p.z)*p.v,0,p.l);
      const d=(x-p.x-p.u*a)**2+(z-p.z-p.v*a)**2;
      if(d<best){best=d;s=p.s+a}
    }
    if(best>64)return;
    const q=sample(s),dx=x-q.x,dz=z-q.z;
    return {...q,o:dz*q.u-dx*q.v,along:dx*q.u+dz*q.v};
  }
  function open(q){return q.s<=entry||q.s>=exit}
  function clear(x,z){
    if(x>475&&x<580&&z> -606.4&&z< -599.4)return true;
    if(x>=300&&x<=378&&Math.abs(z+(x<317?591+(x-302.4)*.4795:x<333?598+(x-317)*.15:600.4+(x-333)*.039))<5.4)return true;
    const q=nearest(x,z);
    return !!q&&open(q)&&Math.abs(q.o)<4.55;
  }
  const link={i:267,c:6,n:'鸿福隧道',w:6.4,p:axis};
  // The northern ramp merges at an acute angle. Ease traffic on 金山大道西
  // away from the retaining wall, then centre it on the original lane.
  function jinshanOffset(r,z,o){
    if(r.i!==188)return o;
    const mix=clamp(Math.min((-z-1224)/96,(z+1396)/40),0,1);
    return o+(-1.95-o)*mix;
  }
  return {motorway:jinshanCut(data),parts,length,entry,exit,link,height,sample,nearest,open,clear,jinshanOffset};
}

// Keep surface crossings independent of the lower level. A click inside
// an open cut can start a ride there. Only passing a portal enters the bore.
export function enterRamp(route,x,z){
  const q=route?.nearest(x,z);
  if(q&&route.open(q)&&Math.abs(q.o)<3.15&&Math.abs(q.along)<.2)return q;
}
export function tunnelStep(route,bike,x,z,steering,dt){
  if(!route)return;
  const last=bike.tunnel,q=route.nearest(x,z);
  if(!q||(!last&&!route.open(q)))return;
  if((q.s===0&&q.along<0)||(q.s===route.length&&q.along>0))return;
  if(!last&&Math.abs(q.o)<4.18&&q.s>.4&&q.s<route.length-.4){
    // The road on the roof can reach the lip from behind. Stop at its
    // guard without dropping the bicycle through the portal fascia.
    if(Math.abs(q.s-route.entry)<.5||Math.abs(q.s-route.exit)<.5)return [bike.x,bike.z];
    const o=Math.sign(q.o||1)*4.18;
    return [q.x-q.v*o,q.z+q.u*o];
  }
  if(!last&&Math.abs(q.o)>3.2){
    if(Math.abs(q.o)<4.18){
      const o=Math.sign(q.o)*4.18;
      return [q.x-q.v*o,q.z+q.u*o];
    }
    return;
  }
  if(last){
    bike.h+=difference(q.h-last.h);
    // Centre the bars gently when coasting round the blind left turn.
    // Active steering, reversing and turning back remain possible.
    if(!steering&&Math.abs(bike.v)>.5){
      const dir=Math.cos(bike.h-q.h)<0?-1:1;
      const target=q.h+(dir<0?Math.PI:0)-Math.atan(q.o*.14)*dir*Math.sign(bike.v);
      bike.h+=difference(target-bike.h)*(1-Math.exp(-dt*3.6));
    }
  }
  const o=clamp(q.o,-2.52,2.52);
  return [x-q.v*(o-q.o),z+q.u*(o-q.o),q];
}
