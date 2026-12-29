// The 2017 approach is divided. Fit its planted strip west of the game's
// unsplit 687, keeping the original footway clear through the whole bend.
export const approachX=z=>1314.97-(z-94.5)*.5/44.1;
export const markerZ=94.5;
export const onPalmStrip=(x,z)=>z>90.35&&z<122.8&&Math.abs(x-approachX(z))<1.91;

// Rounded hedge ends, a cut-back stone edge and small upright rosettes.
// All rings follow the surveyed crossfall in world coordinates.
export function palmStrip({ground,buf,lin,walls}){
  const edge=buf('plain',1315,96),leaf=buf('hedge',1315,96),red=buf('white',1315,96);
  const ring=[],pi=Math.PI,tau=2*pi;
  for(const side of [1,-1]){
    const a=side===1?120.35:92.84,b=side===1?92.84:120.35;
    for(let i=0;i<8;i++)ring.push([a,pi*i/8+(side===1?0:pi)]);
    for(let i=0;i<18;i++)ring.push([a+(b-a)*i/18,side===1?pi:0]);
  }
  const section=([z,t])=>{
    const point=(r,h)=>{
      const v=z+Math.sin(t)*r,u=approachX(v)+Math.cos(t)*r;
      return [u,ground(u,v)+h,v];
    };
    return [point(1.67,-.17),point(1.67,.115),point(1.55,.13),
      point(1.53,.31),point(1.44,.408),point(0,.394)];
  };
  const dye=['#938a79','#b2a588','#558341','#78a64d','#8eb252'].map(lin);
  for(let i=0;i<ring.length;i++){
    const a=section(ring[i]),b=section(ring[(i+1)%ring.length]);
    const t=ring[i][1];
    walls.push([a[0][0],a[0][2],b[0][0],b[0][2]]);
    for(let j=0;j<5;j++){
      const p=[a[j],b[j],b[j+1],a[j+1]],tilt=[0,1,0,.75,1][j]*pi/2;
      const n=[Math.cos(t)*Math.cos(tilt),Math.sin(tilt),Math.sin(t)*Math.cos(tilt)];
      (j<2?edge:leaf).quad(...p,n,p.map(([x,h,z])=>[x+h,z+h]),dye[j]);
    }
  }
  // The reverse view shows two bands of wine-red leaves surrounding
  // the palm trunks and a short lime nose ahead of the name stone.
  const shades=['#661936','#94234a','#a5365d','#5c1933'].map(lin);
  for(let i=-5;i<48;i++)if(i<-2||i>=0)for(const side of [-1,1]){
    const z=95.39+i*.526+.1*Math.sin(i*4+side),x=approachX(z)+side*(.48+.095*Math.cos(i*1.32));
    const y=ground(x,z)+.34;
    for(let j=0;j<6;j++){
      const t=j*tau/6+i*.79,c=Math.cos(t),s=Math.sin(t);
      const p=(w,h,r)=>[x+r*c-w*s,y+h,z+r*s+w*c],v=(i<0?.36:.5)+.13*Math.cos(j*4.75+1.7*i);
      red.quad(p(-.04,0,0),p(-.144,v*.62,.27),p(0,v,.46),p(.129,v*.61,.27),
        [-c*.74,.673,-s*.74],[[0,0],[0,.5],[.5,1],[1,.5]],shades[(i+j+8)%4],undefined,[.52,.82,1,.92]);
    }
  }
}
