// Two interpretations of the wrought gates seen together in the property
// gallery. Work outwards from the joint, mirroring both leaves. Dimensions
// and colour assignments are estimates. See docs/garden-casements.md.
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function scrollGate({buf,metal,front,side,gate,edge,y,half,body,gilt}){
  const iron=buf('metal',gate,edge),normal=[0,0,front];
  const black=[.019,.023,.022],bronze=[.494,.288,.076];
  const top=s=>body+.157*(1+Math.cos(Math.PI*s/half));
  const P=(u,h,d)=>[gate+side*u,y+h,edge+front*d];
  const rail=(s,h,w,H,d)=>metal(gate+side*s,h,0,w,H,d,'#212825');
  // Fold the iron ribbon down one edge to keep the scroll visible from
  // along the street. Use the same vertex at the joins between segments.
  function ribbon(points,r,d,c){
    const section=(q,i)=>{
      const [a,b]=points[Math.max(0,i-1)],[A,B]=points[Math.min(points.length-1,i+1)];
      const L=Math.hypot(A-a,B-b),u=(B-b)/L,v=(a-A)/L;
      const [s,h]=q;
      return [P(s-r*u,h-r*v,d),P(s+r*u,h+r*v,d),P(s+r*u,h+r*v,-d),[side*u,v,0]];
    };
    let prev=section(points[0],0);
    for(let i=1;i<points.length;i++){
      const p=section(points[i],i);
      iron.quad(prev[0],prev[1],p[1],p[0],normal,uv,c,undefined,[.74,1,1,.74]);
      iron.quad(prev[1],prev[2],p[2],p[1],prev[3],uv,c);
      prev=p;
    }
  }
  function scroll(s,h,sign,r,c){
    const pts=[[s,h]];
    for(let i=0;i<=16;i++){
      const a=Math.PI*2.38*i/16,w=r*(1-.84*i/16);
      pts.push([s+sign*(r-w*Math.cos(a)),h+1.38*r+w*Math.sin(a)]);
    }
    ribbon(pts,.009,.018,c);
  }
  const pts=Array.from({length:16},(_,i)=>{
    const u=.043+(half-.086)*i/15;
    return [u,top(u)];
  });
  ribbon(pts,.026,.035,black);
  ribbon(pts.map(([u,h])=>[u,h-.128]),.014,.026,black);
  for(const u of [.043,half-.043])rail(u,.138,.056,top(u)-.117,.065);
  const count=Math.round((half-.086)/.145),step=(half-.086)/count;
  for(let i=0;i<count;i++){
    const u=.043+step*i;
    if(i)rail(u,.183,.024,top(u)-.171,.029);
    // A row of rings sits between the two bottom rails.
    const r=.055;
    ribbon(Array.from({length:11},(_,j)=>[u+step/2+r*Math.cos(j*Math.PI/5),
      .243+r*Math.sin(j*Math.PI/5)]),.007,.015,black);
    if(i>0&&i%2===0){
      rail(u,.74,.042,.079,.044);
      for(const s of [-1,1])scroll(u,.804,s,.055,gilt?bronze:black);
    }
  }
  // The high pair of opposed curls rises from the meeting stile. A
  // smaller pair stands over the next opening, following the falling rail.
  const crest=gilt?bronze:black;
  for(const [s,r] of [[.061,.137],[.343,.092],[.549,.067]]){
    const h=top(s);
    scroll(s,h,1,r,crest);
    if(s>.1)scroll(s,h,-1,r*.62,crest);
  }
  ribbon([[.047,top(.047)],[.104,body+.378],[.202,body+.428],
    [.316,body+.377],[.396,top(.396)]],.011,.021,crest);
}
