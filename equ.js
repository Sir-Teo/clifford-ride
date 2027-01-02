// E区 terraces and the contiguous 翠湖居 apartment buildings.
import {rowBoundary} from './equ-site.js';
import {equRow,rowDoors} from './equ-row.js';
import {cuihuT,cuihuTop} from './equ-t.js';
import {cuihuWings} from './equ-wings.js';
import {equGardens,drawTerraceFences} from './equ-gardens.js';
import {drawEquPaths,equPaths} from './equ-paths.js';
import {drawEquHedges} from './equ-hedges.js';
import {equCars} from './equ-parking.js';
import {eastCourtLift} from './equ-east-court.js';
import {spatialHash} from './navigation.js';
import {raised,overDeck} from './lake-drive-plan.js';

// Follow the grade under all four wheels. No independent metal edging,
// markings or wheel stops are inferred from the aerial.
function paving({buf,ground,lin},cars){
  const tint=lin('#aaa69b'),index=spatialHash(6);
  for(const car of cars){
    const {x,z,s}=car,c=Math.cos(s),t=Math.sin(s);
    if(eastCourtLift(x,z))continue; // The 681 pair shares a continuous paved court.
    const B=buf('pave',x,z);
    const point=(u,v)=>{
      const X=x+c*u+t*v,Z=z-t*u+c*v;
      return [X,ground(X,Z)+.056,Z];
    };
    for(let j=0;j<4;j++)for(let i=0;i<2;i++){
      const u=(i-1)*1.19,v=(j-2)*1.29;
      const p=[point(u,v),point(u+1.19,v),point(u+1.19,v+1.29),point(u,v+1.29)];
      B.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.63,z*.63]),tint);
    }
    index.put(x-3,z-3,x+3,z+3,{x,z,c,t});
  }
  return (x,z)=>{
    for(const p of index.get(x,z)){
      const u=x-p.x,v=z-p.z;
      if(Math.abs(u*p.c-v*p.t)<1.19&&Math.abs(u*p.t+v*p.c)<2.58)return .056;
    }
    return 0;
  };
}

export function makeEqu(site,sites){
  // The gardens over the lake road are decks, not part of the terrain.
  const natural=site.ground,ground=raised(natural),env={...site,ground};
  const {roads,walls,tops}=env;
  for(const s of sites){
    const {p,floors}=s;
    let top,lo=s.base,outline=p;
    if(s.side){
      equRow(env,s);
      const doors=rowDoors(s,ground),levels=doors.map(d=>d.base);
      drawTerraceFences(env,s,doors);
      outline=rowBoundary(s,doors);
      top=Math.max(...levels)+floors*3.05+.445;
      lo=Math.min(...levels);
    }else if(s.k==='T'){
      cuihuT(env,s);
      top=s.base+cuihuTop(s);
    }else{
      cuihuWings(env,s);
      top=s.base+18.85;
    }
    for(let j=0;j<outline.length;j++)walls.push([...outline[j],...outline[(j+1)%outline.length]]);
    tops.push({equ:s,p,st:0,name:'',lo,top,floors});
  }
  const paths=equPaths(sites,ground,roads);
  drawEquPaths(env,paths);
  const cars=equCars(sites,ground,roads,paths),parking=paving(env,cars);
  const plants=equGardens(sites,ground,roads,cars,paths,natural);
  drawEquHedges(env,sites,paths,cars);
  return {walks:paths.walks,items:[...cars,...plants],lift:(x,z)=>overDeck(Math.max(paths.lift(x,z),parking(x,z)),natural,ground,x,z)};
}
