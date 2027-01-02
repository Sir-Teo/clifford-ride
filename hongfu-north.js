// The arm of 绿怡东路 north of 鸿福路 in December 2022, from stop
// 0821548556P: one slab from kerb to kerb, parted by striped blocks on a
// double yellow line, with the bicycle park and its white railing in front
// of the corner restaurant. See docs/street-view-hongfu.md.
import {streetEdge,goldHedge} from './street-edge.js';
import {streetBarriers} from './street-barriers.js';
import {paint,strip,arrow,disc} from './street-marks.js';
import {portalLamp} from './hongfu-mall.js';
import {slab,cornerKerb} from './hongfu-plan.js';

const up=[0,1,0],level=.165,end=-697,row=231.7;
// Nose of the strip between the two ways: dry grass at both ends and brick
// where the stripes of the crossing run through it.
const east=[[231.9,-619.6],[232.5,-617],[232.55,-614.7],[232.4,-607.2],[231.65,-603.4]],
  west=[[231.1,-619.3],[230.85,-617],[230.85,-614.7],[230.9,-607.2],[231.25,-603.5]];
// The corner island, with its long side along the turning lane.
export const cornerIsland=[[242.1,-616.3],[243.3,-616.9],[244.5,-616],[253.1,-605.4],[252.6,-604.8],[244.7,-604.7],[243.7,-605.1],[243,-608],[242.3,-612]];
const grey=[.62,.6,.55],brick=[.47,.3,.25],dry=[.47,.4,.22];

function fan({buf,ground},plan,mat,h,f,tint){
  const B=buf(mat,...plan[0]),q=plan.map(([x,z])=>[x,ground(x,z)+h,z]);
  for(let i=1;i<q.length-1;i++){
    const o=B.nv;
    for(const p of [q[0],q[i],q[i+1]])B.v(...p,0,1,0,p[0]*f,p[2]*f,...tint);
    B.tri(o,o+1,o+2);
  }
}
// Rows of quads between two edges given from south to north.
function sheet({buf,ground},mat,a,b,h,f,tint,n=1){
  for(let i=1;i<a.length;i++)for(let j=0;j<n;j++){
    const at=(k,t)=>{const x=a[k][0]+(b[k][0]-a[k][0])*t,z=a[k][1]+(b[k][1]-a[k][1])*t;return [x,ground(x,z)+h,z]};
    const P=[at(i-1,j/n),at(i-1,(j+1)/n),at(i,(j+1)/n),at(i,j/n)];
    buf(mat,...a[i]).quad(...P,up,P.map(([x,,z])=>[x*f,z*f]),tint);
  }
}

