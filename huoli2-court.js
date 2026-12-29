// Between towers 5787 and 5788. Keep the blue hardstanding flush with
// its scalloped border and returns. See docs/huoli2-court.md.
const walks=[
  [164.9,-715,206,-712],[203.5,-712,206,-680],[199,-682.5,203.5,-680],
  [172,-698.3,181,-696],[172,-679,187,-676.5],
  [181,-704,199,-695],[187,-695,199,-675]
];
export const gardenDecks=walks.map(([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]]);
export const onGarden=(x,z)=>walks.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d);
const wells=[[192.4,-698.4],[193,-686.8]];
export function gardenTrees(items){
  // Preserve each instance and its index. Move only trees over paving
  // or its immediate edges. Shrubs form a planted notch to the west.
  let i=0,j=0;
  const pockets=[...wells,[201.5,-695]];
  for(const t of items){
    if(t.x<173||t.x>206||t.z< -715||t.z> -675)continue;
    if(t.k===2&&onGarden(t.x,t.z)){
      t.x=184.9;t.z=-694+j++*1.26;t.s=.87;
    }else if(t.k<2&&onGarden(t.x,t.z)){
      if(i<pockets.length){
        [t.x,t.z]=pockets[i++];t.s=.73;
      }
    }
  }
}

export function gardenCourt({ground,buf,lin,cyl,solid}){
  const paving=lin('#dbc7ae'),rim=lin('#666760'),blue=lin('#71a6be');
  function band(a,b,z,t,color=paving,lo=a,hi=b){
    const n=Math.ceil(Math.max(b-a,hi-lo)/2);
    const point=(x,z)=>[x,ground(x,z)+.119,z];
    let p=point(a,z),q=point(lo,t);
    for(let i=1;i<=n;i++){
      const u=point(a+(b-a)*i/n,z),v=point(lo+(hi-lo)*i/n,t);
      buf('pave',p[0],z).quad(p,q,v,u,[0,1,0],[p,q,v,u].map(([x,,z])=>[x*.34,z*.34]),color);
      p=u;q=v;
    }
  }
  for(const [a,b,c,d] of walks.slice(0,-2)){
    for(let z=b;z<d;z+=2)band(a,c,z,Math.min(z+2,d));
  }
  band(181,199,-704,-702);
  band(181,199,-702,-701.3);
  // Rounded head and a deep inward curve along the east edge.
  const edge=z=>198-Math.sqrt(Math.max(0,4.7**2-(z+692)**2))
    -(z< -698?3-Math.sqrt(Math.max(0,9-(z+698)**2)):0);
  function slice(z,t,x,u,fill){
    const r=edge(z),s=edge(t);
    band(x,u-.3,z,t);
    band(u-.3,u,z,t,rim);
    if(z===-696){
      band(u,188,z,t-.3,fill);
      band(u,188,t-.3,t,rim);
      band(188,r,z,t,fill,188,s);
    }else band(u,r,z,t,fill,u,s);
    band(r,r+.3,z,t,rim,s,s+.3);
    band(r+.3,199,z,t,paving,s+.3,199);
  }
  slice(-701.3,-701,181,185,rim);
  for(let z=-701;z< -683;z++)slice(z,z+1,z< -695?181:187,z< -695?185:188,blue);
  slice(-683,-682.7,187,188,rim);
  for(let z=-682.7;z< -675;z+=2)band(187,199,z,Math.min(z+2,-675));
  for(const [x,z] of wells){
    const y=ground(x,z);
    cyl('plain',x,y-.14,z,1.12,.49,'#b3a387',12);
    cyl('plain',x,y+.35,z,.93,.016,'#675241',12);
    solid(x,z,1.91,1.91);
  }
}
