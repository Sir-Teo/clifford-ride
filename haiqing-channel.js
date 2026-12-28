// The photographed end of the channel is dry, with pale ochre fill,
// low block posts, chain and a continuous raised coping on both sides.
import {channel,pavilion,westReturn,crossing,crossingLift} from './haiqing-channel-plan.js';
const pebble='#d9b280',caramel='#9b7049',buff='#c5ae8d',light='#e6dbc9',iron='#36352e';
const tau=Math.PI*2;
const [px,pz]=pavilion;

// Include the bottom step and the intermediate ring in ride support.
export function porticoHeight(x,z,ground){
  const lift=crossingLift(x,z);
  if(lift)return ground(x,z)+lift;
  if(Math.abs(x-px)>3.53||Math.abs(z-pz)>3.53)return;
  const r=Math.hypot(x-px,z-pz);
  if(r<=3.53)return ground(px,pz)+(r<3.04?.511:r<3.29?.381:.251);
}

function rotunda({ground,cyl,buf,lin,walls}){
  const g=ground(px,pz),y=g+.511;
  const circle=(r,b,h,c,m='plain')=>cyl(m,px,b,pz,r,h,c,48);
  circle(3.53,g-.31,.561,buff,'pave');
  circle(3.29,g+.243,.138,'#c3aa8c','pave');
  circle(3.04,g+.37,.141,'#d0b89d','pave');
  circle(1.32,y,.33,buff);
  circle(1.39,y+.33,.112,light);
  circle(1.18,y+.442,.026,'#574732');
  const point=(a,r)=>[px+Math.cos(a)*r,pz+Math.sin(a)*r];
  for(let j=0;j<16;j++){
    walls.push([...point(j*tau/16,1.36),...point((j+1)*tau/16,1.36)]);
    if(j%2)continue;
    const [x,z]=point((j+1)*tau/16,2.654);
    walls.push([x-.095,z,x+.095,z]);
    for(const [b,h,r,R,c] of [[0,.119,.256,.256,buff],[.115,.087,.241,.199,light],
      [.196,2.435,.187,.158,'#e5ddcc'],[2.63,.061,.18,.18,buff],
      [2.69,.137,.185,.246,light],[2.819,.072,.25,.25,'#d0bea6']])
      cyl('plain',x,y+b,z,r,h,c,14,R);
  }
  // A narrow ring supported by the columns, with open sky over the tree.
  const batch=buf('plain',px,pz);
  for(const [r,R,h,H,c] of [[2.37,2.92,3.14,3.14,light],[2.92,2.92,3.14,2.88,light],
    [2.92,2.37,2.88,2.88,buff],[2.37,2.37,2.88,3.14,light]]){
    for(let i=0;i<48;i++){
      const a=i*tau/48,b=(i+1)*tau/48,m=(a+b)*.5;
      const p=(t,d,u)=>[px+d*Math.cos(t),y+u,pz+d*Math.sin(t)];
      const s=Math.sign(h-H);
      batch.quad(p(a,r,h),p(b,r,h),p(b,R,H),p(a,R,H),
        [s*Math.cos(m),Math.sign(R-r),s*Math.sin(m)],[[0,0],[1,0],[1,1],[0,1]],lin(c));
    }
  }
}

function chain({cyl,ground,V,beam,walls},p){
  const span=(x,z,h)=>V(x,ground(x,z)+h,z);
  for(const [j,[x,z]] of p.entries()){
    const g=ground(x,z);
    cyl('pave',x,g-.034,z,.214,.571,buff,10);
    cyl('plain',x,g+.525,z,.219,.071,light,10,.173);
    cyl('plain',x,g+.596,z,.103,.084,buff,10,.032);
    if(!j)continue;
    const [u,v]=p[j-1];
    let prev=span(u,v,.447);
    for(let i=1;i<=6;i++){
      const t=i/6,next=span(u+(x-u)*t,v+(z-v)*t,.447-.48*t*(1-t));
      beam('metal',prev,next,.017,.017,iron);
      prev=next;
    }
    walls.push([u,v,x,z]);
  }
}

