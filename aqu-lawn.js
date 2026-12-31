import {paveCourt} from './court-paving.js';
// 福祥二街, south of the short 1N row. The 2017 globe and bench give
// the near edge of the walk, the end house fixes the eastern return.
import {CylinderGeometry,PlaneGeometry,SphereGeometry} from './lib/three.module.min.js';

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

export const lawnBeds=[
  [649.3,-547.4,2,1.86,.9,'#608344'],
  [658.25,-548.1,2.96,2.28,.49,'#ff5177'],
  [664.73,-548.1,3.49,2.72,.56,'#bfdb54'],
];

export function aquLawn(W){
  const {ground,buf,box,solid,cyl,lin,put,at,canopyLamps}=W;
  const p=buf('pave',658,-548),t=lin('#d5c3a6');
  // Use the same terrain triangles as the walker across the lawn.
  for(const [a,b,l,r] of paving)
    paveCourt(W,[[a,l],[a,r],[b,r],[b,l]],.067,t,.56,p);
  for(const row of lawnBeds)bed(W,...row);

  const seat=ground(658,-544);
  box('plain',658,seat+.33,-544,1.98,.11,.57,'#ece8da');
  for(const x of [657.37,658.63])box('plain',x,seat-.07,-544,.25,.4,.38,'#bcb69f');
  solid(658,-544,1.98,.57);
  // Second Street, May 2017. Both labels lean with the moulded front.
  // The middle of each wheel cylinder is concealed inside the taper.
  const body=new CylinderGeometry(.4,.34,.86,4,1,true,Math.PI/4);
  const wheels=new CylinderGeometry(.09,.09,.596,6,1,false,Math.PI/2);
  for(const [x,c,band] of [[659.82,'#343940','#202329'],[660.45,'#20559e','#286653']]){
    const z=-537.72,y=ground(x,z)-.01;
    put('plain',body,at(x,y+.43,z),c);
    put('plain',wheels,at(x,ground(x,z-.15)+.09,z-.15,0,0,Math.PI/2),'#222326');
    box('plain',x,y+.86,z,.6,.09,.65,c);
    box('plain',x,y+.95,z,.3,.035,.32,c);
    const label=(h,w,d,t)=>put('plain',new PlaneGeometry(w,d),at(x,y+h,z+.245+.0493*h,0,-.0493),t);
    label(.55,.32,.18,'#e6e3d9');
    label(.665,.32,.05,band);
    label(.092,.175,.105,'#17191e');
  }
  solid(660.135,-537.72,1.23,.65);
  const x=662.66,z=-537.52,y=ground(x,z);
  put('plain',new CylinderGeometry(.049,.096,.68,6,1,true),at(x,y+.32,z),'#292725');
  put('plain',new CylinderGeometry(.042,.049,2.37,6,1,true),at(x,y+1.835,z),'#292725');
  cyl('plain',x,y+2.99,z,.068,.095,'#292725',10,.151);
  put('white',new SphereGeometry(.216,10,6),at(x,y+3.22,z),'#fff5df');
  canopyLamps.push({x,z,h:3.22});
  solid(x,z,.12,.12);
}
