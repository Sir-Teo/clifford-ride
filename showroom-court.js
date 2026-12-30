import {paveCourt} from './court-paving.js';
import {vwMark} from './showroom-glass.js';

const surface=.097;
export function showroomLift(x,z,courts){
  if(x<1170||z< -834||z> -741||x>1296)return 0;
  for(const {x:X,z:Z,a,b,l,r,v} of courts){
    const u=(x-X)*a+(z-Z)*b,d=(z-Z)*a-(x-X)*b;
    if(u>=l&&u<=r&&d>=0&&d<=v)return surface;
  }
  return 0;
}

export function serviceTree(t,courts){
  if(t.k!==0||t.x!==1194.8||t.z!==-799.9||!courts.some(c=>c.west))return;
  // The service portal opens onto the yard. Keep the tree on the outer
  // side of the approach, clear of every bay.
  t.x=1197.82;t.z=-821.74;
}

export function showroomCourt(W,f,west){
  const {x,z,a,b,pt,ground,block,stop,plate}=f;
  const l=west?-7:-1.75,r=west?49:52,v=west?29:28;
  const B=W.buf('lane',x,z),P=W.buf('white',x,z);
  const q=(u,d,lift=0)=>pt(u,ground(u,d)+surface+lift,d);
  // Split only at the edge of the red patch and at terrain triangles.
  const corner=(u,d)=>[x+a*u-b*d,z+b*u+a*d];
  const slab=(i,j,U,D,colour=[.63,.661,.69])=>
    paveCourt(W,[corner(i,j),corner(i,D),corner(U,D),corner(U,j)],surface,colour,.2,B);
  if(west){
    slab(l,0,r,19.5);
    slab(l,19.5,-1,v);
    slab(-1,19.5,26,v,[.89,.29,.23]);
    slab(26,19.5,r,v);
  }else slab(l,0,r,v);
  // Parking rows follow the modelled cars and their slight skew to the
  // buildings. The gaps at the portals keep both entrance aisles open.
  const line=(u,d,U,D)=>{
    const n=Math.ceil(Math.hypot(u-U,d-D)),dx=(D-d)*.047/n,dz=(u-U)*.047/n;
    const p=(i,s)=>q(u+(U-u)*i/n+dx*s,d+(D-d)*i/n+dz*s,.014);
    for(let j=0;j<n;j++)P.quad(p(j,1),p(j+1,1),p(j+1,-1),p(j,-1),[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],[.58,.59,.54]);
  };
  function row(left,n,d,m=0){
    const right=left+n*2.71;
    const z=u=>d+m*(u-left);
    for(let j=0;j<=n;j++){
      const u=left+j*2.71;
      line(u,z(u)-2.56,u,z(u)+2.56);
    }
    for(const t of [-2.6,2.6])line(left,z(left)+t,right,z(right)+t);
  }
  if(west){
    row(-6.83,12,4.62,.0331);
    row(25.11,8,17,.0359);
    row(-6.83,3,15.84,.0251);
    const y=ground(11.89,26.25);
    block(11.89,y-.5,26.25,2.56,11.94,.68,'#e2e2d9','plain');
    for(let k=1;k<6;k++)block(11.89,y+k*1.68,26.25,2.58,.024,.691,'#9fa7a9');
    stop(11.89,26.25,2.56,.68);
    plate('',11.89,y+10.03,26.622,1.93,1.93,{draw:vwMark,glow:.37});
    plate(['大众进口汽车','Volkswagen'],11.89,y+7.96,26.621,2.27,.781,{fg:'#223142',glow:.27});
    // Small glazed gatehouse beside the white pylon.
    const h=ground(8.57,24.8);
    block(8.57,h-.38,24.8,3.8,1.37,2.63,'#a2abb0','plain');
    block(8.57,h+.94,24.8,3.72,1.8,2.54,'#394c58');
    block(8.57,h+2.72,24.8,4.14,.337,3.17,slate);
    for(const u of [6.71,7.88,9.21,10.43])for(const d of [23.56,26.04])
      block(u,h+.95,d,.083,1.78,.09,'#adb2ac');
    stop(8.57,24.8,3.8,2.63);
  }else{
    row(-1.7,4,6);
    row(38.78,4,6);
    row(14.52,13,17.19);
    row(14.52,13,22.77);
  }
  return {west,x,z,a,b,l,r,v};
}
const slate='#515961';
