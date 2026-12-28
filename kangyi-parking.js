// Local coordinates here are decimetres, as in world.json. Keep the
// south entrance steps clear on Fifth Street and retain Sixth's kerb cuts.
export function kangyiParking(data,graded){
  if(data.kangyiBays||!data.items||!data.bays)return data;
  const match=(id,name,ends)=>{
    const r=data.roads?.[id];
    return r?.[0]===7&&r[1]===5.5&&r[4]===name&&r[5]?.join()===ends;
  };
  const fifth=match(488,'康怡五街','-4535,5678,-1722,5660');
  const sixth=match(496,'康怡六街','-4540,4822,-3819,4818');
  if(!fifth&&!sixth)return data;
  const plants=[],parallel=[],angled=new Map(),moves=new Map(),kangyiBays=new Set();
  for(const item of data.items){
    const [x,z,k,a]=item;
    if(x< -4540||x> -1722||z<4660||z>5700)continue;
    if(k<3)plants.push(item);
    if(k!==4)continue;
    if(fifth&&a===158&&Math.abs(z-5694+18*(x+4535)/2813)<1)parallel.push(item);
    if(sixth&&x< -3819&&Math.abs(z-4791+4*(x+4540)/721)<1)angled.set(x,item);
  }
  const parkingMouth=new Map(data.parkingMouth);
  function park(item,bay){
    moves.set(item,[bay[0],bay[1],...item.slice(2)]);
    kangyiBays.add(bay);
    graded.add(bay);
    return bay;
  }
  const bays=data.bays.map(bay=>{
    const [x,z,a]=bay,car=angled.get(x);
    if(!car||car[1]!==z||a!==262||Math.abs(Math.cos((car[3]-a)/100))<.999)return bay;
    // Three stair slots on the north side face the other three.
    // Slide the two end cars and their openings clear of the paths.
    const X=x===-4445?x+41:x===-3978?x+40:x;
    const next=park(car,[X+15,z-27,a]);
    parkingMouth.set(next,X===x?bay:[X,z,a]);
    return next;
  });
  // The parallel cars in the export have no slab. Spread close pairs
  // apart by 20 cm at either end so their 5.8 m slabs meet edge to edge.
  // Allow passage to the deep gardens north of Fifth as well as
  // the short flights south of it. Coordinates after pair spacing.
  const slide=new Map([[-4441,-4453],[-4382,-4363],[-2871,-2841],
    [-2812,-2782],[-2070,-2029],[-2011,-1969],[-1819,-1786]]);
  parallel.sort(([x],[X])=>x-X);
  parallel.forEach((car,i)=>{
    const [x,z,,a]=car;
    const dx=parallel[i+1]?.[0]-x<58?-2:x-parallel[i-1]?.[0]<58?2:0;
    bays.push(park(car,[slide.get(x+dx)??x+dx,z-59,a]));
  });
  if(!kangyiBays.size)return data;
  // Keep every shrub and tree. Fit displaced plants in adjacent gaps
  // on the same verge, outside the paving and rear drainage channel.
  const occupied=(x,z)=>{
    for(const [u,v,a] of kangyiBays){
      if(a===158?Math.abs(x-u)<34&&Math.abs(z-v)<22:Math.abs(x-u)<35&&z>v-42&&z<v+32)return true;
    }
    return false;
  };
  for(const plant of plants){
    const [x,z]=plant;
    if(!occupied(x,z))continue;
    search:for(const d of [10,15,20,25,30,35,40,45,50,55,60]){
      for(const dx of [0,-d,d]){
        const X=x+dx,Z=z-(dx?0:d);
        if(occupied(X,Z)||plants.some(p=>{
          const [u,v]=moves.get(p)??p;
          return p!==plant&&(X-u)**2+(Z-v)**2<100;
        }))continue;
        moves.set(plant,[X,Z,...plant.slice(2)]);
        break search;
      }
    }
  }
  return {...data,bays,items:data.items.map(t=>moves.get(t)??t),parkingMouth,kangyiBays};
}
