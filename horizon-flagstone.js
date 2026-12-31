// Two side walks off the open colonnade of 1座. See docs/horizon-flagstone.md.
import {bayFront} from './horizon-bays.js';
import {paths,threshold,level,foot,toe,south,half,door,lower,upper,southernY} from './horizon-flagstone-plan.js';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const grey=[.173,.181,.184],slate=[.315,.303,.279];
const warm=[[.512,.429,.322],[.699,.636,.524],[.45,.373,.277],[.62,.537,.408],[.551,.479,.369]];
const angle=Math.atan2(-20.4,8.1);
function stones(stone){
  function tip(a,b,depth=.466,colour=slate){
    const x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z);
    const low=([x,y,z])=>[x,y-depth,z];
    stone.quad(a,b,low(b),low(a),[z/d,0,-x/d],uv,colour);
  }
  // Stagger the stone joints between the two continuous dark borders.
  function strip(i,half,A,B,C,rim=true){
    const cuts=j=>[-half,.112-half,-half/3+.116*Math.sin(j*14.32),
      half/3+.098*Math.cos(j*11.83),half-.112,half];
    const joint=(j,P,Q)=>cuts(j).map((d,k)=>{
      const x=P(d);
      if(!j||!Q||k<2||k>3)return x;
      const y=Q(d),r=.153*(1+Math.sin(j*17.391+k*2.713));
      return x.map((q,i)=>q+r*(y[i]-q));
    });
    const a=joint(i,A,B),b=joint(i+1,B,C);
    for(let k=0;k<5;k++)stone.quad(a[k],a[k+1],b[k+1],b[k],up,uv,
      k===0&&rim||k===4?grey:warm[(i*3+k*2)%5]);
    tip(b[0],a[0]);tip(a[5],b[5]);
  }
  return {tip,strip};
}
function northWalk({buf,ground}){
  const {strip,tip}=stones(buf('plain',1256,260));
  const row=r=>u=>{
    const [x,z]=r.at(u);
    return [x,ground(x,z)+level(r,x,z,ground),z];
  };
  for(const {rows,half}of paths){
    for(let i=1;i<rows.length;i++)strip(i-1,half,row(rows[i-1]),row(rows[i]),
      rows[i+1]&&row(rows[i+1]),rows!==threshold.rows||i===1||i===rows.length-1);
    const end=row(rows.at(-1));
    tip(end(half),end(-half));
  }
}
function southWalk({buf,ground,walls,cyl}){
  const stone=buf('plain',1261,284),{strip,tip}=stones(stone);
  // Two graphite steps by the street, then pale stone up to the
  // single threshold. Each edge follows the oblique cut at s=123.
  const point=(u,t,h)=>{
    const [x,z]=foot(u,toe(u)-t);
    return [x,southernY(u,t,ground)+h,z];
  };
  for(const [l,r]of [[0,.425],[.425,lower],[lower,upper]]){
    const A=v=>point(south+v,l,0),B=v=>point(south+v,r,r<lower?0:-.137);
    stone.quad(A(-half),A(half),B(half),B(-half),up,uv,slate);
    tip(B(-half),A(-half));tip(A(half),B(half));
    if(r>=lower)tip(point(south-half,r,0),point(south+half,r,0),.137,grey);
  }
  const row=i=>v=>{
    const u=south+v,t=upper+(toe(u)-door-upper)*i/14;
    return point(u,t,0);
  };
  for(let j=0;j<14;j++){
    const A=row(j),B=row(j+1);
    strip(j,half,A,B,j<13&&row(j+2));
    // Graded beds flank the elevated walk where it meets the arcade.
    for(const k of [-1,1]){
      const a=A(k*half),b=B(k*half);
      const bank=i=>{
        const u=south+k*(half+.44+1.19*i/14);
        const [x,z]=foot(u,door+(toe(u)-door-1.724)*(1-i/14));
        return [x,ground(x,z)-.122,z];
      };
      const away=([x,y,z])=>[x,y-.062,z];
      const q=[away(a),bank(j),bank(j+1),away(b)];
      if(k<0)q.reverse();
      stone.quad(...q,up,uv,k<0?[.148,.214,.078]:[.089,.156,.047]);
    }
  }
  for(const k of [-1,1]){
    const u=south+k*half;
    // Small clipped banks share the path profile. Their base follows
    // the new soil slope, which is higher than the sampled terrain.
    for(let j=0;j<7;j++){
      const d=.44+j*.581,v=u+k*(.327+.058*Math.cos(j));
      const [x,z]=foot(v,d),y=southernY(u,toe(u)-d,ground);
      cyl('hedge',x,y-.766,z,.354,.912+.061*Math.cos((j+1)*k),
        k<0?[.989,1.476,.737]:[.546,.966,.493],7,.287);
    }
    walls.push([...foot(u,door),...foot(u,toe(u)-1.373)]);
    for(const [t,r,h]of [[1.171,.232,.141],[1.497,.207,.136],[1.766,.173,.17]]){
      const v=u+k*(r-.013),[x,z]=foot(v,toe(v)-t);
      const y=southernY(u,t,ground),base=ground(x,z)-.072;
      cyl('plain',x,base,z,r,y+h-base,'#897d6c',6,r*.776);
      cyl('plain',x,y+h,z,r*.782,.051,'#a59c8b',6,r*.339);
    }
  }
}
function garden({ground,box,walls},plants){
  // One continuous grade across the nine uprights. Turn the top rail
  // down into the first post at the planted fork.
  const at=t=>foot(-11.85,-3.234-t),length=8*.562,ink='#393e37';
  const start=ground(...at(0)),slope=(ground(...at(length))-start)/length;
  for(let i=0;i<=8;i++){
    const t=i*.562,[x,z]=at(t),y=ground(x,z)-.034;
    box('metal',x,y,z,.042,start+slope*t+(i?.617:.526)-y,.039,ink,angle);
  }
  function rail(a,b,h,H){
    const [x,z]=at((a+b)/2),y=start+slope*a+h,Y=start+slope*b+H;
    box('metal',x,(y+Y)/2-.02,z,.038,.04,Math.hypot(b-a,Y-y)+.018,
      ink,angle,Math.atan2(Y-y,b-a));
  }
  rail(0,length,.431,.431);
  rail(0,.098,.526,.617);
  rail(.098,length,.617,.617);
  walls.push([...at(0),...at(length)]);
  const lime=[1.935,2.199,.718],dark=[.476,.763,.341];
  function shrub(u,d,s,c=dark){
    const [x,z]=foot(u,d);
    plants.push({x,z,k:2,s,c,azimuth:x});
  }
  for(let k=0;k<19;k++){
    const a=k*2*Math.PI/19;
    shrub(-17.97+2.303*Math.cos(a),-6.944+1.84*Math.sin(a),.901);
    shrub(-17.97+2.641*Math.cos(a),-6.944+2.227*Math.sin(a),.643,lime);
  }
  for(let k=0;k<10;k++)shrub(-11.547,-2.984-k*.581,.762);
  for(let k=0;k<5;k++)shrub(-11.911-.126*k,-1.205-.344*k,.66,lime);
}
export function flagstones(W,plants){
  const b=W.D.buildings[1148];
  if(b?.[1]!==17||b[3]!=='1座'||!bayFront(b[3],W.pts(b[4]),9))return;
  northWalk(W);
  southWalk(W);
  for(const u of [-8.759,south]){
    const [x,z]=foot(u,.075);
    W.box('plain',x,26.354,z,1.926,.977,.235,'#ac9c81',angle);
    W.box('plain',x,27.331,z,1.938,.05,.245,'#d1c6af',angle);
    W.walls.push([...foot(u-half,door),...foot(u+half,door)]);
  }
  garden(W,plants);
}
