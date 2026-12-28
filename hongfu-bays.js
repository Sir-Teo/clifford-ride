// The two west-side tapers on the 2022 through drive, aligned by northing.
// Distances follow hongfu-route.js from the school bridge. The playable
// axis, both running lanes and terrain above stay exactly where they were.
const mouths=[426,566];
const width=2.92,up=[0,1,0];
const uv=[[0,0],[0,1],[1,1],[1,0]];
export function bayWidth(s){
  const d=s-(s<(mouths[0]+mouths[1])*.5?mouths[0]:mouths[1]);
  return width*Math.max(0,Math.min(1,(d+17)/10,(73-d)/18));
}
export function bayStations(sets){
  for(const origin of mouths)for(const d of [-17,-7,55,73])sets.add(origin+d);
}

// Move the left-hand ledge, wall and chamfer as one unit. The ceiling
// spans the extra width, leaving its light rails over the original lanes.
export function liningOffset(q,o){
  return o<=-2.4?o-bayWidth(q.s):o;
}
export function liningPoint(q,o,y){
  o=liningOffset(q,o);
  return [q.x-q.v*o,q.y+y,q.z+q.u*o];
}

export function markBays({buf,lin},{sample},bar){
  for(const origin of mouths){
    // Short left-side lane divider, disappearing as the wall returns.
    for(let s=origin+5.5;s<origin+68;s+=4.7)bar(s,-2.56,-2.35,1.56);
    const p=(d,o,h)=>{
      const q=sample(origin+d);
      return [q.x+q.v*o,q.y+h,q.z-q.u*o];
    };
    const {x,z}=sample(origin),B=buf('hongfuInterior',x,z);
    // A thin painted triangle and raking bars on the gore. Orient the
    // bars along the slope rather than hanging a flat mark in space.
    const span=d=>(5-d)*.233;
    B.quad(p(-5,2.81,.024),p(5,2.81,.024),p(4.55,2.915,.024),p(-5,2.915,.024),
      up,uv,lin('#efd79a'));
    B.quad(p(-5,2.81,.024),p(-5,5.14,.024),p(-4.86,5.107,.024),p(-4.86,2.81,.024),
      up,uv,lin('#efd79a'));
    B.quad(p(-5,5.14,.024),p(5,2.81,.024),p(4.52,2.81,.024),p(-5,5.025,.024),
      up,uv,lin('#efd79a'));
    for(let d=-4.7;d<4;d+=1.13){
      const end=u=>p(u+span(u)*.58,2.81+span(u)*.86,.025);
      B.quad(p(d,2.81,.025),end(d),end(d+.36),p(d+.36,2.81,.025),up,uv,lin('#efd79a'));
    }
    // Flexible red and white posts. Four faces, no new materials or
    // instances. Leave at least 40 cm beyond the rider's maximum offset.
    for(let i=0;i<9;i++){
      const d=-4.7+i*1.03,o=3.08;
      const at=(k,h,r)=>p(d+[0,r,0,-r][k%4],o+[r,0,-r,0][k%4],h);
      for(let k=0;k<4;k++){
        const gain=[.84,.75,.99,1.12][k];
        const band=(a,b,r,R,c)=>B.quad(at(k,a,r),at(k+1,a,r),at(k+1,b,R),at(k,b,R),
          up,uv,lin(c).map(v=>v*gain));
        band(-.004,.086,.115,.05,'#863826');
        band(.086,.47,.05,.041,'#df4625');
        band(.47,.635,.041,.038,'#fff4d7');
        band(.635,.7,.038,.037,'#d44926');
      }
      B.quad(...[0,1,2,3].map(k=>at(k,.7,.037)),up,uv,lin('#ff7947'));
    }
  }
}
