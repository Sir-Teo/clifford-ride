// The two-level pool facing 福华二街. The front bowl follows the bend
// between the two roads. The five gilded caps are separate sculptures.
import {CatmullRomCurve3,Vector3,Shape,ShapeGeometry} from './lib/three.module.min.js';

const tau=Math.PI*2,up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const outline=[[608.55,-514],[610,-518.8],[613,-521.46],[616.58,-522.1],
  [620.91,-521.08],[626.02,-517.32],[631.86,-512.75],[634.56,-509.77],
  [634.05,-504.85],[630.48,-499.91],[624.52,-497.05],[617.14,-497.74],
  [611.4,-501.26],[608.8,-506.42]];
const basin=new CatmullRomCurve3(outline.map(([x,z])=>new Vector3(x,0,z)),true);
const circle=(x,z,r,n=48)=>Array.from({length:n},(_,i)=>
  [x+r*Math.cos(tau*i/n),z+r*Math.sin(tau*i/n)]);
const capSites=[[618.55,-509.2,1.5,1.63,.17],[625.62,-511.38,1.54,1.88,-.21],
  [622.26,-508.02,2.1,2.46,.12],[626.72,-506.38,1.65,1.6,-.19],[619.2,-504.66,1.89,1.93,.19]];

function fill(water,loop,y){
  const shape=new Shape();
  loop.forEach(([x,z],i)=>i?shape.lineTo(x-622,-z-509):shape.moveTo(x-622,-z-509));
  const mesh=new ShapeGeometry(shape).rotateX(-Math.PI/2),uv=mesh.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/7,uv.getY(i)/7);
  water(mesh,622,y,-509,'#2c5f6b');
}

// A shallow domed disc with twenty folded ribs, a central boss and
// a shaded underside. Each axis leans independently of the stone base.
function gildedCap({cyl,lin,buf},y,[x,z,r,h,tilt]){
  const metal=buf('metal',x,z);
  cyl('plain',x,y-.035,z,r*.89,.181,'#915431',8);
  cyl('metal',x,y+.144,z,r*.84,.093,'#bf7b3e',8);
  cyl('metal',x,y+.237,z,.45,h*.52,'#bf7b2e',12,.28);
  cyl('metal',x,y+h*.51,z,.286,h*.49+r*.225,'#dfa645',12,.47);
  const gold=['#f8c44e','#ffda6a','#f8cb52','#dd9830','#814a20'].map(lin);
  const point=(i,d,v)=>{
    const a=i*tau/40,u=r*d*Math.cos(a),w=r*d*Math.sin(a);
    return [x+u,y+h+r*v+u*tilt+(i%2?.024:0)*d,z+w];
  };
  for(let i=0;i<40;i++){
    const a=(i+.5)*tau/40,u=Math.cos(a),v=Math.sin(a);
    const p=(d,t)=>point(i,d,t),q=(d,t)=>point(i+1,d,t);
    const slope=i%2?.27:.39,n=new Vector3(u*slope-tilt,1,v*slope).normalize().toArray();
    metal.quad(p(.1,.33),q(.1,.33),q(.58,.21),p(.58,.21),n,uv,gold[i%2]);
    metal.quad(p(.58,.21),q(.58,.21),q(1,0),p(1,0),n,uv,gold[1+i%2]);
    metal.quad(p(1,0),q(1,0),q(1,-.043),p(1,-.043),[u,0,v],uv,gold[3]);
    metal.quad(p(1,-.043),q(1,-.043),q(.052,.237),p(.052,.237),[0,-1,0],uv,gold[4]);
  }
  cyl('metal',x,y+h+.17*r,z,.122*r,.197*r,'#c6872a',12);
}

function island({box,ground,walls,buf},items){
  // Clipped wedge in the open end of the fork, north of the pool.
  const points=[[608.11,-533.65],[614.88,-528.25],[608.21,-525.13]];
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[(i+1)%3],l=Math.hypot(a-x,b-z);
    walls.push([x,z,a,b]);
    box('plain',(x+a)/2,ground(x,z)-.094,(z+b)/2,l+.06,.412,.17,'#ada692',Math.atan2(z-b,a-x));
  }
  const hedge=buf('hedge',610,-529),green=[1.22,1.06,.56],y=ground(610,-529)+.49;
  const top=points.map(([x,z])=>[x,y,z]),mid=top.map(([x,,z],i)=>{
    const [a,,b]=top[(i+1)%3];
    return [(x+a)/2,y,(z+b)/2];
  });
  for(const [i,p] of top.entries()){
    const [x,,z]=p,q=top[(i+1)%3],[a,,b]=q,l=Math.hypot(a-x,b-z);
    const cover=[p,mid[(i+2)%3],[610.4,y,-529.01],mid[i]];
    hedge.quad(...cover,up,cover.map(([u,,v])=>[u*.4,v*.4]),green);
    hedge.quad([x,y-.55,z],p,q,[a,y-.55,b],[(b-z)/l,0,(x-a)/l],
      [[0,0],[0,.24],[l*.4,.24],[l*.4,0]],green);
  }
  for(const [x,z,s] of [[609.47,-530.55,.82],[610.93,-528.4,1.03],[609.27,-526.93,.71]])
    items.push({x,z,k:1,s,crown:1,azimuth:x*3,c:[.78,.95,.74]});
}

