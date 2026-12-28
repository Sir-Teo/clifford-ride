// The survey puts these pairs about 3 m from each street's centreline.
// Preserve the kerb crossing at that point and pull the whole footprint
// into the north verge. All stored coordinates here are decimetres.
const rows=[
  [481,-4560,1432,-2012,1417],
  [483,-4555,2284,-1749,2268],
  [485,-4550,3159,-1525,3141],
  [487,-4545,4026,-1737,4022]
];
const key=(x,z)=>x*65536+z;

// The last two bays turn with 十街 towards the roundabout. Spread
// their 3.5 m aprons along the verge and keep the tree wells either side.
const bend=new Map([
  [key(-1892,1322),[-1896,1292]],
  [key(-1867,1310),[-1859,1273]]
]);

export function diewuParking(data,graded){
  if(data.diewuBays||!data.items||!data.bays)return data;
  const lanes=rows.filter(([id,...ends])=>{
    const road=data.roads?.[id];
    return road?.[0]===7&&road[1]===5.5&&road[4]?.startsWith('蝶舞')&&ends.every((n,i)=>road[5][i]===n);
  });
  if(!lanes.length)return data;
  const tenth=data.roads[481]?.[5];
  const hasBend=lanes.includes(rows[0])&&tenth[4]===-1671&&tenth[5]===1243;
  const moving=new Map(),cars=new Map(),plants=[];
  for(const item of data.items){
    const [x,z,k]=item;
    if(x< -4560||x> -1610||z<1230||z>4030)continue;
    if(k===4)cars.set(key(x,z),item);
    if(k<=2)plants.push(item);
  }
  const parkingMouth=new Map(data.parkingMouth),diewuBays=new Set();
  const bays=data.bays.map(bay=>{
    const [x,z,a]=bay;
    const turn=hasBend&&a===309&&bend.get(key(x,z));
    if(!turn&&(a!==262||!lanes.some(([,l,u,r,v])=>x>l&&x<r&&Math.abs(z+29.5-u-(x-l)*(v-u)/(r-l))<2)))return bay;
    const car=cars.get(key(x,z));
    if(!car||Math.abs(Math.cos((a-car[3])/100))<.999)return bay;
    // Keep the last pair back behind the garden rail at the Eighth gate.
    const [X,Z]=turn||[x+(z===3112&&x>=-1711?3:15),z-27];
    const next=[X,Z,a];
    moving.set(car,[X,Z,...car.slice(2)]);
    parkingMouth.set(next,bay);
    diewuBays.add(next);
    graded.add(next);
    return next;
  });
  if(!diewuBays.size)return data;
  // Keep the planting count. Tuck any generated trunk or hedge in the
  // manoeuvring envelope into a gap alongside the same parking row.
  const occupied=(x,z)=>{
    for(const [a,b,angle] of diewuBays){
      const u=x-a,v=z-b;
      if(Math.abs(u)>=36||Math.abs(v)>=36)continue;
      const s=Math.sin(angle/100),c=Math.cos(angle/100);
      if(Math.abs(u*s+v*c)<31&&Math.abs(u*c-v*s)<17)return true;
    }
    return false;
  };
  for(const plant of plants){
    const [x,z]=plant;
    if(!occupied(x,z))continue;
    search:for(const d of [9,16,23,30,37,44])for(const [dx,dz] of [[-d,0],[d,0],[0,d],[-d*.7,d*.7],[d*.7,d*.7]]){
      const X=x+Math.round(dx),Z=z-Math.round(dz);
      if(occupied(X,Z)||plants.some(p=>{
        const [a,b]=moving.get(p)??p;
        return p!==plant&&(a-X)**2+(b-Z)**2<100;
      }))continue;
      moving.set(plant,[X,Z,...plant.slice(2)]);
      break search;
    }
  }
  return {...data,bays,items:data.items.map(t=>moving.get(t)??t),parkingMouth,diewuBays};
}
