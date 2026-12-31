// Two small paved spaces visible in the aerials. Align the roundel with
// the 674–677 junction and the brick court with 681. See estate-southern-gaps.md.
const cx=327.29,cz=297.4;
const bands=[[0,1.08,'#897058'],[1.08,1.31,'#b59879'],[1.31,3.66,'#ddc5a4'],
  [3.66,3.88,'#9e765d'],[3.88,4.49,'#dbc3a4']];
// Paving surrounds the leafy island. A narrower connection runs west to
// the shared path beside the last pair of broad wings.
export const lanes=[
  [372.4,149.4,377.25,151.52],[377.25,148.32,394.98,152.83],
  // Shared parking apron between the alley and the brick return.
  [373.06,151.52,377.25,168.84],
  [377.25,152.83,383.13,168.84],[390.08,152.83,394.98,168.84],
  [377.25,168.84,394.98,173.31]
];
export const courtRoundel=[cx,cz,4.49,4.49];
export function eastCourtLift(x,z){
  if(x<322||x>395||z<148||z>302)return 0;
  if((x-cx)**2+(z-cz)**2<4.49**2)return .17;
  if(x>=372.4&&z<=173.31)
    for(const [l,n,r,s] of lanes)if(x>=l&&x<=r&&z>=n&&z<=s)return .092;
  return 0;
}

export function eastCourtTrees(place){
  for(const [x,z] of [[385.3,156.02],[387.14,164.78],[375.08,141.41],[391.14,141.86]])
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
    const nx=Math.ceil((r-l)/2.05),nz=Math.ceil((s-n)/2.05);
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

// Between the two wings and the car row on 681. The darker roof and
// two pale sides can be separated in Wayback 26120. The wall divisions
// and height are estimates. No visible name or confirmed entrance.
export const courtFootprint=[[377.6,138.45],[387.8,138.45],[387.8,148.26],[377.6,148.26]];
export function courtBuilding({buf,ground,walls},lin){
  const b=buf('plain',382.7,143.35);
  const heights=courtFootprint.map(p=>ground(...p)),bottom=Math.min(...heights)-.25;
  const base=Math.max(...heights)+.09,roof=base+6.38;
  const ivory=lin('#e9e6da'),rim=lin('#bdbbae'),sill=lin('#9f9e98'),glass=lin('#465557');
  const flat=(p,n,c)=>b.quad(...p,n,[[0,0],[1,0],[1,1],[0,1]],c);
  flat(courtFootprint.map(([x,z])=>[x,roof,z]).reverse(),[0,1,0],lin('#777574'));
  for(const [i,[x,z]] of courtFootprint.entries()){
    const [X,Z]=courtFootprint[(i+1)%4],length=Math.hypot(X-x,Z-z);
    const u=(X-x)/length,v=(Z-z)/length,n=[v,0,-u];
    walls.push([x,z,X,Z]);
    const p=(s,y,d)=>[x+s*u+v*d,y,z+s*v-u*d];
    const panel=(l,r,y,Y,d,c)=>flat([p(r,y,d),p(l,y,d),p(l,Y,d),p(r,Y,d)],n,c);
    panel(0,length,bottom,base+.34,0,sill);
    panel(0,length,base+.34,roof+.24,0,ivory);
    panel(0,length,roof-.13,roof+.04,.036,rim);
    flat([p(0,roof,-.12),p(length,roof,-.12),p(length,roof+.24,-.12),
      p(0,roof+.24,-.12)],[-n[0],0,-n[2]],rim);
    flat([p(0,roof+.24,0),p(length,roof+.24,0),
      p(length,roof+.24,-.12),p(0,roof+.24,-.12)],[0,1,0],ivory);
    for(const h of [base,base+3.1]){
      for(const t of [1.88,length*.5,length-1.88]){
        panel(t-.9,t+.9,h+.97,h+2.54,.023,glass);
        panel(t-.038,t+.038,h+.97,h+2.54,.049,ivory);
        panel(t-.9,t+.9,h+2.02,h+2.07,.049,ivory);
        panel(t-.94,t+.94,h+.89,h+.99,.049,rim);
      }
    }
  }
  return {p:courtFootprint,lo:base,top:roof+.24,floors:2,name:'',st:0};
}
