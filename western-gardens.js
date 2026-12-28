import {yiyunClear} from './yiyun-parking.js';
// The uphill bank opposite 月明轩. Distances follow public road 20 from
// east to west. The planting palette follows the neighbouring garden
// photographs. Individual plants and groups are illustrative.
import {at,ground} from './road-surface.js';
import {seg,spatialHash} from './navigation.js';
import {sceneBuildings} from './hupan-site.js';

const greens=[[.58,.75,.68],[.81,1.17,1.04],[1.42,1.48,.84],[1.18,1.16,.69]];
const plum=[3.24,.49,1.74];

export function westernGardens(data,roads,items,rng){
  const road=roads[20];
  if(!data?.yue||!data.xiaofeng||!data.breeze||road?.w!==7.6||!road.s||
     road.p[15]?.[0]!==-996.1||road.p[15]?.[1]!==692)return [];
  const random=rng(41148),plants=[],taken=spatialHash(10),streets=spatialHash(14);
  const near=(x,z)=>x>=-1100&&x<=-680&&z>=564&&z<=895;
  function mark(x,z,k){
    taken.put(x-6,z-6,x+6,z+6,{x,z,k});
  }
  for(const [X,Z,k] of items)if(near(X/10,Z/10))mark(X/10,Z/10,k);
  for(const r of roads)for(let j=1;j<r.p.length;j++){
    const a=r.p[j-1],b=r.p[j];
    if(!near(...a)&&!near(...b))continue;
    const w=r.w/2+(r.s?2.1:.2);
    streets.put(Math.min(a[0],b[0])-w-7,Math.min(a[1],b[1])-w-7,
      Math.max(a[0],b[0])+w+7,Math.max(a[1],b[1])+w+7,{a,b,w});
  }
  function plant(d,offset,k,s,stretch,tint){
    const [X,Z,u,v]=at(road,d),x=X+v*offset,z=Z-u*offset;
    const radius=s*(k===2?1:k===1?3.1:5.6);
    if(!near(x,z)||offset-radius<6.12||ground(x,z)<ground(X,Z)-.55)return;
    for(const {a,b,w} of streets.get(x,z))if(seg(x,z,a,b)[0]<radius+w+.16)return;
    for(const p of taken.get(x,z)){
      // Underplant the canopies without burying trunks, lamps or cars.
      const gap=p.k>=3?radius+(p.k===4?3.2:.35):
        k===2?(p.k===2?.58:.81):p.k===2?.97:3.9;
      if((p.x-x)**2+(p.z-z)**2<gap*gap)return;
    }
    const brightness=.89+random()*.22;
    const t={x,z,k,s,stretch,c:tint.map(x=>x*brightness),azimuth:random()*Math.PI*2};
    if(k===0)t.crown=random()<.7?0:1;
    plants.push(t);
    mark(x,z,k);
  }

  // The outer trees break up the skyline behind the existing kerb row.
  // Use the actual level at each trunk, including the steep cuts.
  for(let d=213;d<632;d+=7+random()*8){
    const palm=d<255&&random()<.35;
    plant(d,16+random()*9,palm?1:0,.67+random()*.28,.94+random()*.18,
      palm?[.96,1.07,.74]:[.77,.92,.74]);
  }
  // Rounded green clumps sit higher on the slope than the low planted
  // edging. Follow the rise of the bank instead of a fixed lateral offset.
  for(let d=210;d<636;d+=5+random()*6){
    const [x,z,u,v]=at(road,d),y=ground(x,z),rise=1.1+random()*3.7;
    let o=11;
    while(o<22&&ground(x+o*v,z-o*u)<y+rise)o++;
    const hue=greens[Math.floor(random()*greens.length)];
    const n=4+Math.floor(random()*5);
    for(let i=0;i<n;i++)plant(d+random()*6-3,o+random()*4-2,2,1.32+random()*.95,.82+random()*.56,hue);
  }
  // Short runs of clipped foliage between the trunks, with occasional
  // burgundy foliage behind the yellow-green edge at the foot of the hill.
  for(let d=212;d<632;){
    const n=6+Math.floor(random()*9),o=7.52+random()*.75;
    const green=greens[random()<.58?2:1],back=random()<.28?plum:greens[0];
    for(let i=0;i<n;i++){
      const a=d+i*.91,b=o+.29*Math.sin(.53*i);
      plant(a,b,2,1.04+random()*.19,.76+random()*.12,green);
      if(i>1&&i<n-1)plant(a+.25,b+1.11,2,1.18+random()*.34,.9+random()*.24,back);
    }
    d+=n*.91+4+random()*8;
  }
  // Break up the wider grass shelves on the approaches with low drifts
  // that follow the back of the pavement, leaving the upper bank visible.
  for(const [a,b] of [[215,290],[530,607]])for(let d=a;d<b;d+=9+random()*7){
    const hue=greens[random()<.5?1:3],o=11.6+random()*2.7;
    for(let i=-4;i<5;i++)plant(d+i*1.12,o+.9*Math.sin(i*.73),2,
      1.45+random()*.57,.75+random()*.52,i<2?hue:greens[0]);
  }
  // The western end approaches the corner of a tall apartment. Keep
  // the entire crown outside each facade, including the entrance apron.
  const walls=spatialHash(16);
  for(const b of sceneBuildings(data)){
    const p=b[4];
    if(p[0]< -11900||p[0]> -5900||p[1]<4800||p[1]>9800)continue;
    let l=Infinity,r=-Infinity,t=Infinity,u=-Infinity;
    for(let i=0;i<p.length;i+=2){
      l=Math.min(l,p[i]/10);r=Math.max(r,p[i]/10);
      t=Math.min(t,p[i+1]/10);u=Math.max(u,p[i+1]/10);
    }
    walls.put(l-10,t-10,r+10,u+10,{l,r,t,u});
  }
  return plants.filter(({x,z,k,s})=>{
    if(data.yiyunCourt&&yiyunClear({x,z,k}))return false;
    const gap=2.8+s*(k===0?6.25:k===1?3.11:1);
    return !walls.get(x,z).some(({l,r,t,u})=>x>l-gap&&x<r+gap&&z>t-gap&&z<u+gap);
  });
}
