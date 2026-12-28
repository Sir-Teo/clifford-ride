// Shared stairwells in the northern part of 绿怡居. See docs/qinglu-evidence.md.
// The two door numbers in the Sixteenth Street photograph flank one portal.
// Join only identical, oppositely directed, full-depth edges in the export.
// Map data © OpenStreetMap contributors, ODbL.
function half(b){
  if(b[0]!==0||b[1]!==4||b[2]!==1||b[3]||b[5]!==2||![20,24].includes(b[4].length))return null;
  const p=[];
  for(let j=0;j<b[4].length;j+=2){
    const x=b[4][j]/10,z=b[4][j+1]/10;
    if(x< -115.5||x>108||z< -581||z> -244)return null;
    p.push([x,z]);
  }
  if(p.reduce((sum,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return sum+x*v-z*u},0)>0)p.reverse();
  return p;
}

function outside(p,i){
  // Drop the party wall and its two ends. The long, near-collinear
  // front edges either side of the seam now form one continuous wall.
  return Array.from({length:p.length-2},(_,j)=>p[(i+2+j)%p.length]);
}

// Street -> [garden path, east-facing group of three street thresholds].
const pairedApproaches=new Map([
  [595,[579,14.05,46.1,78.15]], [596,[578,13.5,45.55,77.6]],
  [597,[577,13.4,45.45,77.5]], [598,[576,14.15,46.2,78.25]]
]);

function facade(p,seams,roads){
  const faces=[];
  for(const edge of seams){
    const [x,z]=p[edge],[u,v]=p[(edge+1)%p.length];
    const width=Math.hypot(u-x,v-z),dx=(u-x)/width,dz=(v-z)/width;
    if(width<11||Math.abs(dx)<.985)return null;
    const mx=(x+u)/2,mz=(z+v)/2;
    for(const [roadIndex,r] of roads){
      for(let i=1;i<r.p.length;i++){
        const [a,b]=r.p[i-1],[c,d]=r.p[i];
        if(Math.abs(c-a)<10||mx<Math.min(a,c)-1||mx>Math.max(a,c)+1)continue;
        let gap=(b+(mx-a)/(c-a)*(d-b)-mz)*dx-r.w/2;
        // At the last pair on 十七街 the road cuts across the steps
        // diagonally. Measure perpendicular to the kerb at the nearer
        // end of the same 2.4 m approach used by planDiewuDoors.
        if(roadIndex===599&&mx>75&&mx<80&&a===72.3&&c===82.8){
          const slope=(d-b)/(c-a);
          gap=(gap+r.w/2-1.2*Math.abs(slope))/Math.hypot(1,slope)-r.w/2;
        }
        if(gap>1.85&&gap<19)faces.push({edge,roadIndex,street:r.n||null,gap,dx,dz,width});
      }
    }
  }
  // Prefer the numbered streets to the service paths. Both sides have
  // access in parts of the estate, so this is a modelling choice.
  faces.sort((a,b)=>Number(!a.street)-Number(!b.street)||a.gap-b.gap);
  if(!faces.length)return null;
  // Three eastern pairs on each street have a path entrance and a
  // photographed street entrance. Keep the path as their primary approach.
  const streetFace=faces.find(f=>{
    const row=pairedApproaches.get(f.roadIndex);
    if(!row||f.dz!==0||f.dx>=0)return false;
    const mid=(p[f.edge][0]+p[(f.edge+1)%p.length][0])/2;
    return row.slice(1).some(x=>Math.abs(mid-x)<.02);
  });
  const other=streetFace&&faces.find(f=>f.roadIndex===pairedApproaches.get(streetFace.roadIndex)[0]);
  if(other)faces.unshift(...faces.splice(faces.indexOf(other),1));
  const {edge,roadIndex,street,dx,dz,width}=faces[0];
  return {group:'cuiyi',frontEdge:edge,frontEdges:[...new Set(faces.map(f=>f.edge))],
    street,roadIndex,dx,dz,width,seams,faces,...(other?{courtEdge:streetFace.edge}:{})};
}

export function cuiyiIndex(buildings,roads){
  const lanes=roads.map((r,i)=>[i,r]).filter(([,r])=>r.c<=9&&
    r.p.some(([x,z])=>x>=-145&&x<=125&&z>=-585&&z<=-240));
  const pairs=new Map(),pending=new Map();
  for(const [bi,b] of buildings.entries()){
    const p=half(b);
    if(!p)continue;
    for(let j=0;j<p.length;j++){
      const a=p[j],c=p[(j+1)%p.length];
      if(Math.abs(a[0]-c[0])>.26||Math.abs(a[1]-c[1])<14)continue;
      const key=a+'|'+c,reverse=c+'|'+a;
      if(!pending.has(reverse)){pending.set(key,{bi,p,j});continue}
      const other=pending.get(reverse);
      pending.delete(reverse);
      const left=outside(other.p,other.j),right=outside(p,j);
      const ring=[...left,...right],seams=[left.length-1,ring.length-1];
      if(seams.some((i,k)=>{
        const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
        const [mx,mz]=k===0?c:a;
        return Math.abs(mx-(x+u)/2)>.26||Math.abs(mz-(z+v)/2)>.12;
      }))continue;
      const site=facade(ring,seams,lanes);
      if(!site)continue;
      const pair={owner:buildings[other.bi],members:[other.bi,bi],p:ring,site};
      pairs.set(pair.owner,pair);pairs.set(b,pair);
      break;
    }
  }
  return pairs;
}
