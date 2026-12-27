// The end of 十八街 as seen from the east. Ground points are estimates
// from the pan using the two fixed opal lamps, not surveyed utilities.
export const signBase=[-5.27,1.31];
export const lids=[[213.06,-518.19],[215.29,-518.18]];
// Distances from the closing stile and offsets out from the fence.
// The outside bend is broken into short stones, the longer side runs
// into the dropped apron without a corner across the tiled ramp.
export const grassEdge=[
  [-2.16,1.37],[-2.55,1.59],[-2.98,1.84],[-3.41,2.08],[-3.79,2.26],
  [-4.08,2.37],[-4.35,2.4],[-4.6,2.36],[-4.87,2.28],[-5.16,2.10],
  [-5.42,1.86],[-5.55,1.53],[-5.65,1.15],[-5.72,.76],[-5.76,.38],[-5.78,.04]
];
export function streetCorner({buf,ground,rng},at){
  const soil=buf('lane',214,-516),stone=buf('kerb',214,-516),r=rng(638);
  const p=(u,v,h)=>{
    const [x,z]=at(u,v);
    return [x,ground(x,z)+h,z];
  };
  function row(u,v,i){
    const t=i/15;
    const U=-2.16+(u+2.16)*t;
    const V=.04+(v-.04)*t;
    const shadow=Math.exp(-(((U+3.69)/.66)**2+((V-1.52)/.35)**2));
    const light=(.56+.57*t-.26*Math.cos(4*U)*Math.sin(V*5))*
      (1-.79*shadow)*(.81+.27*r())*(i===15?.59:1);
    return soil.v(...p(U,V,.179+.004*Math.cos(U*24+V*29)),0,1,0,U*.78,V*.78,.24*light,.256*light,.113*light);
  }
  // Sample the clipped turf on a fine enough grid to keep contact
  // shadows under the clippings and a darker seam behind each stone.
  for(let i=1;i<grassEdge.length;i++){
    const [u,v]=grassEdge[i-1],[U,V]=grassEdge[i];
    for(let side=0;side<3;side++){
      for(let j=0;j<=15;j++){
        const a=u+(U-u)*side/2,b=v+(V-v)*side/2;
        const id=row(a,b,j);
        if(side&&j)soil.tri(id-17,id-16,id,id-17,id,id-1);
      }
    }
  }
  const up=[0,1,0];
  function block([a,b],[c,d]){
    const len=Math.hypot(a-c,b-d);
    const u=(c-a)/len,v=(d-b)/len,dy=.206+.009*r();
    const angle=Math.atan2(at(c,d)[1]-at(a,b)[1],at(c,d)[0]-at(a,b)[0]);
    const normal=[Math.sin(angle),0,-Math.cos(angle)];
    const end=[Math.cos(angle),0,Math.sin(angle)];
    const section=(x,z)=>[[-.005,.099],[-.005,dy-.012],[.007,dy],[.094,dy],[.102,dy-.009],[.102,.08]]
      .map(([w,h])=>p(x-v*w,z+u*w,h));
    const l=section(a+.003*u,b+.003*v),m=section(c-.003*u,d-.003*v);
    const tone=.72+r()*.23;
    const face=(A,B,C,D,n,k)=>stone.quad(A,B,C,D,n,[[0,0],[.56,0],[.56,.15],[0,.15]],
      [.53,.48,.42].map(v=>v*tone*k));
    for(let i=0;i<5;i++){
      const n=i===2?up:i>2?normal.map(k=>-k):normal;
      face(l[i],m[i],m[i+1],l[i+1],n,[.52,.94,.91,.62,.5][i]);
    }
    for(const q of [l,m])face(q[0],q[1],q[4],q[5],q===m?end:end.map(k=>-k),.46);
  }
  for(let i=1;i<grassEdge.length;i++)block(grassEdge[i-1],grassEdge[i]);
  block([-2.16,.10],[-2.16,.71]);
  block([-2.16,.71],grassEdge[0]);
}

