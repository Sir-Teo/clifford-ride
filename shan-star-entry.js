// The five steel posts and tapered concrete mouth north of the star.
// Coordinates are in the residential interior. See docs/shan-climb.md.
import {CylinderGeometry,IcosahedronGeometry} from './lib/three.module.min.js';

export const barrier=[-2.89,-1.91,-.89,.89,2.01];
const width=z=>2.58+.188*(z-105.81);
const end=111;
export function entryLift(x,z){
  if(z<105.81||z>end||Math.abs(x+1313)>width(z))return 0;
  return .158;
}

function paving({quad,at}){
  const point=(i,t,h=.158)=>{
    const z=105.81+(end-105.81)*i/10;
    return at(-1313+t*width(z),z,h);
  };
  for(let i=0;i<10;i++){
    for(let j=-4;j<4;j++){
      const a=j/4,b=(j+1)/4;
      quad('lane',[point(i,a),point(i+1,a),point(i+1,b),point(i,b)],
        j<0?'#e4ded2':'#e2dccf');
    }
    for(const s of [-1,1]){
      const a=point(i,s),b=point(i+1,s);
      quad('plain',[a,b,point(i+1,s,-.08),point(i,s,-.08)],'#968a7a',[s,0,-.188]);
    }
  }
  // A single pale end mark and the concrete joint end at the posts.
  for(let i=0;i<5;i++){
    const a=-1315.72+i*.366,b=a+.366;
    quad('plain',[at(a,107.02,.176),at(a,107.12,.176),at(b,107.12,.176),at(b,107.02,.176)],'#e3dfc5');
  }
  for(let i=0;i<6;i++){
    const z=105.81+i*.48;
    quad('plain',[at(-1313.011,z,.171),at(-1313.011,z+.48,.171),at(-1312.99,z+.48,.171),
      at(-1312.99,z,.171)],'#736b61');
  }
}

export function starEntry(k){
  const {box,mesh,ground,walls}=k;
  paving(k);
  const block=(x,z,d)=>walls.push([x-d,z,x+d,z]);
  const cylinder=(x,z,y,r,h,c,lean=0)=>{
    const tube=new CylinderGeometry(r,r,h,10);
    if(lean)tube.rotateZ(lean);
    mesh(tube,x-Math.sin(lean)*h/2,y+h/2,z,c);
  };
  for(const [i,u] of barrier.entries()){
    const x=-1313+u,z=108.53+.046*u,y=ground(x,z)+.158;
    const lean=[-.026,.052,-.078,-.051,.018][i];
    box('metal',x,y-.049,z,.142,.079,.153,'#5d5751',.13*i);
    cylinder(x,z,y+.019,.043,.915,'#aaa99e',lean);
    const cap=x-.915*Math.sin(lean);
    cylinder(cap,z,y+.919,.048,.031,'#d8d7d0');
    cylinder(cap,z,y+.941,.031,.01,'#65615c');
    block(x,z,.042);
  }
  // Rough stone by the easternmost bollard and the two larger stones
  // outside the concrete edge below the slender lamp.
  for(const [x,z,r,h] of [[-1310.64,108.58,.145,.158],[-1309.34,108.41,.26,0],[-1309.47,108.74,.174,0]]){
    mesh(new IcosahedronGeometry(r,0).scale(1.14,.84,1).rotateY(x),
      x,ground(x,z)+h+r*.47,z,'#9c907b');
    block(x,z,r*.63);
  }
  const x=-1309.32,z=109.41,y=ground(x,z);
  cylinder(x,z,y-.14,.093,5.91,'#898983');
  cylinder(x,z,y-.11,.149,1.03,'#63635e');
  box('metal',x-.38,y+5.65,z,.891,.085,.097,'#928e84');
  box('metal',x-.842,y+5.588,z,.541,.124,.252,'#777973');
  box('white',x-.872,y+5.564,z,.419,.031,.185,'#e4ddd0');
  block(x,z,.112);
}
