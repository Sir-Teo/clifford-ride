// Photo 1, the two trees between the west path and the water.
// Growth is fixed in world space so the lawn also reads from the bicycle.
import {lin,rng} from './world.js';
import {bankFloor} from './lake-walk.js';

export function lawnTrees({V,mats,buf,ground,solid},level){
  mats.lakeLeaves=mats.white;
  const g=buf('lakeLeaves',284,740),r=rng(740281),tau=2*Math.PI;
  const root=(x,z)=>V(x,bankFloor(x,z,ground,level),z);
  const vert=(p,n,c,t=1)=>g.v(...p,...n,0,0,c[0]*t,c[1]*t,c[2]*t);
  const up=V(0,1,0),offset=(o,a,w,h)=>o.clone().add(V(w*Math.cos(a),h,w*Math.sin(a)));
  const bark=lin('#443827'),wood=lin('#51462f');
  const green=['#24351f','#182d20','#233722','#344529','#192e25'].map(lin);
  const spring=['#3b5129','#62722a','#4e6427','#536827','#77853b'].map(lin);
  function limb(a,b,R,S,colour=wood,n=5){
    const axis=b.clone().sub(a).normalize();
    const i=axis.clone().cross(Math.abs(axis.y)<.95?up:V(0,0,1)).normalize();
    const j=axis.clone().cross(i),v=g.nv;
    for(let k=0;k<n;k++){
      const angle=tau*k/n;
      const N=i.clone().multiplyScalar(Math.cos(angle)).addScaledVector(j,Math.sin(angle));
      const shade=.65+.51*r();
      vert(a.clone().addScaledVector(N,R),N,colour,shade*.76);
      vert(b.clone().addScaledVector(N,S),N,colour,shade);
    }
    for(let k=0;k<n;k++){
      const A=v+2*k,B=v+2*((k+1)%n);
      g.tri(A,B,A+1,A+1,B+1,B);
    }
  }
  // Fold each leaf at its midrib. The young crown has rounder, smaller
  // leaves than the spreading tree on the north side of the lawn.
  function leaf(o,a,L,young){
    const h=(r()-.64)*L,tip=offset(o,a,L,h),dir=V(-Math.cos(a)*h,L,-Math.sin(a)*h).normalize();
    const joint=offset(o,a,L*.46,h*.46+.18*L),v=g.nv;
    const tint=(young?spring:green)[Math.floor(r()*5)],roll=r()-.5;
    vert(o,dir,tint,.51);
    for(const s of [-1,0,1]){
      const p=offset(joint,a+Math.PI/2,s*L*(young?.36:.185),L*(roll*s-.26*Math.abs(s))*.34);
      const n=offset(dir,a+Math.PI/2,s*.36-roll,0).normalize();
      vert(p,n,tint,.66+r()*.52);
    }
    vert(tip,dir,tint,1.09);
    g.tri(v,v+1,v+2,v,v+2,v+3,v+4,v+2,v+1,v+4,v+3,v+2);
  }
  function shoot(start,end,young){
    const n=young?4:6,scale=young?.55:1;
    const a=Math.atan2(end.z-start.z,end.x-start.x);
    limb(start,end,.009,.003);
    for(let j=0;j<n;j++){
      const base=start.clone().lerp(end,(j+1)/n);
      const turn=a+2.4*j;
      const tip=offset(base,turn,scale*(.105+r()*.215),scale*(.23*r()-.064));
      limb(base,tip,.0035,.002,wood,3);
      for(let i=0;i<10;i++){
        const p=base.clone().lerp(tip,(i+1)/10);
        leaf(p,turn+2.4*i,scale*(young?.076+.091*r():.056+.078*r()),young);
      }
    }
  }
  const sapling=root(284.85,743.69),fork=sapling.clone().add(V(-.023,1.27,.052));
  limb(sapling,fork,.034,.024,bark,10);
  solid(sapling.x,sapling.z,.12,.12);
  for(let i=0;i<13;i++){
    const a=i*2.4,t=i/12;
    const branch=offset(fork,a,.29*(1-t*.53),.19+.89*t);
    limb(fork,branch,.011,.007);
    for(let j=0;j<4;j++){
      const u=branch.clone().lerp(fork,j*.11);
      shoot(u,offset(u,a+j*.67-.94,(.28+.27*r())*(1-.4*t),.06+.29*r()),true);
    }
  }
  const trunk=root(284.31,738.09),mid=trunk.clone().add(V(.04,1.42,.04));
  const high=mid.clone().add(V(.06,2.79,.08));
  limb(trunk,mid,.127,.108,bark,10);
  limb(mid,high,.108,.044,bark,9);
  solid(trunk.x,trunk.z,.29,.29);
  // Different lengths leave open sky between the three visible limbs.
  for(const [height,x,y,z] of [
    [0,284.04,20.48,739.23],[.15,284.16,20.98,739.75],
    [.27,284.44,21.46,739.32],[.51,284.23,21.86,739.18],
    [.74,284.03,22.66,739.39],[.93,284.13,23.76,739.34],
    [.24,283.37,21.47,737.22],[.55,284.63,22.63,736.99],
    [.83,283.44,23.22,737.47],[1,284.28,23.66,738.34]
  ]){
    const start=mid.clone().lerp(high,height),tip=V(x,y,z);
    const elbow=start.clone().lerp(tip,.62).add(V(.12*r(),.14*r(),-.1*r()));
    limb(start,elbow,.039,.022,bark);
    limb(elbow,tip,.023,.011);
    for(let i=0;i<12;i++){
      const node=elbow.clone().lerp(tip,i/11);
      shoot(node,offset(node,2.4*i,.15+.21*r(),.37*r()-.105),false);
    }
  }
  // A low spray and short side shoots beneath the heavier branches.
  for(const [h,y,z] of [[.66,19.98,738.93],[1.75,21.36,739.02],[2.63,22.18,739.05]]){
    const a=trunk.clone().add(V(0,h,0)),b=V(284.33,y,z);
    limb(a,b,.018,.01);
    for(let j=0;j<6;j++){
      const node=a.clone().lerp(b,.51+.094*j);
      shoot(node,offset(node,j*2.4,.193,.261*r()-.136),false);
    }
  }
}
