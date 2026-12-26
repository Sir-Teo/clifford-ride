// A raised pedestrian floor spans the two courts. Remove only complete
// terrain cells beneath its slabs, keeping the elevation field (including
// the roads and the original tower datums) intact.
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
  slab(717,-712,750,-705);
  slab(717,-664,750,-638);
  slab(750,-712,758,-638);
  slab(758,-701,795,-680);

  // The frontage is raised above the street. Several short flights
  // descend from the pedestrian level under the glazed link.
  function flight(x,z,w,d,count,sign){
    const low=W.ground(x,z+sign*d)-.08,dh=(y-low)/count;
    for(let i=0;i<count;i++){
      const v=z+sign*d*(i+.5)/count,h=y-dh*i;
      W.box('plain',x,low-.65,v,w,h-low+.61,d/count,granite);
      W.box('white',x,h-.04,v,w+.01,.04,d/count+.006,lime);
    }
    W.solid(x,z+sign*d/2,w,d);
    for(const a of [-.478,0,.478]){
      const X=x+a*w;
      for(let i=0;i<=count;i+=3)
        W.box('metal',X,y-dh*i-.09,z+sign*d*i/count,.061,1.18,.061,bronze);
      W.box('metal',X,(low+y)/2+1.04,z+sign*d/2,.084,.084,
        Math.hypot(y-low,d),bronze,0,sign*Math.atan2(y-low,d));
    }
  }
  flight(729,-638,19.1,4.3,12,1);
  flight(732.5,-712,20,2.13,9,-1);
  // Retaining wall, lift doors and ventilation louvres along the rear drive.
  for(let j=0;j<11;j++){
    const x=638+j*7.6,h=W.ground(x,-712.16);
    W.box('plain',x,h-.54,-712.1,7.52,y-h+.6,.2,granite);
    for(let n=0;n<5;n++)W.box('metal',x,y-1.56+n*.19,-712.21,6.3,.149,.076,bronze);
    W.box('white',x,y-.025,-712.1,7.58,.18,.38,lime);
  }
  // Keep ground-level cycling on the perimeter and the garage drive.
  for(const [x,z,X,Z]of [[634,-712,758,-712],[758,-712,758,-701],[758,-701,795,-701],
    [795,-701,795,-680],[795,-680,758,-680],[758,-680,758,-638],[758,-638,634,-638],[634,-638,634,-712]]){
    W.walls.push([x,z,X,Z]);
  }
}
