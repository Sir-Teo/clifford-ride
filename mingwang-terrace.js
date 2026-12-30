// A raised pedestrian floor spans the two courts. Remove only complete
// terrain cells beneath its slabs, keeping the elevation field (including
// the roads and the original tower datums) intact.
import {onMingwangRefuge} from './mingwang-bend.js';
import {plazaLevel as y} from './mingwang-site.js';
export const excavations=[[650,-688,722,-652],[722,-712,758,-664]];
export function cutMingwang(geometry,step,bounds){
  const index=geometry.index.array,n=Math.ceil((bounds[1]-bounds[0])/step);
  for(const [x,z,X,Z] of excavations){
    for(let a=x;a<X;a+=step)for(let b=z;b<Z;b+=step){
      const i=(a-bounds[0])/step,j=(b-bounds[2])/step;
      const k=6*(n*j+i);
      index.fill(index[k],k,k+6);
    }
  }
}

// Fit the south steps to the approximately 55 cm crossfall. Recess the
// north run into the slab so it can descend two metres before the drive.
export const terraceFlights=[
  {x:729,z:-638,w:19.1,d:4.3,count:12,sign:1},
  {x:732.5,z:-710.1,w:20,d:4.03,count:15,sign:-1}
];

function stairsAt(x,z){
  if(x<719.45||x>742.5||z< -714.13||z> -633.7)return;
  const f=terraceFlights[z< -700?1:0];
  const v=(z-f.z)*f.sign;
  if(Math.abs(x-f.x)<=f.w/2+1e-7&&v>=0&&v<=f.d+1e-7)return f;
}
export const mingwangStairs=(x,z)=>!!stairsAt(x,z);

function toe(f,x,ground){
  const z=f.z+f.sign*f.d,u=x-f.x;
  return ground(f.x,z)+(f.sign>0?.045:0)+u*(ground(f.x+f.w/2,z)-ground(f.x-f.w/2,z))/f.w;
}
export function mingwangFloor(x,z,ground){
  if(onMingwangRefuge(x,z))return ground(x,z)+.207;
  if(x<634||x>795||z< -714.13||z> -633.7)return;
  const f=stairsAt(x,z);
  if(f)return y+(toe(f,x,ground)-y)*(z-f.z)*f.sign/f.d;
  if(x<=758?z>=-712&&z<=-638:z>=-701&&z<=-680)return y;
}

const lime='#e1d6c0',granite='#bcae98',bronze='#6a5949';
export function makeMingwangTerrace(W){
  // The two inset courts provide their own paving up to these joints.
  function slab(x,z,X,Z){
    W.box('plain',(x+X)/2,24,(z+Z)/2,X-x,y-24-.12,Z-z,granite);
    // Continue the same world-space tile joints across both wells.
    // A single tint avoids revealing the rectangular excavation boundary.
    const p=[[x,z],[x,Z],[X,Z],[X,z]],b=W.buf('pave',x,z);
    b.quad(...p.map(([x,z])=>[x,y,z]),[0,1,0],p.map(([x,z])=>[x/3,z/3]),W.lin('#b2bbbf'));
    for(let i=0;i<p.length;i++){
      const [a,c]=p[i],[u,v]=p[(i+1)%4];
      if((a===u&&[634,758,795].includes(a))||(c===v&&[-712,-701,-680,-638].includes(c)))
        W.box('white',(a+u)/2,y-.12,(c+v)/2,Math.abs(a-u)+.032,.12,Math.abs(c-v)+.032,lime);
    }
  }
  slab(634,-712,717,-688);
  slab(634,-688,654.4,-661.1);
  slab(634,-661.1,717,-638);
  slab(717,-712,722.5,-710.1);
  slab(742.5,-712,750,-710.1);
  slab(717,-710.1,750,-705);
  slab(717,-664,750,-638);
  slab(750,-712,758,-638);
  slab(758,-701,795,-680);

  // The frontage is raised above the street. Several short flights
  // descend from the pedestrian level under the glazed link.
  for(const f of terraceFlights){
    const {x,z,w,d,count,sign}=f;
    const low=toe(f,x,W.ground),dh=(y-low)/count;
    const grade=(toe(f,x+w/2,W.ground)-toe(f,x-w/2,W.ground))/w;
    for(let i=0;i<count;i++){
      const v=z+sign*d*(i+.5)/count,h=y-dh*(i+.5);
      const a=Math.atan(grade*(i+.5)/count);
      // Keep the upper lip level with the sloping tread directly below it.
      W.box('plain',x,low-.65,v,w,h-low+.61,d/count,granite,0,0,a);
      W.box('white',x,h-.04,v,w+.01,.04,d/count+.006,lime,0,0,a);
    }
    for(const a of [-.478,0,.478]){
      const X=x+a*w,H=toe(f,X,W.ground);
      W.walls.push([X,z,X,z+sign*d]);
      for(let i=0;i<=count;i+=3)
        W.box('metal',X,y-(y-H)*i/count-.09,z+sign*d*i/count,.061,1.18,.061,bronze);
      W.box('metal',X,(H+y)/2+1.04,z+sign*d/2,.084,.084,
        Math.hypot(y-H,d),bronze,0,sign*Math.atan2(y-H,d));
    }
    // Back the narrow strip outside each handrail with the stair cheek.
    for(const side of [-1,1]){
      const u=x+side*w/2;
      W.walls.push([u,z,u,z+sign*d],[u,z+sign*d,x+side*.478*w,z+sign*d]);
    }
  }
  // Retaining wall, lift doors and ventilation louvres along the rear drive.
  for(let j=0;j<11;j++){
    const x=638+j*7.6,h=W.ground(x,-712.16);
    W.box('plain',x,h-.54,-712.1,7.52,y-h+.6,.2,granite);
    for(let n=0;n<5;n++)W.box('metal',x,y-1.56+n*.19,-712.21,6.3,.149,.076,bronze);
    W.box('white',x,y-.025,-712.1,7.58,.18,.38,lime);
  }
  // Keep both flights open between their handrails.
  for(const [x,z,X,Z]of [[634,-712,722.5,-712],[742.5,-712,758,-712],[758,-712,758,-701],[758,-701,795,-701],
    [795,-701,795,-680],[795,-680,758,-680],[758,-680,758,-638],[758,-638,738.55,-638],[719.45,-638,634,-638],[634,-638,634,-712]]){
    W.walls.push([x,z,X,Z]);
  }
}
