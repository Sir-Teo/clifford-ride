// Only generated road parking, no striped bays. The two 7.6 m
// approaches put these cars 2.6–2.7 m off centre in live lanes.
const occupied=new Map([
  [688,[[839.6,266.5],[801.3,286.8],[790.3,292.7],[784.9,295.6],
    [747.9,317.8],[737.8,324.8],[703.2,350.8],[688.5,362.2],[683.6,366],
    [678.7,369.8],[673.8,373.6],[664,381.2],[632.6,402.8],[626,403.3],
    [619.1,402.1],[612.9,399],[607.7,394.4]]],
  [439,[[754.9,-968.7],[754.9,-962.5],[754.8,-956.3],[754.7,-950.1],[754.3,-912.9]]]
]);

export function northGapParking({k,x,z},roads){
  if(k!==4)return false;
  if(x===1526.1&&z===-687.1){
    const path=roads[561];
    return path?.c===9&&path.w===2&&path.p[3]?.[0]===1525&&path.p[3][1]===-690;
  }
  const id=x>607&&x<840&&z>265&&z<404?688:x>754&&x<755&&z<-912&&z>-969?439:null;
  return id!==null&&roads[id]?.w===7.6&&occupied.get(id).some(([a,b])=>x===a&&z===b);
}
