// Opposite the shuttle queue, 26 October 2025. Compare the third and
// fourth CTWiki views linked in docs/transport-roof.md. The low stop rail
// is distinct from the taller hoop fence between the two carriageways.
export const stopSections=[[4.2,12.8],[15.7,27.2],[32,45.6],[48.6,59.7],[65,75.6]];
const edge=u=>20.14-u*.008375;
export function stopRailing({env,pos,yaw}){
  const foot=u=>{
    const [x,,z]=pos(u,0,edge(u));
    return env.ground(x,z)+.26;
  };
  const angle=yaw+Math.atan(.008375);
  const block=(u,y,w,h,d,c,tilt=0)=>env.box('metal',...pos(u,y,edge(u)),w,h,d,c,angle,0,tilt);
  for(const [start,end] of stopSections){
    const n=Math.round((end-start)/3.05),pitch=(end-start)/n;
    for(let i=0;i<=n;i++){
      const u=start+i*pitch,g=foot(u);
      block(u,g-.174,.282,.232,.289,'#303135');
      block(u,g+.058,.083,.385,.083,'#cbd0cd');
      block(u,g+.443,.106,.033,.106,'#abb2b5');
      block(u,g+.366,.088,.042,.087,i===0||i===n?'#c97a4e':'#798ca4');
      if(i===n)continue;
      const lift=foot(u+pitch)-g,tilt=Math.atan2(lift,pitch);
      for(const h of [.108,.36])
        block(u+pitch/2,g+h+lift/2,Math.hypot(pitch,lift),.037,.038,'#d4d6ce',tilt);
      for(let j=1;j<9;j++)block(u+j*pitch/9,g+.144+j*lift/9,.034,.223,.035,'#b1b9bc');
    }
    const middle=(start+end)/2,[x,,z]=pos(middle,0,edge(middle));
    env.solid(x,z,end-start+.28,.28,angle);
  }
}

// Utility plates made of ribbed steel, set into the concrete at the
// entrance. Align each frame to the same road triangle as the paint.
export function boardingCovers(paint,p,lin){
  const rect=(a,b,c,d,colour)=>{
    paint.quad(p(a,b),p(a,d),p(c,d),p(c,b),[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],lin(colour));
  };
  for(const [u,v] of [[35.8,3.93],[72.85,4.31],[36.72,16.29]]){
    const n=6;
    rect(u-1.24,v-.446,u+1.24,v-.4,'#494c47');
    rect(u-1.24,v+.4,u+1.24,v+.446,'#4e5049');
    for(let j=0;j<n;j++){
      const a=u-1.24+j*2.48/n,b=a+2.48/n;
      const tone=j%2?'#837d72':'#79766e';
      rect(a,v-.4,a+.025,v+.4,'#444545');
      let left=a+.025;
      for(let k=0;k<4;k++){
        const x=a+.075+k*.085;
        rect(left,v-.4,x,v+.4,tone);
        rect(x,v-.4,x+.021,v+.4,'#5d5c55');
        left=x+.021;
      }
      rect(left,v-.4,b,v+.4,tone);
    }
  }
}
