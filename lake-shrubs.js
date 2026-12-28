// The older export in data/world.json used a -0.9 m offset on both
// sides of the lake. Only the outer bank was on the wrong side. Test
// the whole run before moving any of it, including the rounding to dm.
import {inside} from './world.js';
import {segmentDistance,spatialHash} from './navigation.js';
import {northPaving} from './lake-north.js';
import {onLakePlaza} from './lake-plaza.js';
import {onPier} from './lake-pier.js';
import {lookoutFloor} from './lake-lookout.js';

function outerRow(items,ring){
  const first=items.findIndex(t=>t.k===2&&t.x===284&&t.z===459.4&&t.s===.83);
  const last=items[first+538];
  if(first<0||last?.x!==284.4||last.z!==458.4||last.s!==1.45)return;
  const row=[],p=[];
  for(const t of items.slice(first,first+539)){
    if(t.k!==2||t.y!=null||!inside(ring,t.x,t.z))return;
    let distance=Infinity,x,z;
    for(let i=0;i<ring.length;i++){
      const d=segmentDistance(t.x,t.z,ring[i],ring[(i+1)%ring.length],p);
      if(d<distance){distance=d;x=p[1];z=p[2]}
    }
    if(distance<.77||distance>1.03)return;
    row.push({t,x,z,u:(x-t.x)/distance,v:(z-t.z)/distance});
  }
  return row;
}

function occupied(x,z,near){
  // West lawn and the clipped hedge framing Photo 1.
  if(x<300&&z>700&&(near(x,z,1.32)||z>729&&z<750&&x>278))return true;
  if(northPaving(x,z,1.4)||onPier(x,z,1.4)||onLakePlaza(x,z,1.4))return true;
  // Twin sails and adjoining raised beds, the small roofs behind the
  // southern hedge, and the gabled shelter on the western bend.
  if(x>375&&x<393&&z>797)return true;
  if(x>347&&x<=375&&z>803&&z<813.3-.128*(x-350))return true;
  if(x>402&&x<552&&z>802&&z<(x<499?811+(x-403)*.035:814.36-(x-499)*.18)+4.24)return true;
  if(x>433&&x<442&&z>815&&z<824||x>324&&x<336&&z>813&&z<825)return true;
  // Leave the small red roof on the east bank and its pale approach
  // clear. It lies well north of the square, south-east boat landing.
  return lookoutFloor(x,z,1.45)!=null||Math.hypot(x-550.2,z-697.8)<7||
    x>540&&z>701&&z<720&&segmentDistance(x,z,[550.2,697.8],[562,715])<3.5;
}

export function shoreShrubs(items,lake,roads,near,floor){
  const ring=lake.o;
  if(lake.y!==18.31||ring?.length!==57||lake.h?.[0]?.length!==51)return;
  const row=outerRow(items,ring);
  if(!row)return;
  const used=spatialHash(4),paths=spatialHash(8);
  const mark=t=>used.put(t.x-1.2,t.z-1.2,t.x+1.2,t.z+1.2,t);
  for(const t of items){
    if(t.k>3||t.x<260||t.x>600||t.z<390||t.z>840)continue;
    mark(t);
  }
  for(const road of roads){
    const d=road.w*.5+(road.s?3:1.3);
    for(let i=1;i<road.p.length;i++){
      const a=road.p[i-1],b=road.p[i];
      const l=Math.min(a[0],b[0])-d,r=Math.max(a[0],b[0])+d;
      const n=Math.min(a[1],b[1])-d,s=Math.max(a[1],b[1])+d;
      if(l<600&&r>260&&n<840&&s>390)paths.put(l,n,r,s,[a,b,d]);
    }
  }
  // The 12 m terrain grid can leave the first few metres of shore
  // below the waterline. Try the nearest dry ground, preferring to
  // move straight inland so each gap between shrubs stays legible.
  const moves=[];
  for(let j=0;j<19;j++)for(let i=-10;i<=10;i++){
    const d=1.53+.68*j,h=.88*i;
    moves.push([d,h,d*d+3*h*h]);
  }
  moves.sort((a,b)=>a[2]-b[2]);
  for(const {t,x,z,u,v} of row){
    for(const [d,h] of moves){
      const X=x+u*d-v*h,Z=z+v*d+u*h;
      const y=floor(X,Z);
      if(y<lake.y+.112||occupied(X,Z,near))continue;
      if(paths.get(X,Z).some(([a,b,r])=>segmentDistance(X,Z,a,b)<r))continue;
      if(used.get(X,Z).some(p=>Math.hypot(X-p.x,Z-p.z)<(p.k===2?1.18:1.03)))continue;
      if(inside(ring,X,Z)||ring.some((a,i)=>segmentDistance(X,Z,a,ring[(i+1)%ring.length])<1.48))continue;
      t.x=X;t.z=Z;t.y=y-.08;
      mark(t);
      break;
    }
  }
}
