// December 2022, the paired crossings between 祈福广场 and 市广路.
// The two surveys label this section either X939 or 钟韵路.
import {at} from './road-surface.js';

const points=[
  [341,31.5,466.9,-1077.4,495.13,-1091.37],
  [294,21.5,493.9,-1123.9,477.49,-1110.01]
];

// X939, January 2021. The two views facing one another across the
// paint fix one crossing on the narrow carriageway west of the hospital.
// There is no mapped pavement here and no matching survey on road 189.
function westStation(r){
  if(r?.i===761&&r.w===6&&r.c===3&&r.one===1&&r.s===0&&
    r.p[10]?.[0]===-1021.4&&r.p[10][1]===-707.6&&
    r.p[11]?.[0]===-1095.6&&r.p[11][1]===-689.2)return r.L[10]+2.05;
}

export function zhongyunRed(r,d){
  if(d!==undefined&&d===westStation(r))return true;
  const fit=points.find(([i,station])=>r?.i===i&&d===station);
  if(!fit||r.w!==11||!r.one||r.c!==3||r.p[0][0]!==fit[2]||r.p[0][1]!==fit[3])return false;
  const [x,z]=at(r,d);
  return Math.hypot(x-fit[4],z-fit[5])<.11;
}

export function zhongyunCrossings(roads,crossings){
  const west=roads[761],d=westStation(west);
  if(d!==undefined)crossings.set(west,[d]);
  if(!points.every(([i,d])=>zhongyunRed(roads[i],d)&&crossings.get(roads[i])?.length===2))return;
  for(const [i,d] of points){
    const r=roads[i];
    crossings.set(r,[d,crossings.get(r)[1]]);
  }
}

const clear=[
  [468.4,-1086.9,415,-1095],[479.5,-1092.2,411,-1101],
  [488.1,-1096.7,405,-1086],[496.8,-1101.3,403,-1092],
  [475,-1098,420,-1109],[485.4,-1106.2,408,-1108],
  [494.8,-1114.2,404,-1116],[465.5,-1091.2,412,-1128],
  [458.7,-1081.7,458,-1121],[450.6,-1077.2,449,-1118]
];
const fitted=roads=>points.every(([i,d])=>zhongyunRed(roads[i],d));

export function zhongyunTrees(items,roads){
  if(!fitted(roads))return;
  for(const t of items){
    if(t.k||t.x<450||t.x>497||t.z> -1077||t.z< -1115)continue;
    const match=clear.find(([x,z])=>t.x===x&&t.z===z);
    if(match)[,,t.x,t.z]=match;
  }
}

const post='#959b9d',steel='#646f74',ivory='#d9d8c8',ink='#282d2c';
// Local axes are forward along the lane and across towards its right.
function cameraArm({V,beam,box,ground,cyl,solid},r){
  const [x,z,tx,tz]=at(r,8.45),angle=Math.atan2(-tx,-tz);
  const X=x+tz*8.34,Z=z-tx*8.34,y=ground(X,Z)+.27;
  const pt=(s,h,u=0)=>[X-tz*s+tx*u,y+h,Z+tx*s+tz*u];
  const B=(s,h,u,w,H,D,c,a=0)=>box('metal',...pt(s,h,u),w,H,D,c,angle,a);
  const H=s=>6.39+s*.017;
  cyl('metal',X,y-.334,Z,.222,7.27,post,12,.14);
  cyl('metal',X,y-.126,Z,.346,.217,steel,12);
  solid(X,Z,.651,.648);
  B(0,1.27,-.347,.56,1.19,.411,steel);
  B(0,1.299,-.374,.49,1.113,.404,post);
  B(0,6.136,0,.443,.512,.532,steel);
  const line=(s,h,v,k,w,c,u=0)=>beam('metal',V(...pt(s,h,u)),V(...pt(v,k,u)),w,w,c);
  line(0,6.39,13.06,H(13.06),.213,steel);
  line(0,6.852,2.45,H(2.45),.092,post);
  for(let i=0;i<8;i++){
    const s=2.81+1.362*i,h=H(s);
    B(s,h+.102,0,.093,.149,.24,ink);
    B(s,h+.218,-.113,.231,.201,.569,ivory,.18);
    B(s,h+.404,-.091,.258,.049,.64,post,.18);
    B(s,h+.177,-.397,.178,.157,.026,ink,.18);
    for(const t of [-.377,.377]){
      B(s+t,h+.115,0,.169,.167,.16,post,.21);
      B(s+t,h+.129,-.089,.134,.124,.01,'#dbe4e0',.21);
    }
    line(s-.435,h+.18,s-.11,h-.16,.018,ink,-.116);
    line(s-.11,h-.16,s+.156,h+.18,.018,ink,-.116);
  }
}

// Four checkerboard drums on the rounded end of the island.
function drums({cyl,ground,solid,buf,lin},r){
  const [x,z,a,b]=at(r,28.19),batch=buf('white',x,z);
  for(let i=0;i<4;i++){
    const d=8.08+i*.67;
    const X=x+b*d,Z=z-a*d,g=ground(X,Z)+.31;
    cyl('plain',X,g-.18,Z,.317,.986,'#e1c37d',16);
    cyl('metal',X,g+.798,Z,.327,.051,'#d9b55f',16);
    cyl('metal',X,g+.849,Z,.262,.016,ink,16);
    for(let j=0;j<16;j++){
      const t=j*Math.PI/8,v=t+Math.PI/8;
      const P=(u,h)=>[X+.321*Math.cos(u),g+.16+h*.15,Z+.321*Math.sin(u)];
      for(let k=0;k<4;k++)batch.quad(P(t,k),P(v,k),P(v,k+1),P(t,k+1),
        [Math.cos((t+v)/2),0,Math.sin((t+v)/2)],[[0,0],[1,0],[1,1],[0,1]],
        lin((j+k)%2?'#ae4244':'#e6ddc7'));
    }
    solid(X,Z,.64,.64);
  }
}

function splitter({box,cyl,ground,solid},r){
  const P=(d,v)=>{const [x,z,tx,tz]=at(r,d);return [x+tz*v,z-tx*v]};
  for(let i=0;i<21;i++){
    const d=6.36+i;
    const [x,z]=P(d,9.14),[X,Z]=P(d+1,9.14);
    const angle=Math.atan2(z-Z,X-x),L=Math.hypot(Z-z,X-x);
    const g=ground(x,z);
    box('plain',(x+X)*.5,g-.123,(z+Z)*.5,L-.006,.536,2.823,i%5?'#d2cfc1':'#bcbcb1',angle);
    box('hedge',(x+X)*.5,g+.414,(z+Z)*.5,L+.006,.031,2.49,[.99,1.05,.72],angle);
    solid((x+X)*.5,(z+Z)*.5,L,2.82,angle);
  }
  const [x,z]=P(26.7,9.14),y=ground(x,z);
  cyl('plain',x,y-.138,z,1.397,.552,'#cdccba',16);
  cyl('hedge',x,y+.412,z,1.219,.034,[.99,1.05,.72],16);
  const [X,Z]=P(26.22,9.14);
  for(let j=0;j<5;j++)cyl('metal',X,y+.42+j*.23,Z,.061,.233,j%2?ivory:'#a23d36',8);
}

export function zhongyunVerge(site){
  if(!fitted(site.roads))return;
  const r=site.roads[341];
  splitter(site,r);
  drums(site,r);
  cameraArm(site,r);
}
