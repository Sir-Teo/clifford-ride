// The short service approaches alongside the red court. Distances in
// the 12座 hall frame. See docs/horizon-fork.md for the visible limits.
export const split=2.057,link=4.43;
const white='#e7e4d9',uv=[[0,0],[1,0],[1,1],[0,1]];
const up=[0,1,0],mix=(a,b,t)=>a+(b-a)*t;
const foot=(e,u,d)=>[e.x+e.dx*u-e.dz*d,e.z+e.dz*u+e.dx*d];
const branch=(l,r,a,L,R,A,n,step=0)=>({l,r,a,L,R,A,n,step});
// The service wall of 13 meets the short walk at an angle. Cut the
// terminal edge to match. The other two arms are almost perpendicular.
export const walks=[
  branch(20.876,22.796,link,18.79,24.633,split,13),
  branch(18.79,20.876,split,16.69,18.55,-11.31,36),
  branch(20.876,22.796,split,21.887,23.228,-21.94,56),
  branch(22.796,24.633,split,23.906,25.586,-1.242,14,.76)
];
const across=(b,t,k)=>mix(mix(b.l,b.L,t),mix(b.r,b.R,t),k);
export function branchPoint(b,t,k=.5){
  return [across(b,t,k),mix(b.a,b.A+b.step*k,t)];
}
function height(b,d){
  const s=b===walks[1]?Math.min(1,Math.max(0,(-d-6.62)/4.69)):0;
  return .044+s*.268;
}
export function forkLift(u,d){
  if(u<16.69||u>25.586||d< -21.94||d>link)return 0;
  for(const b of walks){
    if(d>b.a||d<b.A)continue;
    // Each arm is convex. Clip directly against the oblique 13座 sill
    // and use the actual length of each side for its own edge.
    if(b.step&&(d-b.A)*(b.R-b.L)<(u-b.L)*b.step-1e-9)continue;
    const t=(b.a-d)/(b.a-b.A),T=b.step?(b.a-d)/(b.a-b.A-b.step):t;
    if(u>=mix(b.l,b.L,t)-1e-9&&u<=mix(b.r,b.R,T)+1e-9)return height(b,d);
  }
  return 0;
}
export function forkClear(u,d){
  return u>12.11&&u<26.884&&d> -22.92&&d<link;
}
export function forkGarden({buf,lin,ground,walls,cyl},e,items){
  const plan=(u,d)=>foot(e,u,d);
  const at=(u,d)=>ground(...plan(u,d));
  const v=(u,d,h=0)=>{const [x,z]=plan(u,d);return [x,ground(x,z)+h,z]};
  const plain=buf('plain',e.x,e.z);
  const face=(a,b,c,d,n,t)=>plain.quad(a,b,c,d,n,uv,lin(t));
  const plant=(u,d,k,s,c=[.263,.469,.197],stretch=1)=>{
    const [x,z]=plan(u,d);
    items.push({x,z,s,k,c,stretch,azimuth:u*2.115});
  };
  function skirt(a,b){
    const lower=([x,,z])=>[x,ground(x,z)-.068,z];
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
    face(lower(a),lower(b),b,a,[-dz/len,0,dx/len],'#bab6a3');
  }
  function border(b,k,t,T,first){
    // White concrete retaining lips at the ends of the two descents.
    const pos=(f,q,h=0)=>{
      const [u,d]=branchPoint(b,f,q),rise=h+height(b,d);
      return v(u,d,rise);
    };
    const end=k?1.068:-.068;
    const h=b===walks[1]?.453:.375;
    const a=pos(t,k,h),c=pos(T,end,h),p=pos(T,k,h),q=pos(t,end,h);
    const wall=(a,b)=>{
      const A=[a[0],a[1]-h-.46,a[2]],B=[b[0],b[1]-h-.46,b[2]];
      const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
      face(A,B,b,a,[-dz/len,0,dx/len],'#cfcbb9');
    };
    const panel=k?[a,q,c,p]:[q,a,p,c];
    face(...panel,up,white);
    const [l,r,R,L]=panel;
    wall(L,l);
    wall(r,R);
    if(first)wall(l,r);
    if(T===1)wall(R,L);
    walls.push([a[0],a[2],p[0],p[2]]);
  }
  for(const [i,b] of walks.entries()){
    const count=i===0?8:i===2?3:4,threshold=i===1?23:i===3?5:b.n;
    // Wider pale flags on the narrow centre strip. Vary the internal
    // joints without changing the grass edges or either retaining wall.
    const row=j=>Array.from({length:count+1},(_,k)=>{
      const shift=i===2&&k&&k<count ? .052*Math.sin(7*j+11*k) : 0;
      const [u,d]=branchPoint(b,j/b.n,k/count+shift);
      return v(u,d,height(b,d));
    });
    let prev=row(0);
    for(let j=0;j<b.n;j++){
      const next=row(j+1);
      for(let k=0;k<count;k++){
        const tint=(k+j)%3===0?'#c4b79e':(k+j)%3===1?'#c7bea8':'#c2b599';
        face(prev[k],prev[k+1],next[k+1],next[k],up,tint);
      }
      if(j>=threshold)for(const k of [0,1])border(b,k,j/b.n,(j+1)/b.n,j===threshold);
      else{
        skirt(next[0],prev[0]);
        skirt(prev[count],next[count]);
      }
      if(j+1===b.n&&i)skirt(next[count],next[0]);
      prev=next;
    }
  }
  function lamp(u,d){
    const [x,z]=plan(u,d),y=at(u,d);
    cyl('metal',x,y-.102,z,.065,.342,'#242827',8);
    cyl('shoreLens',x,y+.237,z,.065,.107,'#fff5dd',8);
    cyl('metal',x,y+.342,z,.093,.079,'#282c2b',8,.047);
    walls.push([x-.057,z,x+.057,z]);
  }
  lamp(18.713,4.025);lamp(23.64,-9.336);
  // Small trees with narrow stems and pale clipped crowns on the lawn.
  for(const [u,d] of [[20.142,-3.995],[23.167,-.782]]){
    const [x,z]=plan(u,d),y=at(u,d);
    cyl('plain',x,y-.1,z,.052,2.405,'#514038',7,.035);
    for(const a of [-1,1])for(const b of [-1,1])
      items.push({x:x+a*.232,z:z+b*.238,k:2,s:.814,c:[.629,.707,.436],lift:y-ground(x+a*.232,z+b*.238)+2.099,
        stretch:.646,azimuth:a+b*1.35});
    walls.push([x-.065,z,x+.065,z]);
  }
  for(const [u,d,k,s] of [[14.76,.5,1,.862],[15.84,-2.163,1,.776],[15.198,-5.387,1,.68],
    [19.757,-8.48,1,.53],[24.547,-7.681,1,.65],[20.457,-14.319,0,.693],[25.31,-14.133,1,.857],
    [26.421,-17.11,0,.78],[19.875,-19.331,0,.698],[24.967,-19.72,1,.793]])plant(u,d,k,s);
  for(let j=0;j<13;j++)for(let i=0;i<4;i++){
    const u=12.81+i*.766,d=3.111-j*.744;
    plant(u,d,i===1&&j%5===1?1:2,.771+.122*Math.sin(u+j),[.174,.383,.159]);
  }
  for(let i=0;i<10;i++){
    plant(18.135-.172*i,1.274-.811*i,2,.758);
    plant(26.277-.294*i,1.579+.578*i,2,.774);
    plant(19.744+.124*i,-10.729-i*.808,2,.824);
    plant(24.696+.233*i,-10.36-i*.858,2,.81);
  }
}
