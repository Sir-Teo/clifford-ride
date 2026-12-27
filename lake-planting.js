// Photo 1, the two trees between the west path and the water.
// Growth is fixed in world space so the lawn also reads from the bicycle.
import {lin,rng,ground} from './world.js';
import {bankFloor,hedgeLine} from './lake-walk.js';

export function lawnTrees({V,mats,buf,ground,solid,items},level){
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
  // Pair broad shoulders with a taper, bending down at the tip. Roll
  // about the midrib and alternate the two sides along each twig.
  function leaf(o,a,L,young){
    const drop=(r()-.83)*L,v=g.nv;
    const tint=(young?spring:green)[Math.floor(r()*5)];
    const roll=(r()-.5)*1.36,shade=(young?.63:.86)*(.64+r()*.54);
    const d=V(Math.cos(a),0,Math.sin(a)),side=V(-d.z,0,d.x);
    const w=side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up,Math.sin(roll));
    function ring(t,width){
      const centre=o.clone().addScaledVector(d,t*L);
      centre.y+=t*(drop+L*.53*(1-t));
      const normal=up.clone().addScaledVector(d,-drop/L-.53*(1-2*t)).addScaledVector(side,-roll);
      if(width===0)vert(centre,normal.normalize(),tint,shade*(.66+t*.41));
      else for(const s of [-1,1]){
        const p=centre.clone().addScaledVector(w,L*width*s);
        vert(p,normal.clone().addScaledVector(side,.24*s).normalize(),tint,shade*(.72+t*.4+.11*s));
      }
    }
    ring(0,0);ring(.33,young?.28:.136);ring(.67,young?.279:.101);ring(1,0);
    g.tri(v,v+1,v+2,v+1,v+2,v+3,v+2,v+4,v+3,v+3,v+4,v+5);
  }
  function shoot(start,end,young){
    const n=young?5:6,scale=young?.54:1;
    const a=Math.atan2(end.z-start.z,end.x-start.x);
    limb(start,end,.009,.003);
    for(let j=0;j<n;j++){
      const base=start.clone().lerp(end,(j+1)/n);
      const turn=a+2.4*j;
      const tip=offset(base,turn,scale*(.109+r()*.17),scale*(.23*r()-.064));
      limb(base,tip,.0035,.002,wood,3);
      for(let i=0;i<8;i++){
        const p=base.clone().lerp(tip,(i+1)/8);
        leaf(p,turn+(i%2?1:-1)*(1.1-.09*i+r()*.48),scale*(young?.076+.097*r():.075+.084*r()),young);
      }
    }
  }
  const sapling=root(284.35,743.37),fork=sapling.clone().add(V(-.023,1.016,-.039));
  limb(sapling,fork,.034,.024,bark,10);
  solid(sapling.x,sapling.z,.12,.12);
  for(let i=0;i<13;i++){
    const a=i*2.4,t=i/12;
    const start=sapling.clone().lerp(fork,.78+.22*t);
    const branch=offset(fork,a,.30*(1-t*.54),.201+.72*t);
    const joint=start.clone().lerp(branch,.51).add(V(.06*r(),0,.09*r()-.052));
    limb(start,joint,.011,.007);
    limb(joint,branch,.007,.004);
    for(let j=0;j<4;j++){
      const u=branch.clone().lerp(joint,j*.22);
      shoot(u,offset(u,a+j*.67-.94,(.22+.31*r())*(1-.38*t),.085+.26*r()),true);
    }
  }
  // Dark, slightly spreading foot where the young tree meets the grass.
  const collar=sapling.clone().lerp(fork,.18);
  limb(sapling,collar,.051,.034,bark,11);
  for(let i=0;i<6;i++){
    const edge=offset(sapling,i*2.4,.11,0);
    limb(collar,root(edge.x,edge.z),.018,.008,bark);
  }
  const trunk=root(284.31,738.09),mid=trunk.clone().add(V(.04,1.42,.04));
  const high=mid.clone().add(V(.06,2.79,.08));
  limb(trunk,mid,.127,.108,bark,10);
  limb(mid,high,.108,.044,bark,9);
  solid(trunk.x,trunk.z,.29,.29);
  // Dense inner sprays continue behind the visible foliage on the path
  // side of the trunk. Reuse the small broadleaf clusters at this depth.
  const spray=rng(283738);
  function crown(base,width){
    if(!items)return;
    for(let side=-1;side<=1;side++){
      const size=width*(.42+.24*spray());
      items.push({x:base.x+width*(spray()-.5)*.29,
        y:base.y+width*(.26*spray()-.24),z:base.z+.254*width*side,
        k:2,s:size,stretch:.72+.22*spray(),c:[.28,.41,.36],a:1,azimuth:spray()*tau});
    }
  }
  // Different lengths leave open sky between the three visible limbs.
  for(const [height,x,y,z] of [
    [0,284.04,20.48,739.23],[.15,284.16,20.98,739.75],
    [.27,284.44,21.46,739.32],[.51,284.23,21.86,739.03],
    [.74,284.03,22.66,739.28],[.93,284.13,23.79,739.29],
    [.24,283.37,21.47,737.22],[.55,284.63,22.63,736.99],
    [.83,283.44,23.22,737.47],[1,284.28,23.66,738.34]
  ]){
    const start=mid.clone().lerp(high,height),tip=V(x,y,z);
    const elbow=start.clone().lerp(tip,.62).add(V(.12*r(),.14*r(),-.1*r()));
    limb(start,elbow,.039,.022,bark);
    limb(elbow,tip,.023,.011);
    crown(elbow,z>739?.71:1.09);
    if(z<739){
      crown(tip,.84);
      crown(start.clone().lerp(elbow,.53),.91);
    }
    const count=z>739?16:6;
    for(let i=0;i<count;i++){
      const node=elbow.clone().lerp(tip,i/(count-1));
      shoot(node,offset(node,2.4*i,.15+.21*r(),.37*r()-.105),false);
    }
  }
  // A low spray and short side shoots beneath the heavier branches.
  for(const [h,y,z] of [[.66,19.98,739.16],[1.75,21.36,739.02],[2.63,22.18,739.05]]){
    const a=h<1.42?trunk.clone().lerp(mid,h/1.42):mid.clone().lerp(high,(h-1.42)/2.79);
    const b=V(284.33,y,z);
    limb(a,b,.018,.01);
    crown(a.clone().lerp(b,.47),.62);
    for(let j=0;j<9;j++){
      const node=a.clone().lerp(b,.54+.056*j);
      shoot(node,offset(node,j*2.4,.193,.261*r()-.136),false);
    }
  }
}

export function nearHedge(items,level){
  const r=rng(284740);
  function tuft(z,overlap){
    const x=hedgeLine(z)-(overlap?.381:.316)+.045*(r()-.5);
    const height=.58+.065*Math.sin(z*5.2)+.059*r(),dark=overlap?.45:.97;
    const item={x,z,y:bankFloor(x,z,ground,level)-.047,k:2,
      s:.536+.044*r(),stretch:height*(overlap?.79:1),a:1,
      c:[dark*(1.01+.23*r()),dark*(.64+.17*r()),dark*(.43+.18*r())]};
    if(overlap)item.azimuth=r()*Math.PI*2;
    items.push(item);
  }
  // Interleave small dark shrubs under the more irregular pale top.
  // Only the original 36 shrubs use the ride's shared rotation sequence.
  for(let j=0;j<36;j++)tuft(730+j*.51,false);
  for(let j=0;j<35;j++)tuft(730+(j+.49)*.51,true);
  // Turn the clipped border inland at the start of the stone bend.
  tuft(748.12,true);
  tuft(748.36,true);
}
