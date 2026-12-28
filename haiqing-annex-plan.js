// Freestanding two-storey roof between 457 and west section 51.
// The imagery does not identify its use. See docs/haiqing-annex.md.
export const west=-808.29,east=-802.17,north=277.57,south=293.73;
export const midX=(west+east)/2,midZ=(north+south)/2;
export const annexRing=[[west,north],[west,south],[east,south],[east,north]];
export const annexBase=ground=>ground(midX,midZ)+.211;
export function annexRoof(ground){
  const y=annexBase(ground);
  return {p:annexRing,lo:y-1.38,top:y+7.143,floors:2,st:0,name:''};
}
const hash=p=>p?.reduce((a,b)=>a*31+b|0,0);
// Clear the wall, the north porch and the footpath from the south door.
// Trees stay on the west side of the drive. Move the palm by the porch
// into the clump at the top of the east-facing walk.
const shrubs=[
  [-8013,2763,-8011,2764],[-8051,2764,-8026,2762],[-8071,2764,-8082,2766],
  [-7990,2763,-7999,2764],
  [-7988,2921,-8011,2903],[-7970,2921,-8006,2906],[-7970,2941,-8001,2919]
];
const trees=[[-8004,2861,-8007,3001,68],[-8066,2958,-8079,2988,88],[-7959,2931,-8018,2985,49]];
export function annexPlan(D){
  if(D.haiqingAnnex||!D.haiqingWestBays||!D.items||!D.buildings||
    hash(D.estate?.[0])!==1780597349||hash(D.zones?.[3]?.[3])!==-1695924901||
    hash(D.roads?.[457]?.[5])!==517256436||hash(D.roads?.[473]?.[5])!==-232948811||
    hash(D.roads?.[460]?.[5])!==-231046596)return D;
  // A new survey with a building here takes precedence.
  for(const [,,,,ring] of D.buildings){
    let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
    for(let i=0;i<ring.length;i+=2){
      l=Math.min(l,ring[i]);r=Math.max(r,ring[i]);
      n=Math.min(n,ring[i+1]);s=Math.max(s,ring[i+1]);
    }
    if(l<east*10&&r>west*10&&n<south*10&&s>north*10)return D;
  }
  const items=D.items.map(t=>{
    const [x,z,k]=t;
    if(k>2||x< -8100||x> -7940||z<2740||z>3000)return t;
    const q=(k===2?shrubs:trees).find(([X,Z])=>X===x&&Z===z);
    return q?[q[2],q[3],k,q[4]??t[3]]:t;
  });
  return {...D,items,haiqingAnnex:true};
}
export const annexCut=(x,z,i)=>i===473&&z>274&&Math.abs(x-midX)<1.22||
  i===457&&x< -792&&z>292.38&&z<294.68;
// Cross sections shared between the paving and the riding surface.
export const annexPath=[
  [midX-1.13,south,296.78],[midX,south,296.78],[-801.91,south,296.78],
  [-800.73,293.397,295.497],[-799.65,292.51,294.61],[-797.4,292.51,294.61],
  [-795.44,292.51,294.61],[-793.5,292.51,294.61]
];
export function annexLift(x,z){
  if(x<midX-1.14||x> -793.5||z<274.83||z>296.78)return 0;
  if(z<=north&&Math.abs(x-midX)<=1.14)return .161;
  if(z<292.51)return 0;
  for(let i=1;i<annexPath.length;i++){
    const [a,l,r]=annexPath[i-1],[b,L,R]=annexPath[i];
    if(x<a||x>b)continue;
    const t=(x-a)/(b-a);
    return z>=l+t*(L-l)&&z<=r+t*(R-r)?.152:0;
  }
  return 0;
}
