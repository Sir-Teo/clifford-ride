// 鸿福路 as the December 2022 street views show it: one undivided concrete
// carriageway about 19 m wide from the roundabout to 活力花园二期, split by
// a chained double yellow line before 学院路. The map export carries a 9 m
// centre line here. Docs: docs/street-view-hongfu.md.
import {at} from './road-surface.js';

export const north=-603.4,south=-584.2;
// The run with surveyed edges, west to east.
export const reach=[-90,228];

const key=p=>p?.join();
export function planHongfu(roads){
  const front=roads[569],west=roads[568],east=roads[11],bend=roads[570],link=roads[580];
  if(key(front?.p[0])!=='-111.5,-598.4'||key(front.p.at(-1))!=='165.1,-597.2'||front.w!==9||
    key(west?.p.at(-1))!=='165.1,-597.2'||key(west.p.at(-2))!=='191.7,-597'||
    key(east?.p[0])!=='165.1,-597.2'||key(east.p[1])!=='181.3,-590.5'||
    key(bend?.p.at(-1))!=='191.7,-597')return false;
  function line(r,p){
    r.p=p;
    r.L=[0];
    for(let i=1;i<p.length;i++)r.L.push(r.L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    r.len=r.L.at(-1);
  }
  const split=[181,-593.5],merge=[191.7,-599.3],mouth=[99.9,-594];
  const joined=key(front.p[1])==='99.9,-597.5';
  line(front,[front.p[0],[-97,-594.3],...(joined?[mouth]:[]),split]);
  front.w=19;
  line(west,[...west.p.slice(0,-2),merge,split]);
  line(east,[split,[191.7,-589.8],...east.p.slice(2)]);
  line(bend,[...bend.p.slice(0,-1),merge]);
  if(joined&&key(link?.p.at(-1))==='99.9,-597.5')line(link,[...link.p.slice(0,-1),mouth]);
  for(const r of [front,west,east,bend,roads[571]])if(r)r.finish='hongfu';
  return true;
}

// The funnel between the wide road and the two carriageways. Draw it
// just below them in the same concrete.
export const funnel={i:-569,c:4,w:19.2,s:0,p:[[177,-593.8],[232,-593.8]],L:[0,55],len:55};

// Edges drawn by hongfu-street.js instead of the generic kerb.
export function ownEdge(r,x,side){
  if(r.finish!=='hongfu')return false;
  if(r.i===569)return x>reach[0];
  if(r.i===11)return x<(side>0?reach[1]:239);
  return r.i===568&&x<(side>0?214:239);
}

// Full-width stripes at 活力花园 and both arms before 学院路.
export function hongfuCrossings(roads,crossings){
  if(roads[569]?.finish!=='hongfu')return;
  const station=(r,x)=>{
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1][0],b=r.p[i][0];
      if((x-a)*(x-b)<=0)return r.L[i-1]+(r.L[i]-r.L[i-1])*(x-a)/(b-a);
    }
  };
  crossings.set(roads[569],[-74,110.3].map(x=>station(roads[569],x)));
  for(const i of [568,11]){
    const r=roads[i],d=station(r,215);
    const far=(crossings.get(r)??[]).filter(d=>at(r,d)[0]>260);
    crossings.set(r,[...far,d].sort((a,b)=>a-b));
  }
}
