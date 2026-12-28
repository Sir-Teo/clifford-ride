// 半山会所 parking terrace. u follows the aisle from the last full
// section of the drive, v points across the bays towards the shop.
import {yiyunPoint as pos,loopStation} from './yiyun-parking.js';

const join=21.83,from=16.11,lower=670.53,upper=678.69;
const [x0,z0]=pos(lower,join),[x1,z1]=pos(upper,join);
const w=Math.hypot(x1-x0,z1-z0)/2,x=(x0+x1)/2,z=(z0+z1)/2;
const c=(z0-z1)/(2*w),s=(x0-x1)/(2*w),yaw=Math.atan2(s,c);
export const courtPoint=(u,v)=>[x+c*u-s*v,z-s*u-c*v];
const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(x-X)*s+(z-Z)*c];
const south=u=>-w+Math.min(u/4.07,1)*(w-2.63);
const north=u=>w+Math.min(u/4.07,1)*(6.874-w);
const end=21.218;
const on=(u,v)=>u>=-1e-6&&u<=end+.00001&&v>=south(u)-1e-6&&v<=north(u)+1e-6;
export const inLot=(X,Z)=>X> -1055&&X< -1027&&Z>551&&Z<571&&on(...local(X,Z));

// The sampled hillside drops close to 3 m across one row. Support the
// bays on a common plane, with a shallower fall along the parked row.
const grade=(u,v)=>37.594-.024*v+(u<=4.07?.026*u:.10582-.044*(u-4.07));
function base(X,Z,h){
  const [u,v]=local(X,Z);
  if(u>=-1e-6)return on(u,v)?Math.max(h,grade(u,v)):h;
  if(u< -6||Math.abs(v)>4.32)return h;
  const q=loopStation(X,Z,-23,1);
  if(!q||q[0]<lower-1e-6||q[0]>upper+1e-6||q[1]<from)return h;
  return h+Math.max(0,grade(0,v)-h)*Math.min(1,(q[1]-from)/(join-from));
}
export const lotGround=ground=>(X,Z)=>{
  const h=ground(X,Z);
  return X< -1058||X> -1027||Z<551||Z>574?h:base(X,Z,h);
};

const pitch=2.796,start=4.07;
const fleet=[['#343639',0],['#d1d3d4',2],null,['#e5e4df',0],['#acafaf',0],['#faf9f4',2]];
export function parkTerrace(cars,paint){
  for(const [j,t] of fleet.entries())if(t){
    const [X,Z]=courtPoint(start+pitch*(j+.5),3.871);
    const q=[Math.round(X*10),Math.round(Z*10),4,Math.round((yaw+(j===1?Math.PI:0))*100)];
    cars.push(q);
    const rgb=t[0].slice(1).match(/../g).map(h=>Math.pow(parseInt(h,16)/255,2.2));
    paint.set(q,{clubBay:true,parkModel:t[1],c:rgb});
  }
}

export function parkingTerrace(W){
  const B=W.buf('lane',x,z),C=W.buf('plain',x,z),bed=lotGround(W.ground);
  const top=([X,Z],dy=.171)=>[X,bed(X,Z)+dy,Z];
  const loc=(u,v,h)=>top(courtPoint(u,v),h);
  const draw=(q,tone=[.311,.27,.248],m=B)=>{
    m.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),tone);
  };
  const side=(a,b)=>{
    const X=b[0]-a[0],Z=b[2]-a[2],l=Math.hypot(X,Z);
    const foot=([x,,z])=>[x,W.ground(x,z)-.115,z];
    const q=[a,b,foot(b),foot(a)],uv=[[0,1],[1,1],[1,0],[0,0]];
    C.quad(...q,[Z/l,0,-X/l],uv,[.259,.223,.19]);
    C.quad(...q.reverse(),[-Z/l,0,X/l],uv,[.259,.223,.19]);
  };
  function slab(n,k,point){
    for(let i=0;i<n;i++){
      for(let j=0;j<k;j++){
        const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
        draw([a,b,c,d]);
        if(!j)side(a,b);
        if(j===k-1)side(c,d);
      }
    }
  }
  slab(12,18,(i,j)=>top(pos(lower+(upper-lower)*j/18,from+(join-from)*i/12)));
  slab(10,18,(i,j)=>{
    const u=start*i/10;
    return loc(u,south(u)+(north(u)-south(u))*j/18);
  });
  slab(42,18,(i,j)=>loc(start+(end-start)*i/42,south(end)+(north(end)-south(end))*j/18));
  for(let j=0;j<18;j++){
    const v=k=>south(end)+(north(end)-south(end))*k/18;
    side(loc(end,v(j)),loc(end,v(j+1)));
  }
  const paint=(a,b,l,r)=>{
    const n=Math.ceil((r-l)/.5),point=(u,i)=>loc(u,l+(r-l)*i/n,.191);
    for(let i=0;i<n;i++)draw([point(a,i),point(b,i),point(b,i+1),point(a,i+1)],[.831,.812,.75],C);
  };
  for(let i=0;i<=fleet.length;i++){
    const u=start+pitch*i;
    paint(u-.046,u+.046,1.28,6.505);
  }
  edgeDetails(W,loc);
}