export function hongfuNorth(env){
  const {box,cyl,ground,solid,sign,walls,ball,buf}=env,items=[],top=(x,z)=>ground(x,z)+level;
  const span=(x,a,b,n)=>Array.from({length:n+1},(_,i)=>[x,a+(b-a)*i/n]);
  sheet(env,'lane',span(229.4,-599.5,end,38),span(235.2,-599.5,end,38),level-.005,.21,slab,2);
  streetEdge(env,{line:[...west.toReversed(),...east,west.at(-1)],kerb:'band',walk:[]});
  for(const [a,b,mat,tint,f] of [[0,2,'lane',dry,.5],[2,3,'pave',brick,.45],[3,4,'lane',dry,.5]]){
    sheet(env,mat,west.slice(a,b+1).reverse(),east.slice(a,b+1).reverse(),level+.112,f,tint);
  }
  const gold=goldHedge(env);
  for(const [x,z,r] of [[231.65,-615.7,.72],[231.55,-618.2,.58]])ball(gold,x,top(x,z)+.5,z,r,[1,1,1],.86);
  // Striped post at the nose, cone at the other end.
  for(let k=0;k<5;k++)cyl('metal',231.45,top(231.5,-619.1)+.1+k*.21,-619.1,.05,.21,k===4?'#c9482c':k%2?'#26272a':'#d9a02c',8);
  solid(231.7,-617,1.2,4.4);solid(231.7,-607,1.2,5.6);

  // Double line with hatching that closes at the first blocks.
  const yellow=paint(env,[.56,.34,.06],'white'),white=paint(env,[.66,.66,.62]),worn=paint(env,[.42,.42,.4]);
  for(let z=-620;z>end;z-=6.2){
    const Z=Math.max(end,z-6.1),o=u=>.18+Math.max(0,1-(-620-u)/13)*.75;
    strip(yellow,row-.16,z,row-.16,Z,.14);strip(yellow,row+o(z),z,row+o(Z),Z,.14);
  }
  for(let i=0;i<5;i++)strip(yellow,row-.1,-621.5-i*1.7,row+.85-i*.13,-620.2-i*1.7,.13);
  // Lane lines and the arrows before the crossing.
  for(let z=-621;z>end+6;z-=6.4){strip(worn,238,z,238,z-2.4,.13);strip(worn,226.6,z,226.6,z-2.4,.13)}
  const turned=(x,z,k)=>arrow(p=>white(p.map(([u,v])=>[x+(v-z),z-(u-x)])),x,z,1,k);
  turned(234.9,-623.5,0);turned(239.8,-623,1);
  strip(white,226.9,-618.6,230.7,-618.6,.34);

  streetBarriers(env,[
    {type:'blocks',line:[[row,-620.4],[row,end+.5]],pitch:3.4,link:'bar'},
    {type:'rail',line:[[241.25,-694],[241.25,-623.6]]},
    {type:'rail',line:[[241.25,-623.4],[243.3,-621.9],[246.2,-622]]},
    {type:'cone',at:[[231.5,-602.5]]},
    {type:'blocks',at:[[243.9,-612.9],[240.9,-622.6]]}
  ]);
  // Parked bicycles and scooters behind the railing.
  for(let i=0;i<30;i++){
    const z=-624.6-i*1.02-Math.floor(i/10)*1.6;
    items.push({k:5,x:242.35+.1*Math.sin(i*5),z,s:Math.PI/2+.22*Math.sin(i*3),c:[[.05,.055,.065],[.035,.04,.045],[.3,.03,.03],[.06,.09,.16],[.42,.4,.36]][i*3%5]});
  }

  // Grey slabs from the kerb to the shops, with no lawn.
  sheet(env,'lane',span(244.2,-628,end,24),span(254.2,-628,end,24),level+.105,.3,grey,3);
  // Stone balls on the kerb in front of the restaurant.
  const balls=[...cornerKerb].slice(1,5);
  let run=0;
  for(let i=1;i<balls.length;i++){
    const [a,b]=balls[i-1],[c,d]=balls[i],L=Math.hypot(c-a,d-b);
    for(;run<L;run+=1.05){
      const x=a+(c-a)*run/L+.28,z=b+(d-b)*run/L-.4;
      if(x<257)ball('plain',x,top(x,z)+.36,z,.29,[.5,.5,.47],1);
    }
    run-=L;
  }
  walls.push([...balls[0],...balls[1]],[...balls[1],...balls[2]]);

  // Black parasols of the terrace, and the gilded ring on its round stage
  // that stood in front of it that winter, behind a low white rail.
  for(const [x,z] of [[258.6,-626],[261.4,-623.3],[264.2,-620.7]]){
    const y=top(x,z);
    cyl('metal',x,y,z,.03,2.75,'#33363a',6);cyl('metal',x,y+2.25,z,1.25,.5,'#1c1f22',8,.06);
  }
  {
    const x=256.6,z=-620.6,y=top(x,z),c=Math.cos(.75),s=Math.sin(.75);
    cyl('plain',x,y,z,2.3,.42,'#c3922c',20);cyl('plain',x,y+.42,z,2.1,.06,'#e0c987',20);
    for(let i=0;i<25;i++){
      const a=-.55+i*(Math.PI+1.1)/24,u=Math.cos(a),v=Math.sin(a),long=i%2?.85:.6;
      box('plain',x+c*u*(1.35+long/2),y+1.9+v*(1.35+long/2)-long/2,z+s*-u*(1.35+long/2),.13,long,.16,i%3?'#cf9a33':'#e3b75a',.75,0,a-Math.PI/2);
      box('plain',x+c*u*1.28,y+1.9+v*1.28-.17,z-s*u*1.28,.36,.34,.3,'#b9822a',.75,0,a);
    }
    for(const [u,h,w,k] of [[-1.5,1.7,.5,'#dfe6ea'],[1.45,1.3,.45,'#b0342c'],[.9,.8,.4,'#5c7c3a']])cyl('plain',x+c*u*1.05,y+.45,z-s*u*1.05+.5,w*.6,h,k,8,.05);
    solid(x,z,4,4);
    streetBarriers(env,[{type:'rail',line:[[253.2,-619.6],[255.6,-617.2],[258.6,-617.4]]}]);
  }

  // Corner island: brick, three gold beds, two posts and a striped block.
  const loop=[...cornerIsland,cornerIsland[0]];
  streetEdge(env,{line:loop,kerb:'plain',walk:[]});
  fan(env,cornerIsland.toReversed(),'pave',level+.112,.45,brick);
  const bed=(plan,h)=>{
    const P=plan.map(([x,z])=>[x,top(x,z)+.08,z]),m=plan.length,c=plan.reduce(([a,b],[x,z])=>[a+x/m,b+z/m],[0,0]),B=buf(gold,...c);
    for(let i=0;i<m;i++){
      const a=P[i],b=P[(i+1)%m],L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=[(b[2]-a[2])/L,.15,-(b[0]-a[0])/L],s=(n[0]*(a[0]-c[0])+n[2]*(a[2]-c[1]))<0?-1:1;
      const q=[a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]]],t=[[0,0],[L,0],[L,h],[0,h]];
      B.quad(...(s>0?[q[1],q[0],q[3],q[2]]:q),[n[0]*s,n[1],n[2]*s],t,[1,1,1]);
      const o=B.nv;
      for(const [x,y,z] of s>0?[[c[0],P[0][1]+h+.05,c[1]],b,a]:[[c[0],P[0][1]+h+.05,c[1]],a,b])B.v(x,y+(x===c[0]?0:h),z,0,1,0,x,z,1,1,1);
      B.tri(o,o+1,o+2);
      walls.push([a[0],a[2],b[0],b[2]]);
    }
  };
  bed([[242.5,-615.9],[242.55,-613.9],[244.6,-613.9],[244.8,-615.2],[243.4,-616.5]],.72);
  bed([[243,-610.6],[243.5,-607.6],[245.9,-607],[246.1,-609.6],[245,-611]],.72);
  bed([[247.4,-611.2],[250.8,-607],[249.6,-606.4],[246.9,-609.8]],.7);
  {
    const x=243.5,z=-615.2,y=top(x,z);
    box('metal',x,y,z,.1,4.3,.1,'#3a3034');box('metal',x+.5,y+4,z,1.15,.06,.06,'#3a3034');
    box('white',x+.55,y+3.1,z,1.05,.74,.05,'#3f8272');
    for(const s of [1,-1])sign('学院路',x+.55,y+3.47,z+s*.035,s>0?0:Math.PI,.98,.66,{bg:'#3f8272',fg:'#e9f3ee',glow:0,streetPlate:true});
    solid(x,z,.2,.2);
  }
  {
    const x=244.5,z=-609,y=top(x,z);
    box('white',x,y,z,.2,5.7,.2,'#dfe2dd');box('metal',x+.105,y,z,.03,5.7,.21,'#2f7d5b');box('metal',x,y,z-.105,.2,5.7,.03,'#2f7d5b');
    box('metal',x-.3,y+4,z,.3,1.05,.3,'#1d2322');cyl('metal',x-1,y,z+.35,.075,6.6,'#8d8f8c',8);
    solid(x,z,.3,.3);
  }
  // Round plates on one post beside the black lamp in front of the trees.
  portalLamp(env,245.9,-626,-1);
  cyl('metal',244.9,top(244.9,-626.2),-626.2,.035,3.3,'#a9aba6',6);
  for(const [h,c] of [[3.05,[.33,.25,.23]],[2.5,[.09,.14,.42]],[1.96,[.5,.05,.05]]])disc(env,244.9,top(244.9,-626.2)+h,-626.1,.26,c);

  // Clipped bushes in turn of colour along the western kerb.
  for(let i=0;i<24;i++){
    const x=222+.25*(i%2),z=-627-i*2.8,k=i%4;
    ball(k===1?'hedge':k===3?'hedge':gold,x,ground(x,z)+.62,z,.55+.1*(i%3===0),k===1?[.55,.75,.3]:k===3?[.35,.13,.12]:[1,1,1],.92);
  }
  for(const z of [-637,-656])for(const [h,w,d] of [[0,.09,3.4],[3.3,.5,.12],[2.5,.24,.3]])box('white',221.6+(w>.3?-.2:0),ground(221.6,z)+.2+h,z,w,d,.1,'#e4e5e0');
  return items;
}
