// The central pair beside the much narrower Hongfu exit belongs to
// 广台高速. Keep it distinct from both local carriageways. Coordinates
// averaged across OSM ways 84533388 and 406218332 and the two approaches.
// © OpenStreetMap contributors, ODbL 1.0.
const path=[
  [635.8,-1235.7],[648.6,-1253.15],[663.5,-1276.1],[679.45,-1301.95],
  [688.4,-1319.8],[697,-1337.9],[704.9,-1356.2],[712.2,-1374.9],
  [719,-1393.7],[725.6,-1412.5],[731.5,-1431.7],[737.4,-1450.8],
  [743.2,-1469.9],[748.7,-1489.1]
];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=f=>Math.min(1,Math.max(0,f));

export function jinshanCut(data){
  if(data.roads[104]?.[5]?.slice(-2).join()!=='6729,-13059'||
     data.roads[182]?.[5]?.slice(0,2).join()!=='6860,-12980')return;
  const nodes=[];
  let length=0;
  for(const [i,[x,z]] of path.entries()){
    const [a,b]=path[Math.max(i-1,0)],[c,d]=path[Math.min(path.length-1,i+1)];
    const l=Math.hypot(c-a,d-b);
    if(i)length+=Math.hypot(x-nodes[i-1].x,z-nodes[i-1].z);
    nodes.push({x,z,u:(c-a)/l,v:(d-b)/l,s:length});
  }
  const spans=nodes.slice(1).map((b,i)=>[nodes[i],b,14.12]);
  function section(s){
    const [a,b]=spans.find(([,q])=>s<=q.s)??spans.at(-1);
    const t=clamp((s-a.s)/(b.s-a.s));
    return {s,x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),u:mix(a.u,b.u,t),v:mix(a.v,b.v,t)};
  }
  function inside(x,z){
    if(x<617||x>769||z< -1503||z> -1220)return false;
    return spans.some(([a,b])=>{
      const u=(b.x-a.x)/(b.s-a.s),v=(b.z-a.z)/(b.s-a.s);
      const d=(x-a.x)*u+(z-a.z)*v;
      return d>=-1.8&&d<=b.s-a.s+1.8&&Math.abs((z-a.z)*u-(x-a.x)*v)<15.25;
    });
  }
  return {spans,section,inside,length,nodes};
}

// The 12 m height field spreads the slope of the east embankment over
// the merge, leaving a 78 cm step across the last 6 m of ramp. Fit the
// joint into a common shoulder before sampling both road surfaces.
export function mergeGrade(data,{H,nx,step},bounds){
  if(step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900||
     data.roads[188]?.[5]?.slice(8,12).join()!=='7254,-13399,7369,-13684'||
     data.roads[291]?.[5]?.slice(-4).join()!=='7255,-13319,7369,-13684')return;
  for(let z=-1276;z>=-1408;z-=12){
    const centre=725.5-.4*(z+1332);
    const weight=clamp(Math.min((-z-1276)/48,(z+1408)/60));
    const level=26.83-.00034*(z+1330)**2;
    for(let x=686;x<=782;x+=12){
      const o=x-centre,t=clamp((31-Math.abs(o))/14)*weight;
      const id=(x-bounds[0])/step+nx*((z-bounds[2])/step);
      H[id]=mix(H[id],level+.005*o,t);
    }
  }
}

// 金山大道西 runs on the reservoir embankment. In the source height
// grid the water and the lower motorway are averaged into this road.
// Fit only the shelf carrying the local lanes. Fade into the old grade
// on approach and leave the motorway's separate alignment in place.
export function reservoirShelf(data,{H,nx,step},bounds){
  const path=data.roads[239]?.[5];
  if(step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900||
    path?.join()!=='8002,-17569,8220,-17964,8497,-18440,8659,-18678,8832,-18884,8953,-19000')return;
  for(let j=0;j<13;j++){
    const z=bounds[2]+j*step;
    let k=2;
    while(k+2<path.length&&path[k+1]/10>z)k+=2;
    const dx=(path[k]-path[k-2])*.1,dz=(path[k+1]-path[k-1])*.1;
    const u=path[k-2]/10+dx*(z-path[k-1]/10)/dz;
    const rise=clamp((-z-1756.9)/42);
    for(let i=Math.floor((u-bounds[0])/step)-3;i<=(u-bounds[0])/step+3;i++){
      const across=(bounds[0]+i*step-u)*Math.abs(dz)/Math.hypot(dx,dz);
      const weight=clamp((23-Math.abs(across))/8);
      if(!weight)continue;
      const target=7.19-.16*rise+.003*Math.max(0,-z-1806)-.012*across;
      const index=j*nx+i;
      H[index]=mix(H[index],target,weight*clamp((-z-1744)/15));
    }
  }
}
