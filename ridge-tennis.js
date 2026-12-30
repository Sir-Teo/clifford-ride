// Single north–south court east of the formal garden. The earlier
// Wayback tiles separate the doubles lines from the dark surround.
const x=815,z=226;
export function tennisLift(X,Z){
  if(X>=806&&X<=824&&Z>=208&&Z<=244)return .11;
  if(X>=784&&X<806&&Z>=224.9&&Z<=227.1)return .093;
  return 0;
}

export function ridgeTennis({ground,buf,lin,mats,box,walls}){
  const y=ground(x,z)+.11;
  const surface=buf('plain',x,z);
  function panel(l,r,t,b,h,colour){
    const p=[[x+l,y+h,z+t],[x+l,y+h,z+b],[x+r,y+h,z+b],[x+r,y+h,z+t]];
    surface.quad(...p,[0,1,0],p.map(([u,,v])=>[u,v]),lin(colour));
  }
  panel(-9,9,-18,18,0,'#355a48');
  const L=11.885,D=5.485,S=4.115,w=.037;
  panel(-D,D,-L,L,.009,'#43765c');
  const line=(l,r,t,b)=>panel(l,r,t,b,.02,'#e9e8d5');
  for(const side of [-1,1]){
    for(const half of [S,D])line(half*side-w,half*side+w,-L+w,L-w);
    line(-D-w,D+w,L*side-w,L*side+w);
    line(-S+w,S-w,6.4*side-w,6.4*side+w);
    line(-w,w,(L-w-.05)*side-.05,(L-w-.05)*side+.05);
  }
  line(-w,w,-6.4+w,6.4-w);
  // Reuse the estate court mesh. Tension falls towards the white strap.
  const mesh=mats?.cultureMesh&&buf('cultureMesh',x,z);
  const tape=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const s of [-1,1]){
    const u=x+6.4*s;
    box('metal',u,y,z,.095,1.11,.095,'#1e332b');
    const pt=(i,h)=>[x+(u-x)*i,y+.929+.137*i*i+h,z];
    for(let i=0;i<4;i++){
      const a=i/4,b=(i+1)/4;
      const low=t=>[x+(u-x)*t,y+.059,z];
      mesh?.quad(low(a),low(b),pt(b,-.058),pt(a,-.058),[0,0,s],
        [[0,0],[6,0],[6,3],[0,3]],lin('#232b26'));
      tape.quad(pt(a,-.058),pt(b,-.058),pt(b,0),pt(a,0),[0,0,s],uv,lin('#f5f3ed'));
    }
  }
  // The centre strap runs around both faces of the net to the anchor.
  for(const s of [-1,1]){
    const p=(u,h)=>[x+s*u,y+h,z+s*.012];
    tape.quad(p(-.025,0),p(.025,0),p(.025,.93),p(-.025,.93),[0,0,s],uv,lin('#eeeada'));
  }
  walls.push([x-6.45,z,x+6.45,z]);
  // The short light strip west of the net fades into tree cover.
  // Follow the two terrain diagonals x+z=1018 and 1030 and the
  // intervening grid boundary. A straight crosscut at x=804 loses
  // the ridge under the centre of the path.
  const path=buf('pave',794,z);
  const edge=(u,d)=>[u,ground(u,z+d)+.093,z+d];
  let a=edge(784,-1.1),b=edge(784,1.1);
  for(const [u,d] of [[792,1.1],[794,0],[804,1.1],[806,0]]){
    const c=edge(u-d,1.1),f=edge(u+d,-1.1);
    path.quad(a,b,c,f,[0,1,0],[a,b,c,f].map(([X,,Z])=>[X*.52,Z*.52]),lin('#c6ac86'));
    a=f;b=c;
  }
}