// The low side of the terrace is on fill. Cap the exposed edge and
// leave the marked spaces and the full width of the aisle unobstructed.
function edgeDetails(W,loc){
  const block=(u,v,y,w,h,d,col,m='plain')=>W.box(m,...loc(u,v,y),w,h,d,col,yaw);
  const rail=(a,b)=>{
    const [X,Y,Z]=a,[P,Q,R]=b,l=Math.hypot(P-X,R-Z),r=Math.atan2(Z-R,P-X);
    const [cx,cz]=[(X+P)/2,(Z+R)/2],tilt=Math.atan2(Q-Y,l);
    const beam=(h,w,H,col,m='metal')=>W.box(m,cx,(Y+Q)/2+h,cz,Math.hypot(l,Q-Y)+.014,H,w,col,r,0,tilt);
    beam(-.079,.277,.243,'#aeaba1','plain');
    beam(.15,.321,.058,'#d5cfc3','plain');
    for(const h of [.299,.718,1.071])beam(h,.049,.048,'#525e59');
    for(let i=0;i<8;i++){
      const t=i/8;
      W.box('metal',X+t*(P-X),Y+t*(Q-Y)+.174,Z+t*(R-Z),i?.025:.064,.921,i?.025:.067,'#47534e',r);
    }
    W.solid(cx,cz,l,.283,r);
  };
  const low=i=>loc(start+(end-start)*i/7,6.728);
  for(let j=0;j<7;j++)rail(low(j),low(j+1));
  const corner=i=>loc(start*i/3,w-.146+(6.874-w)*i/3);
  for(let i=0;i<3;i++)rail(corner(i),corner(i+1));
  // Follow the ramp all the way back to the masonry beside the booth.
  const throat=i=>{
    const [X,Z]=pos(upper-.115,from+(join-from)*i/4);
    return loc(...local(X,Z));
  };
  for(let i=0;i<4;i++)rail(throat(i),throat(i+1));
  const last=i=>loc(end-.148,6.677-i*1.774);
  for(let i=0;i<3;i++)rail(last(i),last(i+1));
  block(end-.148,1.355,.267,.085,1.079,.071,'#525b56','metal');
  // Short returns cast a shadow at each wall joint. Break the broad
  // external face into bays following the slope of the bank below.
  for(let i=0;i<=7;i++){
    const u=start+(end-start)*i/7;
    const [X,Y,Z]=loc(u,6.902,.236),g=W.ground(X,Z);
    W.box('plain',X,g-.173,Z,.183,Y-g+.168,.153,'#938d83',yaw);
  }
  for(let j=0;j<fleet.length;j++){
    const u=start+pitch*(j+.5),t=5.967;
    block(u,t,.167,1.83,.142,.152,'#383938');
    for(const a of [-.666,0,.666])block(u+a,t,.215,.26,.104,.166,'#dfa633');
    for(const a of [-.761,.761])block(u+a,t,.315,.061,.009,.063,'#787873','metal');
  }
  // Set the grates inside the low edge of the aisle. Leave the
  // branch visible under the trees clear of kerbs.
  for(const u of [3.48,11.28,19.664]){
    const t=-2.38;
    block(u,t,.177,.68,.024,.316,'#383c3b','metal');
    for(let j=-5;j<=5;j++)block(u+j*.058,t,.201,.027,.012,.309,'#77746a','metal');
  }
  for(let i=0;i<18;i++){
    const u=8.482+i*.715;
    block(u,-2.537,.107,.722,.19,.164,'#aba796');
  }
}

// Small evergreens soften the downhill face. Their exact spacing is
// inferred from the gaps in the canopy, with clearances to the walk.
export function lotBank(W,items){
  for(let i=0;i<25;i++){
    const u=3.657+i*.732,v=7.676+.112*Math.sin(i*2.36),[X,Z]=courtPoint(u,v),y=W.ground(X,Z);
    if(i%6===2)items.push({x:X,z:Z,k:1,s:.866+.079*Math.sin(i),stretch:1.06,azimuth:u});
    else W.cyl('hedge',X,y-.212,Z,.633,.967+.156*Math.cos(i*2.1),'#729a45',7,.413);
  }
}
