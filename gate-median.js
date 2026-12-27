// The gateway tower is at x = -139. The parking rows are centred on
// the paved median in world.makeRoads, whose centre is 3.4 m farther west.
const centre=(-150.2-134.6)/2;
export function bannerPostX(z){
  return z>=-505 && z<=34?centre:-139;
}

const slide=z=>Math.min(1,Math.max(0,(z+521)/14));
const axis=z=>-139+(centre+139)*slide(z);

// The reverse panorama has a low green border around a separate pool
// of deep red foliage. Bend the last section into the two parking rows.
export function southIsland({ground,buf,lin,walls}){
  const hedge=buf('hedge',-139,-520),stone=buf('kerb',-139,-520);
  const rows=[[-521.64,.56],[-521.55,1.34],[-521.31,2.08],[-520.96,2.62],
    [-520.48,2.94],[-520,3.01],[-517,2.96],[-514,2.75],[-511,2.55],[-509,2.47],
    [-507.72,2.39],[-507.19,2.1],[-506.82,1.68],[-506.50,.9]];
  const uv=l=>[[0,0],[l,0],[l,.48],[0,.48]];
  const curb=lin('#605e59'),up=[0,1,0];
  const at=([x,z],h)=>[x,ground(x,z)+h,z];
  const line=(z,w,side)=>[axis(z)+side*w,z];
  const path=[];
  for(const s of [-1,1])for(const [z,w] of s<0?rows:rows.slice().reverse())
    path.push(line(z,w,s));
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length];
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const n=[-dz/l,0,dx/l];
    walls.push([...a,...b]);
    stone.quad(at(a,-.03),at(b,-.03),at(b,.35),at(a,.35),n,uv(l),curb);
    hedge.quad(at(a,.35),at(b,.35),at(b,.76),at(a,.76),n,uv(l),[.7,.84,.54]);
  }
  for(let i=1;i<rows.length;i++){
    const [z,w]=rows[i-1],[v,r]=rows[i];
    const top=[line(z,w,-1),line(z,w,1),line(v,r,1),line(v,r,-1)];
    hedge.quad(...top.map(t=>at(t,.76)),up,top.map(([x,z])=>[x*.79,z*.79]),[1,1.13,.66]);
  }
}

export function gateFlowers(plant){
  for(let z=-521;z<-474;z+=1.15){
    // Taper from the tower to a 3 m bed between the rows of palms before
    // reaching the first parked cars. Keep the original row count and order.
    const t=slide(z),x=axis(z);
    for(const offset of [-2.45,-1.5,1.5,2.45]){
      const outer=Math.abs(offset)>2;
      const u=offset*(1-t)+Math.sign(offset)*(outer?1.45:.5)*t;
      const raised=z< -506.82;
      const spread=raised?(z===-521?.58:.8):1;
      plant(x+u*spread,z,outer,raised?(outer?.71:.83):0);
    }
  }
}

// Find gaps beside the diagonal stalls without deleting cars or changing
// the lamp bracket direction. No shifts outside the gate parking median.
export function clearMedianLamps(items){
  const cars=[],lamps=[];
  for(const p of items){
    if(p.x<-154||p.x>-130||p.z<-510||p.z>39)continue;
    if(p.k===4)cars.push({...p,sin:Math.sin(p.s),cos:Math.cos(p.s)});
    if(p.k===3&&p.x>=-150.5&&p.x<=-133&&p.z>=-505&&p.z<=34)lamps.push(p);
  }
  const blocked=(x,z)=>cars.some(c=>{
    const dx=x-c.x,dz=z-c.z;
    return Math.abs(dx*c.sin+dz*c.cos)<2.65 && Math.abs(dx*c.cos-dz*c.sin)<1.25;
  });
  for(const p of lamps){
    if(!blocked(p.x,p.z))continue;
    search:for(let i=1;i<=15;i++)for(const dir of [-1,1]){
      const z=p.z+dir*i*.1;
      if(!blocked(p.x,z)){p.z=z;break search}
    }
  }
}
