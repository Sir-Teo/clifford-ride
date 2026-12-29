// The four-storey hall in the 2024 plan stands beside the hotel. Retain
// the original ground outline for bicycle collision, POIs and routing.
export const terminalTop=60.6;
export function isTerminal(b){
  return b?.[0]===9&&b[1]===4&&b[3]==='祈福交通中心'&&b[4]?.length===12&&
    b[4].reduce((h,n)=>Math.imul(31,h)+n|0,0)===-147372513;
}

// The two in-service vehicles of each type keep the first two slots.
// Waiting vehicles use the same meshes, axle offsets and destination boards.
export function terminalBuses(p,ground){
  const bay=(i,u,v)=>{
    const [x,z]=p[i],[X,Z]=p[i+1],L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
    const at=d=>ground(x+c*d,z+s*d)+.18;
    const front=at(u-3.05),back=at(u+3.05);
    return {x:x+c*u-s*v,z:z+s*u+c*v,y:(front+back)*.5,
      heading:Math.atan2(-c,-s),pitch:Math.atan2(front-back,6.1)};
  };
  return [[bay(0,9.6,-1.93),bay(2,83.5,-1.85)],[bay(2,53.5,-1.85)]];
}
// October 2025 boarding photographs show hardstanding and a white rail
// between the opposing bus lanes. Keep the trees on the retail side.
export function terminalForecourt({x,z,k}){
  // A generated saloon on the north approach forces drivers onto the
  // centreline just before the junction. No parking bay at this point.
  if(k===4&&x===761.1&&z===-997.7)return true;
  if(k===0){
    if((x===763.9&&(z===-957.5||z===-963.3))||(x===764&&z===-968.7))return true;
    if(x===798.2&&z===-966.4||x===803.5&&z===-964.4||x===810.3&&z===-953.8)return true;
  }
  if((k!==0&&k!==2&&k!==4)||x<767||x>876||z< -895||z> -835)return false;
  const u=(x-785.8)*.932585+(z+892.8)*.360951;
  const v=(z+892.8)*.932585-(x-785.8)*.360951;
  return u> -10&&u<93&&v>7&&v<(k===4?19.8:12.5);
}


// Keep both pedestrian streams on the inside of their respective kerbs.
// The two sidewalks share a narrow strip between roads 722 and 724.
export function stationWalk(road,x,z){
  if((road!==722&&road!==724)||x<765||x>880||z< -895||z> -835)return 0;
  const u=(x-785.8)*.932585+(z+892.8)*.360951;
  const v=(z+892.8)*.932585-(x-785.8)*.360951;
  if(v<7||v>12||u< -2||u>95)return 0;
  const dist=road===722?v-8.82:10.54-v;
  return Math.max(0,dist)*Math.min(1,(u+2)/3,(95-u)/3);
}
