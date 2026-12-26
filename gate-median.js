// The gateway tower is at x = -139. The parking rows are centred on
// the paved median in world.makeRoads, whose centre is 3.4 m farther west.
const centre=(-150.2-134.6)/2;
export function bannerPostX(z){
  return z>=-505 && z<=34?centre:-139;
}

export function gateFlowers(plant){
  for(let z=-521;z<-474;z+=1.15){
    // Taper from the tower to a 3 m bed between the rows of palms before
    // reaching the first parked cars. Keep the original row count and order.
    const t=Math.min(1,(z+521)/14);
    const x=-139+(centre+139)*t;
    for(const offset of [-2.45,-1.5,1.5,2.45]){
      const outer=Math.abs(offset)>2;
      const u=offset*(1-t)+Math.sign(offset)*(outer?1.45:.5)*t;
      plant(x+u,z,outer);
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
