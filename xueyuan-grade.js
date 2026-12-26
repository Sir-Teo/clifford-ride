// The source DEM blends an elevated playing field through both sides
// of 学院路. Fit the pavement independently from the deck that covers it.
// Distances and vertical control points are estimates, see docs/garden-lane.md.
const road=[[-604,24.42],[-592,23.91],[-580,23.32],[-568,22.99],
  [-556,22.82],[-532,22.72],[-508,22.87],[-484,23.14],[-460,23.62],
  [-436,23.94],[-424,24.105],[-412,24.74],[-400,25.75],[-388,26.8],
  [-376,27.76],[-364,28.6],[-352,29.35]];
const cap=t=>Math.min(1,Math.max(t,0));
export function xueyuanGrade(data,{nx,step,H},bounds){
  if(!data.academy||step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900||
    data.roads[192]?.[5]?.join()!=='2404,-5903,2383,3699')return false;
  const ix=(x,z)=>((z+1900)*nx+x+2350)/12;
  // Guard the original elevations as well as the road. Only mutate
  // the runtime grid so the road, vehicle contact and terrain stay in sync.
  for(const [x,z,h] of [[242,-532,501],[242,-424,532],[230,-520,476],[254,-448,526]]){
    if(!(Math.abs(H[ix(x,z)]-h/20)<.002))return false;
  }
  for(let z=-604;z<=-352;z+=12){
    const j=road.findIndex(([Z])=>Z>=z);
    const [b,B]=road[j],[a,A]=road[Math.max(0,j-1)];
    const grade=j===0?B:A+(B-A)*(z-a)/(b-a);
    // A crossfall of about 1% from the middle of the carriageway.
    // Do not tilt the court or its hinges to simulate a lower road.
    // Blend across more grid cells on the eastbound Hongfu approach.
    const apron=24+19*cap((-548-z)/32);
    for(let x=182;x<=278;x+=12){
      const k=ix(x,z),h=H[k],south=cap((z+496)/60);
      const side=x<230?cap((x-218+48*south)/(12+48*south)):cap((290-x)/apron);
      const fall=x===242?0:x===230?-.09:.045;
      const weight=side*cap((z+616)/36)*cap((-340-z)/14);
      H[k]=h+(grade+fall-h)*weight;
    }
  }
  // Retain fill beneath the southeast corner of the deck. A coarsely
  // interpolated hillside otherwise comes through its top at the rail.
  for(let x=338;x<=398;x+=12){
    const k=ix(x,-400);
    H[k]=Math.min(H[k],27.09);
  }
  return true;
}
