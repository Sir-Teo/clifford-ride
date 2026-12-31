// Southwest lake entrance from 环湖西路. The two edges first follow the
// ring, then splay to meet the west walk. See docs/lake-recreation.md.
// Easting, north edge, south edge, in game metres.
// Road 621's east edge runs from x242.166 to 242.158 across
// the entrance. Overlap it slightly to avoid one tick on the high kerb.
const lip=242.15;
const edges=[
  [lip,823,829],[244.52,822.91,828.63],[247,822.3,827.77],
  [247.32,822.22,827.7],[251,821.35,826.85],[256,819.85,825.52],
  [261,819.6,825.24],[266,820,825.98],[270,819.32,828.02],
  [274,817.24,830.12],[277,815.2,829.3],[280,814.29,824.3],
  [282.8,814.58,820.86]
];
function cross(i,t){
  const a=edges[i-1],b=edges[i];
  return a.map((v,k)=>v+(b[k]-v)*t);
}
export function ringWalk(x,z,pad=0){
  if(z<814-pad||z>831+pad||x<edges[0][0]-pad||x>edges.at(-1)[0]+pad)return false;
  let i=1;
  while(i<edges.length-1&&edges[i][0]<x)i++;
  const a=edges[i-1],b=edges[i],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
  return z>=a[1]+(b[1]-a[1])*t-pad&&z<=a[2]+(b[2]-a[2])*t+pad;
}

// The ramp starts at the .15 m roadway and meets the existing .26 m
// sidewalk crest before following the normal western path profile.
export function ringRamp(x,z){
  if(x<=244.52&&ringWalk(x,z,.001))return .15+.11*(x-lip)/(244.52-lip);
}

export function paveRingWalk({buf,lin,ground},floor){
  const brick=lin('#dda58f'),stone=lin('#999488'),edge=lin('#b88976');
  // Keep the facing just above the surveyed through paths at both forks.
  const row=([x,n,s])=>{
    const at=z=>[x,floor(x,z)+.009,z],l=at(n+.16),r=at(s-.16),mid=(n+s)/2;
    // Meet the unsplit brick at both ends with a straight seam.
    const split=x===247||x===256?[x,(l[1]+r[1])/2,mid]:x>247&&x<256?at(mid):null;
    return [at(n),l,split,r,at(s)];
  };
  let a=row(edges[0]);
  for(let i=1;i<edges.length;i++){
    // The short descent after the pavement crest curves much faster
    // than the broad eastern fork. Keep both edges of the cross strip.
    const count=i===2?6:i>=8?1:Math.ceil((edges[i][0]-edges[i-1][0])/2.5);
    for(let k=1;k<=count;k++){
      const b=row(cross(i,k/count));
      const [x,,z]=a[0];
      // The narrow brown border follows both verges. Keep the grey
      // strip across the ramp and split the brick over the uneven grade.
      for(let j=0;j<4;){
        const end=j===1&&(!a[2]||!b[2])?3:j+1,trim=j===0||j===3;
        const points=[a[j],a[end],b[end],b[j]];
        j=end;
        buf(trim||i===3?'kerb':'pave',x,z).quad(...points,[0,1,0],
          points.map(([u,,v])=>[u*.79,v*.64]),i===3?stone:trim?edge:brick);
      }
      for(const j of [0,4]){
        const p=j?a[j]:b[j],q=j?b[j]:a[j];
        const low=([u,,v])=>[u,ground(u,v)-.04,v];
        const dx=q[0]-p[0],dz=q[2]-p[2],d=Math.hypot(dx,dz);
        buf('kerb',x,z).quad(p,low(p),low(q),q,[-dz/d,0,dx/d],
          [[0,0],[0,.2],[d,.2],[d,0]],stone);
      }
      a=b;
    }
  }
}

// Keep both palms framing the entrance. Transplant the bushes and the
// trees formerly in the path into the two verges, clear of the junctions.
export function ringPlants(items){
  for(const t of items){
    if(t.k>2||!ringWalk(t.x,t.z,1))continue;
    if(t.k===1){t.x=244.4;t.z=t.z<826?821.2:829.57}
    else if(t.k===2){t.x=250+(t.z-822.4)*.48;t.z=829.4}
    else if(t.x<250){t.x=247.85;t.z=819.17}
    else if(t.x>270){t.x-=2.4;t.z=813.85-(t.z-815)*.67}
    else t.z=817.2-(t.z-818)*.73;
  }
}
