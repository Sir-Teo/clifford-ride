import assert from 'node:assert/strict';
import {unpackOutlines} from '../../compact-outlines.js';

// Production only. A negative reference reuses an exact decimetre ring
// from world.json. Remaining buildings often share a translated footprint.
// Encode that edge sequence once, plus each origin in centimetres relative
// to the previous non-survey origin. Keep source order for the roof builder.
export function packOutlines(outlines,buildings){
  const survey=new Map(buildings.map((b,i)=>[b[4].join(','),-1-i]));
  const seen=new Map(),shapes=[],refs=[],dx=[],dz=[],base=[],height=[],style=[],meta=[];
  let x=0,z=0;
  for(const {p,lo,top,st,...rest} of outlines){
    const cm=p.flat().map(v=>Math.round(v*100));
    let ref=survey.get(cm.map(v=>v/10).join(','));
    if(ref===undefined){
      const edges=cm.slice(2).map((v,j)=>v-cm[j]);
      const key=edges.join(',');
      ref=seen.get(key);
      if(ref===undefined){
        ref=shapes.length;
        seen.set(key,ref);
        shapes.push(edges);
      }
      dx.push(cm[0]-x);dz.push(cm[1]-z);
      [x,z]=cm;
    }
    refs.push(ref);
    const floor=Math.round(lo*100);
    base.push(floor);height.push(Math.round(top*100)-floor);
    style.push(st);meta.push(rest);
  }
  const data={shapes,refs,dx,dz,base,height,style,meta};
  // A future change in survey precision must stop the build, never round
  // the live geometry or silently drop a field.
  assert.deepStrictEqual(unpackOutlines(data,buildings),outlines);
  return data;
}
