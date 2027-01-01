// Southwest lake entrance from 环湖西路. The two edges first follow the
// ring, then splay to meet the west walk. See docs/lake-ring-walk.md.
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
  const brick=lin('#dda58f'),stone=lin('#999488'),band=lin('#987f75'),edge=lin('#b88976');
  // Keep the facing just above the surveyed through paths at both forks.
  const row=([x,n,s])=>{
    const at=z=>[x,floor(x,z)+.009,z],l=at(n+.16),r=at(s-.16),mid=(n+s)/2;
    // Meet the unsplit brick at both ends with a straight seam.
    const split=x===247||x===256?[x,(l[1]+r[1])/2,mid]:x>247&&x<256?at(mid):null;
    return [at(n),l,split,r,at(s)];
  };
  const kerb=buf('kerb',lip,826),pave=buf('pave',lip,826);
  // The cross strip separates the straight entry from brickwork turned
  // towards the palms. Share vertices along each continuous surface.
  function section(points,grey){
    const trim=[],field=[];
    for(const [j,p] of points.entries()){
      if(!p)continue;
      const [x,,z]=p;
      if(grey||j!==2)trim[j]=kerb.v(...p,0,1,0,x*.79,z*.64,...(grey?band:edge));
      if(!grey&&j>0&&j<4&&!(j===2&&x===247)){
        const [u,v]=x>=247.32?[.97*x-.24*z,.24*x+.97*z]:[x,z];
        field[j]=pave.v(...p,0,1,0,u*.79,v*.64,...brick);
      }
    }
    return {trim,field};
  }
  const low=([u,,v])=>[u,ground(u,v)-.04,v];
  let a=row(edges[0]),prev=section(a,false);
  const foot=[low(a[0]),low(a[4])];
  for(let i=1;i<edges.length;i++){
    // The short descent after the pavement crest curves much faster
    // than the broad eastern fork. Keep both edges of the cross strip.
    const count=i===2?6:i>=8?1:Math.ceil((edges[i][0]-edges[i-1][0])/2.5);
    for(let k=1;k<=count;k++){
      const b=row(cross(i,k/count));
      const grey=i===3;
      if(k===1&&(grey||i===4))prev=section(a,grey);
      const next=section(b,grey);
      for(let j=0;j<4;){
        const end=j===1&&(!a[2]||!b[2])?3:j+1;
        const side=grey||j===0||j===3,key=side?'trim':'field';
        const A=prev[key],B=next[key];
        (side?kerb:pave).tri(A[j],A[end],B[end],A[j],B[end],B[j]);
        j=end;
      }
      prev=next;
      for(const j of [0,4]){
        const p=j?a[j]:b[j],q=j?b[j]:a[j];
        const start=foot[j/4],end=foot[j/4]=low(b[j]);
        const dx=q[0]-p[0],dz=q[2]-p[2],d=Math.hypot(dx,dz);
        kerb.quad(p,j?start:end,j?end:start,q,[-dz/d,0,dx/d],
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
