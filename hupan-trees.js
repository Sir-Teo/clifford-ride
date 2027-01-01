// 湖畔豪庭. These are instanced plantings on finished paving. Keep their
// roots on the two different levels, even where the terrain drops sharply.
import {shadeBounds} from './hupan-poolside.js';
import {hupanSites} from './hupan-site.js';
import {hupanCars} from './hupan-cars.js';
// The low broadleaf crowns spread 4.35 m at full size. Measure from the
// body of every parked car, including one on the neighbouring drive.
const cars=hupanCars(hupanSites);
export const shadesCar=(x,z,r)=>cars.some(c=>{
  const u=x-c.x,v=z-c.z,sin=Math.sin(c.s),cos=Math.cos(c.s);
  return Math.hypot(Math.max(0,Math.abs(u*cos-v*sin)-.9),Math.max(0,Math.abs(u*sin+v*cos)-2.1))<r;
});
const colours=[
  [1.05,1.18,.91],[1.53,1.56,.74],[.88,1.13,1.04],[1.27,1.43,.91],
  [1.81,1.76,.88],[1.04,1.23,.81]
];

export function hupanTrees(sites){
  const plants=[];
  for(const site of sites){
    const {x,z,front:f,width,pitch,depth,base,deck,outer,back,pool}=site;
    // Separate repeatable choices per lot. Adding a path or removing a
    // pool in one garden should not replant the rest of the street.
    let state=Math.imul(site.seed,0x9e3779b9);
    state^=state>>>16;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const west=f>0,half=pitch/2,length=f*(back-outer)-(west?6.25:4.1);
    const tint=()=>colours[Math.floor(rand()*colours.length)];
    // Vary the planted corners. The garages and pedestrian entrances
    // change sides between the two rows.
    if(rand()<(west?.83:.92)){
      const u=west?.255*width+1.69:-.39*width;
      const X=x+f*(depth/2+(west?1.54:2.22)),Z=z+f*u;
      const y=base+site.garageY-.06;
      // Kfang shows broad crowns among the palms and deep shade on the
      // lower floors. Keep the crown size tied to the space over each bed.
      const broad=(site.seed*17%11)<(west?4:2),size=rand();
      // A crown this low would hang through a car. Plant a palm there.
      const leafy=broad&&!shadesCar(X,Z,4.35*(.46+size*.117));
      const scale=leafy?.46+size*.117:.49+size*.227;
      plants.push({x:X,z:Z,k:leafy?0:1,s:scale,y,hupanPlanter:true});
      for(const off of [-.31,.31])
        plants.push({x:X+off,z:Z+rand()*.16-.08,k:2,s:.69+rand()*.3,y,c:tint()});
    }

    // Rear coordinates run from the outer boundary back towards the
    // villa. Allow extra room along the water's edge for the coping.
    const shade=shadeBounds(site);
    const margin=(t,u)=>{
      let edge=Math.min(t-.16,length-t+.46,half-Math.abs(u)-.17);
      if(shade){
        const [a,c,b,d]=shade,X=outer+f*t,Z=z+u;
        edge=Math.min(edge,Math.hypot(Math.max(0,a-X,X-b),Math.max(0,c-Z,Z-d))-.15);
      }
      if(!pool)return edge;
      const [a,c,b,d]=pool.bounds,X=outer+f*t,Z=z+u;
      return Math.min(edge,Math.hypot(Math.max(0,a-X,X-b),Math.max(0,c-Z,Z-d))-.22);
    };
    const trunks=[],shrubs=[];
    const place=(t,u,k,s,c)=>{
      const item={x:outer+f*t,z:z+u,y:base+deck,k,s};
      if(c)item.c=c;
      plants.push(item);
    };
    // Sample several positions and favour the bigger clear pockets for
    // broadleaf crowns. The narrow strip beside a pool often fits just
    // a slender palm. The small beds may overlap below their canopies.
    // Here the crowns flank the pergola at the far end of the patio.
    const reach=shade&&!pool?12:length;
    const trees=west?(pool?1:2):(pool?2:3)+(rand()<.43?1:0);
    for(let j=0;j<trees;j++){
      const palm=(west&&pool)||rand()<(j?.73:.41),spread=palm?3.05:4.35;
      const max=spread*((west?.70:.88)+rand()*.23);
      let best=.37*spread,spot;
      for(let n=0;n<40;n++){
        const t=.72+(reach-.92)*rand(),u=(2*rand()-1)*(half-.74);
        let r=Math.min(margin(t,u),max);
        for(const p of trunks)r=Math.min(r,Math.hypot(t-p.t,u-p.u)-p.r);
        if(r>best){best=r;spot={t,u,r}}
      }
      if(spot){
        trunks.push(spot);
        place(spot.t,spot.u,palm?1:0,best/spread);
      }
    }
    // Keep a central view out of the house. Run broken borders along the
    // sides, a lower bank at the end and irregular groups around trunks.
    function bush(t,u,s,colour){
      if(t<.65||t>length)return;
      s=Math.min(s,margin(t,u)/.86);
      if(s<.5||shrubs.some(q=>Math.hypot(q.t-t,q.u-u)<.4*(s+q.s)))return;
      shrubs.push({t,u,s});
      place(t,u,2,s,colour);
    }
    const accent=rand()<.2?[3.22,.68,1.58]:tint();
    for(const p of trunks){
      const angle=rand()*6.28;
      for(let i=0;i<5;i++){
        const a=angle+i*1.25,r=.54+rand()*.58;
        bush(p.t+Math.cos(a)*r,p.u+Math.sin(a)*r,.87+rand()*.6,i===0?accent:tint());
      }
    }
    for(const side of [-1,1]){
      const phase=rand()*6.28,extent=length*(.37+rand()*.61),shade=tint();
      for(let t=.85+rand()*.56;t<extent;t+=.85+rand()*.36){
        const offset=1.03+Math.sin(t*.61+phase)*.24;
        bush(t,side*(half-offset),.74+rand()*.52,rand()<.63?shade:tint());
      }
    }
    for(let u=1.04-half;u<half-.72;u+=.82+rand()*.34){
      if(Math.abs(u)<1.42&&site.index%3)continue;
      bush(.86+rand()*.48,u,.78+rand()*.49,tint());
    }
  }
  return plants;
}
