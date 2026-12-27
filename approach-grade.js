// These three approaches cross water-bank cells in the 12 m terrain.
// Work on the in-memory elevations so the street mesh, tyre contact,
// footways, parked vehicles and route elevations share the same surface.
export function approachGrade(data,{H,h,nx,step},box){
  if(step!==12||nx!==392||box[0]!==-2350||box[2]!==-1900)return;
  const at=(x,z)=>(x-box[0])/step+nx*((z-box[2])/step);
  const line=i=>data.roads[i]?.[5].reduce((v,x)=>v*31+x|0,0);

  // At the junction near 欧地山 the existing causeway is at 33.81 m.
  // Carry its surface across the 5.45 m shoulder, descending towards
  // the two footpaths which meet the short access road at its south end.
  if(h[at(-1954,1568)]===621&&line(1088)===-567609522&&line(163)===2096622488){
    for(const [x,y] of [[-1966,33.92],[-1954,33.81],[-1942,33.7]]){
      H[at(x,1568)]=y;
      H[at(x,1556)]=y;
      H[at(x,1580)]=y-.02;
    }
  }
  // The DEM samples in the pond north of the road extend through the
  // bank. Keep those samples under the water and soften the dry verge.
  if(h[at(-2086,-496)]===-56&&line(733)===431178658){
    H[at(-2086,-496)]=.68;
    H[at(-2050,-496)]=1.14;
    H[at(-2062,-496)]=1.15;
    H[at(-2086,-484)]=1.10;
    H[at(-2086,-508)]=.63;
    H[at(-2074,-508)]=.64;
    H[at(-2062,-508)]=.63;
    H[at(-2050,-508)]=.66;
  }

  // The paired one-way carriageways share a ridge between pools at
  // 11.18 m and 3.14 m. The original grid drops a whole lane towards
  // the lower pool. Follow the surviving 11.9 m crest on the west bank.
  if(h[at(-1270,1856)]!==238||h[at(-1258,1856)]!==20||
      line(131)!==-47661687||line(134)!==1520577758)return;
  for(let z=1628;z<=1856;z+=12){
    const x0=-1351.5+.36*(z-1606);
    const t=Math.max(0,Math.min(1,(z-1640)/105));
    const level=10.26+1.64*t*t*(3-2*t);
    for(let x=-1378;x<=-1234;x+=12){
      const gap=Math.abs(x-x0);
      if(gap>24)continue;
      const k=at(x,z),weight=Math.min(1,(z-1616)/36);
      const target=level-.012*gap;
      // At the water's margin retain the submerged side of the bank.
      const height=x<x0-19&&H[k]<8?Math.min(target,11.08):target;
      H[k]+=weight*(height-H[k]);
    }
  }
}
