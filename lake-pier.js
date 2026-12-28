// The jetty runs northwest. s increases out into the lake and t increases
// northeast across the planks. Coordinates are metres in the game grid.
const k=Math.SQRT1_2;
export const pierPoint=(s,t)=>[557+(t-s)*k,789-(t+s)*k];
export const pierStation=(x,z)=>[(1346-x-z)*k,(x-z+232)*k];
export const pierAxis=-1.1,pierTop=.79,pierTip=41.1;
export const dockRows=[16.45,36.66];
export const dockFingers=[-17.8,-12.18,-6.7,4.4,9.75,15.51];

// Only the continuous upper deck carries the bike. The low pontoons
// and the individual fingers are below the riding surface.
export function onPier(x,z,pad=0){
  // The twin sails stand on a second, rail-enclosed upper platform.
  // Behind its waterline the rising stone walk takes over.
  if(x>=376.35-pad&&x<=391.65+pad&&z>=798.7-pad&&z<=807.25+pad)return true;
  if(x<521-pad||x>573+pad||z<753-pad||z>806+pad)return false;
  const [s,t]=pierStation(x,z);
  return s>=-14-pad&&s<=pierTip+pad&&(
    s<=-1.65+pad&&Math.abs(t+.8)<=6.175+pad||
    Math.abs(t-pierAxis)<=(s<3.76+pad?3.32:2.5)+pad);
}

// Two 12 m grid nodes inside the lake carry the same height as the
// lawn. Lowering only those nodes places the waterline just outside the
// flared end of the landing, at about 3.3 m along the pier.
export function pierBed(data,{H,nx,step},bounds){
  const lake=data.water?.find(w=>w[3]==='祈福湖');
  if(lake?.[0]!==1831||step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900)return;
  const indices=[[554,776],[542,788]].map(([x,z])=>(x-bounds[0])/step+(z-bounds[2])/step*nx);
  if(indices.every(i=>Math.abs(H[i]-18.45)<.005))for(const i of indices)H[i]=16;
}