// The lids have a raised check pattern, two lifting holes and a pale
// collar. Filter the small casting details together with the surface.
export function castIron(g){
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  // The pale repair mortar is feathered and chipped at the outer edge.
  circle(192,192,177,'#8e8d88');
  for(let i=0;i<420;i++){
    const a=i*2.4,r=173+3*Math.sin(a*7)+2*Math.cos(a*23);
    circle(192+r*Math.cos(a),192+r*Math.sin(a),7+2*Math.cos(i*1.6),
      ['#888885','#8e8d88','#97958e'][i%3]);
  }
  for(let i=0;i<1850;i++){
    const a=i*2.398,r=158+20*(i%39)/39;
    circle(192+r*Math.cos(a),192+r*Math.sin(a),.7+Math.cos(i*.87)*.5,
      i%2?'#b1b1a9':'#737573');
  }
  circle(192,192,157,'#535451');
  circle(192,192,155,'#36393b');
  circle(192,192,149,'#191e23');
  circle(192,192,145,'#5a5d5b');
  circle(192,192,142,'#464950');
  g.save();
  g.beginPath();g.arc(192,192,137,0,Math.PI*2);g.clip();
  for(let i=0;i<23;i++)for(let j=0;j<23;j++){
    const x=i*13+44,y=j*13+44;
    g.fillStyle='#383d41';g.fillRect(x,y,11,12);
    g.fillStyle='#616369';g.fillRect(x,y,10,9);
    g.fillStyle='#505458';g.fillRect(x,y+2,10,7);
  }
  g.restore();
  for(const x of [86,298]){
    circle(x,192,8,'#6b6d70');circle(x,191,5,'#17191a');
  }
  circle(192,192,41,'#31373c');circle(192,192,39,'#585c5e');
  circle(192,192,36,'#43464a');
  g.font='bold 24px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#62676a';g.fillText('雨水',192,194);
}

export function grating({buf,ground}){
  const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
  const point=(x,z,h=.141)=>[x,ground(x,z)+h,z];
  for(const [i,[x,z]] of lids.entries()){
    const angle=i?.45:-.24,c=Math.cos(angle)*.438,s=Math.sin(angle)*.438;
    const p=(a,b)=>point(x+a*c-b*s,z+a*s+b*c);
    buf('laneIron',x,z).quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),up,uv,[.88,.91,.97]);
  }
  const grate=buf('metal',213,-518);
  function access(x,z,w,d,n){
    const rect=(a,b,l,r,k)=>{
      const p=(u,v)=>point(x+u*w,z+v*d,n===9?.139:.142);
      grate.quad(p(a,l),p(a,r),p(b,r),p(b,l),up,uv,[k*.96,k,k*1.02]);
    };
    for(const side of [-1,1]){
      rect(side*.5,side*.44,-.5,.5,.092);
      rect(-.44,.44,side*.5,side*.44,.078);
    }
    for(let i=0;i<2*n+1;i++){
      const a=i*.88/(2*n+1)-.44,b=(i+1)*.88/(2*n+1)-.44;
      rect(a,b,-.44,.44,i%2?(n===9?.014:.054):.116);
    }
  }
  access(212.41,-518.07,.255,.248,6);
  access(213.73,-518.07,.255,.248,6);
  access(211.62,-516.94,.61,.386,9);
  const a=1.518,c=Math.cos(a),s=Math.sin(a);
  const p=(u,v)=>point(213.15+u*c-v*s,-519.62+u*s+v*c,.14);
  buf('crack',214,-519).quad(p(-1,-.116),p(-1,.116),p(1,.116),p(1,-.116),up,
    [[.51,.51],[.51,.99],[.99,.99],[.99,.51]],[.71,.73,.77]);
}

