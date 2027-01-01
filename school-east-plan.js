// Positions shared by the deck's open east side, the lane beneath it and
// the planted ironwork along 福荫路. See docs/school-back-north.md.
export const back=396.4,kerb=401.3,wallX=406.58;
// The projecting slab, in two runs either side of the vehicle mouth.
export const slabs=[{n:-577.6,s:-536.2,x:401.62},{n:-525.4,s:-406.6,x:401.2}];
export const mouth={n:-536.2,s:-525.4};
export const pillars=[-576.95,-566.9,-556.8,-546.8,-536.75,
  ...Array.from({length:14},(_,i)=>-524.85+i*8.4)];
export const pillarX=400.55,pillarW=.86;
// White tiled wall with black panels, then hedge blocks in front of the
// older railings. The pedestrian gate appears in the 2017 drive only.
export const wall={n:-577.2,s:-458.1};
export const railings={x:405,n:-455.5,s:-388};
export const backGate={n:-392.6,s:-390};
export const lane={l:396.55,r:406.1,n:-549.5,s:-426.8,path:403.4};
// Way out to the pavement where the tiled wall stops short of the railings.
export const gap={n:-457.85,s:-455.75,r:407.1};
export const laneTrees=[[404.9,-523.6],[405.1,-508.2],[404.8,-489.1],[405.2,-476.3],[404.9,-452.4],
  [403.6,-438.7],[404.2,-424.6],[403.9,-412.8]];
const clamp=t=>Math.max(0,Math.min(1,t));

// The barrier lanes continue to the mouth. South of it a footpath runs
// between the lawn under the slab and the trees.
export function eastLaneLift(x,z){
  if(z>gap.n&&z<gap.s&&x>lane.path&&x<gap.r)return .14;
  if(z<=lane.n||z>lane.s||x<lane.l||x>lane.r)return 0;
  if(z<mouth.s+.3)return .165;
  return x>=kerb+.1&&x<=lane.path?.14:0;
}
export const inEastYard=(x,z)=>x>back&&x<wallX-.1&&z>lane.n&&z<lane.s;

export function eastPlantBlocked({x,z,k,s=1}){
  if(k>2)return false;
  const r=k===2?.7*s:1.1;
  // The paved corner by the barriers is open in every view since 2019.
  if(x>405.9&&x<408.6&&z>-592&&z< -576)return true;
  if(x>back-1&&x<wallX+.5+r&&z>-579&&z<-404)return true;
  return z>=-458&&z< -290&&x>(z< -325.6?402.6:397.4)&&x<(z< -325.6?407.1:401.2)+r;
}
export const onBank=(x,z)=>x>397&&x<408&&z>-412&&z<-330;
export {clamp};