function edge(env,strip){
  const left=strip===westReturn;
  const point=(x,z)=>left?[-z,x]:[x,z];
  const {buf,ground,lin,walls}=env;
  // North and south bank elevations follow the local fall. The edge
  // and gravel use the same subdivisions, including at the two caps.
  const q=(p,h)=>[p[0],ground(...p)+h,p[1]];
  function face(a,b,c,d,tone){
    const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
    const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];
    const l=Math.hypot(...n),scale=tone===pebble?2.94:.55;
    const uv=[a,b,c,d].map(([x,y,z])=>[x*scale,(z+y)*scale]);
    buf('pave',a[0],a[2]).quad(a,b,c,d,n.map(v=>v/l),uv,lin(tone));
  }
  const rows=[];
  for(let j=1;j<strip.length;j++){
    const a=strip[j-1],b=strip[j],n=Math.ceil(b[0]-a[0]);
    for(let i=0;i<n;i++)rows.push(a.map((v,k)=>v+(b[k]-v)*i/n));
  }
  rows.push(strip.at(-1));
  const slices=rows.map(([x,z,Z])=>Array.from({length:5},(_,i)=>q(point(x,z+(Z-z)*i/4),.075)));
  for(let j=1;j<slices.length;j++){
    const a=slices[j-1],b=slices[j];
    for(let i=1;i<5;i++)face(a[i-1],a[i],b[i],b[i-1],pebble);
  }
  const sides=rows.map(([x,z])=>point(x,z)).concat(rows.map(([x,,z])=>point(x,z)).reverse());
  const outer=sides.map(([x,z],i)=>{
    const [X,Z]=sides[(i+sides.length-1)%sides.length],[u,v]=sides[(i+1)%sides.length];
    const t=.187/Math.hypot(u-X,v-Z);
    return [x+(v-Z)*t,z+(X-u)*t];
  });
  for(let i=0;i<sides.length;i++){
    const j=(i+1)%sides.length,a=sides[i],b=sides[j],c=outer[j],d=outer[i];
    face(q(a,.239),q(b,.239),q(c,.239),q(d,.239),light);
    face(q(a,.024),q(b,.024),q(b,.239),q(a,.239),caramel);
    face(q(d,.239),q(c,.239),q(c,-.081),q(d,-.081),buff);
  }
  for(const col of [1,2])for(let i=1;i<strip.length;i++){
    const a=strip[i-1],b=strip[i];
    if(left&&a[0]<235&&b[0]>231)continue;
    walls.push([...point(a[0],a[col]),...point(b[0],b[col])]);
  }
  if(left){
    chain(env,strip.slice(4,13).map(([z,,x])=>[-x-.11,z]));
    return;
  }
  const pegs=[[-612.74,265.72],[-612.14,266.69],[-610.13,267.02]];
  chain(env,pegs);
  chain(env,channel.slice(4,18).map(([x,z])=>[x,z-.121]));
}

export function streetlamp({ground,beam,V,cyl,walls,canopyLamps},x,z){
  const g=ground(x,z),p=(d,y)=>V(x,g+y,z+d);
  cyl('metal',x,g-.1,z,.104,.59,iron,10,.075);
  cyl('metal',x,g+.488,z,.067,1.81,iron,9,.049);
  cyl('metal',x,g+2.116,z,.086,.139,iron,9);
  for(const k of [-1,0,1]){
    const a=z+.418*k,h=2.324-.172*Math.abs(k);
    if(k){
      beam('metal',p(0,1.816),p(.418*k,h-.071),.036,.039,iron);
      beam('metal',p(.418*k,h-.073),p(.418*k,h),.036,.039,iron);
    }
    cyl('metal',x,g+h,a,.06,.095,iron,6,.105);
    canopyLamps?.push({x,z:a,h:h+.225});
    cyl('white',x,g+h+.087,a,.087,.269,'#c4b9a9',6,.148);
    cyl('metal',x,g+h+.353,a,.192,.14,iron,6,.028);
    cyl('metal',x,g+h+.478,a,.029,.069,iron,6,.016);
    for(let i=0;i<6;i++){
      const u=Math.sin(i*tau/6),v=Math.cos(i*tau/6),t=(r,H)=>V(x+r*u,g+h+H,a+r*v);
      beam('metal',t(.095,.08),t(.153,.356),.014,.014,iron);
    }
  }
  walls.push([x-.045,z,x+.045,z]);
}

