// Inferred finishes for exposed retaining walls. Keep the original plaster
// behind them and the existing floor datum, steps and collision outlines.
export function hillsideBase({buf,lin,ground},{a,b,hi,elevation,stone}){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(L<.6||!elevation||elevation.party)return;
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,n=[-dz,0,dx];
  const P=(u,y,d)=>[a[0]+dx*u-dz*d,y,a[1]+dz*u+dx*d];
  const grade=(u,d)=>ground(a[0]+dx*u-dz*d,a[1]+dz*u+dx*d);
  const {cells,sideDoor}=elevation,w=L/cells.length,door=(sideDoor+.5)*w;
  // A horizontal plinth runs into the slope. Sample intermediate grade
  // too, as the lowest corner need not be at either end of the wall.
  const count=Math.ceil(L/.7);
  let low=Infinity;
  for(let i=0;i<=count;i++)low=Math.min(low,grade(i*L/count,.02));
  if(hi-low<1.25)return;

  const Q=buf('plain',a[0],a[1]),uv=[[0,0],[1,0],[1,1],[0,1]];
  const course=stone.map(c=>c*.67),joint=stone.map(c=>c*.43);
  const bottom=low-.29;
  const face=(l,r,y,Y,d,c)=>Q.quad(P(l,y,d),P(r,y,d),P(r,Y,d),P(l,Y,d),n,uv,c);
  const spans=sideDoor>=0?[[0,door-1.65],[door+1.65,L]]:[[0,L]];
  for(const [l,r] of spans){
    if(r-l<.14)continue;
    face(l,r,bottom,hi-1.02,.014,course);
    for(let y=hi-1.02;y>low;y-=1.16)face(l,r,y-.028,y,.025,joint);
    for(let i=1;i<cells.length;i++){
      const u=i*w;
      if(u>l+.02&&u<r-.02&&grade(u,.03)<hi-.42)
        face(u-.014,u+.014,bottom,hi-.16,.03,joint);
    }
  }

  // Folded metal vents at the high edge of the plinth. The mesh sits
  // behind a raised reveal, with four separate downward sloping blades.
  if(w<1.7)return;
  let last=-Infinity;
  for(let i=0;i<cells.length;i++){
    const u=(i+.5)*w;
    if(cells[i]==='stair'||(sideDoor>=0&&Math.abs(u-door)<2.15)||u-last<4.7)continue;
    let high=-Infinity;
    for(let j=-2;j<=2;j++)for(const d of [.01,.12])
      high=Math.max(high,grade(u+j*.25,d));
    if(hi-high<1.25)continue;
    last=u;
    const M=buf('metal',a[0],a[1]),frame=lin('#a19e91'),blade=lin('#777d79');
    const rim=(h,v,d)=>[[-h,-v],[h,-v],[h,v],[-h,v]].map(([x,y])=>P(u+x,hi-.63+y,d));
    const outer=rim(.49,.247,.007),lip=rim(.452,.21,.084),back=rim(.417,.175,.018);
    face(u-.417,u+.417,hi-.805,hi-.455,.018,lin('#333736'));
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      const [s,t]=[[0,-1],[1,0],[0,1],[-1,0]][j];
      const normal=f=>[(s*dx*f-dz)*Math.SQRT1_2,t*f*Math.SQRT1_2,(s*dz*f+dx)*Math.SQRT1_2];
      M.quad(outer[j],outer[k],lip[k],lip[j],normal(1),uv,frame);
      M.quad(lip[j],lip[k],back[k],back[j],normal(-1),uv,blade);
      const y=hi-.793+j*.084;
      M.quad(P(u-.417,y,.069),P(u+.417,y,.069),P(u+.417,y+.068,.025),
        P(u-.417,y+.068,.025),[-dz*.84,.5426,dx*.84],uv,blade);
    }
  }
}
