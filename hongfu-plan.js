// 鸿福路 as the December 2022 street views show it: one undivided concrete
// carriageway about 19 m wide from the roundabout to 活力花园二期, split by
// a chained double yellow line before 学院路. The map export carries a 9 m
// centre line here. Docs: docs/street-view-hongfu.md.
import {at} from './road-surface.js';

export const north=-603.4,south=-584.2;
// The run with surveyed edges, west to east.
export const reach=[-112,228];

// Pale warm concrete, the linear value of streetTints.hongfu.
export const slab=[.815,.753,.687];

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
  for(const r of [roads[282],roads[332]])if(r)r.median='blocks';
  // The two lanes to the underpass leave beside the centre railing.
  const service=roads[267];
  if(key(service?.p[0])==='302.4,-591'&&key(service.p[1])==='348.8,-601.1'){
    line(service,[service.p[0],[317,-598],[333,-600.4],...service.p.slice(1)]);
    service.finish='hongfu';
  }
  return true;
}

// Kerb of the forecourt where 鸿福路 turns into 绿怡东路, west to east, from
// stops 0830549996P and 0829592526P. Inferred west of 250.
export const cornerKerb=[[244,-622.3],[247.5,-619.5],[250.5,-616.8],[254,-614.1],[262,-610.4],[269,-608.1],[274.5,-606.3],[279.5,-604.75]];

// Concrete between the carriageways, which share one slab as far as the
// underpass island. Draw these just below the lanes in the same finish.
const fill=(w,p)=>{
  const L=[0];
  for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return {i:-569,c:4,w,s:0,p,L,len:L.at(-1)};
};
export const funnels=[fill(19.2,[[177,-593.8],[232,-593.8]]),
  fill(11,[[228,-594.6],[275,-595.4],[300,-597.4],[335,-601],[353,-601.8]]),
  // The wedge before the nose of the traffic island.
  fill(1.9,[[205,-603.5],[214,-603.5]]),
  // The turning lane widens in front of the corner restaurants.
  fill(5,[[280,-602.4],[274.5,-603.9],[262,-608],[253.6,-611]])];

// Edges drawn by hongfu-street.js instead of the generic kerb.
export function ownEdge(r,x,side,z=0){
  // One slab without a raised strip north of the crossing. See hongfu-north.js.
  if(r.median)return side<0&&z>-697;
  if(r.finish!=='hongfu')return false;
  if(r.i===569)return x>reach[0];
  if(r.i===267)return x<380;
  if(r.i===11)return side<0?x<347:x<390;
  // The forecourt west of 279 has its own low kerb. See wonderland-south.js.
  return r.i===568&&(side>0?x<214||x>242&&x<cornerKerb.at(-1)[0]:x<380);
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
  // No stripes at the gate of 绿怡东路 in the pictures of 2022.
  const lane=roads[580],kept=(crossings.get(lane)??[]).filter(d=>at(lane,d)[1]>-570);
  crossings.set(lane,kept);
  for(const i of [568,11]){
    const r=roads[i],d=station(r,215);
    const far=(crossings.get(r)??[]).filter(d=>at(r,d)[0]>260);
    crossings.set(r,[...far,d].sort((a,b)=>a-b));
  }
  // The stripes across the northern arm run through the nose of its strip.
  for(const i of [282,332]){
    const r=roads[i],ds=crossings.get(r);
    if(!ds)continue;
    let d=0;while(d<r.len&&Math.abs(at(r,d)[1]+611.2)>.3)d+=.2;
    crossings.set(r,[...ds.filter(v=>at(r,v)[1]< -625),d].sort((a,b)=>a-b));
  }
}
