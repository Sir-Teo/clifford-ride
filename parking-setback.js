// The generator put the centre of each diagonal car at the kerb. On a
// narrow street the inboard corner can reach almost to the centreline.
// Move paired car and bay records together where the verge has room.
import {spatialHash} from './navigation.js';
import {ground} from './road-surface.js';

const clamp=t=>Math.max(0,Math.min(1,t));
const key=(X,Z)=>X*65536+Z;

// The two east-west rows by D区 cross the grid at almost constant Z.
// Use the north pavement datum on 20th to protect the steps at each
// townhouse. On 17th use the centre elevation. Stop before the school
// terrace at Z >= 164. All measurements and setbacks are estimates.
function bench(data,{nx,nz,H,step},box,graded){
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return;
  for(const [id,hash,west,east] of [[707,257346938,854,1190],[708,348808039,1140,1284]]){
    const road=data.roads?.[id],p=road?.[5];
    if(road?.[0]!==7||road[1]!==5.5||p?.reduce((h,v)=>31*h+v|0,0)!==hash)continue;
    // Check a reference height on each bank in the raw 5 cm export.
    const sample=id===707?[962,140,728]:[1190,-16,631];
    const [X,Z,h]=sample;
    if(data.terrain?.h?.[(Z-box[2])/step*nx+(X-box[0])/step]!==h)continue;
    const centre=x=>(p[1]+(x*10-p[0])*(p[3]-p[1])/(p[2]-p[0]))/10;
    for(let i=Math.ceil((west-box[0])/step);i<=(east-box[0])/step;i++){
      const x=box[0]+i*step,z=centre(x),j=Math.floor((z-box[2])/step);
      const weight=clamp((x-west)/24)*clamp((east-x)/24);
      const anchor=id===707?H[j*nx+i]:ground(x,z);
      for(let row=id===707?j+1:j;row<=j+2;row++){
        const k=row*nx+i,d=Math.abs(z-box[2]-row*step);
        if(d<15)H[k]+=(anchor-d*.016-H[k])*weight;
      }
    }
    for(const bay of data.bays){
      const [X,Z]=data.parkingMouth?.get(bay)??bay,x=X/10;
      if(x>west&&x<east&&Math.abs(Math.abs(Z/10-centre(x))-2.95)<.12)graded.add(bay);
    }
  }
}

export function setbackParking(data,terrain,box,graded){
  if(!data.bays||!data.items)return data;
  bench(data,terrain,box,graded);
  if(!graded.size||data.parkingMouth)return data;
  const blocked=spatialHash(12),cars=new Map(),moving=new Map(),parkingMouth=new Map();
  // Limit queries to D区 and the two lake streets. The much wider west
  // street keeps its original parking line and only gets the grade work.
  const near=(l,t,r=l,u=t)=>r>=820&&l<1310&&u> -42&&t<175||
    r>510&&l<765&&u>520&&t<905;
  for(const b of data.buildings){
    const p=b[4];
    let l=Infinity,r=-Infinity,t=Infinity,u=-Infinity;
    for(let i=0;i<p.length;i+=2){
      l=Math.min(l,p[i]/10);r=Math.max(r,p[i]/10);
      t=Math.min(t,p[i+1]/10);u=Math.max(u,p[i+1]/10);
    }
    if(!near(l,t,r,u))continue;
    // Reserve the whole frontage including gates, steps, garden wall
    // returns and projected balcony bays, even at unmodelled entrances.
    blocked.put(l-7,t-7,r+7,u+7,{l:l-3,r:r+3,t:t-3,u:u+3});
  }
  for(const item of data.items){
    const [X,Z,k]=item,x=X/10,z=Z/10;
    if(!near(x,z))continue;
    if(k===4)cars.set(key(X,Z),item);
    const radius=k===4?2.7:k===3?.12:k===2?.43:.32;
    blocked.put(x-7,z-7,x+7,z+7,{x,z,radius,item});
  }
  const bays=data.bays.map(bay=>{
    if(!graded.has(bay))return bay;
    const [X,Z,A]=bay,x=X/10,z=Z/10,item=cars.get(key(X,Z));
    if(!item||Math.abs(Math.cos((item[3]-A)/100))<.999)return bay;
    const s=Math.sin(A/100),c=Math.cos(A/100);
    const w=1.75*Math.abs(c)+2.9*Math.abs(s),d=1.75*Math.abs(s)+2.9*Math.abs(c);
    function obstacle(a,b){
      for(const q of blocked.get(a,b)){
        if(q.item===item)continue;
        if(q.l!==undefined){
          if(a+w>q.l&&a-w<q.r&&b+d>q.t&&b-d<q.u)return true;
        }else{
          const dx=q.x-a,dz=q.z-b;
          const side=Math.abs(dx*c-dz*s),end=Math.abs(dx*s+dz*c);
          if(side<1.12+q.radius&&end<2.65+q.radius)return true;
        }
      }
      return false;
    }
    // The generated heading always points away from the road. Advance
    // along that same axis so the old kerb opening still meets the bay.
    for(const offset of [2.5,2.1,1.7]){
      const U=Math.round(X+10*s*offset),V=Math.round(Z+10*c*offset),a=U/10,b=V/10;
      if(obstacle(a,b))continue;
      const h=ground(a,b);
      if(Math.abs(h-ground(x,z))>.24)continue;
      const next=[U,V,A];
      moving.set(item,[U,V,...item.slice(2)]);
      parkingMouth.set(next,bay);
      blocked.put(a-7,b-7,a+7,b+7,{x:a,z:b,radius:2.7,item});
      graded.add(next);
      return next;
    }
    return bay;
  });
  return {...data,bays,items:data.items.map(t=>moving.get(t)??t),parkingMouth};
}
