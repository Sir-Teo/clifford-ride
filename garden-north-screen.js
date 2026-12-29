// The west end of 绿怡花园十九街. Keep the existing northbound walks
// open at the zebras on 鸿福路. Coordinates in docs/garden-north-screen.md.
const runs=[[124.8,-587.46,152.45,-587.31],[158.7,-587.28,168.86,-586.69]];
// South edge of road 569's 2.1 m pavement. Match the slight road skew.
const edge=x=>-590.68+(x-155.6)*.3/65.2;
const taper=1.7;
// The eastern crossing meets road 11 at an angle. Follow the outer
// pavement edge (4.5 m half-road + 2.1 m sidewalk), then stop in the verge.
const skew=6.7/16.2,offset=6.6*Math.hypot(1,skew),depth=1.16;
const eastEdge=x=>-597.2+(x-165.1)*skew+offset;
// Leave soil around the tree at (172.4,-586.6) between the two approaches.
const eastSpans=[[169.84,172],[172.84,174.72]],inset=.32;
export function gardenNorthLift(x,z){
  if(x>=169.84&&x<=174.72){
    const t=(z-eastEdge(x))/depth;
    const [lo,hi]=eastSpans[x<172.4?0:1];
    return t>=0&&t<=1&&x>=lo+inset*t&&x<=hi-inset*t?.275-.215*t:0;
  }
  if(x<154.2||x>157)return 0;
  const t=(z-edge(x))/taper;
  return t>=0&&t<=1&&Math.abs(x-155.6)<=1.4-.3*t?.275-.215*t:0;
}
export function gardenNorthScreen({ground,box,buf,walls}){
  const apron=[[154.2,0],[154.5,1],[156.7,1],[157,0]].map(([x,t])=>{
    const z=edge(x)+t*taper;
    return [x,ground(x,z)+.281-.215*t,z];
  });
  buf('pave',155.6,-590).quad(...apron,[0,.992,.125],apron.map(([x,,z])=>[x/2,z/2]),[.65,.56,.48]);
  for(const [lo,hi] of eastSpans){
    const east=[[lo,0],[lo+inset,1],[hi-inset,1],[hi,0]].map(([x,t])=>{
      const z=eastEdge(x)+t*depth;
      return [x,ground(x,z)+.281-.215*t,z];
    });
    buf('pave',172,-587).quad(...east,[-.075,.981,.182],east.map(([x,,z])=>[x/2,z/2]),[.65,.56,.48]);
  }
  const iron='#293229',rail=buf('rail',139,-587),dark=[.026,.034,.027];
  for(const [x,z,X,Z] of runs){
    const length=Math.hypot(X-x,Z-z),count=Math.ceil(length/2.39),pitch=length/count;
    const yaw=Math.atan2(z-Z,X-x);
    const line=t=>[x+(X-x)*t,z+(Z-z)*t];
    walls.push([x,z,X,Z]);
    for(let i=0;i<=count;i++){
      const [u,v]=line(i/count),h=ground(u,v);
      box('metal',u,h-.097,v,.091,1.826,.091,iron,yaw);
      if(!i||i===count)box('plain',u,h-.155,v,.21,.451,.21,'#a89c85',yaw);
      if(!i)continue;
      const [a,b]=line((i-1)/count),y=ground(a,b);
      rail.quad([a,y+.116,b],[a,y+1.585,b],[u,h+1.585,v],[u,h+.116,v],
        [Math.sin(yaw),0,-Math.cos(yaw)],[[0,0],[0,1],[2,1],[2,0]],dark);
      for(const k of [.147,1.537])
        box('metal',(a+u)/2,(h+y)/2+k,(v+b)/2,pitch+.019,.047,.056,iron,yaw,0,Math.atan2(h-y,pitch));
      // Vines thin near the lower rail. Small gaps reveal the ironwork.
      const M=(a+u)/2,N=(b+v)/2;
      const lift=.51+.156*Math.sin(2.72*i);
      box('hedge',M,(h+y)/2+lift,N-.04,pitch-.047,1.68-lift,.57,'#8fa872',yaw);
      box('hedge',M,(h+y)/2-.137,N-.44,pitch+.013,.488,.612,'#afca86',yaw);
    }
  }
}
