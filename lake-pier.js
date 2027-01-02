// The jetty runs northwest. s increases out into the lake and t increases
// northeast across the planks. Coordinates are metres in the game grid.
const k=Math.SQRT1_2;
export const pierPoint=(s,t)=>[557+(t-s)*k,789-(t+s)*k];
export const pierStation=(x,z)=>[(1346-x-z)*k,(x-z+232)*k];
export const pierAxis=-1.1,pierTop=.79,pierTip=41.1;
export const dockRows=[16.45,36.66];
export const dockFingers=[-17.8,-12.18,-6.7,4.4,9.75,15.51];

// The floating crosswalks descend from both sides of the fixed deck.
// The narrow mooring fingers are equipment, outside the walking surface.
export const dockHalfWidth=.9,dockTop=.49,shortDock=[12.3,22.8,-24.25,-22.2];
export const dockEnd=s=>s===dockRows[0]?shortDock[3]:-18.3;
export function rampTop(t){
  const run=Math.abs(t-pierAxis)-2.5;
  return pierTop-(pierTop-dockTop)*Math.max(0,Math.min(1,run/2.4));
}
export function pierHeight(x,z,pad=0){
  if(x>=376.35-pad&&x<=391.65+pad&&z>=798.7-pad&&z<=807.25+pad)return pierTop;
  if(x<517-pad||x>573+pad||z<749-pad||z>806+pad)return;
  const [s,t]=pierStation(x,z);
  if(s>=-14-pad&&s<=pierTip+pad){
    if(s<=-1.65+pad&&Math.abs(t+.8)<=6.175+pad){
      // lake-landing.js narrows each 14 cm step by 29 cm per side.
      // Ease the full-width return over two 27 cm strides where it
      // meets both steps at once, including on a diagonal approach.
      const u=Math.abs(t+.8);
      const drop=u>5.885?.28:u>5.595?.14:0;
      return pierTop-Math.min(drop,Math.max(0,s+10.82)*.28/.54);
    }
    if(Math.abs(t-pierAxis)<=(s<3.76+pad?3.32:2.5)+pad)return pierTop;
  }
  const [a,b,l,r]=shortDock;
  if(s>=a-pad&&s<=b+pad&&t>=l-pad&&t<=r+pad)return dockTop;
  for(const row of dockRows)if(Math.abs(s-row)<=dockHalfWidth+pad&&t>=dockEnd(row)-pad&&t<=18.05+pad)
    return rampTop(t);
}
export const onPier=(x,z,pad=0)=>pierHeight(x,z,pad)!=null;

// The coarse grid gives these nodes inside the lake the same height
// as the lawn. Lower the deep pair under the pier and feather the five
// near the landing so water reaches the foot of the retaining wall.
export function pierBed(data,{H,nx,step},bounds){
  const lake=data.water?.find(w=>w[3]==='祈福湖');
  if(lake?.[0]!==1831||step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900)return;
  const bed=[[554,776,16],[542,788,16],[566,776,17.64],[566,788,18.22],
    [554,788,18.03],[554,800,18.24],[542,800,18.14]];
  const indices=bed.map(([x,z])=>(x-bounds[0])/step+(z-bounds[2])/step*nx);
  if(!indices.every(i=>Math.abs(H[i]-18.45)<.005))return;
  indices.forEach((i,j)=>H[i]=bed[j][2]);

  // Opposite the short landing a high vertex poked through the water
  // and the wall. Grade two underwater neighbours into the back of the stone
  // so lowering it doesn't leave an undercut on the landward side.
  const bank=[[530,812,20.5,18.4],[530,800,14.8,17.62],[518,800,14.8,17.28]];
  const ids=bank.map(([x,z])=>(x-bounds[0])/step+(z-bounds[2])/step*nx);
  if(ids.every((i,j)=>Math.abs(H[i]-bank[j][2])<.005))
    ids.forEach((i,j)=>H[i]=bank[j][3]);
}

// The photographed island beach is nearly flat. The coarse height grid had
// a two-metre hump between the water and the trees behind it.
export function beachBed(data,{H,nx,step},bounds){
  const lake=data.water?.find(w=>w[3]==='祈福湖');
  if(lake?.[0]!==1831||step!==12||nx!==392||bounds[0]!==-2350||bounds[2]!==-1900)return;
  for(const [x,top] of [[338,18.7],[350,19.2]])for(let z=536;z<=572;z+=12){
    const i=(x-bounds[0])/step+(z-bounds[2])/step*nx;
    H[i]=Math.min(H[i],top);
  }
}
