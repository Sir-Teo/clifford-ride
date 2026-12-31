// Northbound 祈福大道 between garden path 579 and 绿怡十二街.
// Positions fitted from the two May 2017 panoramas in docs/cuiyi-stop.md.
import {clippedRows} from './cuiyi-east.js';
import {rolledRoof} from './luyi-stops.js';

const X=-122.61,Z=-293.4,steel='#c7cdd0',trim='#899399';
const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0];

export function stopSite(D){
  const r=D.roads[8],side=D.roads[595];
  if(!D.cuiyiWalk||D.cuiyiStop||r?.[4]!=='祈福大道'||r[1]!==10.6||r[3]!==1||
     side?.[4]!=='绿怡十二街'||side[5].join()!=='-1296,-3073,988,-3065')return D;
  // Keep the two existing palms behind the bench and the frame.
  const items=D.items.map(t=>{
    const [x,z,k]=t;
    if(k===1&&x===-1218&&z===-2956)return [-1183,-2973,k,t[3]];
    if(k===1&&x===-1217&&z===-2884)return [-1187,-2894,k,t[3]];
    if(k===2&&x===-1206&&z===-2885)return [-1198,-2875,k,t[3]];
    if(k===2&&x===-1207&&z===-2952)return [-1193,-2953,k,t[3]];
    return t;
  });
  return {...D,items,cuiyiStop:true};
}

export function stopLift(x,z){
  return x>=-124&&x<=-121.54&&Math.abs(z-Z)<=1.743?.274:0;
}

function waitingArea({ground,lin,buf}){
  // The last row extends beyond the existing pavement into the grass.
  const stone=buf('plain',X,Z),joint=lin('#776f65');
  const shades=['#bbb6a9','#bab6ac','#afa99e','#c3bbae'].map(c=>lin(c));
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  // One bedding plane follows the grade under all 30 flags. The joints
  // darken into the hedge, with a few shoots at the bench end.
  const a=Z-1.743,b=Z+1.743;
  stone.quad(p(-124,a,.268),p(-124,b,.268),p(-121.54,b,.268),p(-121.54,a,.268),up,uv,joint);
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    const x=-124+i*.492,z=a+j*.581,gap=.008+.002*((i+j*3)%4);
    const u=x+gap,v=x+.492-gap,l=z+gap,r=z+.581-gap;
    const s=i===4?.74:1,t=j===5?.81:1;
    stone.quad(p(u,l,.274),p(u,r,.274),p(v,r,.274),p(v,l,.274),up,uv,
      shades[(i*7+j*3+i*j)%4],undefined,[1,t,s*t,s]);
  }
  const blade=(x,z,h,c)=>stone.v(...p(x,z,h),0,1,0,0,0,c,c*1.24,c*.38);
  for(const [row,d] of [[1,.31],[2,.15],[3,.21],[4,.14]]){
    const x=-124+row*.492;
    for(let i=0;i<4;i++){
      const z=b-d+.026*i,k=stone.nv,h=.311+.011*((i+row)%3);
      blade(x-.008,z,.269,.043);
      blade(x+.008,z,.269,.043);
      blade(x+.032*Math.sin(i+row),z+.045*Math.cos(i*4),h,.224);
      stone.tri(k,k+1,k+2);
    }
  }
  for(const [x,z,u,v,n] of [[-121.54,b,-121.54,a,[1,0,0]],[-122.2,b,-121.54,b,[0,0,1]],
    [-121.54,a,-122.2,a,[0,0,-1]]])
    stone.quad(p(x,z,-.08),p(u,v,-.08),p(u,v,.27),p(x,z,.27),n,uv,joint);
}

// Printed faces share the white batch. Opposite faces of the shelter
// have the same page order as seen by a person facing the sheet.
function printFace({buf,lin},x,y,z,nx,nz){
  const b=buf('white',x,z);
  return (u,h,w,H,c,d,slant=0)=>{
    const p=(a,v)=>[x+nz*a+nx*d,y+v+slant*(a-u),z-nx*a+nz*d];
    b.quad(p(u-w/2,h),p(u+w/2,h),p(u+w/2,h+H),p(u-w/2,h+H),
      [nx,0,nz],uv,lin(c));
  };
}

