// A flared gravel path and five shallow risers lead up to a chained
// garden court. Exact extents beyond the trees remain uncertain.
import {linkPoint,heading,pads,stair,foot,top,deck,pathWidth,stairY,stepCars,lawnStone,stoneRise} from './shan-steps-plan.js';
import {makeTipper,truckD,truckT,axles} from './shan-tipper.js';

const stone='#a09b8c',border='#8d928f',sand='#ccac81',iron='#48463d';
function build(e){
  const {ground,box,buf,lin,walls}=e;
  const h=(d,t)=>ground(...linkPoint(d,t));
  const xyz=(d,t,y)=>{const [x,z]=linkPoint(d,t);return [x,y,z]};
  const part=(d,t,y,w,l,H,c,m='plain')=>box(m,...xyz(d,t,y),w,H,l,c,heading);
  const wall=(a,b,c,d)=>walls.push([...linkPoint(a,b),...linkPoint(c,d)]);
  function slab(p,c,mat='pave',shade){
    // x and z form a right-handed local frame on the ground. Wind
    // upwards in world space even when paving the opposite verge.
    const [a,b,,d]=p;
    const [u,v,w]=b.map((x,i)=>x-a[i]),[l,m,n]=d.map((x,i)=>x-a[i]);
    const N=[v*n-w*m,w*l-u*n,u*m-v*l],len=Math.hypot(...N);
    if(N[1]<0){p.reverse();shade?.reverse()}
    buf(mat,a[0],a[2]).quad(...p,N.map(v=>v*(N[1]<0?-1:1)/len),
      p.map(([x,,z])=>[x*.43,z*.43]),lin(c),undefined,shade);
  }
  return {...e,h,xyz,part,wall,slab};
}

function pad({xyz,slab,box,h},a,b,s){
  // The truck is parked here permanently. Bake its contact shadows into
  // the sloped pad even when the low-detail shadow map omits the cab.
  function shadow(d,t){
    const x=d-truckD,z=Math.abs(t-truckT);
    const outer=Math.max(0,Math.min(1,(3.14-Math.abs(x))*1.8,(1.34-z)*1.9));
    const gap=Math.min(...axles.map(axle=>Math.hypot(x-axle,z-.83)));
    return (1-.7*outer)*(.19+.81*Math.min(1,gap/.45));
  }
  const steps=Math.ceil((b-a)/1.26);
  for(let i=0;i<steps;i++){
    const d=a+(b-a)*i/steps,D=a+(b-a)*(i+1)/steps;
    const pt=(u,v)=>xyz(u,v*s,h(u,v*s)+.142);
    const cross=s<0?[2.735,4.28,5.83]:[2.735,3.14,3.45,4.28,5.12,5.43,5.83];
    const ends=[d,D];
    if(s>0){
      for(const v of [truckD-2.91,truckD-2.46,...axles.flatMap(x=>[x+truckD-.31,x+truckD,x+truckD+.31]),truckD+2.64,truckD+3.09])
        if(v>d+.003&&v<D-.003)ends.push(v);
      ends.sort((a,b)=>a-b);
    }
    for(let j=1;j<cross.length;j++)for(let k=1;k<ends.length;k++){
      const [l,r]=cross.slice(j-1,j+1),[x,y]=ends.slice(k-1,k+1);
      const shade=s>0?[shadow(x,l),shadow(y,l),shadow(y,r),shadow(x,r)]:undefined;
      slab([pt(x,l),pt(y,l),pt(y,r),pt(x,r)],'#a9a59f','lane',shade);
    }
    const H=h(d,s*5.89),Y=h(D,s*5.89);
    box('plain',...xyz((d+D)/2,s*5.89,(H+Y)/2-.12),
      Math.hypot(D-d,Y-H)+.008,.36,.16,stone,heading,0,Math.atan2(Y-H,D-d));
  }
}

function stairway({xyz,h,slab,part,ground}){
  for(let j=0;j<8;j++){
    const a=2.75+2.86*j/8,b=2.75+2.86*(j+1)/8;
    function row(t){
      const w=pathWidth(t);
      return [-w,.147-w,w-.147,w].map(k=>xyz(stair+k,-t,stairY(stair+k,t,ground)));
    }
    const p=row(a),q=row(b);
    for(let i=0;i<3;i++)
      slab([p[i],q[i],q[i+1],p[i+1]],i===1&&j?'#caba9c':border,'lane');
  }
  const step=(d,t,y,w,l,c)=>{
    const low=Math.min(y-.21,h(d,-t)-.31);
    part(d,-t,low,w,l,y-low-.047,stone);
    part(d,-t,y-.047,w+.012,l+.006,.047,c);
  };
  for(let j=0;j<5;j++){
    const t=5.61+.332*j,y=foot+(top-foot)*(j+1)/5;
    step(stair,t+.166,y,1.896,.332,'#b5b4a8');
    part(stair,-t+.013,y-.047,1.91,.042,.046,'#d0cabe');
  }
  step(stair,9.085,top,1.896,3.63,sand);
  // Pale gravel and moss partially hide the edge of the raised court.
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const t=7.56+j*.245,d=stair+side*1.028;
    part(d,-t,h(d,-t)-.08,.167,.25,.31,'#979273');
  }
  for(const sign of [-1,1])part(stair+.879*sign,-9.085,top-.073,.14,3.63,.079,border);
}

