// Both the street mesh and the panel atlas use the same projections.
// Local U follows the frontage, D points out towards the paving.
import {entryPlate} from './hupan-paving.js';
import {lampUV,lampID} from './compact-lanterns.js';
import {hupanWestDoor} from './hupan-west.js';
import {hupanEastDoor,hupanEastGarage} from './hupan-east.js';

export function hupanOpenings(s){
  const {front:f,width:w}=s,west=f>0;
  const car=west?-.19*w:hupanEastGarage(s),half=w*(west?.23:.175);
  const door=west?hupanWestDoor(s):hupanEastDoor(s);
  const front=s.p[west?0:2][0]+f*.038;
  return {west,car,half,door,front};
}

// Draw the return, soffit and curved lip with one strip across the opening.
// A single straight panel spans the narrower houses on the west bank.
export function hupanPortico(env,s){
  const {buf,lin}=env;

  const {west,car,half,door,front}=hupanOpenings(s);
  if(env.roads?.length){
    laneside(env,s);
    entryPlate(env,s,door,true);
  }
  const {front:f,z,base,garageY,index}=s;
  const b=buf('white',front,z),id=lampID(front,z,true);
  const point=(u,h,d)=>[front+f*d,base+h,z+f*u];
  const chalk=lin('#f8f7f0'),edge=lin('#cec6b7'),shade=lin('#b8afa0');
  const dark=lin('#443731'),soffit=lin('#baad96'),uvTint=lin('#ffedc6');
  const N=[f,0,0],uv=[[0,0],[1,0],[1,1],[0,1]];
  const face=(u,v,y,Y,d,c)=>b.quad(point(u,y,d),point(v,y,d),point(v,Y,d),point(u,Y,d),N,uv,c);
  function opening(u,r,spring,rise,d,low,entry){
    const n=west?1:6;
    for(let j=0;j<=n;j++){
      const t=2*j/n-1,x=u+t*r,y=spring+rise*(1-t*t),i=b.nv;
      b.v(...point(x,y,0),0,-1,0,0,0,...soffit);
      b.v(...point(x,y,d),...N,0,0,...shade);
      b.v(...point(x,y+.064,d),...N,0,0,...chalk);
      b.v(...point(x,3.09,d),...N,0,0,...chalk);
      if(j)for(let k=i;k<i+3;k++)b.tri(k-4,k-3,k+1,k-4,k+1,k);
    }
    for(const sign of [-1,1]){
      const x=u+sign*r,X=x+sign*(entry ? .255 : .192);
      // Solid inner reveals keep the opening legible on a glancing view.
      face(x,X,low,3.09,d,chalk);
      b.quad(point(x,low,0),point(x,low,d),point(x,spring,d),point(x,spring,0),[0,0,-sign*f],uv,edge);
      b.quad(point(X,low,0),point(X,low,d),point(X,3.09,d),point(X,3.09,0),[0,0,sign*f],uv,chalk);
      if(entry){
        const mid=(x+X)/2,h=west?1.95:1.78;
        face(mid-.097,mid+.097,h-.205,h+.205,d+.024,dark);
        const lamp=(a,v)=>point(mid+a*.065,h+v*.132,d+.03);
        buf('compactHome',front,z).quad(lamp(-1,-1),lamp(1,-1),lamp(1,1),lamp(-1,1),
          N,[lampUV,lampUV,lampUV,lampUV],uvTint,id);
      }
    }
    b.quad(point(u-r-.26,3.09,0),point(u+r+.26,3.09,0),
      point(u+r+.26,3.09,d),point(u-r-.26,3.09,d),[0,1,0],uv,chalk);
  }
  opening(door,.86,west?2.64:2.14,west?0:.39,west ? .29 : .63,garageY-.2,true);
  opening(car,half,west?2.53:2.27,west?0:.23,west ? .19 : .41,garageY-.13,false);
  face(door-.77,door+.77,2.13,2.49,.018,lin('#3d5251'));
  face(door-.78,door+.78,2.10,2.15,.02,dark);
  if(index%(west?3:4)===1){
    const reach=west?.5:.8,l=door-1.21,r=door+1.21;
    const tile=lin('#b5765a');
    b.quad(point(l,3.42,0),point(l,3.075,reach),point(r,3.075,reach),point(r,3.42,0),
      [.46*f,.89,0],uv,tile);
    face(l,r,3.005,3.075,reach,lin('#8d4f36'));
  }
  return b;
}

// On inclined driveways a horizontal shadow can disappear into the paving.
// Subdivide only occupied bays. Interpolate on either side of the original
// diagonal so the surface under each tyre stays exactly where it was.
export function shadeDrive({buf,lin},[a,b,c,d],stone,car){
  const batch=buf('pave',car.x,car.z),rgb=lin(stone);
  const cs=Math.cos(car.s),sn=Math.sin(car.s);
  const n=6;
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const [x,y,z]=a.map((v,k)=>v+((b[k]-v)*Math.max(i-j,0)+
      (d[k]-v)*Math.max(j-i,0)+(c[k]-v)*Math.min(i,j))/n);
    const dx=x-car.x,dz=z-car.z;
    const cross=dx*cs-dz*sn,along=dx*sn+dz*cs;
    const light=1-.84*Math.exp(-((cross/1.03)**4+(along/2.17)**6));
    const k=batch.v(x,y,z,0,1,0,x*.62,(y+z)*.62,...rgb.map(t=>t*light));
    if(i&&j)batch.tri(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
}

// On the narrow street the side returns are just as visible as the
// front elevation. Break the stock continuous window strip into the
// two separate bays and project a curved railing over the east garages.
function laneside({box,buf,lin},s){
  const {front:f,width:w,z,base:y,index:i}=s;
  const {car,half,front,west}=hupanOpenings(s);
  const a=car-half-.172,b=car+half+.172;
  const skin=['#eceae1','#efefe7','#dfdfdb','#e5e3da'][i%4];
  const panel=(lo,hi,d,h,H,depth,c)=>box('plain',front+f*(d-depth/2),y+h,z+f*(lo+hi)/2,
    depth,H-h,hi-lo,c);
  const top=west?9.53:9.45;
  for(const [l,r] of [[-w/2+.018,a],[b,w/2-.018]]){
    if(r-l<1.7)panel(l,r,.177,3.12,top,.23,skin);
    else{
      panel(l,l+.53,.177,3.12,top,.23,skin);
      panel(r-.53,r,.177,3.12,top,.23,skin);
    }
  }
  if(!west)panel(-.184*w,-.088*w,.127,3.12,top,.18,skin);
  for(const h of [3.09,6.27,9.45]){
    panel(-w/2+.01,w/2-.01,.28,h,h+.176,.36,'#f7f3e9');
    if(west||h!==6.27)continue;
    const edge=buf('plain',front,z),rail=buf('rail',front,z);
    // Carry the curved upper balcony out over the straight portico.
    const p=(k,j,u=1)=>[front+f*u*(.79-.62*(k/3-1)**2),y+h+j,z+f*(a+(b-a)*k/6)];
    for(let k=0;k<6;k++){
      const n=[f,0,0],uv=[[0,0],[.8,0],[.8,1],[0,1]];
      edge.quad(p(k,0),p(k+1,0),p(k+1,.2),p(k,.2),n,uv,lin('#f2f1e9'));
      edge.quad(p(k,0),p(k+1,0),p(k+1,0,0),p(k,0,0),[0,-1,0],uv,lin('#c0b9ab'));
      rail.quad(p(k,.18),p(k+1,.18),p(k+1,1.14),p(k,1.14),n,uv,lin('#493e34'));
    }
  }
}
