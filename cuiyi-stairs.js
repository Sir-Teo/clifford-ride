// Paired entrances along 绿怡十五街, 绿怡十六街 and 绿怡十七街. Their stepped
// canopies and central stucco relief are visible across the parking row.
export function courtStair(site,e){
  if(site?.roadIndex===594&&site.street==='绿怡十一街'&&e)return true;
  if(site?.roadIndex===595&&site.street==='绿怡十二街'&&e)return true;
  if(site?.roadIndex===596&&site.street==='绿怡十三街'&&e)return true;
  if(site?.roadIndex===597&&site.street==='绿怡十五街'&&e)return true;
  if(site?.roadIndex===598&&site.street==='绿怡十六街'&&e)return true;
  return site?.roadIndex===599&&site.street==='绿怡十七街'&&e&&
    [[-72.35,-565],[-73.35,-549.2],[-45.5,-549],[-46.2,-565.1],[-17.85,-565.3],[-17.2,-548.9],
      [14,-550.6],[46.05,-550.6],[78.5,-550.1],[13.3,-563.6],[45.4,-563.6],[77.85,-564]].some(
      ([x,z])=>Math.abs(e.x-x)<.015&&Math.abs(e.z-z)<.015);
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const trim=[.843,.812,.753],stone=[.638,.594,.505],dark=[.046,.052,.048];
export function courtLandings({Q,rail,P,course,panel,hi,top,m,paired}){
  // Recesses with a low iron balustrade. The wall is still closed behind
  // the stairwell. The recess models only what can be seen from outside.
  panel(Q,m-1.11,m+1.11,hi+3.18,top,.086,dark,uv);
  for(const s of [-1,1]){
    const x=m+s*1.135;
    course(x-.168,x+.168,hi+3.12,top+.04,.73,trim,true);
    course(x-.218,x+.218,hi+9.34,hi+9.46,.8,stone,true);
    course(x-.209,x+.209,hi+9.46,hi+9.54,.82,trim,true);
  }
  for(let f=1;f<=4;f++){
    const y=hi+3.1*f;
    if(f>1)course(m-1,m+1,y-.145,y+.035,.56,stone,true);
    panel(rail,m-1,m+1,y+.07,y+.93,.53,[.45,.46,.46],[[0,0],[1.52,0],[1.52,1],[0,1]]);
    course(m-1,m+1,y+.917,y+.962,.55,dark,true);
  }
  if(paired)return; // Two rings on the balcony fronts instead.
  // Circular ring on the solid spandrel above the second landing. Both
  // returns are bevelled to catch the sunlight at a shallow angle.
  const y=hi+6.2;
  course(m-1.095,m+1.095,y-.79,y+.57,.64,trim,true);
  course(m-1.16,m+1.16,y+.556,y+.68,.71,stone,true);
  course(m-1.21,m+1.21,y+.67,y+.762,.76,trim,true);
  for(const s of [-1,1]){
    const x=m+s*.782;
    course(x-.215,x+.215,y-.696,y-.628,.686,stone,true);
    course(x-.215,x+.215,y-.628,y-.594,.713,trim,true);
  }
  const point=(angle,r,d)=>P(m+r*Math.cos(angle),y-.088+r*Math.sin(angle),d);
  const n=P(0,0,1),a=P(0,0,0),dx=n[0]-a[0],dz=n[2]-a[2];
  const ring=[[.501,.645],[.543,.755],[.603,.755],[.65,.644]];
  for(let j=0;j<24;j++){
    const l=j*Math.PI/12,r=(j+1)*Math.PI/12,k=(l+r)*.5;
    for(let i=0;i<3;i++){
      const s=(i-1)*.8,h=i===1?1:.6;
      const normal=[dx*h+dz*s*Math.cos(k),s*Math.sin(k),dz*h-dx*s*Math.cos(k)];
      Q.quad(point(l,...ring[i]),point(l,...ring[i+1]),point(r,...ring[i+1]),point(r,...ring[i]),
        normal,uv,i===1?trim:stone);
    }
  }
}

export function courtCanopy({buf,x,z,pt,block,n,dx,dz}){
  // Hipped ends, thin courses of terracotta and a sloping tile cap.
  const Q=buf('plain',x,z);
  block(0,2.818,.78,3.16,.083,1.61,'#c1b9aa');
  block(0,2.907,.78,3.228,.094,1.63,'#efe8d8');
  block(0,3.002,.79,3.27,.074,1.65,'#c3bcaa');
  const R=(s,t,rise=0)=>pt(s*(1.67-.682*t),3.086+t*.88+rise,1.646-1.367*t);
  buf('tile',x,z).quad(R(-1,0),R(1,0),R(1,1),R(-1,1),
    [n[0]*.542,.841,n[2]*.542],[[0,0],[1.9,0],[1.51,1],[.39,1]],[.96,.713,.52]);
  for(const s of [-1,1]){
    const N=[s*dx*.79,.61,s*dz*.79];
    const back=t=>pt(s*(1.67-.682*t),3.086+t*.88,.038);
    for(let j=0;j<6;j++){
      const a=j/6,b=(j+1)/6;
      Q.quad(R(s,a),R(s,b),back(b),back(a),N,uv,j%2?[.446,.146,.079]:[.404,.121,.071]);
      Q.quad(R(s,a,.018),R(s,b,.018),R(s*.953,b,.018),R(s*.953,a,.018),n,uv,[.397,.166,.112]);
    }
  }
  block(0,3.96,.158,2.12,.084,.301,'#ccc1ac');
  block(0,4.044,.158,2.16,.057,.34,'#ede8dd');
  courtLanterns(block);
}

export function courtLanterns(block){
  // The wall lamps have a narrow foot and a tapered dark top.
  for(const s of [-1,1]){
    block(s*1.165,1.883,1.45,.105,.069,.14,'#212526','metal');
    block(s*1.165,2.267,1.45,.153,.061,.129,'#242925','metal');
    block(s*1.165,2.328,1.45,.048,.071,.05,'#333630','metal');
  }
}


// The south-facing street view catches three folded towels on the
// west balcony. Follow the chords of the bow to keep fabric on the rail.
export function courtTowels(M,pt,y){
  const colors=[[.44,.087,.535],[.064,.352,.645],[.717,.632,.457]];
  for(let i=0;i<3;i++){
    const h=y+1.01,k=i+1,c=colors[i],bottom=h-[.79,.75,.69][i];
    const a=pt(k,h,.022),b=pt(k+1,h,.022),dx=b[0]-a[0],dz=b[2]-a[2];
    const length=Math.hypot(dx,dz),n=[-dz/length,0,dx/length];
    const point=(u,v,d)=>[a[0]+dx*u+n[0]*d,v,a[2]+dz*u+n[2]*d];
    for(let j=0;j<6;j++){
      const l=.024+.158*j,r=l+.158,d=j%2?.053:.025;
      const e=j%2?.025:.053;
      M.quad(point(l,bottom,d),point(r,bottom,e),point(r,h+.016,0),point(l,h+.016,0),
        n,uv,c,undefined,[.77,.95,.95,.79]);
      M.quad(point(l,h+.016,0),point(r,h+.016,0),point(r,h+.016,-.111),point(l,h+.016,-.111),
        [0,1,0],uv,c);
    }
  }
}