function bollard({buf,lin,xyz},d){
  const [x,,z]=xyz(d,-11.16,top),B=buf('white',x,z);
  const profile=[[.157,0],[.157,.081],[.119,.116],[.119,.542],[.109,.59],[.079,.63],[.002,.649]];
  const point=(j,[r,y])=>[x+Math.cos(j*Math.PI/5)*r,top+y,z+Math.sin(j*Math.PI/5)*r];
  for(let i=1;i<profile.length;i++)for(let j=0;j<10;j++){
    const p=profile[i-1],q=profile[i],t=(j+.5)*Math.PI/5;
    const a=Math.atan2(p[0]-q[0],q[1]-p[1]),c=Math.cos(a);
    B.quad(point(j,p),point(j,q),point(j+1,q),point(j+1,p),
      [Math.cos(t)*c,Math.sin(a),Math.sin(t)*c],[[0,0],[0,1],[1,1],[1,0]],lin('#aba696'));
  }
}
function court(e){
  const {part,wall,box,xyz,slab}=e;
  const [a,b,l,r]=deck,mid=(a+b)/2;
  part(mid,-(l+r)/2,21.3,b-a,r-l,top-21.34,'#98897a');
  const p=(u,t)=>xyz(u,-t,top);
  slab([p(a,l),p(b,l),p(b,r),p(a,r)],'#c9a47d','shanWeave');
  for(const d of [a,b]){
    part(d,-(l+r)/2,top-.09,.173,r-l+.2,.144,'#c7b99f');
    wall(d,-l,d,-r);
  }
  for(const t of [l,r]){
    const spans=t===l?[[a,stair-1.24],[stair+1.24,b]]:[[a,b]];
    for(const [u,v] of spans){
      part((u+v)/2,-t,top-.08,v-u,.18,.135,'#c7b99f');
      wall(u,-t,v,-t);
    }
  }
  // Short round-topped granite chain posts, split around the stair.
  for(const [from,to] of [[a+.28,stair-1.24],[stair+1.24,b-.26]]){
    for(let j=0;j<=2;j++){
      const d=from+(to-from)*j/2;
      bollard(e,d);
      if(!j)continue;
      const width=(to-from)/2;
      const drop=t=>.47-.18*4*t*(1-t);
      for(let k=0;k<8;k++){
        const x=d-width+(k+.5)*width/8,q=drop(k/8),Q=drop((k+1)/8);
        box('metal',...xyz(x,-11.16,top+(q+Q)/2-.014),Math.hypot(width/8,Q-q)+.006,
          .028,.025,iron,heading,0,Math.atan2(Q-q,width/8));
      }
    }
  }
  // Back edge rises by two stone courses behind the open forecourt.
  for(let j=0;j<2;j++)
    part(mid,-r+.56-.37*j,top+.162*j,b-a-.64,1.18-.62*j,.164,'#a68f74');
  wall(a+.3,-r+1.12,b-.3,-r+1.12);
}

function plant(){
  const items=stepCars();
  function add(d,t,k,s,i,c){
    const [x,z]=linkPoint(d,t);
    items.push({x,z,k,s,stretch:1.08,azimuth:i*2.399,c});
  }
  for(const [i,[d,t]] of [[13.74,-6.7],[20.39,-9.28],[23.43,-14.73],[10.71,-16.21],
    [26.22,-7.6],[28.33,7.2],[17.19,7.94],[12.27,7.53]].entries())
    add(d,t,0,.92+.056*(i%4),i,[.88,1.12,.82]);
  for(let j=0;j<9;j++)add(15.92+.37*Math.min(1,j/3),-3.65-j*.813,2,.76+.03*(j%3),j,[.78,1.21,.76]);
  for(let j=0;j<14;j++)add(10.94,-8.04-j*.746,2,.83+.069*(j%3),j,[.92,1.17,.65]);
  for(let j=0;j<11;j++)add(23.44,-10.02-j*.781,2,1.04+.08*(j%3),j,[.93,1.12,.63]);
  return items;
}
function lawnCrossing({slab,ground}){
  // Pale borders and dark centres share their edges on the sloping lawn.
  for(let i=0;i<16;i++){
    const ring=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([d,t])=>{
      const [x,z]=lawnStone(.6*i+d,t);
      return [x,ground(x,z)+stoneRise,z];
    });
    const edge=ring(.21,.53),core=ring(.126,.444);
    slab(core.slice(),i%3?'#5d5955':'#686462','plain');
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      slab([edge[j],edge[k],core[k],core[j]],'#cfc9ba','plain');
    }
  }
}
export function makeShanSteps(env){
  const e=build(env);
  lawnCrossing(e);
  for(const args of pads)pad(e,...args);
  stairway(e);court(e);
  makeTipper(e);
  return plant();
}