export function fuhuaPool(env){
  const {ground,buf,cyl,box,walls,water,lin}=env,items=[];
  const level=ground(622,-508)+.19,high=level+.48;
  const outer=basin.getSpacedPoints(76).slice(0,-1).map(p=>[p.x,p.z]);
  const inner=circle(621.66,-507.43,9.28,64);
  // The two water sheets are level. Bed the masonry through the slight
  // difference in street heights, keeping the upper bowl fully enclosed.
  function rim(points,y,base,colour,walk){
    const stone=buf('plain',620,-510),pave=buf('pave',620,-510);
    const at=(i,d,v)=>{
      const [x,z]=points[i],n=points[(i+1)%points.length],p=points[(i+points.length-1)%points.length];
      const dx=n[1]-p[1],dz=p[0]-n[0],l=Math.hypot(dx,dz);
      return [x+d*dx/l,v,z+d*dz/l];
    };
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length;
      const [x,z]=points[i],[X,Z]=points[j],l=Math.hypot(X-x,Z-z);
      const normal=[(Z-z)/l,0,(x-X)/l];
      const strip=(d,a,b,c)=>stone.quad(at(i,d,a),at(i,d,b),at(j,d,b),at(j,d,a),normal,uv,lin(c));
      strip(.19,base,y,colour);
      strip(.219,y-.026,y+.092,'#cfab77');
      strip(-.026,y-.07,y+.092,'#976a4c');
      stone.quad(at(i,-.026,y+.092),at(j,-.026,y+.092),at(j,.219,y+.092),at(i,.219,y+.092),
        up,uv,lin(i%3?'#dabc90':'#c4a27b'));
      if(!walk)continue;
      walls.push([x,z,X,Z]);
      const q=[at(i,.19,y+.053),at(j,.19,y+.053),at(j,.959,y+.053),at(i,.959,y+.053)];
      pave.quad(...q,up,q.map(([u,,v])=>[u*.91,v*.91]),lin('#e3e3d9'));
      strip(.959,base,y+.053,'#b4a897');
    }
  }
  fill(water,outer,level);
  fill(water,inner,high);
  rim(outer,level,level-.58,'#896449',true);
  rim(inner,high,level-.042,'#a46337',false);
  for(const site of capSites)gildedCap(env,high,site);
  for(const [i,[x,z]] of inner.entries()){
    if(i<31||i>53)continue;
    if(i%6===1){
      box('plain',x,high-.134,z,.89,.35,.89,'#9d734e',0);
      cyl('plain',x,high+.215,z,.29,.26,'#cfcec4',12,.46);
      cyl('plain',x,high+.475,z,.46,.21,'#ebe9df',12,.388);
      for(const j of [-1,0,1])items.push({x:x+j*.22,z,y:high+.62,k:2,s:.39,c:j?[.65,.96,.57]:[2.11,.47,.7]});
    }else{
      // Low nozzle tubes run just behind the front spillway.
      cyl('metal',x+.27*(621.66-x)/9.28,high-.021,z+.27*(-507.43-z)/9.28,.047,.271,'#d0d1c5',7);
    }
  }
  for(const [x,z,s] of [[612.64,-505.27,1.07],[616.36,-499.79,.93],
      [624.49,-498.65,1.14],[630.41,-505.25,.87],[627.31,-514.78,.92]]){
    box('plain',x,level-.22,z,1.84,1.51,1.84,'#bc966d',0);
    box('plain',x,level+1.29,z,1.98,.115,1.98,'#dcb894',0);
    box('plain',x,level+1.405,z,1.76,.071,1.76,'#674736',0);
    items.push({x,z,k:1,s,crown:1,azimuth:x*4,c:[.86,.99,.78]});
    for(let i=0;i<8;i++)items.push({x:x+.633*Math.cos(i*tau/8),z:z+.633*Math.sin(i*tau/8),
      y:level+1.414,k:2,s:.55,c:i===1?[2.03,.57,.48]:[1.04,1.16,.73]});
  }
  island(env,items);
  return items;
}
