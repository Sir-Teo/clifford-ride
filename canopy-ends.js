// 学院路 by 十八街, looking west. The photograph puts a low striped
// block inside each western support and a taller post outside. Dimensions
// are estimated relative to the column. The two east columns stay clear.
export function canopyEnds({ground,box,walls},x,girders){
  const rubber='#232429',amber='#e9a935',edge='#45464a';
  const stop=(z,w,d)=>{
    const p=[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]];
    for(let i=0;i<4;i++)walls.push([...p[i],...p[(i+1)%4]]);
  };
  for(const [i,axis] of girders.entries()){
    const inward=i===0?1:-1,z=axis+inward*.71,Z=axis-inward*.58;
    const y=ground(x,z),Y=ground(x,Z);
    // The shoulder stands slightly proud of the upper courses.
    box('white',x,y-.088,z,.58,.23,.414,rubber);
    box('white',x,y+.142,z,.56,.025,.402,edge);
    box('white',x,y+.167,z,.534,.145,.391,amber);
    box('white',x,y+.312,z,.507,.145,.375,rubber);
    box('white',x,y+.457,z,.498,.132,.37,amber);
    box('white',x,y+.589,z,.485,.015,.358,'#f4bf4d');
    stop(z,.29,.207);

    box('metal',x,Y-.079,Z,.224,.113,.224,rubber);
    for(const u of [-.083,.083])for(const v of [-.083,.083])
      box('metal',x+u,Y+.034,Z+v,.022,.015,.022,'#76746b');
    box('metal',x,Y+.034,Z,.121,.198,.121,rubber);
    for(let j=0;j<6;j++){
      const w=j%2?.121:.125;
      box('metal',x,Y+.232+j*.092,Z,w,.092,w,j%2?rubber:amber);
    }
    box('metal',x,Y+.784,Z,.129,.025,.129,edge);
    stop(Z,.112,.112);
  }
}

// One chain-link panel immediately south of the existing z=-523 pier.
// Both masonry piers and the original wall collision belong to gardenLane.
export function canopyMesh({ground,buf,lin,box},a,b,X,U){
  const L=b-a,H=ground(X,a),delta=ground(U,b)-H;
  const yaw=Math.atan2(U-X,L),pitch=-Math.atan2(delta,Math.hypot(L,U-X));
  const x=(X+U)/2,z=(a+b)/2,len=Math.hypot(L,U-X,delta)-.37;
  const steel='#717574',wire=buf('metal',x,z);
  box('plain',x,H+delta/2-.11,z,.168,.308,len,'#b3afa1',yaw,pitch);
  for(const h of [.248,1.65])
    box('metal',x,H+delta/2+h-.022,z,.047,.044,len,steel,yaw,pitch);
  for(const f of [.055,.5,.945]){
    box('metal',X+(U-X)*f,H+delta*f+.19,a+L*f,.048,1.503,.048,steel);
  }
  // Crossed single strips, clipped at the frame. A few millimetres of
  // depth separate the two wire directions. Metal is double-sided.
  const span=L-.43,height=1.402,step=.128,uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const dir of [-1,1]){
    const color=lin(dir>0?'#61665e':'#777973');
    const point=(u,v)=>{
      const f=(.215+(dir>0?u:span-u))/L;
      return [X+(U-X)*f+.005*dir,H+delta*f+.248+v,a+L*f];
    };
    for(let c=-Math.floor(height/step)*step;c<span;c+=step){
      const l=Math.max(0,c),r=Math.min(span,c+height);
      if(r-l<.015)continue;
      wire.quad(point(l,l-c-.006),point(r,r-c-.006),point(r,r-c+.006),point(l,l-c+.006),
        [-dir*Math.cos(yaw),0,dir*Math.sin(yaw)],uv,color);
    }
  }
}
