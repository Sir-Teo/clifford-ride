// Two small paved spaces visible in the aerials. Align the roundel with
// the 674–677 junction and the brick court with 681. See estate-southern-gaps.md.
const cx=327.29,cz=297.4;
const bands=[[0,1.08,'#897058'],[1.08,1.31,'#b59879'],[1.31,3.66,'#ddc5a4'],
  [3.66,3.88,'#9e765d'],[3.88,4.49,'#dbc3a4']];
// Paving surrounds the leafy island. A narrower connection runs west to
// the shared path beside the last pair of broad wings.
const lanes=[
  [372.4,149.4,377.25,151.52],[377.25,148.32,394.98,152.83],
  [377.25,152.83,383.13,168.84],[390.08,152.83,394.98,168.84],
  [377.25,168.84,394.98,173.31]
];
export function eastCourtLift(x,z){
  if(x<322||x>395||z<148||z>302)return 0;
  if((x-cx)**2+(z-cz)**2<4.49**2)return .17;
  if(x>=372.4&&z<=173.31)
    for(const [l,n,r,s] of lanes)if(x>=l&&x<=r&&z>=n&&z<=s)return .092;
  return 0;
}

export function eastCourtTrees(place){
  for(const [x,z] of [[385.3,156.02],[387.14,164.78],[378.22,141.41],[389.81,141.86]])
    place(x,z,0,.84,[.77,.94,.62]);
  for(let i=0;i<16;i++){
    for(const x of [383.94,389.31])place(x,153.77+i*.94,2,.83,[.75,.91,.51]);
    if(i<6)for(const z of [153.77,167.87])place(384.74+i*.76,z,2,.78,[.97,1.06,.53]);
  }
}

export function drawEastCourt({buf,ground},lin){
  const m=buf('pave',cx,cz);
  const up=[0,1,0],uv=p=>p.map(([x,,z])=>[x*.51,z*.51]);
  const vertex=(i,r)=>{
    const a=i*Math.PI/16,x=cx+r*Math.cos(a),z=cz+r*Math.sin(a);
    return [x,ground(x,z)+.17,z];
  };
  for(const [r,R,colour] of bands){
    const c=lin(colour);
    for(let i=0;i<32;i++){
      const points=[vertex(i,r),vertex(i+1,r),vertex(i+1,R),vertex(i,R)];
      if(!r){
        const start=m.nv;
        for(const [x,y,z] of points.slice(1))m.v(x,y,z,0,1,0,x*.51,z*.51,...c);
        m.tri(start,start+1,start+2);
      }else{
        const light=i%2?.959:1;
        m.quad(...points,up,uv(points),c,undefined,[light,light,light,light]);
      }
    }
  }
  // Close the edge where the circle projects over the three grass corners.
  for(let i=0;i<32;i++){
    const a=vertex(i,4.49),b=vertex(i+1,4.49),angle=(i+.5)*Math.PI/16;
    const low=([x,y,z])=>[x,y-.26,z];
    m.quad(a,b,low(b),low(a),[Math.cos(angle),0,Math.sin(angle)],
      [[0,0],[.5,0],[.5,.15],[0,.15]],lin('#aa967d'));
  }
  const stone=lin('#c2b7a6'),brick=lin('#b98370');
  for(const [l,n,r,s] of lanes){
    const B=buf('pave',l,n);
    const nx=Math.ceil((r-l)/1.65),nz=Math.ceil((s-n)/1.65);
    const p=(i,j)=>{
      const x=l+i*(r-l)/nx,z=n+j*(s-n)/nz;
      return [x,ground(x,z)+.092,z];
    };
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      B.quad(...q,up,uv(q),l<375?stone:brick);
    }
  }
}