function seat({box,ground,walls},x,z){
  const h=ground(x,z)+.455;
  for(const t of [-.59,.59]){
    const y=ground(x+t,z)-.07;
    box('plain',x+t,y,z,.21,h-y,.465,buff);
  }
  box('pave',x,h,z,1.88,.116,.506,light);
  box('plain',x,h+.093,z-.179,1.82,.285,.103,buff);
  walls.push([x-.94,z,x+.94,z]);
}

// A shallow hump across the short return, with both landings
// connected to the path on 464. Use the same curve for the tyres.
function bridge({ground,buf,lin,walls,beam,V}){
  const [x,z]=crossing,deck=buf('pave',x,z);
  function node(u,v){
    const a=x+u,b=z+v;
    return [a,ground(a,b)+crossingLift(a,b),b];
  }
  const slab=(a,b,c,d)=>{
    const top=[a,b,c,d],uv=top.map(([x,,z])=>[x*.86,z*.86]);
    deck.quad(...top,[0,1,0],uv,lin('#c6b499'));
    for(const [i,j] of [[0,1],[2,3]]){
      const foot=([a,h,b])=>[a,Math.min(h-.13,ground(a,b)-.082),b];
      const p=top[i],t=top[j],l=Math.hypot(t[0]-p[0],t[2]-p[2]);
      deck.quad(foot(p),foot(t),t,p,[(p[2]-t[2])/l,0,(t[0]-p[0])/l],uv,lin('#968778'));
    }
  };
  const posts=side=>{
    const p=[];
    for(let j=0;j<=26;j++){
      const u=8.54*(j/26-.5),[a,h,b]=node(u,side*1.09);
      p.push(V(a,h+.099,b));
      if(j&&Math.abs(u-.164)<3.2)beam('plain',p[j-1],p[j],.14,.192,'#aba08d');
    }
    walls.push([x-3.13,z+side*1.09,x+3.13,z+side*1.09]);
    // Turn the paving at the two landings without overlapping the deck.
    for(const [l,r] of [[-4.48,-2.81],[-2.81,-1.16]])
      slab(node(4.271*side-1.05,l),node(4.271*side-1.05,r),node(4.271*side+1.05,r),node(4.271*side+1.05,l));
    const u=4.27*side,t=5.32*side;
    const a=Math.min(u,t),b=Math.max(u,t);
    slab(node(a,-1.16),node(a,1.16),node(b,1.16),node(b,-1.16));
  };
  posts(-1);posts(1);
  for(let j=0;j<26;j++){
    const a=8.54*(j/26-.5),b=8.54*((j+1)/26-.5);
    const p=[node(a,-1.16),node(a,1.16),node(b,1.16),node(b,-1.16)];
    deck.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.86,z*.86]),lin(j%2?'#c6b499':'#bfb095'));
    for(const side of [-1,1]){
      const l=node(a,side*1.16),r=node(b,side*1.16);
      beam('plain',V(l[0],l[1]-.088,l[2]),V(r[0],r[1]-.088,r[2]),.098,.19,'#968778');
    }
  }
}

export function channelGarden(env){
  edge(env,channel);
  edge(env,westReturn);
  bridge(env);
  rotunda(env);
  streetlamp(env,-611.62,260.31);
  streetlamp(env,-611.54,271.68);
  streetlamp(env,-608.18,241.72);
  seat(env,-597.14,262.39);
  seat(env,-592.88,263.02);
  // Low green planting and clipped shrubs at the foot of the west wall.
  const plants=[];
  for(let i=0;i<17;i++){
    const z=239.33+1.13*i,x=-601.87+.13*Math.cos(i*.501);
    plants.push({x,z,k:2,s:.73+.12*Math.sin(i*.931),c:[1.16,1.45,.71]});
    if(i%3===0)plants.push({x:-601.54,z:z+.57,k:2,s:.79,c:[.81,1.08,.78]});
  }
  return plants;
}
