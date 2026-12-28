// Subtract the two open ramps from the terrain and the existing road
// meshes. Keep the original height field for the surface streets, trees
// and foundations above the covered section.
import {BufferAttribute} from './lib/three.module.min.js';

function openings(route){
  const spans=[...(route.motorway?.spans??[])];
  for(const {s,l} of route.parts){
    if(s>=route.entry&&s<route.exit)continue;
    spans.push([route.sample(s),route.sample(s+l),3.36]);
  }
  const cuts=[];
  for(const [a,b,width] of spans){
    const edge=({x,z,u,v},o)=>[x-v*o,z+u*o];
    const p=[edge(a,-width),edge(b,-width),edge(b,width),edge(a,width)];
    cuts.push(opening(p));
  }
  return cuts;
}

// Four corners in positive signed area order in the x,z plane.
function opening(p){
  const sides=p.map(([x,z],i)=>{
    const [X,Z]=p[(i+1)%4];
    return v=>(X-x)*(v[2]-z)-(Z-z)*(v[0]-x);
  });
  const X=p.map(v=>v[0]),Z=p.map(v=>v[1]);
  return {sides,x:Math.min(...X),X:Math.max(...X),z:Math.min(...Z),Z:Math.max(...Z)};
}

// Peel off the outside of each half plane. Interpolating the whole
// vertex preserves the atlas, surface profiles, normals and paint.
function subtract(poly,sides){
  const outside=[];
  for(const distance of sides){
    const inside=[],away=[];
    let a=poly.at(-1),d=distance(a);
    for(const b of poly){
      const e=distance(b);
      if(d*e<0){
        const t=d/(d-e),c=a.map((v,i)=>v+(b[i]-v)*t);
        inside.push(c);away.push(c);
      }
      if(e>=0)inside.push(b);
      if(e<=0)away.push(b);
      d=e;a=b;
    }
    if(inside.length<3)return [...outside,poly];
    if(away.length>=3)outside.push(away);
    poly=inside;
  }
  return outside;
}

export const overCut=(x,X,z,Z)=>x<770&&X>374&&z< -598&&Z> -1504;

export function cutRamps(g,route,...garages){
  // One terrain pass for the disjoint sites. Batches of road
  // geometry receive only the original Hongfu ramp cuts.
  const cuts=route?(route.cuts??=openings(route)):[];
  const localCut=garages.filter(Boolean).map(opening),idx=g.index.array,P=g.attributes.position.array;
  const attrs=Object.entries(g.attributes),extra=[],added=[];
  const vertex=i=>{
    const point=[];
    for(const [,a] of attrs)for(let j=0;j<a.itemSize;j++)point.push(a.array[i*a.itemSize+j]);
    return point;
  };
  let write=0;
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
    const x=Math.min(P[a],P[b],P[c]),X=Math.max(P[a],P[b],P[c]);
    const z=Math.min(P[a+2],P[b+2],P[c+2]),Z=Math.max(P[a+2],P[b+2],P[c+2]);
    let fragments;
    let local=false;
    for(let j=0;j<localCut.length;j++){
      const site=localCut[j];
      if(x<site.X&&X>site.x&&z<site.Z&&Z>site.z){local=true;break}
    }
    if(local||overCut(x,X,z,Z)){
      for(const cut of local?localCut:cuts){
        if(x>=cut.X||X<=cut.x||z>=cut.Z||Z<=cut.z)continue;
        fragments??=[[vertex(idx[i]),vertex(idx[i+1]),vertex(idx[i+2])]];
        fragments=fragments.flatMap(poly=>subtract(poly,cut.sides));
      }
    }
    if(!fragments){
      idx[write++]=idx[i];idx[write++]=idx[i+1];idx[write++]=idx[i+2];
    }else for(const poly of fragments){
      const first=P.length/3+extra.length;
      extra.push(...poly);
      for(let j=2;j<poly.length;j++)added.push(first,first+j-1,first+j);
    }
  }
  if(write===idx.length)return;
  function replace(attr,array){
    return new BufferAttribute(array,attr.itemSize,attr.normalized).onUpload(attr.onUploadCallback);
  }
  const indices=new (P.length/3+extra.length>=65536?Uint32Array:idx.constructor)(write+added.length);
  indices.set(idx.subarray(0,write));indices.set(added,write);
  g.setIndex(replace(g.index,indices));
  let offset=0;
  for(const [key,a] of attrs){
    const array=new a.array.constructor(a.array.length+extra.length*a.itemSize);
    array.set(a.array);
    let n=a.array.length;
    for(const v of extra)for(let j=0;j<a.itemSize;j++){
      const value=v[offset+j];
      array[n++]=a.normalized?Math.round(value):value;
    }
    g.setAttribute(key,replace(a,array));
    offset+=a.itemSize;
  }
}
