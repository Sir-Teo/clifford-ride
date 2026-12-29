// The west ramp is part of the parking circulation. Stop the divider
// before the unmarked merge with 424 and keep both ends wide for turning.
import {aisleEdge} from './zhongfu-site.js';

export function westAisle(W){
  const asphalt=W.buf('kerb',-623,-653),paint=W.buf('white',-623,-653);
  const pt=(x,z,h=.103)=>[x,W.ground(x,z)+h,z];
  const strip=(a,b,l,r,L,R,h,col,mesh=paint)=>{
    const q=[pt(l,a,h),pt(L,b,h),pt(R,b,h),pt(r,a,h)];
    mesh.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.4,z*.4]),col);
  };
  const line=(x,z,w,d,col)=>strip(z,z+d,x,x+w,x,x+w,.121,col);
  const gold=[.79,.506,.168],red='#be3026',chalk='#e4dfd1',plum='#4b435a';
  for(const [a,b] of [[-719,-701],[-701,-605.1],[-605.1,-590]]){
    const n=Math.ceil((b-a)/3);
    for(let i=0;i<n;i++){
      const z=a+(b-a)*i/n,Z=a+(b-a)*(i+1)/n;
      const edge=u=>a===-605.1?-621.8:aisleEdge(u);
      strip(z,Z,-627.65,edge(z),-627.65,edge(Z),.103,[.295,.298,.304],asphalt);
    }
  }
  // Low parapet, weathered concrete cap and the shorter return along
  // the foot of the hall. Collision follows the same three-metre runs.
  for(const [x,start,n] of [[-627.53,-611,28],[-618.15,-619,18]]){
    for(let i=0;i<n;i++){
      const z=start-3*i,y=W.ground(x,z);
      W.box('plain',x,y-.092,z,.225,1.186,3.001,'#c2b79f');
      W.box('kerb',x,y+1.093,z,.264,.067,3.001,'#90867b');
    }
    W.solid(x,start-(n-1)*1.5,.264,3*n);
  }
  for(let j=0;j<29;j++)line(-622.97,-701+j*3,.112,1.62,gold);
  for(let j=0;j<4;j++)line(-627.33,-686.14+j*.826,9,.186,gold);
  for(let j=0;j<17;j++){
    const x=-622.91,z=-618-j*4,y=W.ground(x,z)+.112;
    W.solid(x,z,.41,1.3);
    W.box('plain',x,y,z,.41,.183,1.3,red);
    W.box('plain',x,y+.18,z,.197,.52,1.235,red);
    for(const s of [-1,1])W.box('white',x,y+.518,z+s*.426,.202,.094,.173,chalk);
  }
  for(let j=0;j<7;j++){
    const x=-622.91,z=-685.4-j*2.42,y=W.ground(x,z)+.116;
    W.solid(x,z,.385,.385);
    W.box('plain',x,y,z,.385,.106,.385,plum);
    for(let i=0;i<4;i++){
      const w=.27-i*.031;
      W.box('plain',x,y+.1+i*.169,z,w,.17,w,i%2?plum:chalk);
    }
  }
}
