// The checked plaza already reaches the teaching wing porch. Continue
// from its south edge, then bend around the corner of Upper Elementary
// into the gap between the classroom windows and the pool palms.
import {dormStone} from './dorm-walk.js';

const west=z=>335.05+2.15*Math.max(0,Math.min(1,(z+280)/10));
const east=z=>west(z)+3.2;
const deckTurn=z=>z>=-268.5&&z<=-265.8;
const lift=z=>.045+.012*Math.min(1,(z+289.5)/2);

export function middleGalleryLift(x,z){
  if(z< -289.5||z> -190||x<west(z))return 0;
  if(x<=east(z))return lift(z);
  if(deckTurn(z)&&x<=341.5)return .057+.022*(x-340.4)/1.1;
  return 0;
}

function paving(W){
  const m=dormStone(W),tone=W.lin('#eee6dc');
  function strip(a,b,L,R,h){
    const point=(x,z)=>[x,W.ground(x,z)+h(x,z),z];
    const p=[point(L(a),a),point(L(b),b),point(R(b),b),point(R(a),a)];
    W.buf(m,L(a),a).quad(...p,[0,1,0],p.map(([x,,z])=>[x/1.92,z/1.92]),tone,
      undefined,[.72,.72,.94,.94]);
  }
  const edges=[-289.5,-287.5,-280,-270,-268.5,-265.8,-190];
  for(let j=1;j<edges.length;j++){
    const a=edges[j-1],b=edges[j],n=Math.ceil((b-a)/2.5);
    for(let i=0;i<n;i++)strip(a+i*(b-a)/n,a+(i+1)*(b-a)/n,west,east,(_,z)=>lift(z));
  }
  // Cross to the north deck between the first palm and the wall end.
  strip(-268.5,-265.8,east,()=>341.5,middleGalleryLift);
}

// The foot hides the lower cap and the beam hides the upper one.
// Share each pair of vertices across adjacent faces of the shaft.
export function galleryColumn(W,x,z,foot,head){
  const B=W.buf('plain',x,z),c=W.lin('#eeeae0');
  for(let i=0;i<=8;i++){
    const t=i*Math.PI/4,u=Math.sin(t),v=Math.cos(t),k=B.nv;
    for(const y of [foot+.09,head])B.v(x+.18*u,y,z+.18*v,u,0,v,i/8,y-foot,...c);
    if(i)B.tri(k-2,k,k-1,k,k+1,k-1);
  }
  W.cyl('plain',x,foot-.025,z,.196,.16,'#c7c3b8',8);
  W.solid(x,z,.392,.392);
}

export function fieldGalleryMiddle(W){
  paving(W);
  const uv=[[0,0],[0,1],[1,1],[1,0]],white=W.lin('#f2f0e9'),roof=W.lin('#cbc9bd');
  const shade=W.lin('#e2ded2'),ivory='#eeeae0';
  // The flat gable and paired posts from makeTeachingWing supply the
  // middle 16.45 metres of the climb. Both roofs meet its soffit.
  const porch=W.ground(335.87,-307.75)+.046+3.44;
  const profile=z=>{
    const y=z<=-315.975?33.7+(porch-33.7)*(z+327)/11.025:
      z< -289.5?porch+(W.ground(336.65,-289.5)+3.5-porch)*(z+299.525)/10.025:
      z===-190?W.ground(337.25,-188.35)+3.5:
      W.ground(west(z)+1.6,z)+3.5;
    const l=z<=-315.975?335.05+(z+327)*.62/11.025:
      z< -289.5?335.05+(-289.5-z)*.62/10.025:west(z);
    const r=z===-327?338.45:z<=-280?338.5:east(z);
    const top=y+(z===-190?.31:.34);
    return [[l,y,z],[l,top,z],[r,top,z],[r,y,z]];
  };
  function run(stations){
    for(let i=1;i<stations.length;i++){
      const z=stations[i],a=profile(stations[i-1]),b=profile(z);
      const B=W.buf('plain',a[0][0],z);
      for(let j=0;j<4;j++){
        const k=(j+1)%4,axis=j%2,sign=j===0||j===3?-1:1;
        const slope=(b[j][axis]-a[j][axis])/(z-stations[i-1]),n=sign/Math.hypot(1,slope);
        const normal=axis?[0,n,-n*slope]:[n,0,-n*slope];
        B.quad(a[j],a[k],b[k],b[j],normal,uv,j===1?roof:j===3?shade:white);
      }
      if(z===-315.975||z===-190)continue;
      const [[l,y],,,[r]]=b;
      W.box('white',(l+r)/2,y-.164,z,r-l,.178,.29,ivory);
      // The teaching block carries the east edge up to its last bay.
      // Beyond the corner there are freestanding posts on both sides.
      for(const x of z<=-280?[l+.245]:[l+.245,r-.245]){
        const foot=W.ground(x,z)+(z< -289.5?.045:lift(z));
        galleryColumn(W,x,z,foot,y-.11);
      }
    }
  }
  run([-327,-321.5,-315.975]);
  run([-299.525,-294.5,-289.5,-285,-280,-275,-270,
    ...Array.from({length:15},(_,i)=>-265+5*i),-190]);
}
