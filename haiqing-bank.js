// The run of dense canopy between the five western ends and 绿怡南路.
// The aerial views resolve the tree line. Plant positions, kerb sections
// and paving under the trees are inferred. See docs/haiqing-bank.md.
import {roadIndex} from './navigation.js';

export function haiqingEnds(roads){
  return [478,470,471,472,473].map(i=>{
    const p=roads[i].p,[x,z]=p[0][0]<p.at(-1)[0]?p[0]:p.at(-1);
    return {x,z,i};
  });
}

// Follow the semicircular lane cap around the hill. The last metre of
// the lane, the two outer edges and the two openings remain unobstructed.
export function haiqingBank({roads,ground,buf,lin}){
  const colours=['#b89e7c','#d5c09b','#978771','#b8ac99','#c6bdb0','#857c6d'].map(lin);
  for(const {x,z,i} of haiqingEnds(roads)){
    const rim=roads[i].w/2-.14;
    const point=(a,r,h)=>{
      const X=x-r*Math.cos(a),Z=z+r*Math.sin(a);
      return [X,ground(X,Z)+h,Z];
    };
    function strip(a,b,r,R,h,H,col){
      const p=[point(a,r,h),point(b,r,h),point(b,R,H),point(a,R,H)];
      const scale=Math.hypot(R-r,H-h),c=(a+b)/2,d=(H-h)/scale;
      const n=[d*Math.cos(c),(R-r)/scale,-d*Math.sin(c)];
      buf('pave',x,z).quad(...p,n,p.map(([u,,v])=>[u*.9,v*.9]),colours[col]);
    }
    for(let j=0;j<24;j++){
      const a=Math.PI*(j/24-.5),b=Math.PI*((j+1)/24-.5);
      // Fill right up to the inscribed twelve-sided road cap. At the
      // ends the light band meets the straight kerbs on the two arms.
      strip(a,b,rim,3.46,.118,.118,(j+i)%5?0:1);
      const gap=j<3||j>=21;
      const rise=gap?.13:.28;
      strip(a,b,3.46,3.48,.118,rise,2);
      strip(a,b,3.48,3.68,rise,rise,(j+i)%3?3:4);
      strip(a,b,3.68,3.7,rise,-.13,5);
      if(j%3===0)strip(a,a+.007,rim+.07,3.45,.122,.122,5);
    }
  }
}

export function haiqingCanopy(items,roads,sites){
  const {nearRoad}=roadIndex(roads.filter(r=>r.i>=454&&r.i<=478));
  const ends=haiqingEnds(roads);
  const nearby=items.filter(t=>t.x< -873&&t.x> -935&&t.z>90&&t.z<288);
  const plants=[];
  function plant(x,z,k,s,c){
    const radius=k===0?.94:s*.79;
    if(nearRoad(x,z).e<radius+.34)return;
    for(const site of sites){
      const dx=x-site.x,dz=z-site.z;
      const u=Math.abs(dx*site.fz-dz*site.fx),v=dx*site.fx+dz*site.fz;
      if(u<site.width/2+(k===0?s*4:s)+.48&&Math.abs(v)<site.depth/2+(k===0?s*4:s)+1)return;
      if(u<2+radius&&v>0&&v<site.reach+1)return;
    }
    for(const t of nearby){
      if(t.k===4&&Math.hypot(x-t.x,z-t.z)<3+radius)return;
      if(t.k===0||t.k===1){
        if(Math.hypot(x-t.x,z-t.z)<(k===0?4.15:.86))return;
      }else if(Math.hypot(x-t.x,z-t.z)<(t.k===2&&k===0?.34:radius+.45))return;
    }
    const tree={x,z,k,s,c,azimuth:z*1.7,stretch:k===0?1.14:1};
    nearby.push(tree);
    plants.push(tree);
  }
  for(const {x,z,i} of ends){
    const side=i%2?-1:1;
    for(const [a,b,s] of [[5.04,.4,1.046],[5.23,-4.35,.877],[5.54,5.73,1.027],[3.81,-9,.786],[4.69,10.5,.9]])
      plant(x-a,z+b*side,0,s,[.78+.06*Math.cos(i+a),.91,.65]);
    for(let j=0;j<17;j++){
      const angle=(j-8)*.131,r=4.72+.09*Math.cos(j+i);
      plant(x-r*Math.cos(angle),z+r*Math.sin(angle),2,.71+.058*(j%4),
        j%5?[.81,.99,.7]:[1.18,1.22,.64]);
    }
    for(let j=0;j<16;j++)plant(x-6.48-.37*Math.sin(j*2+i),z-9+j*1.18,2,1.17-.079*(j%3),[.72,.82,.63]);
  }
  // Across the broadest breaks a second rank runs behind the nearest
  // crowns on the uphill side. Leave the 474 parking strip in place.
  for(let j=0;j<35;j++){
    const z=98.4+j*5.34;
    const edge=nearRoad(-897,z,r=>r.i===474);
    const x=edge.x+10.57+1.15*Math.sin(j*1.27);
    plant(x,z,0,.97+.087*Math.sin(z),[.74,.87,.72]);
    for(let k=0;k<3;k++)plant(x+1.43*Math.sin(z+k),z-1.8+1.8*k,2,1.22,[.87,.96,.72]);
  }
  return plants;
}
