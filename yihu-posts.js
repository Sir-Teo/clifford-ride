// The garden path, utility covers and chained posts behind 倚湖湾 16座.
// See the adjoining May 2017 panoramas in docs/yihu-link.md.
import {drive,upper} from './yihu-link-plan.js';

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const circle=Array.from({length:16},(_,i)=>[Math.sin(i*Math.PI/8),Math.cos(i*Math.PI/8)]);
const octagon=circle.filter((_,i)=>i%2===0);
const normals=circle.filter((_,i)=>i%2).map(([x,z])=>[x,0,z]);
function band(mesh,a,b,paint,N=normals){
  for(let j=0;j<8;j++){
    const k=(j+1)%8;
    mesh.quad(a[j],a[k],b[k],b[j],N[j],uv,paint);
  }
}
function cap(mesh,ring,paint,n=up){
  for(let i=1;i<ring.length-2;i+=2)
    mesh.quad(ring[0],ring[i],ring[i+1],ring[i+2],n,uv,paint);
}

export function stripedPost(mesh,x,y,z,radius,step,dark,gold){
  const ring=h=>octagon.map(([u,v])=>[x+radius*u,y+h,z+radius*v]);
  let a=ring(0);
  for(let i=1;i<=5;i++){
    const b=ring(i*step);
    band(mesh,a,b,i%2?dark:gold);
    a=b;
  }
  cap(mesh,a,dark);
}

export function binWheel(mesh,x,y,z,dark){
  const rim=d=>octagon.map(([u,v])=>[x+d,y+.084*u,z+.084*v]);
  const a=rim(-.025),b=rim(.025);
  band(mesh,b,a,dark,normals.map(([u,,v])=>[0,u,v]));
  cap(mesh,a,dark,[-1,0,0]);
  cap(mesh,b.reverse(),dark,[1,0,0]);
}

export function driveFittings(W){
  const {ground,box,solid,cyl,lin}=W;
  const metal=(x,z)=>W.details?W.details.batch('metal',x,z,W.Buf,false):W.buf('metal',x,z);
  const dark=lin('#282728'),gold=lin('#e8b134'),red=lin('#bf432e'),white=lin('#eee4d2');
  // The two ribbons meet along the centreline of each chain. Both sides
  // of the metal finish are visible, including from the upper walk.
  function chain([X,Y,Z],x,y,z){
    const b=metal(x,z),l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l;
    const n=[v,0,-u];
    function link(i){
      const t=i/8,a=x+(X-x)*t,h=y+(Y-y)*t+.707-.46*t*(1-t),d=z+(Z-z)*t;
      return [[a,h-.01,d],[a,h+.01,d],[a-.01*v,h,d+.01*u],[a+.01*v,h,d-.01*u]];
    }
    let p=link(0);
    for(let i=1;i<=8;i++){
      const q=link(i),c=i%2?white:red;
      b.quad(p[0],p[1],q[1],q[0],n,uv,c);
      b.quad(p[2],q[2],q[3],p[3],up,uv,c);
      p=q;
    }
    W.walls.push([X,Z,x,z]);
  }
  function posts(frame,stations,d,rope=true){
    let prev;
    for(const s of stations){
      const [x,z]=frame.point(s,d),y=ground(x,z),mesh=metal(x,z);
      box('metal',x,y+.052,z,.265,.186,.265,'#a29c83');
      // The five bands meet at shared heights with only one exposed lid.
      stripedPost(mesh,x,y+.238,z,.052,.111,dark,gold);
      solid(x,z,.173,.173);
      if(prev&&rope)chain(prev,x,y,z);
      prev=[x,y,z];
    }
  }
  posts(drive,[29.93,33.773,37.6,41.8],3.25);
  posts(drive,[51.213,54.53],3.397);
  posts(drive,[65.09,67.611],3.627);
  posts(drive,[29.16,31.932,34.231],-3.276);
  posts(drive,[10.34,13.36],-3.785);
  posts(upper,[137.58,139.097],-3.19,false);

  // Six posts span two adjacent panorama tiles. The small plate is
  // beside the centre gap, on the fourth post from the hedge.
  const steel=lin('#a3a298'),silver=lin('#dddcd3');
  for(let k=0;k<6;k++){
    const [x,z]=drive.point(43.475,-3.55-1.01*k),y=ground(x,z),mesh=metal(x,z);
    const ring=(h,r)=>octagon.map(([u,v])=>[x+r*u,y+h,z+r*v]);
    const rim=ring(.908,.049),top=ring(.933,.034);
    band(mesh,ring(.046,.049),rim,steel);
    band(mesh,rim,top,silver);
    cap(mesh,top,silver);
    if(k===3)box('metal',x-.05,y+.138,z,.016,.113,.173,'#c4c3b9');
    solid(x,z,.132,.132);
  }
  for(const d of [-4.76,-7.38]){
    const [x,z]=drive.point(40.9,d),b=metal(x,z);
    const p=(u,v,h)=>[x+u,ground(x+u,z+v)+h,z+v];
    const lid=(r,h)=>circle.map(([u,v])=>p(u*r,v*r,h));
    cap(b,lid(.32,.137),dark);
    cap(b,lid(.302,.141),lin('#555557'));
    for(const t of [-.216,.216])
      b.quad(...uv.map(([u,v])=>p(t+.048*(u-.5),.026*(v-.5),.145)).reverse(),up,uv,dark);
  }
  const [x,z]=drive.point(34.045,4.624),y=ground(x,z);
  cyl('metal',x,y,z,.131,.79,'#af2e1c',10);
  cyl('metal',x,y+.77,z,.173,.046,'#df4228',10);
  cyl('metal',x,y+.816,z,.173,.087,'#c62f1d',10,.057);
  cyl('metal',x,y+.903,z,.043,.04,'#932217',6);
  box('metal',x,y+.577,z,.425,.103,.108,'#a82814');
  const face=(r,d)=>octagon.map(([u,v])=>[x+r*u,y+.493-r*v,z+d]);
  const b=metal(x,z),tip=face(.096,.189);
  band(b,face(.096,.08),tip,red,normals.map(([u,,v])=>[u,-v,0]));
  cap(b,tip,lin('#dc3b23'),[0,0,1]);
  box('metal',x,y+.473,z+.201,.041,.041,.03,'#932217');
  solid(x,z,.421,.344);
}
