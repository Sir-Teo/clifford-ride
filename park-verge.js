// Photo 4, the little patch of earth beside the north end of the court.
// d runs south along the path and u runs towards the tortoise (west).
export function parkVerge({floor,margin,lin,rng,buf}){
  const random=rng(404),uv=[[0,0],[0,1],[1,1],[1,0]];
  const [x,,z]=floor(-4,1),grass=buf('qianseLeaves',x,z),iron=buf('walkIron',x,z);
  const green=['#395434','#435630','#7c8c59','#587043','#455f43'].map(c=>lin(c));
  // Tightly spaced rosettes on the garden side. The leaves splay out
  // sideways, with just a few bent and yellow blades over the bare clay.
  for(let row=-6.17;row< -1.91;row+=.17){
    for(let col=margin(row)+.29;col<3.65;col+=.218){
      const d=row+.1*random(),u=col+.14*random();
      if(u<margin(d)+.21)continue;
      const size=.242+random()*.157;
      for(let j=0;j<11;j++){
        const a=2.396*j+1.38*random(),c=Math.cos(a),s=Math.sin(a);
        const L=size*(.75+.52*random()),w=.007+.006*random();
        const v=(t,i)=>{
          const r=L*t*(.41+.52*t),b=w*i*Math.sin(.22+2.89*t);
          return floor(d+c*r-s*b,u+s*r+c*b,.006+L*(1.91*t-1.54*t*t));
        };
        const color=random()<.03?lin('#907240'):green[j%5],normal=[-.68*c,.73,-.68*s];
        for(let k=0;k<3;k++){
          const t=k/3,f=t+1/3;
          grass.quad(v(t,-1),v(t,1),v(f,1),v(f,-1),normal,uv,color,undefined,
            [.18+t,.14+.65*t,.14+.65*f,.18+f]);
        }
      }
    }
  }
  // Gravel and fragments of fallen leaves in the worn margin.
  for(let i=0;i<380;i++){
    const d=-6.5+3.91*random(),o=.061+.272*random();
    const h=.036-(o-.039)*.06,r=.004+random()**3*.038;
    const p=(s,t,y)=>floor(d+s*r,margin(d+s*r)+o+t*r,h+y);
    const c=['#805339','#644739','#be9857','#cea583'][i%4];
    grass.quad(p(-1,0,0),p(0,1,0),p(.86,.54,.009),p(0,-.5,0),
      [0,1,0],uv,lin(c),undefined,[.61,.75,1,.57]);
  }
  // Low boundary cord tied to the small posts. Trace the edge through
  // the bend so the cord cannot cross the cycle line.
  const point=d=>floor(d,margin(d)+.115,.353);
  const peg=d=>{
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,b=a+Math.PI/3;
      const p=(t,h)=>floor(d+.022*Math.cos(t),margin(d)+.115+.022*Math.sin(t),h);
      iron.quad(p(a,-.03),p(b,-.03),p(b,.417),p(a,.417),[-Math.sin(a+.52),0,Math.cos(a+.52)],
        uv,lin('#875c48'));
    }
  };
  const posts=[-6.14,-2.84,-1.73];
  for(const d of posts)peg(d);
  for(let i=1;i<posts.length;i++){
    // Suspend each length between two pegs, with a shallow catenary.
    const a=point(posts[i-1]),b=point(posts[i]);
    const p=(t,h)=>[a[0]+(b[0]-a[0])*t,
      a[1]+(b[1]-a[1])*t+.173*(Math.cosh(2*t-1)-Math.cosh(1))+h,
      a[2]+(b[2]-a[2])*t];
    for(let j=0;j<16;j++){
      const t=j/16,v=(j+1)/16;
      iron.quad(p(t,0),p(v,0),p(v,.008),p(t,.008),[0,.22,-.97],uv,lin('#342e29'));
    }
  }
}