// The concrete runs in two longitudinal pours, with a sawn joint at
// each three-metre panel. Interpolate the existing road triangles at
// every sample so the inlaid covers, tyres and rubber humps still fit.
export function streetConcrete({buf,ground,at},r,y,colour){
  const n=Math.ceil(r.w/2.6),span=r.w/n;
  const lane=buf('lane',...r.p[0]);
  const [,,tx,tz]=at(r,0);
  const row=d=>{
    const [x,z]=at(r,d);
    return Array.from({length:n+1},(_,i)=>{
      const w=i*span-r.w/2;
      return ground(x-tz*w,z+tx*w)+y;
    });
  };
  // Split along the original diagonal. One edge sample on each
  // side of the joint softens the falloff at grazing angles.
  const samples=[0,.004,.014,.16,.33,.486,.496,.5,.504,.514,.67,.84,.986,.996,1];
  const count=samples.length;
  let start=row(0);
  for(let d=0;d<r.len;d+=3){
    const end=Math.min(r.len,d+3),finish=row(end);
    const [x0,z0]=at(r,d);
    for(let k=0;k<n;k++){
      for(let i=0;i<count;i++)for(let j=0;j<count;j++){
        const a=samples[i],b=samples[j],w=(k+b)*span-r.w/2;
        const x=x0+tx*(end-d)*a-tz*w,z=z0+tz*(end-d)*a+tx*w;
        const h=start[k]*(1-Math.max(a,b))+finish[k+1]*Math.min(a,b)+
          (b<a?finish[k]*(a-b):start[k+1]*(b-a));
        const joint=Math.min(a*(end-d),(1-a)*(end-d),Math.abs(w));
        const groove=.64+.38*Math.min(1,joint/.018)-.02*Math.min(1,joint/.061);
        const patina=.92+.039*Math.sin(d*1.81+(w<0?4:0))+.018*Math.sin(x*5+z*3);
        const edge=Math.min(1,(r.w/2-Math.abs(w))/.48);
        const cover=1-.092*(1+.61*Math.cos(x*1.82+z*2.45))*Math.max(0,Math.min(1,(213-x)/7));
        const t=groove*patina*(.61+.39*edge)*cover;
        const id=lane.v(x,h,z,0,1,0,x*.21,z*.21,t*colour[0]*.86,t*colour[1]*.96,t*colour[2]*1.12);
        if(i&&j)lane.tri(id-count-1,id-1,id,id-count-1,id,id-count);
      }
    }
    start=finish;
  }
}

// The last second shows a woven sun hat hanging from the near grip.
// Use the same local frame as the parked scooter (+Z towards the fork).
export function scooterHat({buf,ground,lin},{x,z,s}){
  const mesh=buf('plain',x,z),base=ground(x,z)+.13,c=Math.cos(s),d=Math.sin(s);
  const point=(u,h,v)=>[x+c*u+d*v,base+h,z-d*u+c*v];
  const normal=(u,h,v)=>[c*u+d*v,h,-d*u+c*v];
  const uv=[[0,0],[.02,0],[.02,.02],[0,.02]];
  const band=lin('#794328'),straw=lin('#e1ab58'),edge=lin('#b77a35');
  // Slouch at the rim, a darker bound edge, and a narrow hatband
  // between the brim and the shallow, indented crown.
  const shape=[[.234,-.018],[.236,-.009],[.231,-.006],[.2,.004],[.17,.011],
    [.132,.014],[.107,.016],[.106,.038],[.101,.047],[.092,.102],[.082,.12],
    [.053,.126],[.023,.117],[0,.117]];
  const ring=(a,[r,w])=>{
    const y=r*Math.sin(a),v=r*Math.cos(a);
    return point(.228+w-.22*y+.013*Math.sin(3*a)*(r/.235)**3,.707+y,.244+v+.23*y);
  };
  for(let i=1;i<shape.length;i++){
    const [r,w]=shape[i-1],[R,W]=shape[i],length=Math.hypot(W-w,R-r);
    const out=(r-R)/length,side=(W-w)/length;
    const colour=i===7?band:i<3?edge:straw;
    for(let j=0;j<32;j++){
      const a=Math.PI*j/16,b=Math.PI*(j+1)/16,m=(a+b)/2;
      const n=normal(out,side*Math.sin(m),side*Math.cos(m));
      mesh.quad(ring(a,shape[i-1]),ring(b,shape[i-1]),ring(b,shape[i]),ring(a,shape[i]),
        n,uv,colour.map(v=>v*(.94+.06*Math.cos(j*2.7+i))));
    }
  }
  for(const v of [.219,.364]){
    mesh.quad(point(.191,.84,v),point(.191,.84,v+.008),point(.282,1.042,.367),
      point(.282,1.042,.359),normal(1,0,0),uv,band);
  }
}