function shelter(W){
  const {box,ground,solid}=W,y=ground(X,Z)+.274;
  rolledRoof(W,X,y+2.27,Z,.761,1.72,.206,[-1.7,-.57,.57,1.7],'#42827f');
  for(const s of [-1,1]){
    const z=Z+1.51*s;
    for(const d of [-1,1]){
      const x=X+.373*d,h=ground(x,z)+.274;
      box('metal',x,h-.05,z,.117,.108,.122,trim);
      box('metal',x,h,z,.057,y+2.36-h,.061,steel);
    }
    box('metal',X,y+2.29,z,.79,.052,.067,steel);
    // Glazed timetable panels face in and out. No number is legible.
    box('metal',X,y+.796,z,.717,1.414,.052,trim);
    box('metal',X,y+1.816,z,.692,.041,.076,steel);
    for(const side of [-1,1]){
      const face=printFace(W,X,y,z,0,side);
      face(0,1.882,.631,.272,'#d3d8cf',.043);
      face(0,1.428,.63,.328,'#176361',.043);
      face(0,.85,.63,.53,s<0?'#784261':'#668176',.043);
      // Only the fields and colour breaks are visible in the surveys.
      face(0,2.04,.381,.035,'#456462',.051);
      face(0,1.971,.505,.014,trim,.051);
      for(let j=0;j<3;j++)face(0,1.49+.092*j,.54,.016,'#a2bda8',.051);
      for(const u of [-.14,.14]){
        face(u,.896,.231,.309,'#ccd1cf',.051);
        face(u,1.134,.147,.028,'#596c68',.059);
        for(let j=0;j<3;j++)face(u,.941+.051*j,j===0?.12:.18,.013,trim,.059);
      }
    }
    solid(X,z,.843,.1);
  }
}

// Blocks of ink reproduce the layout without inventing legible words.
function leaflet(g,w,h){
  g.fillStyle='#54646b';
  g.fillRect(.24*w,.144*h,.52*w,.039*h);
  for(let i=0;i<21;i++){
    const extent=i%7===6?.38:.82-(i%3)*.039;
    g.fillRect(.09*w,(.25+.031*i)*h,w*extent,.009*h);
  }
  g.strokeStyle='#943f35';
  g.lineWidth=.009*w;
  g.beginPath();g.arc(.72*w,.816*h,.09*w,0,Math.PI*2);g.stroke();
}

function notices(W){
  const {box,solid,ground,sign}=W;
  const x=-123.42,z=-295.81,y=ground(x,z)+.26;
  for(const s of [-1,1]){
    box('metal',x,y-.055,z+s*.692,.071,1.812,.071,trim);
    box('metal',x,y,z+s*.692,.123,.075,.123,'#696e70');
  }
  box('metal',x,y+.727,z,.103,1.053,1.464,steel);
  box('metal',x,y+1.783,z,.189,.036,1.511,trim);
  const face=printFace(W,x,y,z,-1,0);
  face(0,.792,1.331,.931,'#8b7354',.064);
  // Overlapping white sheets and two green notices behind the frame.
  for(const [i,[u,v,w,h,c]] of [[-.159,.911,.363,.751,'#d0cfca'],[-.38,.89,.406,.361,'#dfded1'],
    [.384,.896,.428,.724,'#53828c'],[.317,.913,.319,.393,'#b3c497'],[.32,1.206,.283,.057,'#476f64']].entries())
    face(u,v,w,h,c,.073+i*.006);
  sign('',x-.093,y+1.292,z-.15,-Math.PI/2,.333,.486,
    {bg:'#d8d8d4',draw:leaflet,pixelsPerMetre:192,glow:.043});
  sign('',x-.107,y+1.041,z+.317,-Math.PI/2,.281,.278,
    {bg:'#bccba5',draw:leaflet,pixelsPerMetre:182,glow:.043});
  solid(x,z,.155,1.47);
}

