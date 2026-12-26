// BC0104009 green strips, trimmed around the existing road and hotel.
// The municipal diagram gives the islands, not individual tree locations.
// The leaf sculpture sits in the opening between the first two beds.
const beds=[
  // x, z, X, Z, corner radius, tree family (-1 for low planting), spacing, scale
  [690.3,-983.8,706.4,-974.7,3.6,0,5.6,.74],
  [690.3,-963.3,706.4,-956.4,3.1,0,5.6,.81],
  [679.55,-984.2,681.62,-981.65,.55,-1],
  [679.55,-975.16,681.62,-973.26,.55,-1],
  [680.85,-962.8,682.65,-957.1,.79,-1],
  [620.3,-989.3,637.33,-975.6,2.4,0,5.6,1.03],
  [620.5,-968,626.78,-951.6,1.84,0,5.2,.97],
  [620.5,-944.9,626.78,-931.2,1.43,0,5.2,1.05],
  [620.5,-930.55,626.78,-918,1.34,1,4.1,.88],
  [627.75,-917.5,638.66,-914.53,1.1,1,3.8,.78],
  [639.32,-917.5,654.54,-914.53,1.1,1,3.8,.83],
  [655.18,-917.5,673.19,-914.53,1.1,1,3.8,.77],
  [686.6,-917.5,696.4,-914.29,1.1,1,4.1,.79],
  [697.1,-917.5,709.16,-914.29,1.1,1,4.1,.76],
  [744.64,-980.6,748.15,-959.6,1.64,0,5.3,.71],
  [745.02,-932.6,748.4,-916.8,1.55,0,5.3,.76]
];

function corners([x,z,X,Z,r],id,inset=0){
  const ring=[],k=r-inset;
  for(const [i,[u,v]] of [[X-r,z+r],[X-r,Z-r],[x+r,Z-r],[x+r,z+r]].entries()){
    for(let j=0;j<=5;j++){
      const a=Math.PI/2*(i-1+j/5);
      const px=u+k*Math.cos(a),pz=v+k*Math.sin(a);
      // The north boundary of the green island follows the angled street.
      ring.push([px,pz+(id===0?(px-x)*.172*(Z-pz)/(Z-z):0)]);
    }
  }
  return ring;
}
export const officeBeds=beds.map((b,i)=>corners(b,i));

export function officeGardensBlocked({x,z,k}){
  if(k>2||x<617||x>751||z< -997||z> -912.5)return false;
  // Clear the windows, flags and approach beside the sculpture. Keep the
  // existing lamps and parked vehicles on the south kerb.
  if(x>676&&x<722.4&&z>=-994&&z<=-946)return true;
  if(x>=637&&x<678&&z>=-994&&z<-987)return true;
  if(x>=743&&x<750&&z>=-981&&z<=-916)return true;
  const r=k===2?.7:2.1;
  return beds.some(([a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r);
}

// A dark granite outer kerb and pale bevel follow the terrain at the
// edge, leaving the low, continuous foliage slightly above the paving.
function verge(W,id,b){
  const [x,z,X,Z]=b,mid=[(x+X)/2,(z+Z)/2];
  const rim=officeBeds[id],cap=corners(b,id,.056),inside=corners(b,id,.19);
  const stone=W.buf('plain',...mid),soil=W.buf('hedge',...mid);
  const tint=W.lin(id<5?'#495157':'#98998e'),lip=W.lin(id<5?'#737c7d':'#c2baac');
  const P=([a,c],h)=>[a,W.ground(a,c)+h,c];
  const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
  const centre=soil.nv;
  for(const q of [mid,...inside])soil.v(...P(q,.235),...up,q[0]*.61,q[1]*.61,.94,1.09,.82);
  for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length,a=rim[i],c=rim[j];
    const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);
    const out=[dz/L,0,-dx/L];
    stone.quad(P(a,-.06),P(a,.214),P(c,.214),P(c,-.06),out,uv,tint);
    stone.quad(P(a,.214),P(cap[i],.265),P(cap[j],.265),P(c,.214),
      [out[0]*.67,.74,out[2]*.67],uv,lip);
    stone.quad(P(cap[i],.265),P(inside[i],.265),P(inside[j],.265),P(cap[j],.265),up,uv,lip);
    stone.quad(P(inside[i],.265),P(inside[i],.17),P(inside[j],.17),P(inside[j],.265),
      [-out[0],0,-out[2]],uv,tint);
    soil.tri(centre,centre+j+1,centre+i+1);
  }
}

export function makeOfficeGardens(W){
  const plants=[],random=W.rng(1465);
  for(const [id,b] of beds.entries()){
    const [x,z,X,Z,,kind,spacing,scale]=b;
    verge(W,id,b);
    const dx=X-x,dz=Z-z,wide=dx>dz;
    const add=(u,v,k,s,c)=>plants.push({x:u,z:v,k,s,lift:.225,...(c&&{c})});
    if(kind>=0){
      const n=Math.max(1,Math.round(Math.max(dx,dz)/spacing));
      const rows=id===5?2:1;
      for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
        const a=(i+.5)/n,b=(j+.5)/rows;
        const u=x+dx*(wide?a:b),v=z+dz*(wide?b:a);
        add(u,v+(id===0?1.23:0),kind,scale*(.91+.16*random()));
      }
    }
    // A broken fringe of neat broad leaves along each bed. The hard
    // edge remains continuous, including around the road-side palms.
    const inner=corners(b,id,Math.min(.68,b[4]-.06));
    let travel=0;
    for(let i=0;i<inner.length;i++){
      const [a,c]=inner[i],[u,v]=inner[(i+1)%inner.length],length=Math.hypot(u-a,v-c);
      while(travel<length){
        const f=travel/length,s=(kind===-1?.52:.64)+.16*random();
        add(a+(u-a)*f,c+(v-c)*f,2,s,random()<.24?[1.4,1.45,.72]:[.83,1.14,.8]);
        travel+=id<5?.8:1.38;
      }
      travel-=length;
    }
  }
  return plants;
}
