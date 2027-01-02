// Tiled shortcuts between the middle and east groups of C区. Stations
// end at the inside of each low kerb. See docs/cqu-links.md.
import {SphereGeometry} from './lib/three.module.min.js';
import {cuiyiHydrant} from './cuiyi-east.js';
import {clippedHedge} from './street-hedge.js';

export const links=[
  [519.04,-572.29,-536.35],
  [518.73,-530.53,-495.83],
  [518.94,-490.03,-455.23],
  [519.72,-449.42,-414.75]
];
// Short intermediate landings where the 26 cm avenue pavement
// meets the lower aprons. Only the corners between First and Sixth.
const landings=[];
for(const [x,z,X,Z] of [[413.6,-574.9,600.7,-575.4],[413.7,-533.1,600.9,-533.7],
  [413.9,-492.6,601,-493.2],[414,-452,601.2,-452.6],[414.1,-411.5,601.3,-412.1]]){
  for(const side of [-1,1]){
    if(z===-574.9&&side<0||z===-411.5&&side>0)continue;
    landings.push([x+6.82,z+side*4.81-.02],[X-7.07,Z+side*4.81+.02]);
  }
}
export function landingLift(x,z){
  if((x<419.8||x>421.5)&&(x<593||x>595))return 0;
  for(const [u,v] of landings)if(Math.abs(x-u)<=.55&&Math.abs(z-v)<=2)return .145;
  return 0;
}
const half=.85;
export function linkLift(x,z){
  if(x<517.8||x>520.6||z< -572.3||z> -414.7)return 0;
  for(const [u,a,b] of links)if(Math.abs(x-u)<=half&&z>=a&&z<=b)return .07;
  return 0;
}

function walk(W,x,a,b){
  const {buf,ground,lin}=W,B=buf('pave',x,a),n=Math.ceil((b-a)/1.48);
  const edge=lin('#9d998b'),slab=lin('#c9cace');
  const section=i=>{
    const z=a+(b-a)*i/n;
    return [-half,-.765,.765,half].map(t=>[x+t,ground(x+t,z)+.07,z]);
  };
  let p=section(0);
  for(let i=1;i<=n;i++){
    const q=section(i);
    for(let k=0;k<3;k++){
      const face=[p[k],q[k],q[k+1],p[k+1]];
      B.quad(...face,[0,1,0],face.map(([u,,v])=>[(u-x+.765)/4.59,(v-a)/4.59]),k===1?slab:edge);
    }
    for(const j of [0,3]){
      const lower=([u,h,v])=>[u,h-.11,v];
      B.quad(p[j],lower(p[j]),lower(q[j]),q[j],[j?1:-1,0,0],[[0,0],[0,.1],[1,.1],[1,0]],edge);
    }
    p=q;
  }
}

function bins({ground,box,solid},x,z,colours,open=1){
  const dark='#262e32',blue='#2555a1';
  const base=ground(x,z)+.123;
  box('plain',x,base-.22,z,1.88,.22,.72,'#aba89d');
  // Keep the photographed groups on the flank instead of blocking
  // the path mouth. The last open rim contrasts with the two lids.
  for(const [i,ch] of [...colours].entries()){
    const u=x+(i-1)*.615,y=base,c=ch==='k'?dark:blue;
    box('metal',u,y-.03,z,.433,.136,.484,'#212427');
    const raised=i>=3-open;
    box('white',u,y+.085,z,.505,raised?.61:.715,.549,c);
    if(raised){
      // 八街, tile 4_5. The open rims show the dark inside walls.
      // Keep the recess inside the original lid and pad footprint.
      box('white',u,y+.694,z,.492,.01,.538,'#101a25');
      for(const s of [-1,1]){
        box('white',u+s*.261,y+.688,z,.048,.18,.616,c);
        box('white',u,y+.688,z+s*.285,.474,.18,.046,c);
      }
    }else{
      box('white',u,y+.79,z,.57,.078,.616,c);
      box('white',u,y+.865,z,.343,.031,.15,c);
    }
  }
  solid(x,z,1.8,.62);
}

export function cquLinks(W){
  const {ground,solid,put,at,cyl,canopyLamps}=W,plants=[];
  for(const [x,v] of landings)for(let j=0;j<4;j++){
    const z=v+j-1.5;
    W.box(x>590?'lane':'pave',x,ground(x,z)-.055,z,1.1,.2,1,x>590?'#a9adae':'#c5c1b7');
  }
  for(const [i,[x,a,b]] of links.entries()){
    walk(W,x,a,b);
    for(const side of [-1,1]){
      const u=x+side*1.53;
      for(let j=0;j<2;j++){
        const z=a+4.8+j*15.4+(side>0?5:0)+1.31*Math.sin(a+side+j);
        plants.push({x:u,z,k:0,s:.317+.026*Math.cos(z),crown:1,stretch:2.12,azimuth:z*.77,c:[.83,.97,.77]});
      }
      for(const t of [a+2.6+side*.85,b-12.5+Math.sin(a)]){
        clippedHedge(W,()=>u,t,t+8.9,1.08,.24+.053*i,[.61,.93,.59]);
      }
    }
  }
  bins(W,517.03,-536.83,'kkb');
  bins(W,520.76,-496.35,'bbb');
  bins(W,516.91,-455.78,'bkb');
  bins(W,521.73,-415.27,'kbb');
  // 八街, north verge by the end of the row. Two lids stand open.
  bins(W,533.62,-333.11,'bkb',2);
  cuiyiHydrant(W,532.08,-333.2,1);
  clippedHedge(W,()=>534.06,-335.02,-333.69,2.81,.37,[.63,.89,.55]);
  const lamp=new SphereGeometry(.193,8,5);
  for(const [x,z] of [[517.33,-488.32],[520.65,-488.25],[517.38,-457.7],[520.56,-457.61]]){
    const y=ground(x,z);
    cyl('metal',x,y-.065,z,.04,2.61,'#292a26',6);
    cyl('metal',x,y+2.5,z,.065,.11,'#38382c',6,.112);
    put('white',lamp,at(x,y+2.748,z),'#fff6e0');
    canopyLamps.push({x,z,h:2.748});
    solid(x,z,.1,.1);
  }
  return plants;
}
