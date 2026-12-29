// 福祥二街, south of the short 1N row. The 2017 globe and bench give
// the near edge of the walk, the end house fixes the eastern return.
import {SphereGeometry} from './lib/three.module.min.js';

const paving=[
  [634,674.54,-542.6,-541],
  [634,635.6,-553.6,-542.6],
  [635.6,644.8,-553.6,-552],
  [644.8,654.2,-552,-542.6],
  [654.2,669.8,-553.6,-552],
  [644.8,654.2,-553.6,-552],
  [669.8,671.4,-552,-542.6],
  [669.8,674.54,-553.6,-552],
  // The 1N and 1S passages line up at both numbered streets.
  [674.54,676.14,-572.85,-536.86]
];
export function lawnLift(x,z){
  if(x<634||x>676.14||z< -572.85||z> -536.86)return 0;
  return paving.some(([a,b,l,r])=>x>=a&&x<=b&&z>=l&&z<=r)?.067:0;
}

export function lawnVerge(items){
  // Keep the existing shade tree in the paved square, away from the back walk.
  const tree=items.find(t=>t.k===0&&t.x===648&&t.z===-552.1);
  if(tree){tree.x=649.3;tree.z=-547.4}
  for(const x of [653,659,664])items.push({x,z:-554.86,k:1,s:.78,azimuth:x,stretch:1.06,c:[.93,1.01,.84]});
}

// Broad clipped ovals with a short bevel and a continuous texture across the top.
function bed({ground,buf,lin,walls},x,z,w,d,h,c){
  const b=buf('hedge',x,z),t=lin(c),up=[0,1,0];
  const rim=(i,r,y)=>{
    const a=i*Math.PI/7,X=x+(w-r)*Math.cos(a),Z=z+(d-r)*Math.sin(a);
    return [X,ground(X,Z)+y,Z];
  };
  const quad=(p,n,shade)=>b.quad(...p,n,p.map(([u,y,v])=>[(u-x)*.65,(v-z+y-h)*.65]),t,undefined,shade);
  for(let i=0;i<14;i++){
    const j=i+1,a=(i+.5)*Math.PI/7,s=Math.sin(a),q=Math.cos(a);
    const A=rim(i,0,-.08),B=rim(j,0,-.08),C=rim(j,0,h-.1),D=rim(i,0,h-.1);
    const E=rim(i,.12,h),F=rim(j,.12,h);
    quad([A,D,C,B],[q,0,s],[.37,.84,.84,.37]);
    quad([D,E,F,C],[.6*q,.8,.6*s],[.84,1,1,.84]);
    if(i%2===0)quad([E,[x,ground(x,z)+h,z],rim(i+2,.12,h),F],up);
    walls.push([A[0],A[2],B[0],B[2]]);
  }
}

export function aquLawn(W){
  const {ground,buf,box,solid,cyl,lin,put,at,canopyLamps}=W;
  const p=buf('pave',658,-548),t=lin('#d5c3a6');
  for(const [a,b,l,r] of paving){
    const n=Math.ceil((b-a)/2),m=Math.ceil((r-l)/2);
    const point=(i,j)=>{
      const x=a+(b-a)*i/n,z=l+(r-l)*j/m;
      return [x,ground(x,z)+.067,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const q=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      p.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.56,z*.56]),t);
    }
  }
  bed(W,649.3,-547.4,2,1.86,.9,'#608344');
  bed(W,658.25,-548.1,2.96,2.28,.49,'#ff5177');
  bed(W,664.73,-548.1,3.49,2.72,.56,'#bfdb54');

  const seat=ground(658,-544);
  box('plain',658,seat+.33,-544,1.98,.11,.57,'#ece8da');
  for(const x of [657.37,658.63])box('plain',x,seat-.07,-544,.25,.4,.38,'#bcb69f');
  solid(658,-544,1.98,.57);
  for(const [x,c] of [[659.82,'#3c4145'],[660.45,'#2670bd']]){
    const y=ground(x,-537.72);
    box('plain',x,y,-537.72,.54,.86,.59,c);
    box('plain',x,y+.86,-537.72,.6,.09,.65,c);
    box('plain',x,y+.95,-537.48,.25,.035,.09,c);
  }
  solid(660.13,-537.72,1.23,.65);
  const x=662.66,z=-537.52,y=ground(x,z);
  cyl('plain',x,y-.04,z,.055,3.07,'#292725',6,.042);
  cyl('plain',x,y+2.99,z,.068,.095,'#292725',10,.151);
  put('white',new SphereGeometry(.216,10,6),at(x,y+3.22,z),'#fff5df');
  canopyLamps.push({x,z,h:3.22});
  solid(x,z,.12,.12);
}
