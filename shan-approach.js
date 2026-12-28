// Rider contact on the apartment walks at 山泉居 and 月明轩, from thresholds
// and the public paths. Share the terrain fit and landings with yueWalk.
import {spatialHash} from './navigation.js';
import {fitYue,yueApproach,yuePoint} from './yue-site.js';

const cache=new WeakMap();
const eps=1e-7;

function prepare(sites,ground){
  const grid=spatialHash(8);
  for(const site of sites){
    const s=fitYue(site,ground);
    const {width,edge,grade,flights,h,end}=yueApproach(s,ground);
    // The end fans meet either a kerb or the garden at a small angle.
    const join=[-width,-1.06,0,1.06,width].map(u=>{
      const v=edge(u);
      return {u,v,y:grade(u,v)};
    });
    const corners=[-width,width].flatMap(u=>[s.sill,edge(u)].map(v=>
      yuePoint(s,s.entry*u,s.entry*v)));
    const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
    grid.put(Math.min(...xs)-eps,Math.min(...zs)-eps,Math.max(...xs)+eps,Math.max(...zs)+eps,
      {s,width,edge,flights,h,end,join});
  }
  cache.set(sites,{ground,grid});
  return grid;
}

export function shanApproachLift(x,z,sites,ground){
  if(!sites?.length)return 0;
  const state=cache.get(sites);
  const grid=state?.ground===ground?state.grid:prepare(sites,ground);
  for(const {s,width,edge,flights,h,end,join} of grid.get(x,z)){
    const dx=x-s.x,dz=z-s.z;
    const u=s.entry*(dx*s.fz-dz*s.fx),v=s.entry*(dx*s.fx+dz*s.fz);
    if(Math.abs(u)>width+eps||v<s.sill-eps||v>edge(u)+eps)continue;
    const above=y=>Math.max(0,s.base+y-ground(x,z));
    // Follow the continuous slope through stair nosings instead of
    // pitching the bike up and down on each individual tread.
    for(const f of flights)if(v<=f.V)
      return above(f.h+f.dy*(v-f.v)/f.run);
    // yueWalk joins A=(left,end) to C=(right,edge). Interpolate the
    // triangles ABC and ACD rather than averaging the sloped kerb.
    for(let j=1;j<join.length;j++){
      const l=join[j-1],r=join[j];
      if(u>r.u+eps)continue;
      const t=(u-l.u)/(r.u-l.u);
      const rise=v-end,diagonal=t*(r.v-end);
      if(rise<=diagonal)return above(h+(r.y-h)*rise/(r.v-end));
      return above(h+(r.y-h)*t+(l.y-h)*(rise-diagonal)/(l.v-end));
    }
  }
  return 0;
}
