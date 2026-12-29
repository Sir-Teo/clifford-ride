// The old outline includes the open forecourts, a separate parking deck,
// the market hall to its north and a thin block along the western lane.
// Retain the survey records for the estate ledger. Only the thin block
// needs a replacement shell. See docs/zhongfu-deck.md.
const sources=[
  '-6036,-5836,-6036,-4906,-5569,-4903,-5565,-5837',
  '-6212,-7261,-6219,-7170,-6223,-6047,-6254,-4435,-5330,-4430,-5237,-4468,-5217,-4581,-5224,-4966,-5447,-4973,-5445,-5602,-5313,-5598,-5300,-6043,-5335,-6868,-5331,-7228,-5606,-7239,-5623,-7254',
  '-5370,-5600,-5390,-4971,-5224,-4966,-5210,-5724,-5194,-6019,-5300,-6019,-5313,-5598'
];

export function zhongfuSite(D){
  if(!D.fuyi)return;
  const blocks=D.buildings.slice(1707,1710);
  if(!sources.every((p,i)=>{
    const b=blocks[i];
    return b?.[0]===3&&b[1]===2&&!b[2]&&!b[3]&&b[4]?.join()===p&&!b[5]&&!b[6];
  }))return;
  const [garage,old,shops]=blocks;
  return {garage,old,shops,west:[[-622.9,-571.6],[-623.38,-492.4],[-610.05,-492.21],[-609.8,-571.32]]};
}
export function deckEdge(D,p,i){
  if(!D?.fuyi||!D.zhongfu||D.zhongfu.shops!==D.buildings?.[1709]||i!==0||p.length!==7||p[0][0]!==-537)return false;
  const r=D.zhongfu.shops[4];
  return p.every(([x,z],j)=>x===r[2*j]/10&&z===r[2*j+1]/10);
}
export function onDeckDrive(x,z){
  return x>=-621.8&&x<=-530.95&&z>=-605.1&&z<=-443.99;
}
export const deckLift=(x,z)=>zhongfuApron(x,z)?.103:0;

// A parking exit, not a public through road. Continue along the market's
// western loading aisle to the stub of service road 424.
export function zhongfuApron(x,z){
  if(onDeckDrive(x,z))return true;
  if(x< -627.65||x> -617.48||z> -590||z< -719)return false;
  return x<=aisleEdge(z);
}

export function aisleEdge(z){
  return z> -605.1?-621.8:-617.48-Math.max(0,-701-z)*.283;
}