function bench(W){
  const {box,solid,ground}=W;
  const x=-122.04,z=-289.49,y=ground(x,z)+.26;
  for(const s of [-1,1])box('plain',x,y-.31,z+s*.679,.373,.683,.163,'#807767');
  box('plain',x,y+.37,z,.48,.079,1.923,'#c1baaf');
  solid(x,z,.48,1.923);
  // Pale paving either side of the exposed roots, broken at the trunk.
  const edge=W.buf('plain',x,z);
  for(const v of [-289.63,-288.91,-287.21,-286.49]){
    const p=(u,t)=>[u,ground(u,t)+.268,t];
    edge.quad(p(-123.22,v),p(-123.22,v+.32),p(-122.44,v+.32),p(-122.44,v),
      up,uv,[.83,.81,.76]);
  }
  const a=-121.83,b=-290.98,h=ground(a,b);
  // Continuous rim, recessed mouth and rounded hood. Leave the buried base open.
  const shell=W.buf('metal',a,b),n=10;
  let r=.175,v=-.04;
  for(const [R,V,c] of [[.221,.641,'#29463f'],[.231,.7,'#182b2c'],[.154,.7,'#334846'],
    [.154,.806,'#10191a'],[.226,.806,'#172025'],[.201,.873,'#35404e'],[.106,.915,'#46505b']]){
    const k=shell.nv,len=Math.hypot(V-v,r-R),tint=W.lin(c);
    for(let i=0;i<n;i++){
      const t=i*2*Math.PI/n,x=Math.cos(t),z=Math.sin(t),j=k+2*i,l=k+2*((i+1)%n);
      for(const [radius,y] of [[r,v],[R,V]])
        shell.v(a+x*radius,h+y,b+z*radius,x*(V-v)/len,(r-R)/len,z*(V-v)/len,0,0,...tint);
      shell.tri(j,j+1,l,l,j+1,l+1);
    }
    r=R;v=V;
  }
  const top=shell.nv-2*n+1;
  for(let i=1;i<n-1;i++)shell.tri(top,top+2*i+2,top+2*i);
  const label=printFace(W,a,h,b,-1,0);
  label(0,.268,.181,.201,'#d7d4bd',.223);
  label(0,.28,.172,.041,'#ab4d3b',.231);
  label(0,.35,.114,.02,'#235754',.231);
  for(const s of [-1,1])label(s*.029,.392,.064,.034,'#235754',.231,-1.47*s);
  solid(a,b,.444,.444);
}

// Three trunks in the near view frame the case, bin and south end of
// the bench. Use explicit transforms to preserve the existing tree draws.
export function stopTrees(){
  return [
    {x:-121.74,z:-295.96,k:0,crown:1,s:1.17,stretch:1.19,azimuth:1.68,c:[.78,.89,.63]},
    {x:-121.18,z:-290.87,k:0,crown:0,s:1.06,stretch:1.22,azimuth:2.12,c:[.68,.76,.69]},
    {x:-122.22,z:-287.86,k:0,crown:0,s:1.241,stretch:1.21,azimuth:4.11,c:[.91,.962,.781]}
  ];
}

export function cuiyiStop(W){
  waitingArea(W);
  shelter(W);
  notices(W);
  bench(W);
  const hedge=clippedRows(W,W.rng(595));
  hedge([[-120.4,-299.02],[-120.58,-295.7],[-120.5,-292.1],[-120.38,-290.08],
    [-120.21,-286.5],[-119.53,-284.58]],'#587e42',.648,.474);
  const iron=W.buf('iron',-129,-299);
  for(const [x,z,r] of [[-129.6,-297.67,.388],[-127.61,-299.71,.407],
    [-125.38,-289.67,.376],[-124.91,-286.47,.326]]){
    const point=(a,b)=>[x+a,W.ground(x+a,z+b)+.162,z+b];
    iron.quad(point(-r,-r),point(-r,r),point(r,r),point(r,-r),up,uv,[.86,.83,.8]);
  }
}
