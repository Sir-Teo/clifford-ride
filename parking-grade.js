// Corrections to three parking rows whose coarse terrain runs diagonally
// through the travel lane. Grade points are estimates in metres, measured
// along the existing centrelines. See docs/parking-pose.md.
import {pts} from './road-surface.js';

const profiles=[
  [474,-959827168,[[185,15.09],[207,16.57],[214,17.4],[245,20.36],[272,22.4],[302,23.52],
    [324,23.66],[355,22.45],[383,21.47],[402,22.74]]],
  [624,-187153502,[[10,27.3],[30,29.52],[53,30.48],[82,31.15],
    [109,31.28],[126,31.41],[143,32.29],[159,33.98],[181,37.24],[216,42.45]]],
  [19,889006150,[[107,30.86],[134,30.63],[157,29.98],[176,29.05],
    [192,28.02],[223,25.4],[254,22.17],[281,19.03],[302,16.6]]]
];
export const parkingRow=r=>r.c===7&&(r.i===474||r.i===624||r.i===19);
const cap=v=>Math.max(0,Math.min(1,v));
export function parkingGrade(data,{nx,nz,step,H},box){
  const bays=new Set();
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return bays;
  for(const [id,hash,heights] of profiles){
    const road=data.roads?.[id],line=road?.[5];
    if(road?.[0]!==7||road[1]!==(id===474?10:5.5)||line?.reduce((h,x)=>Math.imul(h,31)+x|0,0)!==hash)continue;
    const start=heights[0][0],end=heights.at(-1)[0],p=pts(line),segments=[];
    let distance=0;
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,len=Math.hypot(dx,dz);
      if(distance+len>start&&distance<end)segments.push({x,z,dx,dz,len,distance});
      distance+=len;
    }
    const xs=segments.flatMap(q=>[q.x,q.x+q.dx]),zs=segments.flatMap(q=>[q.z,q.z+q.dz]);
    const left=Math.ceil((Math.min(...xs)-24-box[0])/step),right=(Math.max(...xs)+24-box[0])/step;
    const top=Math.ceil((Math.min(...zs)-24-box[2])/step),bottom=(Math.max(...zs)+24-box[2])/step;
    function nearest(x,z){
      let d,across=24;
      for(const q of segments){
        const u=x-q.x,v=z-q.z,t=cap((u*q.dx+v*q.dz)/(q.len*q.len));
        const gap=Math.hypot(u-t*q.dx,v-t*q.dz);
        if(gap<across){across=gap;d=q.distance+t*q.len}
      }
      return {d,across};
    }
    // The loader filters the original bay records for obstructions before
    // handing the surviving records to makeRoads. Preserve those identities.
    for(const bay of data.bays||[]){
      const [X,Z]=data.parkingMouth?.get(bay)??bay;
      const x=X/10,z=Z/10,i=(x-box[0])/step,j=(z-box[2])/step;
      if(i<left||i>right||j<top||j>bottom)continue;
      const {d,across}=nearest(x,z);
      if(d>start+22&&d<end-22&&Math.abs(across-road[1]/2)<.7)bays.add(bay);
    }
    for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
      const x=box[0]+step*i,z=box[2]+step*j,k=j*nx+i;
      // Protect the two school terraces, the opposite access road and pool.
      if(id===474&&(x< -934||z<188&&x>=-898))continue;
      if(id===19&&z<=752&&x>=698&&Math.abs(H[k]-31.32)<.001)continue;
      const {d,across}=nearest(x,z);
      if(!(d>start&&d<end))continue;
      // Crown the road at 1.6%, then taper back to the surrounding bank
      // between 15 and 24 m from the centreline and along each 22 m end.
      const weight=cap((24-across)/9)*cap((d-start)/22)*cap((end-d)/22);
      const n=heights.findIndex(([a])=>a>=d);
      const [a,A]=heights[n-1],[b,B]=heights[n];
      const centre=A+(B-A)*(d-a)/(b-a);
      H[k]+=(centre-.016*across-H[k])*weight;
    }
  }
  return bays;
}

// On the repaired slopes, set the apron just below the 13 cm carriageway.
// The top and markings share one local plane. Close all exposed sides
// below the soil so no daylight shows under the outer lip.
export function paveBay([X,Z,A],graded,ground,buf,half=1.75,marked=true){
  const x=X/10,z=Z/10,s=Math.sin(A/100),c=Math.cos(A/100);
  const base=graded?ground(x,z)+.115:0;
  const du=graded?(ground(x+1.35*s,z+1.35*c)-ground(x-1.35*s,z-1.35*c))/2.7:0;
  const dv=graded?(ground(x+.82*c,z-.82*s)-ground(x-.82*c,z+.82*s))/1.64:0;
  const point=(u,v,paint=0)=>{
    const a=x+s*u+c*v,b=z+c*u-s*v;
    return [a,(graded?base+du*u+dv*v:ground(a,b)+.07)+paint,b];
  };
  const Q=[point(2.9,-half),point(2.9,half),point(-2.9,half),point(-2.9,-half)];
  const lane=buf('lane',x,z),scale=1/Math.hypot(1,du,dv);
  const normal=[(-s*du-c*dv)*scale,scale,(-c*du+s*dv)*scale];
  lane.quad(...Q,normal,Q.map(p=>[p[0]*.21,p[2]*.21]),[.8,.79,.76]);
  if(graded){
    const below=([x,y,z])=>[x,Math.min(y-.2,ground(x,z)-.08),z];
    for(let i=0;i<4;i++){
      const a=Q[i],b=Q[(i+1)%4],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
      lane.quad(a,b,below(b),below(a),[-dz/length,0,dx/length],
        [[0,0],[length*.21,0],[length*.21,.05],[0,.05]],[.48,.47,.44]);
    }
  }
  if(!marked)return Q;
  for(const v of [-.8*half,.8*half]){
    const lift=graded?.005:.012;
    buf('paint',x,z).quad(point(2.5,v-.05,lift),point(2.5,v+.05,lift),
      point(-2.3,v+.05,lift),point(-2.3,v-.05,lift),normal,[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
  }
  return Q;
}
